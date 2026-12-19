/**
 * Sky Basket – Complete Sample Product Catalogue (All 14 Categories)
 * Prices in AED (matches APP_CONFIG.currency).
 */
export const PRODUCTS = [
  // 1. Fruits & Vegetables
  {
    id: 'sb-101',
    name: 'Organic Hass Avocados',
    categoryId: 'fruits-vegetables',
    categoryName: 'Fruits & Vegetables',
    unit: '500g Pack (3-4 pcs)',
    price: 14.5,
    originalPrice: 19.0,
    rating: 4.8,
    reviews: 124,
    stock: 42,
    description: 'Creamy, nutrient-rich organic Hass avocados sourced fresh for salads, toast, and guacamole.',
    tags: ['featured', 'offer', 'bestseller'],
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'sb-102',
    name: 'Fresh Strawberries Box',
    categoryId: 'fruits-vegetables',
    categoryName: 'Fruits & Vegetables',
    unit: '250g Punnet',
    price: 11.95,
    originalPrice: 15.5,
    rating: 4.9,
    reviews: 98,
    stock: 30,
    description: 'Sweet, handpicked red strawberries ideal for smoothies, desserts, and healthy snacking.',
    tags: ['featured', 'offer'],
    image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=600&q=80'
  },

  // 2. Meat & Poultry
  {
    id: 'sb-104',
    name: 'Free-Range Chicken Breast',
    categoryId: 'meat-poultry',
    categoryName: 'Meat & Poultry',
    unit: '500g Skinless',
    price: 21.0,
    originalPrice: 24.5,
    rating: 4.6,
    reviews: 142,
    stock: 28,
    description: 'Lean, tender free-range chicken breast fillets trimmed and ready for grilling or roasting.',
    tags: ['bestseller'],
    image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=600&q=80'
  },

  // 3. Fish & Seafood
  {
    id: 'sb-103',
    name: 'Atlantic Salmon Fillet',
    categoryId: 'fish-seafood',
    categoryName: 'Fish & Seafood',
    unit: '400g Fresh Cut',
    price: 42.0,
    originalPrice: 49.0,
    rating: 4.7,
    reviews: 76,
    stock: 15,
    description: 'Omega-3 rich Atlantic salmon fillet with crisp skin, chilled daily for maximum freshness.',
    tags: ['featured', 'bestseller'],
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80'
  },

  // 4. Dairy & Eggs
  {
    id: 'sb-106',
    name: 'Farm Fresh Whole Milk',
    categoryId: 'dairy-eggs',
    categoryName: 'Dairy & Eggs',
    unit: '2 Litres Bottle',
    price: 12.5,
    originalPrice: 14.0,
    rating: 4.8,
    reviews: 210,
    stock: 60,
    description: 'Creamy pasteurized full-cream milk delivered cold from local farms every morning.',
    tags: ['bestseller'],
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80'
  },

  // 5. Bakery
  {
    id: 'sb-105',
    name: 'Artisan Sourdough Loaf',
    categoryId: 'bakery',
    categoryName: 'Bakery',
    unit: '600g Freshly Baked',
    price: 16.0,
    originalPrice: 16.0,
    rating: 4.9,
    reviews: 64,
    stock: 18,
    description: 'Slow-fermented country sourdough loaf with a golden crust and soft airy crumb.',
    tags: ['featured', 'new'],
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80'
  },

  // 6. Rice & Pasta
  {
    id: 'sb-107',
    name: 'Extra Virgin Olive Oil',
    categoryId: 'rice-pasta',
    categoryName: 'Rice & Pasta',
    unit: '750ml Glass Bottle',
    price: 38.0,
    originalPrice: 48.0,
    rating: 4.9,
    reviews: 89,
    stock: 22,
    description: 'Cold-pressed Mediterranean extra virgin olive oil for dressings, dipping, and cooking.',
    tags: ['offer', 'new'],
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'sb-109',
    name: 'Premium Basmati Rice',
    categoryId: 'rice-pasta',
    categoryName: 'Rice & Pasta',
    unit: '2kg Bag',
    price: 24.0,
    originalPrice: 28.0,
    rating: 4.7,
    reviews: 156,
    stock: 50,
    description: 'Aged extra-long grain aromatic basmati rice that cooks up fluffy and separate every time.',
    tags: ['bestseller'],
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80'
  },

  // 7. Snacks & Sweets
  {
    id: 'sb-110',
    name: 'Belgian Dark Chocolate Bar',
    categoryId: 'snacks-sweets',
    categoryName: 'Snacks & Sweets',
    unit: '100g (70% Cocoa)',
    price: 13.5,
    originalPrice: 16.0,
    rating: 4.8,
    reviews: 83,
    stock: 40,
    description: 'Smooth artisanal 70% cocoa dark chocolate crafted with sustainably sourced cacao beans.',
    tags: ['offer'],
    image: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=600&q=80'
  },

  // 8. Beverages
  {
    id: 'sb-108',
    name: 'Cold-Pressed Orange Juice',
    categoryId: 'beverages',
    categoryName: 'Beverages',
    unit: '1 Litre Chilled',
    price: 15.0,
    originalPrice: 18.5,
    rating: 4.7,
    reviews: 53,
    stock: 35,
    description: '100% pure cold-pressed Valencia orange juice with zero added sugar or preservatives.',
    tags: ['offer', 'new'],
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=600&q=80'
  },

  // 9. Frozen Food
  {
    id: 'sb-111',
    name: 'Mixed Frozen Berries',
    categoryId: 'frozen-food',
    categoryName: 'Frozen Food',
    unit: '500g Resealable Bag',
    price: 19.5,
    originalPrice: 23.0,
    rating: 4.6,
    reviews: 47,
    stock: 25,
    description: 'Flash-frozen blend of blueberries, raspberries, and blackberries for quick smoothies.',
    tags: ['new'],
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80'
  },

  // 10. Canned Food
  {
    id: 'sb-112',
    name: 'Italian Peeled Tomatoes',
    categoryId: 'canned-food',
    categoryName: 'Canned Food',
    unit: '400g Tin',
    price: 6.5,
    originalPrice: 8.0,
    rating: 4.5,
    reviews: 61,
    stock: 90,
    description: 'Sun-ripened whole plum tomatoes packed in rich tomato juice for sauces and stews.',
    tags: ['bestseller'],
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80'
  },

  // 11. Household Products
  {
    id: 'sb-113',
    name: 'Bamboo Kitchen Paper Towels',
    categoryId: 'household-products',
    categoryName: 'Household Products',
    unit: '4 Jumbo Rolls',
    price: 18.0,
    originalPrice: 22.0,
    rating: 4.7,
    reviews: 39,
    stock: 44,
    description: 'Ultra-absorbent, eco-friendly 3-ply bamboo paper towels suitable for everyday spills.',
    tags: ['new'],
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80'
  },

  // 12. Personal Care
  {
    id: 'sb-114',
    name: 'Aloe Vera Hydrating Body Wash',
    categoryId: 'personal-care',
    categoryName: 'Personal Care',
    unit: '500ml Pump Bottle',
    price: 22.5,
    originalPrice: 27.0,
    rating: 4.8,
    reviews: 54,
    stock: 31,
    description: 'Gentle sulfate-free body wash infused with soothing aloe vera and natural botanicals.',
    tags: ['offer'],
    image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=600&q=80'
  },

  // 13. Baby Products
  {
    id: 'sb-115',
    name: 'Sensitive Baby Wipes Pack',
    categoryId: 'baby-products',
    categoryName: 'Baby Products',
    unit: '3 × 64 Wipes',
    price: 26.0,
    originalPrice: 31.0,
    rating: 4.9,
    reviews: 112,
    stock: 0,
    description: 'Fragrance-free, dermatologically tested pure water wipes for delicate baby skin.',
    tags: ['bestseller'],
    image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=600&q=80'
  },

  // 14. Cleaning Products
  {
    id: 'sb-116',
    name: 'Lemon Dishwashing Liquid',
    categoryId: 'cleaning-products',
    categoryName: 'Cleaning Products',
    unit: '750ml Bottle',
    price: 11.0,
    originalPrice: 13.5,
    rating: 4.6,
    reviews: 68,
    stock: 55,
    description: 'Concentrated grease-cutting dish soap with fresh lemon scent that is gentle on hands.',
    tags: ['bestseller'],
    image: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=600&q=80'
  }
];

export const POPULAR_BRANDS = [
  'Almarai',
  'Barilla',
  'Nestlé',
  'Dettol',
  'Pampers',
  'Heinz'
];