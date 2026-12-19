import { renderHeader, updateCartBadge } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { formatCurrency, showToast } from '../utils/formatters.js';
import { getCurrentUser } from '../services/accountService.js';
import {
  getHydratedCart,
  getCartItemCount,
  updateCartItemQty,
  removeCartItem,
  clearCart,
  validateCoupon,
  calculateTotals,
  saveDemoOrder
} from '../services/cartService.js';
import {
  DELIVERY_ZONES,
  getZoneById,
  getSlotById,
  getSelectableDates,
  getAvailableSlotsForDate,
  reserveDeliverySlot
} from '../services/deliveryService.js';

let activeCoupon = null;
let selectedZoneId = DELIVERY_ZONES[0].id;
let deliveryMode = 'same-day';
let selectedDateIso = '';
let selectedSlotId = null;

function initDeliveryControls() {
  const zoneSelect = document.getElementById('delivery-zone');
  const dateSelect = document.getElementById('delivery-date');
  if (!zoneSelect || !dateSelect) return;

  zoneSelect.innerHTML = DELIVERY_ZONES.map(
    (z) => `<option value="${z.id}">${z.name} (+${formatCurrency(z.fee)}, Free over ${formatCurrency(z.freeThreshold)})</option>`
  ).join('');
  zoneSelect.value = selectedZoneId;

  const dates = getSelectableDates(7);
  dateSelect.innerHTML = dates.map((d) => `<option value="${d.iso}">${d.label}</option>`).join('');
  selectedDateIso = dates[0].iso;
  dateSelect.value = selectedDateIso;

  renderSlotsGrid();
}

function renderSlotsGrid() {
  const grid = document.getElementById('delivery-slots-grid');
  if (!grid) return;

  const slots = getAvailableSlotsForDate(selectedDateIso);

  // Auto-select first available slot if current selection is unavailable
  const currentIsValid = slots.some((s) => s.id === selectedSlotId && s.available);
  if (!currentIsValid) {
    const firstAvailable = slots.find((s) => s.available);
    selectedSlotId = firstAvailable ? firstAvailable.id : null;
  }

  grid.innerHTML = slots
    .map((slot) => {
      const isSelected = slot.id === selectedSlotId && slot.available;
      const statusText = slot.isPast
        ? 'Closed (Past)'
        : slot.isFull
        ? 'Slot Full'
        : `${slot.remaining} left${slot.extraFee > 0 ? ` • +${formatCurrency(slot.extraFee)} evening` : ''}`;

      return `
        <button
          type="button"
          class="slot-card ${isSelected ? 'selected' : ''}"
          data-slot-id="${slot.id}"
          ${!slot.available ? 'disabled' : ''}
        >
          <span class="slot-time">${slot.label}</span>
          <span class="slot-meta">${statusText}</span>
        </button>
      `;
    })
    .join('');
}

function getComputedTotals(items) {
  const base = calculateTotals(items, activeCoupon);
  const zone = getZoneById(selectedZoneId);
  const slot = selectedSlotId ? getSlotById(selectedSlotId) : null;

  const freeByZone = base.subtotal >= zone.freeThreshold;
  const freeByCoupon = activeCoupon && activeCoupon.type === 'free_delivery';
  const qualifiesFree = base.subtotal === 0 || freeByZone || freeByCoupon;
  const slotExtra = slot ? slot.extraFee : 0;
  const deliveryFee = qualifiesFree ? slotExtra : zone.fee + slotExtra;

  const remaining = Math.max(0, zone.freeThreshold - base.subtotal);
  const afterDiscount = Math.max(0, base.subtotal - base.discount);

  return {
    ...base,
    deliveryFee,
    total: afterDiscount + deliveryFee,
    qualifiesFreeDelivery: qualifiesFree,
    remainingForFreeDelivery: remaining,
    progressPercent: Math.min(100, (base.subtotal / zone.freeThreshold) * 100),
    zoneName: zone.name,
    slotExtra
  };
}

