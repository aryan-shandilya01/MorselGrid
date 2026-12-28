"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeIndianRupee,
  Clock,
  Loader2,
  Minus,
  Plus,
  Store,
  Trash2,
  Truck,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { cartTotals, useStore } from "@/lib/store";
import { api } from "@/lib/api";
import { inr } from "@/lib/types";
import { PRICING } from "@/lib/constants";
import { VegBadge } from "./ui";

export default function CartDrawer() {
  const router = useRouter();
  const cartOpen = useStore((s) => s.cartOpen);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const cart = useStore((s) => s.cart);
  const cartHubName = useStore((s) => s.cartHubName);
  const setQuantity = useStore((s) => s.setQuantity);
  const removeLine = useStore((s) => s.removeLine);
  const clearCart = useStore((s) => s.clearCart);
  const deliveryAddress = useStore((s) => s.deliveryAddress);
  const setDeliveryAddress = useStore((s) => s.setDeliveryAddress);
  const activeUserId = useStore((s) => s.activeUserId());
  const activeUser = useStore((s) => s.activeUser());
  const pushToast = useStore((s) => s.pushToast);
  const refreshUser = useStore((s) => s.refreshUser);
  const [placing, setPlacing] = useState(false);

  const totals = cartTotals(cart);
  const grouped = cart.reduce<Record<string, typeof cart>>((acc, line) => {
    acc[line.brandName] = acc[line.brandName] ? [...acc[line.brandName], line] : [line];
    return acc;
  }, {});
  const brandCount = Object.keys(grouped).length;
  const balance = activeUser?.walletBalance ?? 0;
  const canAfford = balance >= totals.payable;

  async function placeOrder() {
    if (!activeUserId) {
      pushToast({ tone: "error", title: "No customer identity loaded", message: "The demo identities failed to load. Retry in a moment." });
      return;
    }
    if (!cart.length) return;
    if (!canAfford) {
      pushToast({
        tone: "error",
        title: "Insufficient wallet balance",
        message: `Needed ${inr(totals.payable)}, available ${inr(balance)}.`,
      });
      return;
    }
    setPlacing(true);
    try {
      const order = await api.createOrder({
        userId: activeUserId,
        items: cart.map((l) => ({ menuItemId: l.menuItemId, quantity: l.quantity })),
        deliveryAddress,
      });
      clearCart();
      await refreshUser();
      pushToast({
        tone: "success",
        title: `Order ${order.orderNumber} placed`,
        message: `${inr(order.totalAmount)} debited from wallet · 30-minute express SLA armed.`,
      });
      router.push(`/orders/${order.id}`);
    } catch (error) {
      pushToast({
        tone: "error",
        title: "Order failed",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setPlacing(false);
    }
  }

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[65] flex justify-end">
      <button
        type="button"
        aria-label="Close cart"
        onClick={() => setCartOpen(false)}
        className="absolute inset-0 cursor-default bg-ink-950/75 backdrop-blur-sm"
      />

      <aside className="relative flex h-full w-full max-w-md animate-slide-in flex-col border-l border-white/10 bg-ink-900/97 shadow-[0_0_80px_-20px_rgba(0,0,0,1)]">
        {/* header */}
        <header className="flex items-start justify-between gap-3 border-b border-white/[0.07] p-5">
          <div>
            <p className="mg-label">Unified Multi-Brand Cart</p>
            <h2 className="mt-1 flex items-center gap-2 text-lg font-bold text-slate-50">
              <Store size={17} className="text-brand-400" />
              {cartHubName ?? "Your tray"}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {brandCount > 1
                ? `${brandCount} virtual brands · single delivery fee · one rider`
                : "Dishes from this Kitchen Hub"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/10 hover:text-slate-100"
            aria-label="Close cart"
          >
            <X size={16} />
          </button>
        </header>

        {/* body */}
        <div className="mg-scroll flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <Store size={26} className="text-slate-500" />
              </div>
              <p className="text-sm font-semibold text-slate-300">Your cart is empty</p>
              <p className="mt-1 max-w-[240px] text-xs text-slate-500">
                Add dishes from any virtual brand inside a Kitchen Hub — mix brands, pay one delivery fee.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {Object.entries(grouped).map(([brandName, lines]) => (
                <div key={brandName}>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-grape-400">{brandName}</span>
                    <span className="h-px flex-1 bg-white/10" />
                  </div>
                  <ul className="space-y-2.5">
                    {lines.map((line) => (
                      <li key={line.lineId} className="flex gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={line.image}
                          alt={line.name}
                          loading="lazy"
                          className="h-14 w-14 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start gap-1.5">
                            <VegBadge isVeg={line.isVeg} className="mt-0.5" />
                            <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-slate-100">{line.name}</p>
                          </div>
                          <p className="mt-1 text-xs text-slate-400">{inr(line.price)} each</p>
                        </div>
                        <div className="flex flex-col items-end justify-between gap-2">
                          <div className="flex items-center gap-1 rounded-lg border border-white/12 bg-ink-900 p-0.5">
                            <button
                              type="button"
                              onClick={() => setQuantity(line.lineId, line.quantity - 1)}
                              className="rounded-md p-1 text-slate-300 transition hover:bg-white/10"
                              aria-label={`Decrease ${line.name}`}
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-5 text-center text-xs font-bold tabular-nums text-slate-100">{line.quantity}</span>
                            <button
                              type="button"
                              onClick={() => setQuantity(line.lineId, line.quantity + 1)}
                              className="rounded-md p-1 text-slate-300 transition hover:bg-white/10"
                              aria-label={`Increase ${line.name}`}
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-100">{inr(line.price * line.quantity)}</span>
                            <button
                              type="button"
                              onClick={() => removeLine(line.lineId)}
                              className="rounded-md p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-400"
                              aria-label={`Remove ${line.name}`}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3.5">
                <p className="mg-label mb-1.5">Delivery address</p>
                <textarea
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  rows={2}
                  className="mg-input resize-none text-xs"
                  placeholder="Flat, street, landmark, pincode"
                />
              </div>
            </div>
          )}
        </div>

        {/* footer */}
        {cart.length > 0 ? (
          <footer className="border-t border-white/[0.07] bg-ink-950/70 p-5">
            <div className="space-y-1.5 text-sm">
              <Row label="Item Total" value={inr(totals.itemTotal)} />
              {totals.multiBrandSavings > 0 ? (
                <Row
                  label={`Multi-Brand Combo Savings (${PRICING.MULTI_BRAND_SAVINGS_PERCENT}%)`}
                  value={`− ${inr(totals.multiBrandSavings)}`}
                  tone="mint"
                />
              ) : (
                <Row label="Multi-Brand Combo Savings" value="Add a 2nd brand to unlock" muted />
              )}
              <Row
                label="Delivery Fee"
                value={inr(totals.deliveryFee)}
                icon={<Truck size={12} className="text-slate-500" />}
              />
              <Row
                label="Wallet Cashback"
                value={`+ ${inr(totals.cashback)}`}
                tone="mint"
                icon={<BadgeIndianRupee size={12} className="text-mint-400" />}
              />
              <div className="my-2 h-px bg-white/10" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-100">To Pay from Wallet</span>
                <span className="text-xl font-bold tabular-nums text-slate-50">{inr(totals.payable)}</span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/40 bg-brand-500/12 px-2.5 py-1 text-[11px] font-semibold text-brand-300">
                <Zap size={11} /> 30-Min Express SLA
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                <Wallet size={11} /> Balance {inr(balance)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                <Clock size={11} /> ETA {22 + Math.min(cart.length * 2, 8)}–{PRICING.SLA_MINUTES} min
              </span>
            </div>

            <button
              type="button"
              onClick={placeOrder}
              disabled={placing || !canAfford}
              className="mg-btn-primary mt-3 w-full py-3 text-[15px]"
            >
              {placing ? <Loader2 size={16} className="animate-spin" /> : <BadgeIndianRupee size={16} />}
              {placing ? "Placing order…" : canAfford ? `Pay ${inr(totals.payable)} from Wallet` : "Insufficient wallet balance"}
            </button>
            {!canAfford ? (
              <p className="mt-2 text-center text-[11px] text-rose-400">
                Short by {inr(totals.payable - balance)}. Remove items or top up the demo wallet.
              </p>
            ) : null}
          </footer>
        ) : null}
      </aside>
    </div>
  );
}

function Row({
  label,
  value,
  tone,
  muted,
  icon,
}: {
  label: string;
  value: string;
  tone?: "mint";
  muted?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={`flex items-center gap-1.5 text-xs ${muted ? "text-slate-500" : "text-slate-400"}`}>
        {icon}
        {label}
      </span>
      <span
        className={`text-xs font-semibold tabular-nums ${
          tone === "mint" ? "text-mint-400" : muted ? "text-slate-500" : "text-slate-200"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
