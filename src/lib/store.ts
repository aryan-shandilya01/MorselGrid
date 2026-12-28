"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ApiCatalog, ApiHub, ApiMenuItem, ApiUser, CartLine } from "./types";
import { PRICING } from "./constants";

export type AppView = "CUSTOMER" | "MERCHANT" | "RIDER" | "WALLET";
export type DiscoveryMode = "ALL" | "MULTI_BRAND" | "DINE_IN";

export type Toast = {
  id: string;
  tone: "success" | "error" | "info";
  title: string;
  message?: string;
};

type CartConflict = {
  incoming: { hub: ApiHub; item: ApiMenuItem; brandId: string; brandName: string };
  currentHubName: string;
} | null;

type State = {
  // ---- bootstrap ----
  hydrated: boolean;
  bootstrapped: boolean;
  users: ApiUser[];
  catalog: ApiCatalog | null;

  // ---- identity / navigation ----
  view: AppView;
  customerId: string | null;
  merchantId: string | null;
  riderId: string | null;

  // ---- discovery ----
  mode: DiscoveryMode;
  search: string;
  vegOnly: boolean;
  bestsellerOnly: boolean;
  minHygiene: number;
  selectedHubId: string | null;

  // ---- cart ----
  cartHubId: string | null;
  cartHubName: string | null;
  cart: CartLine[];
  cartOpen: boolean;
  conflict: CartConflict;

  deliveryAddress: string;

  // ---- ui ----
  toasts: Toast[];

  // ---- actions ----
  bootstrap: () => Promise<void>;
  setHydrated: () => void;
  setView: (view: AppView) => void;
  setMode: (mode: DiscoveryMode) => void;
  setSearch: (value: string) => void;
  toggleVegOnly: () => void;
  toggleBestsellerOnly: () => void;
  setMinHygiene: (value: number) => void;
  setSelectedHub: (hubId: string | null) => void;
  setDeliveryAddress: (value: string) => void;
  setCartOpen: (open: boolean) => void;

  activeUserId: () => string | null;
  activeUser: () => ApiUser | null;

  addToCart: (hub: ApiHub, brand: { id: string; name: string }, item: ApiMenuItem) => "added" | "conflict";
  confirmReplaceCart: () => void;
  dismissConflict: () => void;
  setQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  clearCart: () => void;
  refreshUser: () => Promise<void>;

  pushToast: (toast: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
};

const lineId = (menuItemId: string) => `${menuItemId}`;

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      hydrated: false,
      bootstrapped: false,
      users: [],
      catalog: null,

      view: "CUSTOMER",
      customerId: null,
      merchantId: null,
      riderId: null,

      mode: "ALL",
      search: "",
      vegOnly: false,
      bestsellerOnly: false,
      minHygiene: 0,
      selectedHubId: null,

      cartHubId: null,
      cartHubName: null,
      cart: [],
      cartOpen: false,
      conflict: null,

      deliveryAddress: "221, 5th Cross, Indiranagar 1st Stage, Bengaluru 560038",

      toasts: [],

      setHydrated: () => set({ hydrated: true }),

      bootstrap: async () => {
        const { api } = await import("./api");
        try {
          const [users, catalog] = await Promise.all([api.getUsers(), api.getCatalog()]);
          const customer = users.find((u) => u.role === "CUSTOMER");
          const merchant = users.find((u) => u.role === "MERCHANT");
          const rider = users.find((u) => u.role === "RIDER");
          set({
            users,
            catalog,
            customerId: customer?.id ?? null,
            merchantId: merchant?.id ?? null,
            riderId: rider?.id ?? null,
            bootstrapped: true,
          });
        } catch (error) {
          set({ bootstrapped: true });
          get().pushToast({
            tone: "error",
            title: "Could not reach the MorselGrid API",
            message: error instanceof Error ? error.message : "Unknown error",
          });
        }
      },

      setView: (view) => set({ view }),

      setMode: (mode) => set({ mode }),
      setSearch: (search) => set({ search }),
      toggleVegOnly: () => set((s) => ({ vegOnly: !s.vegOnly })),
      toggleBestsellerOnly: () => set((s) => ({ bestsellerOnly: !s.bestsellerOnly })),
      setMinHygiene: (minHygiene) => set({ minHygiene }),
      setSelectedHub: (selectedHubId) => set({ selectedHubId }),
      setDeliveryAddress: (deliveryAddress) => set({ deliveryAddress }),
      setCartOpen: (cartOpen) => set({ cartOpen }),

      activeUserId: () => {
        const s = get();
        if (s.view === "MERCHANT") return s.merchantId;
        if (s.view === "RIDER") return s.riderId;
        return s.customerId;
      },

      activeUser: () => {
        const s = get();
        const id = s.activeUserId();
        return s.users.find((u) => u.id === id) ?? null;
      },

      addToCart: (hub, brand, item) => {
        const s = get();
        // EatSure rule: a cart is bound to exactly one physical Kitchen Hub.
        if (s.cartHubId && s.cartHubId !== hub.id) {
          set({
            conflict: {
              incoming: { hub, item, brandId: brand.id, brandName: brand.name },
              currentHubName: s.cartHubName ?? "your current hub",
            },
          });
          return "conflict";
        }
        const id = lineId(item.id);
        const existing = s.cart.find((l) => l.lineId === id);
        const next = existing
          ? s.cart.map((l) => (l.lineId === id ? { ...l, quantity: l.quantity + 1 } : l))
          : [
              ...s.cart,
              {
                lineId: id,
                menuItemId: item.id,
                name: item.name,
                brandId: brand.id,
                brandName: brand.name,
                price: item.price,
                quantity: 1,
                isVeg: item.isVeg,
                temperatureTag: item.temperatureTag,
                image: item.image,
              } satisfies CartLine,
            ];
        set({ cart: next, cartHubId: hub.id, cartHubName: hub.name, conflict: null });
        return "added";
      },

      confirmReplaceCart: () => {
        const { conflict } = get();
        if (!conflict) return;
        const { hub, item, brandId, brandName } = conflict.incoming;
        set({
          cart: [
            {
              lineId: lineId(item.id),
              menuItemId: item.id,
              name: item.name,
              brandId,
              brandName,
              price: item.price,
              quantity: 1,
              isVeg: item.isVeg,
              temperatureTag: item.temperatureTag,
              image: item.image,
            },
          ],
          cartHubId: hub.id,
          cartHubName: hub.name,
          conflict: null,
        });
        get().pushToast({ tone: "info", title: "Cart replaced", message: `Now ordering from ${hub.name}` });
      },

      dismissConflict: () => set({ conflict: null }),

      setQuantity: (id, quantity) =>
        set((s) => ({
          cart:
            quantity <= 0
              ? s.cart.filter((l) => l.lineId !== id)
              : s.cart.map((l) => (l.lineId === id ? { ...l, quantity } : l)),
        })),

      removeLine: (id) =>
        set((s) => {
          const cart = s.cart.filter((l) => l.lineId !== id);
          return { cart, cartHubId: cart.length ? s.cartHubId : null, cartHubName: cart.length ? s.cartHubName : null };
        }),

      clearCart: () => set({ cart: [], cartHubId: null, cartHubName: null, conflict: null, cartOpen: false }),

      refreshUser: async () => {
        const { api } = await import("./api");
        try {
          const users = await api.getUsers();
          set({ users });
        } catch {
          /* non-fatal */
        }
      },

      pushToast: (toast) => {
        const id = Math.random().toString(36).slice(2);
        set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
        setTimeout(() => get().dismissToast(id), 5200);
      },

      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    }),
    {
      name: "morselgrid-store",
      partialize: (s) => ({
        view: s.view,
        cart: s.cart,
        cartHubId: s.cartHubId,
        cartHubName: s.cartHubName,
        deliveryAddress: s.deliveryAddress,
        mode: s.mode,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);

// ---------------------------------------------------------------------------
// Derived pricing selectors (mirror the server so the drawer never lies)
// ---------------------------------------------------------------------------

export function cartTotals(cart: CartLine[], distanceKm = 4.2, surgeMultiplier = 1.25) {
  const itemTotal = cart.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const brandCount = new Set(cart.map((l) => l.brandId)).size;
  const multiBrandSavings =
    brandCount > 1
      ? Math.min(Math.round((itemTotal * PRICING.MULTI_BRAND_SAVINGS_PERCENT) / 100), PRICING.MULTI_BRAND_SAVINGS_CAP)
      : 0;
  const deliveryFee = itemTotal
    ? Math.round((PRICING.BASE_DELIVERY_FEE + distanceKm * PRICING.PER_KM_DELIVERY_FEE) * surgeMultiplier)
    : 0;
  const cashback = Math.min(
    Math.round((itemTotal * PRICING.ORDER_CASHBACK_PERCENT) / 100),
    PRICING.ORDER_CASHBACK_CAP,
  );
  const payable = itemTotal - multiBrandSavings + deliveryFee;
  return { itemTotal, brandCount, multiBrandSavings, deliveryFee, cashback, payable };
}
