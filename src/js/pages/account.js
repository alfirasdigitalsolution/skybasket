import { renderHeader, updateCartBadge } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { PRODUCTS } from '../data/products.js';
import { formatCurrency, showToast } from '../utils/formatters.js';
import { getCart, saveCart, getCartItemCount } from '../services/cartService.js';
import { appPath } from '../utils/paths.js';
import {
  getCurrentUser,
  updateProfile,
  logoutUser,
  getSavedAddresses,
  addAddress,
  deleteAddress,
  setDefaultAddress,
  getWishlistIds,
  removeWishlistId,
  getOrderHistory
} from '../services/accountService.js';

let activeTab = 'profile';

function renderAuthOrDashboard() {
  const user = getCurrentUser();
  const dashboardView = document.getElementById('dashboard-view');

  if (!user) {
    window.location.replace(appPath('login.html'));
    return;
  }

  dashboardView.hidden = false;

  document.getElementById('sidebar-user-name').textContent = user.name;
  document.getElementById('sidebar-user-email').textContent = user.email;
  document.getElementById('sidebar-user-avatar').textContent = (user.name || 'U')
    .charAt(0)
    .toUpperCase();

  document.getElementById('prof-name').value = user.name || '';
  document.getElementById('prof-email').value = user.email || '';
  document.getElementById('prof-phone').value = user.phone || '';
  document.getElementById('prof-city').value = user.city || '';
  document.getElementById('prof-street').value = user.street || user.address || '';
  document.getElementById('prof-flat-house').value = user.flatHouseNumber || '';

  switchTab(activeTab);
}

function switchTab(tabName) {
  activeTab = tabName;
  document.querySelectorAll('.account-nav-btn[data-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.account-tab-panel').forEach((panel) => {
    panel.hidden = panel.dataset.panel !== tabName;
  });

  if (tabName === 'addresses') renderAddresses();
  if (tabName === 'wishlist') renderWishlist();
  if (tabName === 'orders') renderOrders();
}

function renderAddresses() {
  const grid = document.getElementById('addresses-grid');
  const addresses = getSavedAddresses();

  if (addresses.length === 0) {
    grid.innerHTML = `<p style="color:var(--text-muted);font-size:var(--text-sm);">No saved addresses yet. Add your first delivery location below.</p>`;
    return;
  }

  grid.innerHTML = addresses
    .map(
      (addr) => `
      <div class="address-card ${addr.isDefault ? 'default' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>${addr.label}</strong>
          ${addr.isDefault ? `<span class="badge badge-green">Default</span>` : ''}
        </div>
        <span style="font-size:var(--text-sm);color:var(--text-secondary);">${addr.street}</span>
        <span style="font-size:var(--text-sm);color:var(--text-secondary);">${addr.area}, ${addr.city}</span>
        ${addr.notes ? `<span style="font-size:var(--text-xs);color:var(--text-muted);">Note: ${addr.notes}</span>` : ''}
        <div class="address-actions">
          ${
            !addr.isDefault
              ? `<button type="button" data-addr-action="default" data-id="${addr.id}" style="color:var(--color-primary-700);">Set Default</button>`
              : ''
          }
          <button type="button" data-addr-action="delete" data-id="${addr.id}" style="color:var(--color-accent-red);">Delete</button>
        </div>
      </div>
    `
    )
    .join('');
}

