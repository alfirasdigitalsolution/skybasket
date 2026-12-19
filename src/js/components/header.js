import { showToast } from '../utils/formatters.js';
import { appPath } from '../utils/paths.js';

/**
 * Renders the reusable Sky Basket header, announcement bar, and mobile drawer.
 */
export function renderHeader(targetId = 'site-header') {
  const host = document.getElementById(targetId);
  if (!host) return;

  const demoCartCount = getDemoCartCount();
  const path = window.location.pathname;
  const isCatalogue = path.includes('catalogue.html');
  const isCart = path.includes('cart.html');
  const isAccount =
    path.includes('account.html') ||
    path.includes('login.html') ||
    path.includes('create-account.html');
  const isPromos = path.includes('promotions.html');

  host.innerHTML = `
    <div class="announcement-bar">
      <div class="container">
        <span>🚚 Free same-day delivery on orders over <strong>AED 100</strong></span>
        <span>Use code <strong>FRESH15</strong> for 15% off your first basket</span>
      </div>
    </div>

    <header class="site-header">
      <div class="container header-main">
        <div style="display:flex;align-items:center;gap:0.5rem;">
          <button class="icon-btn mobile-menu-btn" id="open-mobile-menu" type="button" aria-label="Open menu">
            ☰
          </button>
          <a href="${appPath('index.html')}" class="brand-logo" aria-label="Sky Basket Home">
            <span class="brand-logo-icon" aria-hidden="true">🛒</span>
            <span>Sky Basket</span>
          </a>
        </div>

        <form class="header-search" id="header-search-form" role="search">
          <input
            type="search"
            id="header-search-input"
            placeholder="Search fresh fruits, dairy, bakery, snacks..."
            aria-label="Search products"
          />
          <button type="submit" aria-label="Submit search">🔍</button>
        </form>

        <div class="header-actions">
          <a href="${appPath('login.html')}" class="icon-btn header-login-link" id="header-account-btn" aria-label="Log in">
            <span>👤</span>
            <span class="header-login-label">Log in</span>
          </a>
          <a href="${appPath('cart.html')}" class="icon-btn" id="header-cart-btn" aria-label="Shopping Cart">
            <span>🧺</span>
            <span class="hide-mobile">Cart</span>
            <span class="cart-count-badge" id="header-cart-count">${demoCartCount}</span>
          </a>
        </div>
      </div>

      <nav class="nav-bar" aria-label="Primary navigation">
        <div class="container">
          <ul class="nav-links">
            <li><a href="${appPath('index.html')}" class="${!isCatalogue && !isCart && !isAccount && !isPromos ? 'active' : ''}">Home</a></li>
            <li><a href="${appPath('catalogue.html')}" class="${isCatalogue ? 'active' : ''}">Catalogue</a></li>
            <li><a href="${appPath('promotions.html')}" class="${isPromos ? 'active' : ''}">Offers & Rewards</a></li>
            <li><a href="${appPath('catalogue.html?filter=bestseller')}">Best Sellers</a></li>
            <li><a href="${appPath('catalogue.html?filter=new')}">New Arrivals</a></li>
            <li><a href="${appPath('cart.html')}" class="${isCart ? 'active' : ''}">Cart & Checkout</a></li>
            <li><a href="${appPath('account.html')}" class="${path.includes('account.html') ? 'active' : ''}">My Account</a></li>
          </ul>
        </div>
      </nav>
    </header>

    <div class="mobile-drawer-overlay" id="mobile-drawer-overlay"></div>
    <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile menu">
      <div class="mobile-drawer-header">
        <span class="brand-logo">
          <span class="brand-logo-icon" style="width:32px;height:32px;font-size:1rem;">🛒</span>
          <span>Sky Basket</span>
        </span>
        <button class="icon-btn" id="close-mobile-menu" type="button" aria-label="Close menu">✕</button>
      </div>
      <ul class="mobile-nav-list">
        <li><a href="${appPath('index.html')}">Home</a></li>
        <li><a href="${appPath('catalogue.html')}">Full Catalogue</a></li>
        <li><a href="${appPath('promotions.html')}">Offers & Rewards</a></li>
        <li><a href="${appPath('cart.html')}">Cart & Checkout</a></li>
        <li><a href="${appPath('login.html')}">Log in</a></li>
        <li><a href="${appPath('account.html')}">My Account</a></li>
      </ul>
    </aside>
  `;

  const drawer = document.getElementById('mobile-drawer');
  const overlay = document.getElementById('mobile-drawer-overlay');
  const toggleDrawer = (open) => {
    drawer.classList.toggle('open', open);
    overlay.classList.toggle('open', open);
  };

  document.getElementById('open-mobile-menu')?.addEventListener('click', () => toggleDrawer(true));
  document.getElementById('close-mobile-menu')?.addEventListener('click', () => toggleDrawer(false));
  overlay?.addEventListener('click', () => toggleDrawer(false));
  drawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => toggleDrawer(false));
  });

  document.getElementById('header-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = document.getElementById('header-search-input').value.trim();
    if (!query) {
      showToast('Enter a product name to search.');
      return;
    }
    window.location.href = appPath(`catalogue.html?q=${encodeURIComponent(query)}`);
  });
}

function getDemoCartCount() {
  try {
    const cart = JSON.parse(localStorage.getItem('sky_basket_cart') || '[]');
    return cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  } catch {
    return 0;
  }
}

export function updateCartBadge(count) {
  const badge = document.getElementById('header-cart-count');
  if (badge) badge.textContent = String(count);
}