import { CATEGORIES } from '../data/categories.js';
import { formatCurrency, showToast } from '../utils/formatters.js';
import {
  ORDER_STATUSES,
  isAdminLoggedIn,
  loginAdminDemo,
  logoutAdminDemo,
  getAdminProducts,
  upsertAdminProduct,
  deleteAdminProduct,
  getAdminOrders,
  updateOrderStatus,
  getStoreSettings,
  saveStoreSettings
} from '../services/adminService.js';

let activeSection = 'overview';

function toggleAuthScreen() {
  const loggedIn = isAdminLoggedIn();
  document.getElementById('admin-login-screen').hidden = loggedIn;
  document.getElementById('admin-shell').hidden = !loggedIn;
  if (loggedIn) {
    populateCategoryOptions();
    loadSettingsForm();
    renderAll();
  }
}

function populateCategoryOptions() {
  const select = document.getElementById('prod-category');
  if (!select) return;
  select.innerHTML = CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
}

function loadSettingsForm() {
  const s = getStoreSettings();
  document.getElementById('set-store-name').value = s.storeName;
  document.getElementById('set-currency').value = s.currency;
  document.getElementById('set-free-threshold').value = s.freeDeliveryThreshold;
  document.getElementById('set-delivery-fee').value = s.standardDeliveryFee;
}

function switchSection(section) {
  activeSection = section;
  document.querySelectorAll('.admin-nav-btn[data-section]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.section === section);
  });
  document.querySelectorAll('.admin-section-view').forEach((view) => {
    view.hidden = view.dataset.view !== section;
  });
  const titles = {
    overview: 'Sales Overview',
    products: 'Product & Inventory Management',
    orders: 'Order Management',
    settings: 'Website Settings'
  };
  document.getElementById('admin-page-title').textContent = titles[section] || 'Dashboard';
}

