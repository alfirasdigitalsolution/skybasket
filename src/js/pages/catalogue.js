import { CATEGORIES } from '../data/categories.js';
import { PRODUCTS } from '../data/products.js';
import { renderHeader, updateCartBadge } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { formatCurrency, getDiscountPercent, showToast } from '../utils/formatters.js';

const state = {
  category: 'all',
  tag: 'all',
  search: '',
  maxPrice: 60,
  inStockOnly: false,
  sort: 'popular'
};

let activeModalProduct = null;

function readInitialQueryParams() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('category')) state.category = params.get('category');
  if (params.get('filter')) state.tag = params.get('filter');
  if (params.get('q')) state.search = params.get('q');
}

function renderCategoryFilters() {
  const container = document.getElementById('category-filter-list');
  if (!container) return;

  const allBtn = `
    <button type="button" class="category-filter-item ${state.category === 'all' ? 'active' : ''}" data-cat="all">
      <span>🛒 All Categories</span>
      <span>${PRODUCTS.length}</span>
    </button>
  `;

  const items = CATEGORIES.map((cat) => {
    const count = PRODUCTS.filter((p) => p.categoryId === cat.id).length;
    return `
      <button type="button" class="category-filter-item ${state.category === cat.id ? 'active' : ''}" data-cat="${cat.id}">
        <span>${cat.icon} ${cat.name}</span>
        <span>${count}</span>
      </button>
    `;
  }).join('');

  container.innerHTML = allBtn + items;
}

function getFilteredProducts() {
  let list = [...PRODUCTS];

  if (state.category !== 'all') {
    list = list.filter((p) => p.categoryId === state.category);
  }
  if (state.tag !== 'all') {
    list = list.filter((p) => p.tags.includes(state.tag));
  }
  if (state.search.trim()) {
    const q = state.search.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
    );
  }
  list = list.filter((p) => p.price <= state.maxPrice);

  if (state.inStockOnly) {
    list = list.filter((p) => p.stock > 0);
  }

  switch (state.sort) {
    case 'price-asc':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      list.sort((a, b) => b.rating - a.rating);
      break;
    case 'discount':
      list.sort(
        (a, b) =>
          getDiscountPercent(b.price, b.originalPrice) -
          getDiscountPercent(a.price, a.originalPrice)
      );
      break;
    default:
      list.sort((a, b) => b.reviews - a.reviews);
  }

  return list;
}

function renderProducts() {
  const grid = document.getElementById('catalogue-products-grid');
  const meta = document.getElementById('results-meta');
  if (!grid || !meta) return;

  const filtered = getFilteredProducts();
  meta.textContent = `Showing ${filtered.length} of ${PRODUCTS.length} products`;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <p style="font-size:2rem;margin-bottom:0.5rem;">🥬</p>
        <h3 style="font-size:1.15rem;font-weight:700;margin-bottom:0.35rem;">No products match your filters</h3>
        <p style="font-size:0.875rem;color:var(--text-secondary);margin-bottom:1rem;">
          Try clearing your search or expanding the price range.
        </p>
        <button type="button" class="btn btn-primary" id="empty-reset-btn">Reset All Filters</button>
      </div>
    `;
    document.getElementById('empty-reset-btn')?.addEventListener('click', resetFilters);
    return;
  }

  grid.innerHTML = filtered
    .map((product) => {
      const discount = getDiscountPercent(product.price, product.originalPrice);
      const outOfStock = product.stock <= 0;

      return `
        <article class="product-card" data-product-id="${product.id}">
          <div class="product-media" style="cursor:pointer;" data-action="view-details" data-id="${product.id}">
            <img src="${product.image}" alt="${product.name}" loading="lazy" />
            ${
              outOfStock
                ? `<span class="badge stock-tag-out product-badge">Out of Stock</span>`
                : discount > 0
                ? `<span class="badge badge-red product-badge">-${discount}%</span>`
                : product.tags.includes('new')
                ? `<span class="badge badge-green product-badge">New</span>`
                : ''
            }
          </div>

          <div class="product-body">
            <span class="product-category">${product.categoryName}</span>
            <h3 class="product-title" style="cursor:pointer;" data-action="view-details" data-id="${product.id}">
              ${product.name}
            </h3>
            <span class="product-unit">${product.unit}</span>
            <div class="product-rating">★ ${product.rating.toFixed(1)} <span>(${product.reviews})</span></div>

            <div class="product-footer">
              <div class="price-block">
                <span class="price-current">${formatCurrency(product.price)}</span>
                ${
                  discount > 0
                    ? `<span class="price-original">${formatCurrency(product.originalPrice)}</span>`
                    : ''
                }
              </div>
              <button
                class="btn ${outOfStock ? 'btn-outline' : 'btn-primary'}"
                type="button"
                data-action="add-to-cart"
                data-id="${product.id}"
                ${outOfStock ? 'disabled' : ''}
                style="padding:0.5rem 0.9rem;"
              >
                ${outOfStock ? 'Sold Out' : '+ Add'}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function addToCart(product, quantity = 1) {
  if (!product || product.stock <= 0) {
    showToast('This product is currently out of stock.');
    return;
  }

  const cart = JSON.parse(localStorage.getItem('sky_basket_cart') || '[]');
  const existing = cart.find((item) => item.id === product.id);
  const nextQty = existing ? existing.qty + quantity : quantity;

  if (nextQty > product.stock) {
    showToast(`Only ${product.stock} available in stock.`);
    return;
  }

  if (existing) {
    existing.qty = nextQty;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: quantity });
  }

  localStorage.setItem('sky_basket_cart', JSON.stringify(cart));
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  updateCartBadge(totalItems);
  showToast(`Added ${quantity} × "${product.name}" to your basket.`);
}

