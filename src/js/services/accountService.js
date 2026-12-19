/**
 * Sky Basket – Customer Account, Addresses, Wishlist & Orders Service
 * Uses LocalStorage in demo mode; swap directly to Supabase Auth & DB in Phase 9.
 */
const USER_KEY = 'sky_basket_user';
const ADDRESSES_KEY = 'sky_basket_addresses';
const WISHLIST_KEY = 'sky_basket_wishlist';
const ORDERS_KEY = 'sky_basket_orders';

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

function formatFullAddress({ city, street, flatHouseNumber }) {
  return [
    flatHouseNumber.trim(),
    street.trim(),
    city.trim()
  ]
    .filter(Boolean)
    .join(', ');
}

export function registerDemoUser({
  name,
  email,
  phone,
  city = '',
  street = '',
  flatHouseNumber = ''
}) {
  const user = {
    id: `usr-${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    city: city.trim(),
    street: street.trim(),
    flatHouseNumber: flatHouseNumber.trim(),
    address: formatFullAddress({ city, street, flatHouseNumber }),
    joinedAt: new Date().toISOString()
  };
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export function loginDemoUser({ email }) {
  const existing = getCurrentUser();
  if (existing && existing.email === email.trim().toLowerCase()) {
    return existing;
  }
  // Demo fallback login
  return registerDemoUser({
    name: email.split('@')[0] || 'Sky Basket Customer',
    email,
    phone: '+971 50 000 0000'
  });
}

export function updateProfile({ name, email, phone, city, street, flatHouseNumber }) {
  const current = getCurrentUser();
  if (!current) return null;
  const addressParts = {
    city: city.trim(),
    street: street.trim(),
    flatHouseNumber: flatHouseNumber.trim()
  };
  const updated = {
    ...current,
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    ...addressParts,
    address: formatFullAddress(addressParts)
  };
  localStorage.setItem(USER_KEY, JSON.stringify(updated));
  return updated;
}

export function logoutUser() {
  localStorage.removeItem(USER_KEY);
}

/* Saved Delivery Addresses */
export function getSavedAddresses() {
  try {
    const raw = JSON.parse(localStorage.getItem(ADDRESSES_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function addAddress({ label, street, area, city, notes }) {
  const list = getSavedAddresses();
  const next = {
    id: `addr-${Date.now()}`,
    label: label.trim() || 'Home',
    street: street.trim(),
    area: area.trim(),
    city: city.trim(),
    notes: notes.trim(),
    isDefault: list.length === 0
  };
  list.push(next);
  localStorage.setItem(ADDRESSES_KEY, JSON.stringify(list));
  return list;
}

export function deleteAddress(id) {
  const list = getSavedAddresses().filter((a) => a.id !== id);
  if (list.length > 0 && !list.some((a) => a.isDefault)) {
    list[0].isDefault = true;
  }
  localStorage.setItem(ADDRESSES_KEY, JSON.stringify(list));
  return list;
}

export function setDefaultAddress(id) {
  const list = getSavedAddresses().map((a) => ({
    ...a,
    isDefault: a.id === id
  }));
  localStorage.setItem(ADDRESSES_KEY, JSON.stringify(list));
  return list;
}

/* Wishlist */
export function getWishlistIds() {
  try {
    const raw = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function removeWishlistId(productId) {
  const list = getWishlistIds().filter((id) => id !== productId);
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
  return list;
}

/* Order History */
export function getOrderHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}