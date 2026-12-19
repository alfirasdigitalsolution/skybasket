import { APP_CONFIG } from '../config/env.js';

/**
 * Formats a numeric price using the configured store currency.
 */
export function formatCurrency(amount) {
  return `${APP_CONFIG.currency} ${Number(amount).toFixed(2)}`;
}

/**
 * Calculates discount percentage when originalPrice > price.
 */
export function getDiscountPercent(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

/**
 * Displays a temporary toast message in the bottom-right corner.
 */
export function showToast(message) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2800);
}