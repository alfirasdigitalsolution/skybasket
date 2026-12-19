import { APP_CONFIG } from '../config/env.js';
import { PRODUCTS } from '../data/products.js';

const CART_STORAGE_KEY = 'sky_basket_cart';
const ORDERS_STORAGE_KEY = 'sky_basket_orders';

/**
 * Built-in demo coupons (managed via Admin / Supabase in Phases 7–9).
 */
export const DEMO_COUPONS = {
  FRESH15: { code: 'FRESH15', type: 'percent', value: 15, label: '15% off subtotal' },
  SAVE10: { code: 'SAVE10', type: 'fixed', value: 10, minSubtotal: 50, label: 'AED 10 off orders over AED 50' },
  FREEDEL: { code: 'FREEDEL', type: 'free_delivery', value: 0, label: 'Free standard delivery' }
};

export function getCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

export function clearCart() {
  localStorage.removeItem(CART_STORAGE_KEY);
}

export function getCartItemCount() {
  return getCart().reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
}

/**
 * Enriches stored cart items with latest product metadata (image, unit, stock, live price).
 */
export function getHydratedCart() {
  return getCart()
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.id);
      if (!product) return null;
      const safeQty = Math.max(1, Math.min(Number(item.qty) || 1, product.stock || 1));
      return {
        ...product,
        qty: safeQty,
        lineTotal: product.price * safeQty
      };
    })
    .filter(Boolean);
}

export function updateCartItemQty(productId, nextQty) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return { ok: false, message: 'Product not found.' };

  if (nextQty <= 0) {
    removeCartItem(productId);
    return { ok: true, message: `Removed "${product.name}" from basket.` };
  }

  if (nextQty > product.stock) {
    return { ok: false, message: `Only ${product.stock} available in stock.` };
  }

  const cart = getCart().map((item) =>
    item.id === productId ? { ...item, qty: nextQty } : item
  );
  saveCart(cart);
  return { ok: true, message: 'Quantity updated.' };
}

export function removeCartItem(productId) {
  const cart = getCart().filter((item) => item.id !== productId);
  saveCart(cart);
}

export function validateCoupon(codeInput, subtotal) {
  const code = String(codeInput || '').trim().toUpperCase();
  if (!code) return { valid: false, message: 'Please enter a coupon code.' };

  const coupon = DEMO_COUPONS[code];
  if (!coupon) return { valid: false, message: `Coupon "${code}" is invalid or expired.` };

  if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
    return {
      valid: false,
      message: `Code ${code} requires a minimum subtotal of ${APP_CONFIG.currency} ${coupon.minSubtotal}.`
    };
  }

  return { valid: true, coupon, message: `Applied ${code}: ${coupon.label}` };
}

export function calculateTotals(hydratedItems, activeCoupon = null) {
  const subtotal = hydratedItems.reduce((sum, item) => sum + item.lineTotal, 0);

  let discount = 0;
  let freeDeliveryFromCoupon = false;

  if (activeCoupon && subtotal > 0) {
    if (activeCoupon.type === 'percent') {
      discount = subtotal * (activeCoupon.value / 100);
    } else if (activeCoupon.type === 'fixed') {
      discount = Math.min(subtotal, activeCoupon.value);
    } else if (activeCoupon.type === 'free_delivery') {
      freeDeliveryFromCoupon = true;
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const qualifiesFreeDelivery =
    subtotal >= APP_CONFIG.freeDeliveryThreshold || freeDeliveryFromCoupon || subtotal === 0;
  const deliveryFee = qualifiesFreeDelivery ? 0 : APP_CONFIG.standardDeliveryFee;
  const total = afterDiscount + deliveryFee;
  const remainingForFreeDelivery = Math.max(0, APP_CONFIG.freeDeliveryThreshold - subtotal);

  return {
    subtotal,
    discount,
    deliveryFee,
    total,
    qualifiesFreeDelivery,
    remainingForFreeDelivery,
    progressPercent: Math.min(100, (subtotal / APP_CONFIG.freeDeliveryThreshold) * 100)
  };
}

/**
 * Persists a demo order record to LocalStorage.
 * In production (Phase 9), orders and payment verification move server-side to Supabase.
 */
export function saveDemoOrder(order) {
  const orders = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
  orders.unshift(order);
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
}