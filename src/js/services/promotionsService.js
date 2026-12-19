/**
 * Sky Basket – Promotions, Coupons, BOGO Deals & Loyalty Rewards Service
 * Uses LocalStorage in demo mode; migrates to Supabase tables in Phase 9.
 */
import { appPath } from '../utils/paths.js';

const ORDERS_KEY = 'sky_basket_orders';
const REDEEMED_POINTS_KEY = 'sky_basket_redeemed_points';

export const ACTIVE_COUPONS = [
  {
    code: 'FRESH15',
    title: '15% Off First Basket',
    description: 'Save 15% on your entire grocery subtotal with no minimum spend.',
    badge: 'Popular',
    expires: 'Dec 31, 2026'
  },
  {
    code: 'SAVE10',
    title: 'AED 10 Instant Discount',
    description: 'Get AED 10 off any order with a subtotal of AED 50 or more.',
    badge: 'Min. AED 50',
    expires: 'Dec 31, 2026'
  },
  {
    code: 'FREEDEL',
    title: 'Free Standard Delivery',
    description: 'Waives standard zone delivery charges on your next order.',
    badge: 'Free Shipping',
    expires: 'Dec 31, 2026'
  }
];

export const BOGO_DEALS = [
  {
    id: 'bogo-1',
    productId: 'sb-102',
    title: 'Fresh Strawberries Box',
    subtitle: 'Buy 1 Get 1 Free • 2 × 250g Punnets',
    price: 11.95,
    originalPrice: 23.9,
    image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'bogo-2',
    productId: 'sb-108',
    title: 'Cold-Pressed Orange Juice',
    subtitle: 'Buy 1 Get 1 Free • 2 × 1 Litre',
    price: 15.0,
    originalPrice: 30.0,
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'bogo-3',
    productId: 'sb-110',
    title: 'Belgian Dark Chocolate Bar',
    subtitle: 'Buy 1 Get 1 Free • 2 × 100g',
    price: 13.5,
    originalPrice: 27.0,
    image: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=600&q=80'
  }
];

export const SEASONAL_OFFERS = [
  {
    id: 'season-1',
    tag: 'Winter Harvest',
    title: 'Fresh Organic Produce Week',
    description: 'Enjoy up to 25% off farm-fresh avocados, leafy greens, and seasonal berries.',
    ctaLabel: 'Shop Produce',
    link: appPath('catalogue.html?category=fruits-vegetables')
  },
  {
    id: 'season-2',
    tag: 'Weekend Pantry',
    title: 'Stock Up & Save on Rice & Oils',
    description: 'Special pricing on Extra Virgin Olive Oil, Basmati Rice, and pantry staples.',
    ctaLabel: 'Explore Pantry',
    link: appPath('catalogue.html?category=rice-pasta')
  }
];

/**
 * Calculates earned loyalty points from past orders (10 points per AED 1).
 */
export function getLoyaltySummary() {
  let orders = [];
  try {
    orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
  } catch {
    orders = [];
  }

  const totalSpent = orders.reduce((sum, o) => sum + Number(o.totals?.total || 0), 0);
  const earnedPoints = Math.floor(totalSpent * 10);
  const redeemedPoints = Number(localStorage.getItem(REDEEMED_POINTS_KEY) || 0);
  const availablePoints = Math.max(0, earnedPoints - redeemedPoints);

  let tier = 'Fresh Starter';
  if (availablePoints >= 2000) tier = 'Gold Basket VIP';
  else if (availablePoints >= 500) tier = 'Green Member';

  return {
    orderCount: orders.length,
    totalSpent,
    earnedPoints,
    redeemedPoints,
    availablePoints,
    tier
  };
}

/**
 * Redeems 500 points for a demo coupon reminder.
 */
export function redeemLoyaltyReward(pointsCost = 500) {
  const summary = getLoyaltySummary();
  if (summary.availablePoints < pointsCost) {
    return {
      ok: false,
      message: `You need ${pointsCost - summary.availablePoints} more points to unlock this reward.`
    };
  }
  const nextRedeemed = summary.redeemedPoints + pointsCost;
  localStorage.setItem(REDEEMED_POINTS_KEY, String(nextRedeemed));
  return {
    ok: true,
    code: 'SAVE10',
    message: 'Redeemed 500 pts! Use code SAVE10 at checkout for AED 10 off.'
  };
}