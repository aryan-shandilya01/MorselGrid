/**
 * Domain constants for MorselGrid.
 * SQLite has no native enum support, so these string unions are the single
 * source of truth for roles, order stages, and ledger categories.
 */

export const ROLES = ["CUSTOMER", "MERCHANT", "RIDER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

/**
 * Domino's-model granular kitchen + logistics pipeline.
 * Order of this array IS the progression order.
 */
export const ORDER_FLOW = [
  "ORDER_PLACED",
  "INGREDIENTS_PREP",
  "COOKING_BAKING",
  "QUALITY_CHECK",
  "RIDER_ASSIGNED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;
export type OrderStatus = (typeof ORDER_FLOW)[number] | "CANCELLED";

export const ORDER_STAGE_META: Record<
  string,
  { label: string; short: string; description: string; actor: "KITCHEN" | "RIDER" | "SYSTEM" }
> = {
  ORDER_PLACED: {
    label: "Order Placed",
    short: "Placed",
    description: "Payment captured. Order fanned out to the Kitchen Hub KDS.",
    actor: "SYSTEM",
  },
  INGREDIENTS_PREP: {
    label: "Ingredients Prep",
    short: "Prep",
    description: "Mise en place — proteins portioned, vegetables cut, masalas ground.",
    actor: "KITCHEN",
  },
  COOKING_BAKING: {
    label: "Cooking / Baking",
    short: "Cooking",
    description: "On the stove or in the wood-fired oven. Live kitchen is active.",
    actor: "KITCHEN",
  },
  QUALITY_CHECK: {
    label: "Quality Check",
    short: "QC",
    description: "Temperature probe, portion audit and hygiene sign-off.",
    actor: "KITCHEN",
  },
  RIDER_ASSIGNED: {
    label: "Rider Assigned",
    short: "Rider",
    description: "Delivery partner matched and en route to the hub.",
    actor: "SYSTEM",
  },
  OUT_FOR_DELIVERY: {
    label: "Out For Delivery",
    short: "On the way",
    description: "Sealed hot-bag picked up. Rider is heading to your address.",
    actor: "RIDER",
  },
  DELIVERED: {
    label: "Delivered",
    short: "Delivered",
    description: "Handed over at your doorstep. SLA verdict evaluated.",
    actor: "RIDER",
  },
  CANCELLED: {
    label: "Cancelled",
    short: "Cancelled",
    description: "Order cancelled. Wallet refund issued.",
    actor: "SYSTEM",
  },
};

/** Which statuses a given actor is permitted to push an order into. */
export const KITCHEN_NEXT: Record<string, string> = {
  ORDER_PLACED: "INGREDIENTS_PREP",
  INGREDIENTS_PREP: "COOKING_BAKING",
  COOKING_BAKING: "QUALITY_CHECK",
  QUALITY_CHECK: "RIDER_ASSIGNED",
};

export const RIDER_NEXT: Record<string, string> = {
  RIDER_ASSIGNED: "OUT_FOR_DELIVERY",
  OUT_FOR_DELIVERY: "DELIVERED",
};

// ---------------------------------------------------------------------------
// Pricing engine configuration
// ---------------------------------------------------------------------------

export const PRICING = {
  /** 30-minute express delivery guarantee. */
  SLA_MINUTES: 30,
  /** Wallet credit issued when the SLA is breached (₹100 per the product spec). */
  LATE_REFUND_AMOUNT: 100,
  BASE_DELIVERY_FEE: 29,
  PER_KM_DELIVERY_FEE: 7,
  /** Multi-brand (EatSure) combo savings when a cart spans >1 brand in one hub. */
  MULTI_BRAND_SAVINGS_PERCENT: 10,
  MULTI_BRAND_SAVINGS_CAP: 100,
  /** Wallet cashback on every prepaid delivery order. */
  ORDER_CASHBACK_PERCENT: 5,
  ORDER_CASHBACK_CAP: 60,
  /** Platform keeps this cut of a redeemed dine-in voucher; rest settles to merchant. */
  MERCHANT_SETTLEMENT_PERCENT: 12,
} as const;

/** Surge windows (24h local) — hyperlocal demand-based delivery fee multiplier. */
export const SURGE_WINDOWS: Array<{ from: number; to: number; multiplier: number; label: string }> = [
  { from: 12, to: 15, multiplier: 1.25, label: "Lunch rush" },
  { from: 19, to: 23, multiplier: 1.4, label: "Dinner peak" },
  { from: 0, to: 5, multiplier: 1.15, label: "Late night" },
];

export const LEDGER_CATEGORIES = [
  "TOPUP",
  "ORDER_PAYMENT",
  "CASHBACK",
  "LATE_REFUND",
  "VOUCHER_PURCHASE",
  "VOUCHER_CASHBACK",
  "MERCHANT_SETTLEMENT",
] as const;
export type LedgerCategory = (typeof LEDGER_CATEGORIES)[number];

export const LEDGER_META: Record<string, { label: string; tone: "credit" | "debit" | "reward" }> = {
  TOPUP: { label: "Wallet Top-up", tone: "credit" },
  ORDER_PAYMENT: { label: "Order Payment", tone: "debit" },
  CASHBACK: { label: "Order Cashback", tone: "reward" },
  LATE_REFUND: { label: "30-Min SLA Late Credit", tone: "reward" },
  VOUCHER_PURCHASE: { label: "Voucher Purchase", tone: "debit" },
  VOUCHER_CASHBACK: { label: "Voucher Cashback", tone: "reward" },
  MERCHANT_SETTLEMENT: { label: "Merchant Settlement", tone: "credit" },
};

export const DISCOVERY_MODES = [
  { id: "ALL", label: "All Food Delivery", hint: "Swiggy-style hyperlocal discovery" },
  { id: "MULTI_BRAND", label: "EatSure Multi-Brand Court", hint: "One hub, many brands, one fee" },
  { id: "DINE_IN", label: "Magicpin Dine-In Deals", hint: "Prepaid vouchers & instant cashback" },
] as const;
export type DiscoveryMode = (typeof DISCOVERY_MODES)[number]["id"];
