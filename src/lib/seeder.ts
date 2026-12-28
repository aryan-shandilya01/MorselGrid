import type { PrismaClient } from "@prisma/client";

/**
 * Shared MorselGrid seed routine.
 *
 * This is the single source of truth for demo data, reused by both:
 *  - `prisma/seed.ts`              (local CLI: `npm run db:seed`)
 *  - `GET /api/admin/seed`         (one-off seeding from a deployed env)
 *
 * The seed is idempotent: it wipes every table in FK-safe order, then recreates
 * the demo catalog. Safe to re-run, destructive by design.
 */

const u = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

type SeedMenuItem = {
  name: string;
  description: string;
  category: string;
  price: number;
  prepMinutes: number;
  isVeg: boolean;
  temperatureTag: "HOT" | "CHILLED" | "FROZEN";
  image: string;
  calories: number;
  spiceLevel: number;
  isBestseller?: boolean;
};

type SeedBrand = {
  name: string;
  tagline: string;
  cuisine: string;
  description: string;
  image: string;
  rating: number;
  ratingCount: number;
  hygieneScore: number;
  temperatureTag: "HOT" | "CHILLED" | "FROZEN";
  items: SeedMenuItem[];
};

const HUBS = [
  {
    key: "BLR-IND",
    name: "MorselGrid Kitchen Hub — Indiranagar",
    address: "482, 12th Main Road, Indiranagar 2nd Stage",
    city: "Bengaluru",
    latitude: 12.9719,
    longitude: 77.6412,
    prepSlaMinutes: 12,
    hygieneScore: 4.8,
    image: u("1556910103-1c02745aae4d"),
  },
  {
    key: "MUM-POW",
    name: "MorselGrid Kitchen Hub — Powai",
    address: "Ventura Building, Hiranandani Gardens, Powai",
    city: "Mumbai",
    latitude: 19.1197,
    longitude: 72.9051,
    prepSlaMinutes: 14,
    hygieneScore: 4.7,
    image: u("1504674900247-0877df9cc836"),
  },
];

