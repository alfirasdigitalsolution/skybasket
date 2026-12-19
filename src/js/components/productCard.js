import { formatCurrency, getDiscountPercent } from '../utils/formatters.js';

/**
 * Returns HTML markup for a single reusable product card.
 */
export function createProductCardHTML(product) {
  const discount = getDiscountPercent(product.price, product.originalPrice);

  return `
    <article class="product-card" data-product-id="${product.id}">
      <div class="product-media">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        ${
          discount > 0
            ? `<span class="badge badge-red product-badge">-${discount}%</span>`
            : product.tags.includes('new')
            ? `<span class="badge badge-green product-badge">New</span>`
            : ''
        }
        <button class="wishlist-btn" type="button" data-action="wishlist" data-id="${product.id}" aria-label="Save ${product.name} to wishlist">
          🤍
        </button>
      </div>

      <div class="product-body">
        <span class="product-category">${product.categoryName}</span>
        <h3 class="product-title">${product.name}</h3>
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
          <button class="btn btn-primary" type="button" data-action="add-to-cart" data-id="${product.id}" style="padding:0.5rem 0.9rem;">
            + Add
          </button>
        </div>
      </div>
    </article>
  `;
}