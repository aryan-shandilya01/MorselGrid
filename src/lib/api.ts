import type {
  ApiCatalog,
  ApiHub,
  ApiMenuItem,
  ApiOrder,
  ApiPurchasedVoucher,
  ApiUser,
  ApiVoucher,
  ApiWalletTransaction,
  CartLine,
} from "./types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message = (data && (data.error as string)) || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  getCatalog: () => request<ApiCatalog>("/api/catalog"),
  getUsers: () => request<ApiUser[]>("/api/users"),

  getOrders: (params: { userId?: string; riderId?: string; hubId?: string; open?: boolean; limit?: number }) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) qs.set(k, String(v));
    });
    return request<ApiOrder[]>(`/api/orders?${qs.toString()}`);
  },
  getOrder: (id: string) => request<ApiOrder>(`/api/orders/${id}`),
  createOrder: (body: { userId: string; items: Array<{ menuItemId: string; quantity: number }>; deliveryAddress: string }) =>
    request<ApiOrder>("/api/orders", { method: "POST", body: JSON.stringify(body) }),
  updateStatus: (id: string, body: { status?: string; riderId?: string; acceptAsRiderId?: string }) =>
    request<ApiOrder & { slaVerdict?: { breached: boolean; creditedAmount: number; creditedNow: boolean } }>(
      `/api/orders/${id}/status`,
      { method: "PATCH", body: JSON.stringify(body) },
    ),

  getMyVouchers: (userId: string) => request<ApiPurchasedVoucher[]>(`/api/vouchers/mine?userId=${userId}`),
  buyVoucher: (userId: string, voucherId: string) =>
    request<ApiPurchasedVoucher>("/api/vouchers/buy", {
      method: "POST",
      body: JSON.stringify({ userId, voucherId }),
    }),
  redeemVoucher: (code: string, merchantId?: string) =>
    request<{
      success: boolean;
      message: string;
      code: string;
      vendorName: string;
      faceValue: number;
      paidAmount: number;
      customerName: string;
      customerCashback: number;
      merchantSettlement: number;
      platformFee: number;
      redeemedAt: string;
    }>("/api/vouchers/redeem", { method: "POST", body: JSON.stringify({ code, merchantId }) }),

  getWallet: (userId: string) =>
    request<{
      userId: string;
      name: string;
      walletBalance: number;
      loyaltyPoints: number;
      lifetimeCredits: number;
      lifetimeDebits: number;
      transactions: ApiWalletTransaction[];
    }>(`/api/wallet?userId=${userId}`),
};

/** Finds the virtual brand + hub that owns a menu item. */
export function locateItem(catalog: ApiCatalog | null, menuItemId: string) {
  if (!catalog) return null;
  for (const hub of catalog.hubs) {
    for (const brand of hub.brands) {
      const item = brand.menuItems.find((m) => m.id === menuItemId);
      if (item) return { hub, brand, item };
    }
  }
  return null;
}

export function flattenMenu(catalog: ApiCatalog | null): Array<{ hub: ApiHub; brand: ApiCatalog["hubs"][number]["brands"][number]; item: ApiMenuItem }> {
  if (!catalog) return [];
  const out: Array<{ hub: ApiHub; brand: ApiCatalog["hubs"][number]["brands"][number]; item: ApiMenuItem }> = [];
  for (const hub of catalog.hubs) {
    for (const brand of hub.brands) {
      for (const item of brand.menuItems) out.push({ hub, brand, item });
    }
  }
  return out;
}

export type { CartLine, ApiVoucher };