const BRANDS: Array<SeedBrand & { hubKey: string }> = [
  {
    hubKey: "BLR-IND",
    name: "Biryani Bandobast",
    tagline: "Dum-cooked in sealed handis",
    cuisine: "Hyderabadi Biryani",
    description:
      "Slow-cooked Kacchi biryani layered with long-grain Basmati, saffron milk and house-ground masalas, sealed and dum-cooked on charcoal.",
    image: u("1563379091339-03b21ab4a4f8"),
    rating: 4.7,
    ratingCount: 8412,
    hygieneScore: 4.9,
    temperatureTag: "HOT",
    items: [
      {
        name: "Hyderabadi Kacchi Chicken Biryani",
        description:
          "Marinated chicken, saffron Basmati and fried onions dum-cooked in a sealed handi. Served with mirchi ka salan & raita.",
        category: "Biryani",
        price: 329,
        prepMinutes: 14,
        isVeg: false,
        temperatureTag: "HOT",
        image: u("1563379091339-03b21ab4a4f8"),
        calories: 720,
        spiceLevel: 2,
        isBestseller: true,
      },
      {
        name: "Royal Mutton Dum Biryani",
        description:
          "Tender goat shanks layered with kewra-scented rice, slow dum for 45 minutes. Bone-in and unapologetically rich.",
        category: "Biryani",
        price: 449,
        prepMinutes: 18,
        isVeg: false,
        temperatureTag: "HOT",
        image: u("1633945274405-b6c8069047b0"),
        calories: 860,
        spiceLevel: 3,
        isBestseller: true,
      },
      {
        name: "Awadhi Veg Dum Biryani",
        description:
          "Seasonal vegetables, paneer cubes and cashew in a fragrant dum with rose water and birista.",
        category: "Biryani",
        price: 279,
        prepMinutes: 13,
        isVeg: true,
        temperatureTag: "HOT",
        image: u("1642821373181-696a54913e93"),
        calories: 610,
        spiceLevel: 1,
      },
      {
        name: "Charcoal Chicken Tikka (6 pcs)",
        description:
          "Yoghurt-and-ajwain marinated thigh pieces finished over charcoal for a proper smoky char.",
        category: "Kebabs",
        price: 259,
        prepMinutes: 11,
        isVeg: false,
        temperatureTag: "HOT",
        image: u("1599487488170-d11ec9c172f0"),
        calories: 380,
        spiceLevel: 2,
      },
    ],
  },
  {
    hubKey: "BLR-IND",
    name: "Gourmet Burger Lab",
    tagline: "Smash patties & brioche",
    cuisine: "Gourmet Burgers",
    description:
      "Lab-grade burgers: 72-hour dry-aged blend patties, house brioche buns and small-batch fermented sauces.",
    image: u("1568901346375-23c9450c58cd"),
    rating: 4.55,
    ratingCount: 5231,
    hygieneScore: 4.6,
    temperatureTag: "HOT",
    items: [
      {
        name: "Double Smash Cheeseburger",
        description:
          "Two 80g smash patties, molten American cheese, pickles and Lab Sauce in a toasted brioche bun.",
        category: "Burger",
        price: 289,
        prepMinutes: 9,
        isVeg: false,
        temperatureTag: "HOT",
        image: u("1568901346375-23c9450c58cd"),
        calories: 690,
        spiceLevel: 1,
        isBestseller: true,
      },
      {
        name: "Truffle Mushroom Swiss Burger",
        description:
          "Grilled portobello, caramelised onion, Swiss cheese and black truffle aioli.",
        category: "Burger",
        price: 319,
        prepMinutes: 10,
        isVeg: true,
        temperatureTag: "HOT",
        image: u("1550547660-d9450f859349"),
        calories: 560,
        spiceLevel: 0,
      },
      {
        name: "Buttermilk Fried Chicken Burger",
        description:
          "48-hour buttermilk brined chicken thigh, Nashville dust and slaw in a potato bun.",
        category: "Burger",
        price: 299,
        prepMinutes: 11,
        isVeg: false,
        temperatureTag: "HOT",
        image: u("1606755962773-d324e0a13086"),
        calories: 720,
        spiceLevel: 3,
      },
      {
        name: "Loaded Cheese Fries",
        description:
          "Skin-on fries under a blanket of cheddar sauce, jalapeños and crispy onion.",
        category: "Sides",
        price: 179,
        prepMinutes: 7,
        isVeg: true,
        temperatureTag: "HOT",
        image: u("1573080496219-bb080dd4f877"),
        calories: 480,
        spiceLevel: 1,
      },
    ],
  },
  {
    hubKey: "BLR-IND",
    name: "Wood-Fired Pizza Co.",
    tagline: "72-hour cold-fermented dough",
    cuisine: "Neapolitan Pizza",
    description:
      "Naples-style pizza baked in a 450°C wood-fired oven. San Marzano tomatoes, fior di latte and a 60-second bake.",
    image: u("1604382354936-07c5d9983bd3"),
    rating: 4.65,
    ratingCount: 4109,
    hygieneScore: 4.75,
    temperatureTag: "HOT",
    items: [
      {
        name: "Margherita D.O.P.",
        description:
          "San Marzano tomato, fior di latte, fresh basil and cold-pressed olive oil. The benchmark.",
        category: "Pizza",
        price: 349,
        prepMinutes: 12,
        isVeg: true,
        temperatureTag: "HOT",
        image: u("1604382354936-07c5d9983bd3"),
        calories: 780,
        spiceLevel: 0,
        isBestseller: true,
      },
      {
        name: "Diavola Spicy Salami",
        description:
          "Fiery Calabrian salami, chilli honey, mozzarella and oregano on a blistered crust.",
        category: "Pizza",
        price: 429,
        prepMinutes: 12,
        isVeg: false,
        temperatureTag: "HOT",
        image: u("1628840042765-356cda07504e"),
        calories: 910,
        spiceLevel: 3,
      },
      {
        name: "Quattro Formaggi Bianca",
        description:
          "Mozzarella, gorgonzola, parmesan and smoked scamorza on a bianca base with walnut.",
        category: "Pizza",
        price: 449,
        prepMinutes: 13,
        isVeg: true,
        temperatureTag: "HOT",
        image: u("1513104890138-7c749659a591"),
        calories: 980,
        spiceLevel: 0,
      },
      {
        name: "Garlic Butter Dough Knots",
        description:
          "Pizza dough knots brushed with garlic herb butter and dusted with parmesan.",
        category: "Sides",
        price: 159,
        prepMinutes: 6,
        isVeg: true,
        temperatureTag: "HOT",
        image: u("1619535860439-1c0e5b0a3b1c"),
        calories: 390,
        spiceLevel: 0,
      },
    ],
  },
  {
    hubKey: "MUM-POW",
    name: "Green Bowl Kitchen",
    tagline: "Macro-tracked, chef-built bowls",
    cuisine: "Healthy Bowls",
    description:
      "Nutritionist-designed bowls with transparent macros. Cold-pressed dressings, no refined sugar, zero seed oils.",
    image: u("1512621776951-a57141f2eefd"),
    rating: 4.5,
    ratingCount: 3120,
    hygieneScore: 4.85,
    temperatureTag: "CHILLED",
    items: [
      {
        name: "Peri-Peri Paneer Power Bowl",
        description:
          "Grilled paneer, quinoa, roasted sweet potato, edamame and peri-peri yoghurt dressing. 42g protein.",
        category: "Bowl",
        price: 329,
        prepMinutes: 10,
        isVeg: true,
        temperatureTag: "CHILLED",
        image: u("1512621776951-a57141f2eefd"),
        calories: 520,
        spiceLevel: 2,
        isBestseller: true,
      },
      {
        name: "Teriyaki Chicken Soba Bowl",
        description:
          "Grilled chicken breast, buckwheat soba, sesame slaw and low-sodium teriyaki. 46g protein.",
        category: "Bowl",
        price: 379,
        prepMinutes: 11,
        isVeg: false,
        temperatureTag: "CHILLED",
        image: u("1546069901-ba9599a7e63c"),
        calories: 560,
        spiceLevel: 1,
        isBestseller: true,
      },
      {
        name: "Mediterranean Falafel Mezze Bowl",
        description:
          "Baked falafel, hummus, tabbouleh, pickled turnip and za'atar pita chips.",
        category: "Bowl",
        price: 309,
        prepMinutes: 9,
        isVeg: true,
        temperatureTag: "CHILLED",
        image: u("1540189549336-e6e99c3679fe"),
        calories: 480,
        spiceLevel: 1,
      },
      {
        name: "Cold-Pressed Green Detox",
        description: "Cucumber, celery, green apple, spinach and lime. Zero added sugar.",
        category: "Beverage",
        price: 149,
        prepMinutes: 3,
        isVeg: true,
        temperatureTag: "CHILLED",
        image: u("1622597467836-f3285f2131b8"),
        calories: 90,
        spiceLevel: 0,
      },
    ],
  },
  {
    hubKey: "MUM-POW",
    name: "Artisanal Dessert Atelier",
    tagline: "Patisserie-grade, small batch",
    cuisine: "Desserts & Patisserie",
    description:
      "French-technique patisserie: laminated viennoiserie, single-origin chocolate and valrhona ganache, baked fresh twice daily.",
    image: u("1551024506-0bccd828d307"),
    rating: 4.8,
    ratingCount: 6284,
    hygieneScore: 4.9,
    temperatureTag: "CHILLED",
    items: [
      {
        name: "Molten Basque Cheeseburnt Cake",
        description:
          "Burnt-top Basque cheesecake with a deliberately custardy centre. Served chilled with sea salt.",
        category: "Dessert",
        price: 289,
        prepMinutes: 5,
        isVeg: true,
        temperatureTag: "CHILLED",
        image: u("1533134242443-d4fd215305ad"),
        calories: 430,
        spiceLevel: 0,
        isBestseller: true,
      },
      {
        name: "Valrhona Dark Chocolate Fondant",
        description:
          "70% Valrhona fondant with a liquid core and cocoa-nib crumble. Reheat for 12 seconds.",
        category: "Dessert",
        price: 319,
        prepMinutes: 8,
        isVeg: true,
        temperatureTag: "HOT",
        image: u("1606313564200-e75d5e30476c"),
        calories: 510,
        spiceLevel: 0,
      },
      {
        name: "Pistachio Rose Tres Leches",
        description:
          "Saffron-soaked sponge, Iranian pistachio cream and rose petal brittle.",
        category: "Dessert",
        price: 299,
        prepMinutes: 4,
        isVeg: true,
        temperatureTag: "CHILLED",
        image: u("1488477181946-6428a0291777"),
        calories: 470,
        spiceLevel: 0,
      },
      {
        name: "Belgian Chocolate Gelato Tub",
        description:
          "Slow-churned gelato with 18% cocoa solids. Delivered frozen in an insulated sleeve.",
        category: "Dessert",
        price: 349,
        prepMinutes: 2,
        isVeg: true,
        temperatureTag: "FROZEN",
        image: u("1497034825429-c343d7c6a68f"),
        calories: 620,
        spiceLevel: 0,
      },
    ],
  },
  {
    hubKey: "MUM-POW",
    name: "Punjabi Rasoi",
    tagline: "Tandoor, tadka & slow gravies",
    cuisine: "North Indian",
    description:
      "Old-Delhi style North Indian kitchen. Overnight-simmered gravies, hand-rolled breads and a proper clay tandoor.",
    image: u("1585937421612-70a008356fbe"),
    rating: 4.6,
    ratingCount: 7719,
    hygieneScore: 4.65,
    temperatureTag: "HOT",
    items: [
      {
        name: "Dal Makhani (24-hour simmer)",
        description:
          "Black urad simmered overnight with tomato, butter and a finishing cream swirl.",
        category: "North Indian",
        price: 289,
        prepMinutes: 10,
        isVeg: true,
        temperatureTag: "HOT",
        image: u("1585937421612-70a008356fbe"),
        calories: 540,
        spiceLevel: 1,
        isBestseller: true,
      },
      {
        name: "Butter Chicken — Old Delhi Style",
        description:
          "Tandoor-charred chicken in a makhani gravy finished with white butter and fenugreek.",
        category: "North Indian",
        price: 379,
        prepMinutes: 12,
        isVeg: false,
        temperatureTag: "HOT",
        image: u("1603894584373-5ac82b2ae398"),
        calories: 690,
        spiceLevel: 1,
        isBestseller: true,
      },
      {
        name: "Paneer Lababdar",
        description:
          "Cottage cheese in a rich onion-tomato gravy with grated paneer and kasuri methi.",
        category: "North Indian",
        price: 339,
        prepMinutes: 11,
        isVeg: true,
        temperatureTag: "HOT",
        image: u("1631452180519-c014fe946bc7"),
        calories: 610,
        spiceLevel: 2,
      },
      {
        name: "Tandoori Laccha Paratha (2 pcs)",
        description:
          "Multi-layered whole-wheat paratha slapped onto the clay tandoor wall with ghee.",
        category: "Breads",
        price: 109,
        prepMinutes: 6,
        isVeg: true,
        temperatureTag: "HOT",
        image: u("1601050690597-df0568f70950"),
        calories: 320,
        spiceLevel: 0,
      },
    ],
  },
];

