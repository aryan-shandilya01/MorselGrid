"use client";

import { BadgePercent, Clock, Flame, Minus, Plus, Star, Wallet } from "lucide-react";
import { useStore } from "@/lib/store";
import { PRICING } from "@/lib/constants";
import { inr, type ApiBrand, type ApiHub, type ApiMenuItem } from "@/lib/types";
import { SpiceMeter, TempBadge, VegBadge } from "./ui";

export default function MenuItemCard({
  hub,
  brand,
  item,
}: {
  hub: ApiHub;
  brand: ApiBrand;
  item: ApiMenuItem;
}) {
  const cart = useStore((s) => s.cart);
  const addToCart = useStore((s) => s.addToCart);
  const setQuantity = useStore((s) => s.setQuantity);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const pushToast = useStore((s) => s.pushToast);

  const line = cart.find((l) => l.menuItemId === item.id);

  function handleAdd() {
    const result = addToCart(hub, brand, item);
    if (result === "added") {
      pushToast({ tone: "success", title: `${item.name} added`, message: `${brand.name} · ${hub.city}` });
    }
  }

  return (
    <article className="mg-card mg-card-hover group flex flex-col overflow-hidden">
      <div className="relative h-36 w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-transparent" />

        <div className="absolute left-2.5 top-2.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-md border border-white/15 bg-ink-950/75 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-200 backdrop-blur">
            {item.category}
          </span>
          {item.isBestseller ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-brand-400/45 bg-brand-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-200 backdrop-blur">
              <Star size={9} fill="currentColor" /> Bestseller
            </span>
          ) : null}
        </div>

        <div className="absolute right-2.5 top-2.5 flex flex-col items-end gap-1.5">
          <TempBadge tag={item.temperatureTag} />
          {/* vibrant Magicpin-style deal badge */}
          <span className="inline-flex items-center gap-1 rounded-md border border-rose-400/45 bg-gradient-to-br from-rose-500/35 to-brand-500/30 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-rose-50 shadow-[0_0_18px_-6px_rgba(244,63,94,0.9)] backdrop-blur">
            <BadgePercent size={10} /> {PRICING.MULTI_BRAND_SAVINGS_PERCENT}% off
          </span>
        </div>

        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-ink-950/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200 backdrop-blur">
            <Clock size={9} /> {item.prepMinutes} min
          </span>
          <span className="text-[10px] font-semibold text-slate-300">{item.calories} kcal</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-start gap-2">
          <VegBadge isVeg={item.isVeg} className="mt-0.5" />
          <div className="min-w-0 flex-1">
            <h3 className="text-[13.5px] font-bold leading-snug text-slate-50">{item.name}</h3>
            <p className="mt-0.5 text-[11px] font-semibold text-grape-400">{brand.name}</p>
          </div>
        </div>

        <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-slate-400">{item.description}</p>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <SpiceMeter level={item.spiceLevel} />
          {item.spiceLevel > 0 ? (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-rose-400/80">
              <Flame size={9} /> spiced
            </span>
          ) : (
            <span className="text-[10px] text-slate-500">mild</span>
          )}
          <span className="ml-auto inline-flex items-center gap-0.5 text-[10px] font-semibold text-mint-400">
            <Wallet size={9} /> {PRICING.ORDER_CASHBACK_PERCENT}% back
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-base font-bold tabular-nums text-slate-50">{inr(item.price)}</span>

          {line ? (
            <div className="flex items-center gap-1 rounded-full border border-mint-500/40 bg-mint-500/12 p-0.5 shadow-[0_0_16px_-6px_rgba(16,185,129,0.8)]">
              <button
                type="button"
                onClick={() => setQuantity(line.lineId, line.quantity - 1)}
                className="grid h-7 w-7 place-items-center rounded-full text-mint-300 transition-all hover:bg-mint-500/20 active:scale-90"
                aria-label={`Decrease ${item.name}`}
              >
                <Minus size={14} />
              </button>
              <span className="w-6 text-center text-sm font-bold tabular-nums text-mint-200">{line.quantity}</span>
              <button
                type="button"
                onClick={handleAdd}
                className="grid h-7 w-7 place-items-center rounded-full text-mint-300 transition-all hover:bg-mint-500/20 active:scale-90"
                aria-label={`Increase ${item.name}`}
              >
                <Plus size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="mg-btn-primary px-4 py-1.5 text-xs transition-transform active:scale-95"
            >
              <Plus size={13} /> ADD
            </button>
          )}
        </div>
      </div>

      {line ? (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="border-t border-mint-500/25 bg-mint-500/[0.08] py-1.5 text-[11px] font-semibold text-mint-300 transition hover:bg-mint-500/15"
        >
          In cart · view tray
        </button>
      ) : null}
    </article>
  );
}
