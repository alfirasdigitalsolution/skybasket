import { appPath } from '../utils/paths.js';

/**
 * Renders the reusable Sky Basket footer.
 */
export function renderFooter(targetId = 'site-footer') {
  const host = document.getElementById(targetId);
  if (!host) return;

  const year = new Date().getFullYear();
  host.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="${appPath('index.html')}" class="brand-logo" style="color:#fff;margin-bottom:0.75rem;">
              <span class="brand-logo-icon" aria-hidden="true">🛒</span>
              <span>Sky Basket</span>
            </a>
            <p style="font-size:0.875rem;color:var(--color-gray-400);max-width:300px;">
              Fresh groceries, farm produce, dairy, bakery, and everyday essentials delivered straight to your door.
            </p>
          </div>

          <div>
            <h4 class="footer-heading">Shop</h4>
            <ul class="footer-links">
              <li><a href="#categories">All Categories</a></li>
              <li><a href="#offers">Today's Offers</a></li>
              <li><a href="#bestsellers">Best Sellers</a></li>
              <li><a href="#new-arrivals">New Arrivals</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Customer Service</h4>
            <ul class="footer-links">
              <li><a href="#account">My Account</a></li>
              <li><a href="#delivery">Delivery Information</a></li>
              <li><a href="#faq">Help & FAQs</a></li>
              <li><a href="#contact">Contact Support</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Store Info</h4>
            <ul class="footer-links">
              <li>Same-day delivery slots</li>
              <li>Free delivery over AED 100</li>
              <li>support@skybasket.example</li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>© ${year} Sky Basket. All rights reserved.</span>
          <span>Secure Checkout • Cards • Apple Pay • Google Pay</span>
        </div>
      </div>
    </footer>
  `;
}