import { renderHeader, updateCartBadge } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { formatCurrency, showToast } from '../utils/formatters.js';
import { getCart, saveCart, getCartItemCount } from '../services/cartService.js';
import {
  ACTIVE_COUPONS,
  BOGO_DEALS,
  SEASONAL_OFFERS,
  getLoyaltySummary,
  redeemLoyaltyReward
} from '../services/promotionsService.js';

function renderLoyalty() {
  const summary = getLoyaltySummary();
  document.getElementById('loyalty-points').textContent = `${summary.availablePoints.toLocaleString()} pts`;
  document.getElementById('loyalty-tier').textContent = summary.tier;
  document.getElementById('loyalty-meta').textContent =
    `${summary.orderCount} orders • Total spent ${formatCurrency(summary.totalSpent)} (Earn 10 pts per AED 1)`;
}

function renderCoupons() {
  const grid = document.getElementById('coupons-grid');
  grid.innerHTML = ACTIVE_COUPONS.map(
    (c) => `
      <article class="coupon-ticket">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="badge badge-green">${c.badge}</span>
          <span style="font-size:var(--text-xs);color:var(--text-muted);">Expires ${c.expires}</span>
        </div>
        <h3 style="font-size:var(--text-lg);font-weight:800;">${c.title}</h3>
        <p style="font-size:var(--text-sm);color:var(--text-secondary);">${c.description}</p>
        <div class="coupon-code-box">
          <span class="coupon-code-text">${c.code}</span>
          <button type="button" class="btn btn-primary" data-copy-code="${c.code}" style="padding:0.4rem 0.85rem;">
            Copy
          </button>
        </div>
      </article>
    `
  ).join('');
}

function renderBogo() {
  const grid = document.getElementById('bogo-grid');
  grid.innerHTML = BOGO_DEALS.map(
    (deal) => `
      <article class="product-card">
        <div class="product-media">
          <img src="${deal.image}" alt="${deal.title}" loading="lazy" />
          <span class="badge badge-red product-badge">BOGO Free</span>
        </div>
        <div class="product-body">
          <span class="product-category">Bundle Offer</span>
          <h3 class="product-title">${deal.title}</h3>
          <span class="product-unit">${deal.subtitle}</span>
          <div class="product-footer" style="margin-top:auto;">
            <div class="price-block">
              <span class="price-current">${formatCurrency(deal.price)}</span>
              <span class="price-original">${formatCurrency(deal.originalPrice)}</span>
            </div>
            <button type="button" class="btn btn-primary" data-bogo-id="${deal.id}" style="padding:0.5rem 0.9rem;">
              + Add Bundle
            </button>
          </div>
        </div>
      </article>
    `
  ).join('');
}

function renderSeasonal() {
  const grid = document.getElementById('seasonal-grid');
  grid.innerHTML = SEASONAL_OFFERS.map(
    (s) => `
      <div class="seasonal-card">
        <span class="badge badge-amber" style="width:fit-content;">${s.tag}</span>
        <h3 style="font-size:var(--text-2xl);font-weight:800;">${s.title}</h3>
        <p style="font-size:var(--text-sm);color:var(--text-secondary);">${s.description}</p>
        <a href="${s.link}" class="btn btn-primary" style="width:fit-content;margin-top:0.5rem;">${s.ctaLabel}</a>
      </div>
    `
  ).join('');
}

function bindEvents() {
  // Copy coupon code
  document.getElementById('coupons-grid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy-code]');
    if (!btn) return;
    const code = btn.dataset.copyCode;
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`Copied coupon "${code}"! Apply it in Cart & Checkout.`);
  });

  // Add BOGO deal to cart
  document.getElementById('bogo-grid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bogo-id]');
    if (!btn) return;
    const deal = BOGO_DEALS.find((d) => d.id === btn.dataset.bogoId);
    if (!deal) return;

    const cart = getCart();
    const existing = cart.find((c) => c.id === deal.productId);
    if (existing) existing.qty += 2;
    else cart.push({ id: deal.productId, name: deal.title, price: deal.price / 2, qty: 2 });
    saveCart(cart);
    updateCartBadge(getCartItemCount());
    showToast(`Added BOGO bundle: 2× ${deal.title}`);
  });

  // Redeem loyalty points
  document.getElementById('redeem-points-btn')?.addEventListener('click', () => {
    const result = redeemLoyaltyReward(500);
    showToast(result.message);
    if (result.ok) renderLoyalty();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderLoyalty();
  renderCoupons();
  renderBogo();
  renderSeasonal();
  renderFooter();
  bindEvents();
});