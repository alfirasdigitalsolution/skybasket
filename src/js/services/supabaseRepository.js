import { supabase, isSupabaseConfigured } from './supabaseClient.js';
import { PRODUCTS } from '../data/products.js';

/**
 * Unified repository layer for Sky Basket.
 * Uses Supabase when VITE_APP_MODE=live and keys are configured;
 * otherwise falls back cleanly to LocalStorage demo data.
 */
export async function fetchProducts() {
  if (!isSupabaseConfigured || !supabase) {
    try {
      const saved = JSON.parse(localStorage.getItem('sky_basket_admin_products') || 'null');
      return Array.isArray(saved) && saved.length > 0 ? saved : PRODUCTS;
    } catch {
      return PRODUCTS;
    }
  }

  const { data, error } = await supabase
    .from('products')
    .select('*, categories(name)')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Sky Basket] Failed to load products from Supabase:', error.message);
    return PRODUCTS;
  }

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    categoryId: row.category_id,
    categoryName: row.categories?.name || row.category_id,
    unit: row.unit,
    price: Number(row.price),
    originalPrice: Number(row.original_price || row.price),
    rating: Number(row.rating || 4.5),
    reviews: Number(row.reviews_count || 0),
    stock: Number(row.stock || 0),
    description: row.description || '',
    tags: [],
    image: row.image_url
  }));
}

export async function submitValidatedOrder(payload) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: true, mode: 'demo', data: null };
  }

  const { data, error } = await supabase.rpc('create_validated_order', {
    p_items: payload.items,
    p_customer_name: payload.customer.name,
    p_customer_phone: payload.customer.phone,
    p_customer_email: payload.customer.email || '',
    p_delivery_address: payload.customer.address,
    p_delivery_zone: payload.delivery.zone,
    p_delivery_date: payload.delivery.date,
    p_delivery_slot: payload.delivery.slot,
    p_delivery_instructions: payload.delivery.instructions || '',
    p_payment_method: payload.paymentMethod,
    p_coupon_code: payload.coupon || null,
    p_delivery_fee: payload.deliveryFee
  });

  if (error) {
    return { ok: false, mode: 'live', error: error.message };
  }

  return { ok: true, mode: 'live', data };
}

export async function updateSupabaseOrderStatus(orderId, status) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: true, mode: 'demo' };
  }

  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('order_number', orderId);

  if (error) {
    return { ok: false, mode: 'live', error: error.message };
  }
  return { ok: true, mode: 'live' };
}