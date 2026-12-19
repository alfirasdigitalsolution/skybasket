import { PRODUCTS } from '../data/products.js';

const ADMIN_SESSION_KEY = 'sky_basket_admin_session';
const ADMIN_PRODUCTS_KEY = 'sky_basket_admin_products';
const ORDERS_KEY = 'sky_basket_orders';
const SETTINGS_KEY = 'sky_basket_store_settings';

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready for Delivery',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

/* Demo Admin Session (Replace with Supabase Auth + Role Check in Phase 9) */
export function isAdminLoggedIn() {
  return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
}

export function loginAdminDemo(email, password) {
  if (!email || !password) return false;
  sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
  return true;
}

export function logoutAdminDemo() {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}

/* Products CRUD */
export function getAdminProducts() {
  try {
    const saved = JSON.parse(localStorage.getItem(ADMIN_PRODUCTS_KEY) || 'null');
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch {
    // fallback to seed products
  }
  localStorage.setItem(ADMIN_PRODUCTS_KEY, JSON.stringify(PRODUCTS));
  return [...PRODUCTS];
}

export function saveAdminProducts(list) {
  localStorage.setItem(ADMIN_PRODUCTS_KEY, JSON.stringify(list));
}

export function upsertAdminProduct(product) {
  const list = getAdminProducts();
  const idx = list.findIndex((p) => p.id === product.id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...product };
  } else {
    list.unshift({
      ...product,
      id: `sb-${Date.now().toString().slice(-4)}`,
      rating: 4.8,
      reviews: 1,
      tags: ['new'],
      image:
        product.image ||
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'
    });
  }
  saveAdminProducts(list);
  return list;
}

export function deleteAdminProduct(id) {
  const list = getAdminProducts().filter((p) => p.id !== id);
  saveAdminProducts(list);
  return list;
}

/* Orders */
export function getAdminOrders() {
  try {
    const list = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function updateOrderStatus(orderId, newStatus) {
  const list = getAdminOrders().map((order) =>
    order.orderId === orderId ? { ...order, status: newStatus } : order
  );
  localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
  return list;
}

/* Store Settings */
export function getStoreSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
    if (saved) return saved;
  } catch {
    // default
  }
  return {
    storeName: 'Sky Basket',
    currency: 'AED',
    freeDeliveryThreshold: 100,
    standardDeliveryFee: 12
  };
}

export function saveStoreSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}