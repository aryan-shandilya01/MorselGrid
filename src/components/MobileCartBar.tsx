"use client";

import { ArrowRight, ShoppingBag } from "lucide-react";
import { cartTotals, useStore } from "@/lib/store";
import { inr } from "@/lib/types";

/** Sticky mobile checkout bar — the "View Cart" strip every real food app shows. */
export default function MobileCartBar() {
  const cart = useStore((s) => s.cart);
  const setCartOpen = useStore((s) => s.setCartOpen);

  const count = cart.reduce((n, l) => n + l.quantity, 0);
  if (count === 0) return null;

  const totals = cartTotals(cart);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 lg:hidden">
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-brand-400/40 bg-gradient-to-r from-brand-500 to-brand-600 px-4 py-3 text-ink-950 shadow-[0_20px_50px_-16px_rgba(249,115,22,0.8)] active:scale-[0.98]"
      >
        <span className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink-950/20">
            <ShoppingBag size={17} strokeWidth={2.6} />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-[11px] font-bold uppercase tracking-wide opacity-80">
              {count} item{count > 1 ? "s" : ""} · {inr(totals.payable)}
            </span>
            <span className="block text-[10px] font-semibold opacity-70">
              {totals.brandCount > 1 ? `${totals.brandCount} brands · single delivery fee` : "Tap to review your tray"}
            </span>
          </span>
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-extrabold">
          View Tray <ArrowRight size={16} />
        </span>
      </button>
    </div>
  );
}