function renderCartPage() {
  const items = getHydratedCart();
  const emptyView = document.getElementById('cart-empty-view');
  const mainView = document.getElementById('cart-main-view');
  const confirmationView = document.getElementById('order-confirmation-view');

  updateCartBadge(getCartItemCount());

  if (confirmationView && !confirmationView.hidden) {
    emptyView.hidden = true;
    mainView.hidden = true;
    return;
  }

  if (items.length === 0) {
    emptyView.hidden = false;
    mainView.hidden = true;
    return;
  }

  emptyView.hidden = true;
  mainView.hidden = false;

  const totals = getComputedTotals(items);

  // Free delivery meter
  const meterText = document.getElementById('delivery-meter-text');
  const meterFill = document.getElementById('delivery-meter-fill');
  if (totals.qualifiesFreeDelivery) {
    meterText.textContent = `🎉 You unlocked FREE base delivery for ${totals.zoneName}!`;
  } else {
    meterText.textContent = `Add ${formatCurrency(totals.remainingForFreeDelivery)} more for FREE delivery in ${totals.zoneName}`;
  }
  meterFill.style.width = `${totals.progressPercent}%`;

  // Cart item rows
  const itemsContainer = document.getElementById('cart-items-list');
  itemsContainer.innerHTML = items
    .map(
      (item) => `
      <div class="cart-item-row" data-id="${item.id}">
        <img class="cart-item-img" src="${item.image}" alt="${item.name}" />
        <div class="cart-item-meta">
          <h3>${item.name}</h3>
          <div class="cart-item-unit">${item.unit} • ${formatCurrency(item.price)} each</div>
          <div class="cart-item-price">${formatCurrency(item.lineTotal)}</div>
        </div>
        <div class="cart-item-actions">
          <div class="qty-picker">
            <button type="button" data-action="dec" data-id="${item.id}" aria-label="Decrease quantity">-</button>
            <input type="text" value="${item.qty}" readonly aria-label="Quantity" />
            <button type="button" data-action="inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="remove-btn" data-action="remove" data-id="${item.id}">Remove</button>
        </div>
      </div>
    `
    )
    .join('');

  // Order Summary
  document.getElementById('summary-subtotal').textContent = formatCurrency(totals.subtotal);
  document.getElementById('summary-delivery-label').textContent =
    totals.slotExtra > 0 ? 'Delivery + Evening Slot' : 'Delivery Fee';
  document.getElementById('summary-delivery').textContent =
    totals.deliveryFee === 0 ? 'FREE' : formatCurrency(totals.deliveryFee);

  const discountRow = document.getElementById('summary-discount-row');
  if (totals.discount > 0) {
    discountRow.hidden = false;
    document.getElementById('summary-discount').textContent = `-${formatCurrency(totals.discount)}`;
  } else {
    discountRow.hidden = true;
  }

  document.getElementById('summary-total').textContent = formatCurrency(totals.total);

  // Active coupon chip
  const couponChip = document.getElementById('applied-coupon-chip');
  if (activeCoupon) {
    couponChip.hidden = false;
    document.getElementById('applied-coupon-label').textContent = `${activeCoupon.code} (${activeCoupon.label})`;
  } else {
    couponChip.hidden = true;
  }
}