function openProductModal(product) {
  activeModalProduct = product;
  const backdrop = document.getElementById('product-modal-backdrop');
  if (!backdrop) return;

  document.getElementById('modal-img').src = product.image;
  document.getElementById('modal-img').alt = product.name;
  document.getElementById('modal-category').textContent = product.categoryName;
  document.getElementById('modal-title').textContent = product.name;
  document.getElementById('modal-unit').textContent = product.unit;
  document.getElementById('modal-desc').textContent =
    product.description || 'Fresh quality grocery item selected by Sky Basket.';
  document.getElementById('modal-price').textContent = formatCurrency(product.price);
  document.getElementById('modal-stock').textContent =
    product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock';
  document.getElementById('modal-stock').className =
    product.stock > 0 ? 'badge badge-green' : 'badge stock-tag-out';

  const qtyInput = document.getElementById('modal-qty');
  qtyInput.value = '1';
  qtyInput.max = String(Math.max(1, product.stock));

  const addBtn = document.getElementById('modal-add-btn');
  addBtn.disabled = product.stock <= 0;
  addBtn.textContent = product.stock > 0 ? 'Add to Basket' : 'Out of Stock';

  backdrop.classList.add('open');
}

function closeProductModal() {
  document.getElementById('product-modal-backdrop')?.classList.remove('open');
  activeModalProduct = null;
}

function resetFilters() {
  state.category = 'all';
  state.tag = 'all';
  state.search = '';
  state.maxPrice = 60;
  state.inStockOnly = false;
  state.sort = 'popular';

  document.getElementById('catalogue-search').value = '';
  document.getElementById('price-range').value = '60';
  document.getElementById('price-range-value').textContent = 'AED 60';
  document.getElementById('in-stock-only').checked = false;
  document.getElementById('catalogue-sort').value = 'popular';

  renderCategoryFilters();
  renderProducts();
}

function bindEvents() {
  // Category filter clicks
  document.getElementById('category-filter-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.dataset.cat;
    state.tag = 'all';
    renderCategoryFilters();
    renderProducts();
  });

  // Live search
  document.getElementById('catalogue-search')?.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderProducts();
  });

  // Price slider
  document.getElementById('price-range')?.addEventListener('input', (e) => {
    state.maxPrice = Number(e.target.value);
    document.getElementById('price-range-value').textContent = `AED ${state.maxPrice}`;
    renderProducts();
  });

  // In-stock checkbox
  document.getElementById('in-stock-only')?.addEventListener('change', (e) => {
    state.inStockOnly = e.target.checked;
    renderProducts();
  });

  // Sort dropdown
  document.getElementById('catalogue-sort')?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderProducts();
  });

  // Reset button
  document.getElementById('reset-filters-btn')?.addEventListener('click', resetFilters);

  // Product card clicks (add to cart / open details)
  document.getElementById('catalogue-products-grid')?.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-action="add-to-cart"]');
    if (addBtn) {
      const product = PRODUCTS.find((p) => p.id === addBtn.dataset.id);
      addToCart(product, 1);
      return;
    }
    const detailTrigger = e.target.closest('[data-action="view-details"]');
    if (detailTrigger) {
      const product = PRODUCTS.find((p) => p.id === detailTrigger.dataset.id);
      if (product) openProductModal(product);
    }
  });

  // Modal controls
  document.getElementById('modal-close-btn')?.addEventListener('click', closeProductModal);
  document.getElementById('product-modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'product-modal-backdrop') closeProductModal();
  });

  document.getElementById('modal-qty-dec')?.addEventListener('click', () => {
    const input = document.getElementById('modal-qty');
    input.value = String(Math.max(1, Number(input.value) - 1));
  });

  document.getElementById('modal-qty-inc')?.addEventListener('click', () => {
    if (!activeModalProduct) return;
    const input = document.getElementById('modal-qty');
    input.value = String(Math.min(activeModalProduct.stock, Number(input.value) + 1));
  });

  document.getElementById('modal-add-btn')?.addEventListener('click', () => {
    if (!activeModalProduct) return;
    const qty = Math.max(1, Number(document.getElementById('modal-qty').value) || 1);
    addToCart(activeModalProduct, qty);
    closeProductModal();
  });
}

function initCataloguePage() {
  renderHeader();
  readInitialQueryParams();

  if (state.search) {
    const searchInput = document.getElementById('catalogue-search');
    if (searchInput) searchInput.value = state.search;
  }

  renderCategoryFilters();
  renderProducts();
  renderFooter();
  bindEvents();
}

document.addEventListener('DOMContentLoaded', initCataloguePage);