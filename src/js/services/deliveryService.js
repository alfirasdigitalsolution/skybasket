/**
 * Sky Basket – Delivery Scheduling, Zones & Slot Capacity Service
 * Enforces slot limits and prevents booking unavailable/past windows.
 * Uses LocalStorage in demo mode; migrates to Supabase tables in Phase 9.
 */

const SLOT_BOOKINGS_KEY = 'sky_basket_slot_bookings';

export const DELIVERY_ZONES = [
  { id: 'sharjah-central', name: 'Sharjah Central / Al Majaz / Al Khan', fee: 10, freeThreshold: 100 },
  { id: 'ajman-central', name: 'Ajman City / Al Nuaimiya / Corniche', fee: 12, freeThreshold: 120 },
  { id: 'dubai-north', name: 'Dubai North / Al Nahda / Deira', fee: 15, freeThreshold: 150 },
  { id: 'outer-areas', name: 'Outer Residential Zones', fee: 20, freeThreshold: 200 }
];

export const BASE_TIME_SLOTS = [
  { id: 'slot-09-11', label: '09:00 AM – 11:00 AM', startHour: 9, capacity: 5, extraFee: 0 },
  { id: 'slot-11-13', label: '11:00 AM – 01:00 PM', startHour: 11, capacity: 5, extraFee: 0 },
  { id: 'slot-14-16', label: '02:00 PM – 04:00 PM', startHour: 14, capacity: 4, extraFee: 0 },
  { id: 'slot-17-19', label: '05:00 PM – 07:00 PM', startHour: 17, capacity: 4, extraFee: 0 },
  { id: 'slot-19-21', label: '07:00 PM – 09:00 PM', startHour: 19, capacity: 3, extraFee: 5 }
];

export function getZoneById(zoneId) {
  return DELIVERY_ZONES.find((z) => z.id === zoneId) || DELIVERY_ZONES[0];
}

export function getSlotById(slotId) {
  return BASE_TIME_SLOTS.find((s) => s.id === slotId) || null;
}

function getBookingsMap() {
  try {
    return JSON.parse(localStorage.getItem(SLOT_BOOKINGS_KEY) || '{}');
  } catch {
    return {};
  }
}

export function getSlotBookingCount(dateIso, slotId) {
  const map = getBookingsMap();
  return Number(map[`${dateIso}__${slotId}`] || 0);
}

/**
 * Records a booking against a specific date + slot key so capacity updates live.
 */
export function reserveDeliverySlot(dateIso, slotId) {
  const map = getBookingsMap();
  const key = `${dateIso}__${slotId}`;
  map[key] = Number(map[key] || 0) + 1;
  localStorage.setItem(SLOT_BOOKINGS_KEY, JSON.stringify(map));
}

/**
 * Returns enriched time slots with remaining capacity and availability flags.
 */
export function getAvailableSlotsForDate(dateIso) {
  const now = new Date();
  const todayIso = now.toISOString().split('T')[0];
  const isToday = dateIso === todayIso;
  const currentHour = now.getHours();

  return BASE_TIME_SLOTS.map((slot) => {
    const booked = getSlotBookingCount(dateIso, slot.id);
    const remaining = Math.max(0, slot.capacity - booked);
    const isPast = isToday && currentHour >= slot.startHour;
    const isFull = remaining === 0;

    return {
      ...slot,
      booked,
      remaining,
      isPast,
      isFull,
      available: !isPast && !isFull
    };
  });
}

/**
 * Generates an array of ISO dates starting from today (default 7 days ahead).
 */
export function getSelectableDates(daysAhead = 7) {
  const list = [];
  const base = new Date();
  for (let i = 0; i < daysAhead; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    list.push({
      iso: d.toISOString().split('T')[0],
      label:
        i === 0
          ? 'Today (Same-Day)'
          : i === 1
          ? 'Tomorrow'
          : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    });
  }
  return list;
}