function renderAll() {
  const products = getAdminProducts();
  const orders = getAdminOrders();
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totals?.total || 0), 0);
  const lowStock = products.filter((p) => p.stock <= 20);

  // KPIs
  document.getElementById('kpi-revenue').textContent = formatCurrency(totalRevenue);
  document.getElementById('kpi-orders').textContent = String(orders.length);
  document.getElementById('kpi-products').textContent = String(products.length);
  document.getElementById('kpi-low-stock').textContent = String(lowStock.length);

  // Low stock alerts table
  const alertBody = document.getElementById('stock-alerts-tbody');
  if (lowStock.length === 0) {
    alertBody.innerHTML = `<tr><td colspan="4" style="color:var(--text-muted);">All products are well stocked.</td></tr>`;
  } else {
    alertBody.innerHTML = lowStock
      .map(
        (p) => `
        <tr>
          <td><strong>${p.name}</strong></td>
          <td>${p.categoryName}</td>
          <td>${p.stock}</td>
          <td><span class="badge ${p.stock === 0 ? 'badge-red' : 'badge-amber'}">${p.stock === 0 ? 'Out of Stock' : 'Low Stock'}</span></td>
        </tr>
      `
      )
      .join('');
  }

  // Products CRUD table
  const prodBody = document.getElementById('products-tbody');
  prodBody.innerHTML = products
    .map(
      (p) => `
      <tr>
        <td><strong>${p.name}</strong><div style="font-size:var(--text-xs);color:var(--text-muted);">${p.unit}</div></td>
        <td>${p.categoryName}</td>
        <td>${formatCurrency(p.price)}</td>
        <td>${p.stock}</td>
        <td style="display:flex;gap:0.4rem;">
          <button type="button" class="btn btn-secondary" data-edit-prod="${p.id}" style="padding:0.35rem 0.65rem;font-size:var(--text-xs);">Edit</button>
          <button type="button" class="btn btn-outline" data-del-prod="${p.id}" style="padding:0.35rem 0.65rem;font-size:var(--text-xs);color:var(--color-accent-red);">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');

  // Orders table
  const orderBody = document.getElementById('orders-tbody');
  if (orders.length === 0) {
    orderBody.innerHTML = `<tr><td colspan="5" style="color:var(--text-muted);">No orders placed yet.</td></tr>`;
  } else {
    orderBody.innerHTML = orders
      .map(
        (o) => `
        <tr>
          <td><strong>#${o.orderId}</strong><div style="font-size:var(--text-xs);color:var(--text-muted);">${new Date(o.createdAt).toLocaleDateString()}</div></td>
          <td>${o.customer?.name || 'Guest'}<div style="font-size:var(--text-xs);color:var(--text-muted);">${o.customer?.phone || ''}</div></td>
          <td>${o.items?.length || 0} items</td>
          <td><strong>${formatCurrency(o.totals?.total || 0)}</strong></td>
          <td>
            <select class="status-select" data-order-status="${o.orderId}">
              ${ORDER_STATUSES.map(
                (st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`
              ).join('')}
            </select>
          </td>
        </tr>
      `
      )
      .join('');
  }
}

function bindEvents() {
  // Login
  document.getElementById('admin-login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('admin-email').value.trim();
    const pass = document.getElementById('admin-password').value.trim();
    if (loginAdminDemo(email, pass)) {
      showToast('Signed in to Sky Basket Admin.');
      toggleAuthScreen();
    }
  });

  // Logout
  document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
    logoutAdminDemo();
    toggleAuthScreen();
  });

  // Sidebar navigation
  document.querySelectorAll('.admin-nav-btn[data-section]').forEach((btn) => {
    btn.addEventListener('click', () => switchSection(btn.dataset.section));
  });

  // Save/Update Product
  document.getElementById('product-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('prod-id').value;
    const categoryId = document.getElementById('prod-category').value;
    const categoryObj = CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[0];

    upsertAdminProduct({
      id: id || undefined,
      name: document.getElementById('prod-name').value.trim(),
      categoryId,
      categoryName: categoryObj.name,
      unit: document.getElementById('prod-unit').value.trim() || '1 Pack',
      price: Number(document.getElementById('prod-price').value),
      originalPrice: Number(document.getElementById('prod-price').value),
      stock: Number(document.getElementById('prod-stock').value)
    });

    e.target.reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('prod-submit-btn').textContent = 'Add Product';
    showToast(id ? 'Product updated.' : 'Product added.');
    renderAll();
  });

  // Edit/Delete Product
  document.getElementById('products-tbody')?.addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit-prod]');
    if (editBtn) {
      const p = getAdminProducts().find((item) => item.id === editBtn.dataset.editProd);
      if (!p) return;
      document.getElementById('prod-id').value = p.id;
      document.getElementById('prod-name').value = p.name;
      document.getElementById('prod-category').value = p.categoryId;
      document.getElementById('prod-unit').value = p.unit;
      document.getElementById('prod-price').value = p.price;
      document.getElementById('prod-stock').value = p.stock;
      document.getElementById('prod-submit-btn').textContent = 'Update Product';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const delBtn = e.target.closest('[data-del-prod]');
    if (delBtn) {
      deleteAdminProduct(delBtn.dataset.delProd);
      showToast('Product deleted.');
      renderAll();
    }
  });

  // Order status update
  document.getElementById('orders-tbody')?.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-order-status]');
    if (!sel) return;
    updateOrderStatus(sel.dataset.orderStatus, sel.value);
    showToast(`Order #${sel.dataset.orderStatus} set to "${sel.value}".`);
  });

  // Settings form
  document.getElementById('settings-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveStoreSettings({
      storeName: document.getElementById('set-store-name').value.trim(),
      currency: document.getElementById('set-currency').value.trim().toUpperCase(),
      freeDeliveryThreshold: Number(document.getElementById('set-free-threshold').value),
      standardDeliveryFee: Number(document.getElementById('set-delivery-fee').value)
    });
    showToast('Store settings saved.');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  toggleAuthScreen();
  bindEvents();
});