const VOUCHERS = [
  {
    title: "₹500 Dine-In Voucher @ Spice Route Rooftop",
    vendorName: "Spice Route Rooftop",
    vendorType: "Restaurant",
    description:
      "Redeem against any à-la-carte dine-in bill at Spice Route Rooftop. Rooftop seating, live ghazals on weekends.",
    image: u("1517248135467-4c7edcad34c4"),
    city: "Bengaluru",
    locality: "Indiranagar",
    faceValue: 500,
    discountedPrice: 349,
    discountPercent: 30,
    cashbackPercent: 6,
    terms: "Valid on dine-in only. Not valid with other offers. One voucher per table.",
    hubKey: "BLR-IND",
  },
  {
    title: "₹1000 Fine-Dine Voucher @ The Courtyard Grill",
    vendorName: "The Courtyard Grill",
    vendorType: "Fine Dine",
    description:
      "Redeem against your total dine-in bill at The Courtyard Grill, Indiranagar's garden-side grill house.",
    image: u("1414235077428-338989a2e8c0"),
    city: "Bengaluru",
    locality: "Indiranagar",
    faceValue: 1000,
    discountedPrice: 699,
    discountPercent: 30,
    cashbackPercent: 5,
    terms: "Minimum bill ₹1500. Dine-in only. Alcohol excluded.",
    hubKey: "BLR-IND",
  },
  {
    title: "₹400 Cafe Voucher @ Third Wave Filter Room",
    vendorName: "Third Wave Filter Room",
    vendorType: "Cafe",
    description:
      "Specialty coffee bar and all-day brunch. Voucher covers brews, bakes and brunch plates.",
    image: u("1554118811-1e0d58224f24"),
    city: "Bengaluru",
    locality: "Indiranagar",
    faceValue: 400,
    discountedPrice: 289,
    discountPercent: 28,
    cashbackPercent: 7,
    terms: "Valid Mon-Fri, 9 AM – 6 PM. Dine-in only.",
    hubKey: "BLR-IND",
  },
  {
    title: "₹750 Bistro Voucher @ Powai Lakeside Bistro",
    vendorName: "Powai Lakeside Bistro",
    vendorType: "Bistro",
    description:
      "Lake-facing bistro serving European plates and small-batch wine. Perfect for date nights.",
    image: u("1552566626-52f8b828add9"),
    city: "Mumbai",
    locality: "Powai",
    faceValue: 750,
    discountedPrice: 519,
    discountPercent: 31,
    cashbackPercent: 6,
    terms: "Valid for dine-in only. Excludes imported alcohol.",
    hubKey: "MUM-POW",
  },
  {
    title: "₹1200 Lounge Voucher @ Skyline Terrace Lounge",
    vendorName: "Skyline Terrace Lounge",
    vendorType: "Lounge",
    description:
      "Skyline views, tapas plates and cocktails. Voucher redeemable across the entire food menu.",
    image: u("1514933651103-005eec06c04b"),
    city: "Mumbai",
    locality: "Powai",
    faceValue: 1200,
    discountedPrice: 829,
    discountPercent: 31,
    cashbackPercent: 5,
    terms: "21+ only after 8 PM. Minimum bill ₹1800. Dine-in only.",
    hubKey: "MUM-POW",
  },
  {
    title: "₹600 Family Dine-In Voucher @ Masala Junction",
    vendorName: "Masala Junction",
    vendorType: "Restaurant",
    description:
      "Family-style North Indian thalis and tandoor platters. Great for weekend group lunches.",
    image: u("1585937421612-70a008356fbe"),
    city: "Mumbai",
    locality: "Powai",
    faceValue: 600,
    discountedPrice: 419,
    discountPercent: 30,
    cashbackPercent: 6,
    terms: "Valid on dine-in only. Not valid on public holidays.",
    hubKey: "MUM-POW",
  },
];

