import { PRICING, SURGE_WINDOWS } from "./constants";

/** Shared DTOs used by both the API routes and the React client. */

export type ApiUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  avatar: string | null;
  walletBalance: number;
  loyaltyPoints: number;
  hubId: string | null;
};

export type ApiMenuItem = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  prepMinutes: number;
  isVeg: boolean;
  temperatureTag: string;
  image: string;
  calories: number;
  spiceLevel: number;
  isBestseller: boolean;
  isAvailable: boolean;
  brandId: string;
};

export type ApiBrand = {
  id: string;
  name: string;
  tagline: string;
  cuisine: string;
  description: string;
  image: string;
  rating: number;
  ratingCount: number;
  hygieneScore: number;
  temperatureTag: string;
  kitchenHubId: string;
  menuItems: ApiMenuItem[];
};

export type ApiHub = {
  id: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  prepSlaMinutes: number;
  hygieneScore: number;
  image: string;
  brands: ApiBrand[];
};

export type ApiVoucher = {
  id: string;
  title: string;
  vendorName: string;
  vendorType: string;
  description: string;
  image: string;
  city: string;
  locality: string;
  faceValue: number;
  discountedPrice: number;
  discountPercent: number;
  cashbackPercent: number;
  expiryDate: string;
  terms: string;
  kitchenHubId: string | null;
};

export type ApiPurchasedVoucher = {
  id: string;
  code: string;
  faceValue: number;
  paidAmount: number;
  isRedeemed: boolean;
  redeemedAt: string | null;
  purchasedAt: string;
  expiresAt: string;
  voucher: ApiVoucher;
};

export type ApiOrderItem = {
  menuItemId: string;
  name: string;
  brandId: string;
  brandName: string;
  price: number;
  quantity: number;
  isVeg: boolean;
  temperatureTag: string;
  image: string;
};

export type ApiOrder = {
  id: string;
  orderNumber: string;
  userId: string;
  kitchenHubId: string;
  riderId: string | null;
  status: string;
  items: ApiOrderItem[];
  itemTotal: number;
  deliveryFee: number;
  discountApplied: number;
  cashbackEarned: number;
  totalAmount: number;
  distanceKm: number;
  surgeMultiplier: number;
  multiBrandCount: number;
  deliveryAddress: string;
  placedAt: string;
  slaDeadline: string;
  deliveredAt: string | null;
  isLateRefunded: boolean;
  lateRefundAmount: number;
  hub?: { id: string; name: string; address: string; city: string; latitude: number; longitude: number };
  rider?: { id: string; name: string; phone: string | null; avatar: string | null } | null;
  customer?: { id: string; name: string; phone: string | null; avatar: string | null };
};

export type ApiWalletTransaction = {
  id: string;
  amount: number;
  type: string;
  category: string;
  description: string;
  balanceAfter: number;
  orderId: string | null;
  voucherCode: string | null;
  createdAt: string;
};

export type ApiCatalog = {
  hubs: ApiHub[];
  vouchers: ApiVoucher[];
};

/** Cart line held in Zustand (client-side, pre-order). */
export type CartLine = ApiOrderItem & { lineId: string };

// ---------------------------------------------------------------------------
// Pricing helpers — mirrored on the server so totals can never be spoofed.
// ---------------------------------------------------------------------------

export function getSurgeMultiplier(date = new Date()): { multiplier: number; label: string } {
  const hour = date.getHours();
  const window = SURGE_WINDOWS.find((w) => hour >= w.from && hour < w.to);
  return window ? { multiplier: window.multiplier, label: window.label } : { multiplier: 1, label: "Standard" };
}

/** Deterministic pseudo-distance between hub and customer address (hyperlocal sim). */
export function computeDistanceKm(hubId: string, address: string): number {
  const seed = `${hubId}:${address.trim().toLowerCase()}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) % 100000;
  return Math.round((1.2 + (hash % 65) / 10) * 10) / 10; // 1.2km – 7.6km
}

export function computeDeliveryFee(distanceKm: number, surgeMultiplier: number): number {
  return Math.round((PRICING.BASE_DELIVERY_FEE + distanceKm * PRICING.PER_KM_DELIVERY_FEE) * surgeMultiplier);
}

export function computeMultiBrandSavings(itemTotal: number, brandCount: number): number {
  if (brandCount < 2) return 0;
  return Math.min(
    Math.round((itemTotal * PRICING.MULTI_BRAND_SAVINGS_PERCENT) / 100),
    PRICING.MULTI_BRAND_SAVINGS_CAP,
  );
}

export function computeOrderCashback(itemTotal: number): number {
  return Math.min(Math.round((itemTotal * PRICING.ORDER_CASHBACK_PERCENT) / 100), PRICING.ORDER_CASHBACK_CAP);
}

export function inr(value: number): string {
  return `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}
