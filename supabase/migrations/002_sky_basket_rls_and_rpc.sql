-- ==========================================================================
-- Sky Basket – Row Level Security (RLS) & Server-Side Order Validation RPC
-- ==========================================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.addresses enable row level security;
alter table public.wishlist enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Categories & Products: public read, admin write
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories for select using (true);

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products for select using (is_active = true or public.is_admin());

drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products for all
  using (public.is_admin()) with check (public.is_admin());

-- Coupons: authenticated/public read active, admin write
drop policy if exists "coupons_read" on public.coupons;
create policy "coupons_read" on public.coupons for select using (is_active = true or public.is_admin());

drop policy if exists "coupons_admin_write" on public.coupons;
create policy "coupons_admin_write" on public.coupons for all
  using (public.is_admin()) with check (public.is_admin());

-- Profiles: own profile or admin
drop policy if exists "profiles_own_select" on public.profiles;
create policy "profiles_own_select" on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_own_update" on public.profiles;
create policy "profiles_own_update" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- Addresses & Wishlist: owner only
drop policy if exists "addresses_owner_all" on public.addresses;
create policy "addresses_owner_all" on public.addresses for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "wishlist_owner_all" on public.wishlist;
create policy "wishlist_owner_all" on public.wishlist for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Orders & Order Items: customer sees own orders, admin sees/updates all
drop policy if exists "orders_select_policy" on public.orders;
create policy "orders_select_policy" on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update" on public.orders for update
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order_items_select_policy" on public.order_items;
create policy "order_items_select_policy" on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- Server-side order creation with price & stock validation
create or replace function public.create_validated_order(
  p_items jsonb,
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_delivery_address text,
  p_delivery_zone text,
  p_delivery_date date,
  p_delivery_slot text,
  p_delivery_instructions text default '',
  p_payment_method text default 'cod',
  p_coupon_code text default null,
  p_delivery_fee numeric default 10
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_product record;
  v_qty integer;
  v_subtotal numeric(10, 2) := 0;
  v_discount numeric(10, 2) := 0;
  v_final_delivery numeric(10, 2) := greatest(0, p_delivery_fee);
  v_total numeric(10, 2) := 0;
  v_coupon record;
  v_order_id uuid;
  v_order_number text;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Cart cannot be empty';
  end if;

  -- Validate stock and calculate authoritative subtotal from DB prices
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, (v_item->>'qty')::integer);
    select id, name, price, stock
      into v_product
      from public.products
     where id = (v_item->>'id')::uuid and is_active = true
     for update;

    if not found then
      raise exception 'Product % is unavailable', v_item->>'id';
    end if;

    if v_product.stock < v_qty then
      raise exception 'Insufficient stock for %', v_product.name;
    end if;

    v_subtotal := v_subtotal + (v_product.price * v_qty);
  end loop;

  -- Validate coupon server-side
  if p_coupon_code is not null and length(trim(p_coupon_code)) > 0 then
    select * into v_coupon
      from public.coupons
     where upper(code) = upper(trim(p_coupon_code))
       and is_active = true
       and (expires_at is null or expires_at > now());

    if found and v_subtotal >= v_coupon.min_subtotal then
      if v_coupon.discount_type = 'percent' then
        v_discount := round(v_subtotal * (v_coupon.discount_value / 100.0), 2);
      elsif v_coupon.discount_type = 'fixed' then
        v_discount := least(v_subtotal, v_coupon.discount_value);
      elsif v_coupon.discount_type = 'free_delivery' then
        v_final_delivery := 0;
      end if;
    end if;
  end if;

  v_total := greatest(0, v_subtotal - v_discount) + v_final_delivery;
  v_order_number := 'SB-' || lpad((floor(random() * 900000) + 100000)::text, 6, '0');

  insert into public.orders (
    order_number, user_id, customer_name, customer_phone, customer_email,
    delivery_address, delivery_zone, delivery_date, delivery_slot,
    delivery_instructions, payment_method, payment_verified, coupon_code,
    subtotal, discount_amount, delivery_fee, total_amount, status
  ) values (
    v_order_number, auth.uid(), p_customer_name, p_customer_phone, coalesce(p_customer_email, ''),
    p_delivery_address, p_delivery_zone, p_delivery_date, p_delivery_slot,
    coalesce(p_delivery_instructions, ''), p_payment_method, false,
    case when v_coupon.code is not null then v_coupon.code else null end,
    v_subtotal, v_discount, v_final_delivery, v_total,
    case when p_payment_method = 'cod' then 'Confirmed'::order_status_enum else 'Pending'::order_status_enum end
  )
  returning id into v_order_id;

  -- Insert order items and decrement inventory atomically
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, (v_item->>'qty')::integer);
    select id, name, price into v_product from public.products where id = (v_item->>'id')::uuid;

    insert into public.order_items (order_id, product_id, product_name, unit_price, quantity)
    values (v_order_id, v_product.id, v_product.name, v_product.price, v_qty);

    update public.products
       set stock = stock - v_qty
     where id = v_product.id;
  end loop;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'discount', v_discount,
    'delivery_fee', v_final_delivery,
    'total', v_total
  );
end;
$$;