const DEMO_USERS = [
  {
    name: "Aarav Sharma",
    email: "aarav@morselgrid.com",
    phone: "+91 98860 11223",
    role: "CUSTOMER",
    walletBalance: 2500,
    loyaltyPoints: 1480,
    hubKey: null as string | null,
    avatar: u("1500648767791-00dcc994a43e", 200),
  },
  {
    name: "Indiranagar Kitchen Ops",
    email: "merchant@morselgrid.com",
    phone: "+91 98860 44556",
    role: "MERCHANT",
    walletBalance: 2500,
    loyaltyPoints: 0,
    hubKey: "BLR-IND" as string | null,
    avatar: u("1583394838336-acd977736f90", 200),
  },
  {
    name: "Ravi Delivery Partner",
    email: "rider@morselgrid.com",
    phone: "+91 98860 77889",
    role: "RIDER",
    walletBalance: 2500,
    loyaltyPoints: 320,
    hubKey: null as string | null,
    avatar: u("1507003211169-0a1dd7228f2d", 200),
  },
  {
    name: "Platform Admin",
    email: "admin@morselgrid.com",
    phone: "+91 98860 99001",
    role: "ADMIN",
    walletBalance: 2500,
    loyaltyPoints: 0,
    hubKey: null as string | null,
    avatar: u("1472099645785-5658abf4ff4e", 200),
  },
];