function renderWishlist() {
  const grid = document.getElementById('wishlist-grid');
  const ids = getWishlistIds();
  const items = ids.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);

  if (items.length === 0) {
    grid.innerHTML = `<p style="color:var(--text-muted);font-size:var(--text-sm);">Your wishlist is empty. Save products from the catalogue to see them here.</p>`;
    return;
  }

  grid.innerHTML = items
    .map(
      (p) => `
      <article class="product-card">
        <div class="product-media">
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
        </div>
        <div class="product-body">
          <span class="product-category">${p.categoryName}</span>
          <h3 class="product-title">${p.name}</h3>
          <span class="price-current" style="margin-bottom:0.75rem;">${formatCurrency(p.price)}</span>
          <div style="display:flex;gap:0.5rem;">
            <button type="button" class="btn btn-primary" data-wish-action="move-cart" data-id="${p.id}" style="flex:1;padding:0.5rem;">Add to Cart</button>
            <button type="button" class="btn btn-outline" data-wish-action="remove" data-id="${p.id}" style="padding:0.5rem;">✕</button>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

function renderOrders() {
  const list = document.getElementById('orders-list');
  const orders = getOrderHistory();

  if (orders.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <p style="font-size:2rem;margin-bottom:0.4rem;">📦</p>
        <p style="font-size:var(--text-sm);color:var(--text-secondary);margin-bottom:1rem;">You haven't placed any orders yet.</p>
        <a href="${appPath('catalogue.html')}" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
    return;
  }

  list.innerHTML = orders
    .map(
      (order) => `
      <div class="order-card">
        <div class="order-card-header">
          <div>
            <strong>Order #${order.orderId}</strong>
            <div style="font-size:var(--text-xs);color:var(--text-muted);">${new Date(order.createdAt).toLocaleString()}</div>
          </div>
          <span class="badge badge-green">${order.status}</span>
        </div>
        <div class="order-items-summary">
          ${order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem;">
          <div>
            <span style="font-size:var(--text-xs);color:var(--text-muted);">Total: </span>
            <strong>${formatCurrency(order.totals?.total || 0)}</strong>
          </div>
          <button type="button" class="btn btn-secondary" data-reorder-id="${order.orderId}" style="padding:0.45rem 0.9rem;">
            🔄 Reorder Items
          </button>
        </div>
      </div>
    `
    )
    .join('');
}

function bindEvents() {
  // Sidebar tabs & logout
  document.querySelectorAll('.account-nav-btn[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    logoutUser();
    showToast('You have signed out.');
    renderAuthOrDashboard();
  });

  // Profile update
  document.getElementById('profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const updated = updateProfile({
      name: document.getElementById('prof-name').value,
      email: document.getElementById('prof-email').value,
      phone: document.getElementById('prof-phone').value,
      city: document.getElementById('prof-city').value,
      street: document.getElementById('prof-street').value,
      flatHouseNumber: document.getElementById('prof-flat-house').value
    });
    if (updated) {
      showToast('Profile updated.');
      renderAuthOrDashboard();
    }
  });

  // Address add
  document.getElementById('address-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    addAddress({
      label: document.getElementById('addr-label').value,
      street: document.getElementById('addr-street').value,
      area: document.getElementById('addr-area').value,
      city: document.getElementById('addr-city').value,
      notes: document.getElementById('addr-notes').value
    });
    e.target.reset();
    showToast('Delivery address saved.');
    renderAddresses();
  });

  document.getElementById('addresses-grid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-addr-action]');
    if (!btn) return;
    if (btn.dataset.addrAction === 'default') {
      setDefaultAddress(btn.dataset.id);
      showToast('Default address updated.');
    } else if (btn.dataset.addrAction === 'delete') {
      deleteAddress(btn.dataset.id);
      showToast('Address deleted.');
    }
    renderAddresses();
  });

  // Wishlist actions
  document.getElementById('wishlist-grid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wish-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.wishAction === 'remove') {
      removeWishlistId(id);
      showToast('Removed from wishlist.');
    } else if (btn.dataset.wishAction === 'move-cart') {
      const product = PRODUCTS.find((p) => p.id === id);
      if (product) {
        const cart = getCart();
        const existing = cart.find((c) => c.id === id);
        if (existing) existing.qty += 1;
        else cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
        saveCart(cart);
        updateCartBadge(getCartItemCount());
        showToast(`Added "${product.name}" to your basket.`);
      }
    }
    renderWishlist();
  });

  // One-click Reorder
  document.getElementById('orders-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-reorder-id]');
    if (!btn) return;
    const order = getOrderHistory().find((o) => o.orderId === btn.dataset.reorderId);
    if (!order) return;

    const cart = getCart();
    order.items.forEach((item) => {
      const existing = cart.find((c) => c.id === item.id);
      if (existing) existing.qty += item.qty;
      else cart.push({ id: item.id, name: item.name, price: item.price, qty: item.qty });
    });
    saveCart(cart);
    updateCartBadge(getCartItemCount());
    showToast(`Items from #${order.orderId} added to your basket!`);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderAuthOrDashboard();
  renderFooter();
  bindEvents();
});