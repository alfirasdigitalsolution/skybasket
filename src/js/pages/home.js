import { CATEGORIES } from '../data/categories.js';
import { PRODUCTS, POPULAR_BRANDS } from '../data/products.js';
import { renderHeader, updateCartBadge } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { createProductCardHTML } from '../components/productCard.js';
import { showToast } from '../utils/formatters.js';
import { appPath } from '../utils/paths.js';

function renderCategories() {
  const grid = document.getElementById('categories-grid');
  if (!grid) return;

  grid.innerHTML = CATEGORIES.map(
    (cat) => `
      <a href="${appPath(`catalogue.html?category=${cat.id}`)}" class="category-tile" data-category="${cat.id}">
        <span class="category-icon" style="background-color:${cat.bg};" aria-hidden="true">${cat.icon}</span>
        <span class="category-name">${cat.name}</span>
      </a>
    `
  ).join('');
}

function renderProductSection(elementId, items) {
  const container = document.getElementById(elementId);
  if (!container) return;
  container.innerHTML = items.map(createProductCardHTML).join('');
}

function renderBrands() {
  const grid = document.getElementById('brands-grid');
  if (!grid) return;
  grid.innerHTML = POPULAR_BRANDS.map((brand) => `<div class="brand-card">${brand}</div>`).join('');
}

function bindProductActions() {
  document.body.addEventListener('click', (event) => {
    const addBtn = event.target.closest('[data-action="add-to-cart"]');
    if (addBtn) {
      const product = PRODUCTS.find((p) => p.id === addBtn.dataset.id);
      if (!product) return;

      if (product.stock <= 0) {
        showToast(`"${product.name}" is currently out of stock.`);
        return;
      }

      const cart = JSON.parse(localStorage.getItem('sky_basket_cart') || '[]');
      const existing = cart.find((item) => item.id === product.id);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
      }
      localStorage.setItem('sky_basket_cart', JSON.stringify(cart));
      const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
      updateCartBadge(totalItems);
      showToast(`Added "${product.name}" to your basket.`);
      return;
    }

    const wishBtn = event.target.closest('[data-action="wishlist"]');
    if (wishBtn) {
      const isSaved = wishBtn.textContent.trim() === '❤️';
      wishBtn.textContent = isSaved ? '🤍' : '❤️';
      showToast(isSaved ? 'Removed from wishlist.' : 'Saved to wishlist.');
    }
  });
}

function bindNewsletter() {
  const form = document.getElementById('newsletter-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('newsletter-email');
    const email = input.value.trim();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address.');
      return;
    }
    input.value = '';
    showToast('Subscribed! Check your inbox for Sky Basket offers.');
  });
}

function initHomePage() {
  renderHeader();
  renderCategories();
  renderProductSection(
    'featured-grid',
    PRODUCTS.filter((p) => p.tags.includes('featured'))
  );
  renderProductSection(
    'offers-grid',
    PRODUCTS.filter((p) => p.tags.includes('offer'))
  );
  renderProductSection(
    'bestsellers-grid',
    PRODUCTS.filter((p) => p.tags.includes('bestseller'))
  );
  renderProductSection(
    'new-arrivals-grid',
    PRODUCTS.filter((p) => p.tags.includes('new'))
  );
  renderBrands();
  renderFooter();
  bindProductActions();
  bindNewsletter();
}

document.addEventListener('DOMContentLoaded', initHomePage);