export type SeedSummary = {
  hubs: number;
  brands: number;
  menuItems: number;
  vouchers: number;
  users: number;
};

/** Wipes the DB (FK-safe order) and recreates the full demo catalog. */
export async function runSeed(prisma: PrismaClient): Promise<SeedSummary> {
  await prisma.walletTransaction.deleteMany();
  await prisma.purchasedVoucher.deleteMany();
  await prisma.order.deleteMany();
  await prisma.dineInVoucher.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.virtualBrand.deleteMany();
  await prisma.user.deleteMany();
  await prisma.kitchenHub.deleteMany();

  // 1. Kitchen Hubs ---------------------------------------------------------
  const hubIdByKey = new Map<string, string>();
  for (const hub of HUBS) {
    const created = await prisma.kitchenHub.create({
      data: {
        name: hub.name,
        address: hub.address,
        city: hub.city,
        latitude: hub.latitude,
        longitude: hub.longitude,
        prepSlaMinutes: hub.prepSlaMinutes,
        hygieneScore: hub.hygieneScore,
        image: hub.image,
      },
    });
    hubIdByKey.set(hub.key, created.id);
  }

  // 2. Virtual Brands + Menu Items -----------------------------------------
  let itemCount = 0;
  for (const brand of BRANDS) {
    const hubId = hubIdByKey.get(brand.hubKey);
    if (!hubId) throw new Error(`Unknown hub key ${brand.hubKey}`);

    await prisma.virtualBrand.create({
      data: {
        name: brand.name,
        tagline: brand.tagline,
        cuisine: brand.cuisine,
        description: brand.description,
        image: brand.image,
        rating: brand.rating,
        ratingCount: brand.ratingCount,
        hygieneScore: brand.hygieneScore,
        temperatureTag: brand.temperatureTag,
        kitchenHubId: hubId,
        menuItems: {
          create: brand.items.map((item) => ({
            name: item.name,
            description: item.description,
            category: item.category,
            price: item.price,
            prepMinutes: item.prepMinutes,
            isVeg: item.isVeg,
            temperatureTag: item.temperatureTag,
            image: item.image,
            calories: item.calories,
            spiceLevel: item.spiceLevel,
            isBestseller: item.isBestseller ?? false,
          })),
        },
      },
    });
    itemCount += brand.items.length;
  }

  // 3. Magicpin Dine-In Vouchers -------------------------------------------
  const expiry = new Date(Date.now() + 1000 * 60 * 60 * 24 * 90);
  for (const v of VOUCHERS) {
    await prisma.dineInVoucher.create({
      data: {
        title: v.title,
        vendorName: v.vendorName,
        vendorType: v.vendorType,
        description: v.description,
        image: v.image,
        city: v.city,
        locality: v.locality,
        faceValue: v.faceValue,
        discountedPrice: v.discountedPrice,
        discountPercent: v.discountPercent,
        cashbackPercent: v.cashbackPercent,
        expiryDate: expiry,
        terms: v.terms,
        kitchenHubId: hubIdByKey.get(v.hubKey) ?? null,
      },
    });
  }

  // 4. Demo Accounts + opening wallet ledger --------------------------------
  for (const demo of DEMO_USERS) {
    const user = await prisma.user.create({
      data: {
        name: demo.name,
        email: demo.email,
        phone: demo.phone,
        role: demo.role,
        avatar: demo.avatar,
        walletBalance: demo.walletBalance,
        loyaltyPoints: demo.loyaltyPoints,
        hubId: demo.hubKey ? (hubIdByKey.get(demo.hubKey) ?? null) : null,
      },
    });
    await prisma.walletTransaction.create({
      data: {
        userId: user.id,
        amount: demo.walletBalance,
        type: "CREDIT",
        category: "TOPUP",
        description: "MorselGrid welcome wallet credit",
        balanceAfter: demo.walletBalance,
      },
    });
  }

  return {
    hubs: HUBS.length,
    brands: BRANDS.length,
    menuItems: itemCount,
    vouchers: VOUCHERS.length,
    users: DEMO_USERS.length,
  };
}