function bindEvents() {
  // Cart quantity & remove actions
  document.getElementById('cart-items-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const items = getHydratedCart();
    const current = items.find((i) => i.id === id);
    if (!current) return;

    if (btn.dataset.action === 'inc') {
      const res = updateCartItemQty(id, current.qty + 1);
      if (!res.ok) showToast(res.message);
    } else if (btn.dataset.action === 'dec') {
      updateCartItemQty(id, current.qty - 1);
    } else if (btn.dataset.action === 'remove') {
      removeCartItem(id);
      showToast(`Removed "${current.name}" from basket.`);
    }
    renderCartPage();
  });

  // Delivery Zone change
  document.getElementById('delivery-zone')?.addEventListener('change', (e) => {
    selectedZoneId = e.target.value;
    renderCartPage();
  });

  // Same-Day vs Scheduled toggle
  document.getElementById('mode-same-day')?.addEventListener('click', () => {
    deliveryMode = 'same-day';
    document.getElementById('mode-same-day').classList.add('active');
    document.getElementById('mode-scheduled').classList.remove('active');
    const dates = getSelectableDates(7);
    selectedDateIso = dates[0].iso;
    document.getElementById('delivery-date').value = selectedDateIso;
    renderSlotsGrid();
    renderCartPage();
  });

  document.getElementById('mode-scheduled')?.addEventListener('click', () => {
    deliveryMode = 'scheduled';
    document.getElementById('mode-scheduled').classList.add('active');
    document.getElementById('mode-same-day').classList.remove('active');
    const dates = getSelectableDates(7);
    if (selectedDateIso === dates[0].iso && dates[1]) {
      selectedDateIso = dates[1].iso;
      document.getElementById('delivery-date').value = selectedDateIso;
    }
    renderSlotsGrid();
    renderCartPage();
  });

  // Date change
  document.getElementById('delivery-date')?.addEventListener('change', (e) => {
    selectedDateIso = e.target.value;
    renderSlotsGrid();
    renderCartPage();
  });

  // Slot card selection
  document.getElementById('delivery-slots-grid')?.addEventListener('click', (e) => {
    const card = e.target.closest('.slot-card');
    if (!card || card.disabled) return;
    selectedSlotId = card.dataset.slotId;
    renderSlotsGrid();
    renderCartPage();
  });

  // Coupon form
  document.getElementById('coupon-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('coupon-input');
    const items = getHydratedCart();
    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const result = validateCoupon(input.value, subtotal);

    if (!result.valid) {
      showToast(result.message);
      return;
    }

    activeCoupon = result.coupon;
    input.value = '';
    showToast(result.message);
    renderCartPage();
  });

  document.getElementById('remove-coupon-btn')?.addEventListener('click', () => {
    activeCoupon = null;
    showToast('Coupon removed.');
    renderCartPage();
  });

  // Checkout submit
  document.getElementById('checkout-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const items = getHydratedCart();
    if (items.length === 0) {
      showToast('Your basket is empty.');
      return;
    }

    if (!selectedSlotId) {
      showToast('Please select an available delivery time slot.');
      return;
    }

    const name = document.getElementById('cust-name').value.trim();
    const phone = document.getElementById('cust-phone').value.trim();
    const email = document.getElementById('cust-email').value.trim();
    const address = document.getElementById('cust-address').value.trim();
    const instructions = document.getElementById('delivery-instructions').value.trim();
    const paymentMethod =
      document.querySelector('input[name="paymentMethod"]:checked')?.value || 'card';

    if (!name || !phone || !address) {
      showToast('Please complete all required delivery fields.');
      return;
    }

    const zone = getZoneById(selectedZoneId);
    const slot = getSlotById(selectedSlotId);
    const totals = getComputedTotals(items);
    const orderId = `SB-${Date.now().toString().slice(-6)}`;
    reserveDeliverySlot(selectedDateIso, selectedSlotId);

    const orderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      status: 'Pending Payment Verification',
      customer: { name, phone, email, address },
      delivery: {
        mode: deliveryMode,
        zone: zone.name,
        date: selectedDateIso,
        slot: slot.label,
        instructions
      },
      paymentMethod,
      items: items.map(({ id, name: itemName, price, qty }) => ({ id, name: itemName, price, qty })),
      coupon: activeCoupon ? activeCoupon.code : null,
      totals
    };

    saveDemoOrder(orderRecord);
    clearCart();
    activeCoupon = null;

    document.getElementById('conf-order-id').textContent = orderId;
    document.getElementById('conf-status').textContent = orderRecord.status;
    document.getElementById('conf-delivery').textContent = `${selectedDateIso} • ${slot.label}`;
    document.getElementById('conf-zone').textContent = zone.name;
    document.getElementById('conf-total').textContent = formatCurrency(totals.total);
    document.getElementById('conf-payment-note').textContent =
      'No real payment was charged. Connect a live payment gateway provider in production before confirming paid orders.';

    document.getElementById('order-confirmation-view').hidden = false;
    renderCartPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  const user = getCurrentUser();
  if (user) {
    document.getElementById('cust-name').value = user.name || '';
    document.getElementById('cust-phone').value = user.phone || '';
    document.getElementById('cust-email').value = user.email || '';
    document.getElementById('cust-address').value = user.address || '';
  }
  initDeliveryControls();
  renderCartPage();
  renderFooter();
  bindEvents();
});