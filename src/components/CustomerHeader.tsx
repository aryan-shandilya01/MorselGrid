"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeIndianRupee,
  ChevronDown,
  Coins,
  Layers,
  MapPin,
  Search,
  ShoppingBag,
  Sparkles,
  Ticket,
  Timer,
  Truck,
  Utensils,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useStore, type DiscoveryMode } from "@/lib/store";
import { inr } from "@/lib/types";

const NAV = [
  { href: "/", label: "Discover" },
  { href: "/vouchers", label: "Vouchers & Wallet" },
  { href: "/merchant", label: "Merchant" },
  { href: "/rider", label: "Rider" },
];

/** Consumer-friendly tab labels for the three discovery surfaces. */
const MODE_TABS: Array<{ id: DiscoveryMode; label: string; icon: typeof UtensilsCrossed }> = [
  { id: "ALL", label: "Delivery", icon: UtensilsCrossed },
  { id: "MULTI_BRAND", label: "EatSure Food Court", icon: Layers },
  { id: "DINE_IN", label: "Magicpin Dine-In", icon: Ticket },
];

export const LOCATION = { city: "Greater Noida", zone: "Express 30-Min Zone" };

export default function CustomerHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const activeUser = useStore((s) => s.activeUser());
  const cart = useStore((s) => s.cart);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const search = useStore((s) => s.search);
  const setSearch = useStore((s) => s.setSearch);
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);

  const count = cart.reduce((n, l) => n + l.quantity, 0);

  return (
    <>
      {/* announcement strip */}
      <div className="border-b border-white/[0.06] bg-gradient-to-r from-brand-600/15 via-grape-600/10 to-mint-600/15">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto px-4 py-1.5 text-[11px] font-medium text-slate-300 sm:justify-center sm:px-6">
          <span className="inline-flex shrink-0 items-center gap-1.5">
            <Timer size={11} className="text-brand-400" /> 30-min express delivery
          </span>
          <span className="shrink-0 text-slate-600">•</span>
          <span className="inline-flex shrink-0 items-center gap-1.5">
            <Truck size={11} className="text-mint-400" /> Free delivery over ₹199
          </span>
          <span className="shrink-0 text-slate-600">•</span>
          <span className="inline-flex shrink-0 items-center gap-1.5">
            <BadgeIndianRupee size={11} className="text-grape-400" /> 5% wallet cashback
          </span>
          <span className="shrink-0 text-slate-600">•</span>
          <span className="inline-flex shrink-0 items-center gap-1.5">
            <Sparkles size={11} className="text-brand-400" /> ₹100 late-delivery refund
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-ink-950/85 backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* -------- Row 1: brand · location · wallet · tray -------- */}
        <div className="flex flex-wrap items-center gap-2.5 py-3">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-glow">
              <Utensils size={17} className="text-ink-950" strokeWidth={2.6} />
            </span>
            <span className="leading-none">
              <span className="block text-[15px] font-extrabold tracking-tight text-slate-50">
                Morsel<span className="text-brand-400">Grid</span>
              </span>
              <span className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500 sm:block">
                Food-Tech Super-App
              </span>
            </span>
          </Link>

          {/* Location selector */}
          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-left transition hover:border-white/20"
            title="Change delivery location"
          >
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-500/15 text-brand-400">
              <MapPin size={14} />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1 text-xs font-bold text-slate-100">
                {LOCATION.city}
                <ChevronDown size={11} className="text-slate-500" />
              </span>
              <span className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-mint-400">
                <Timer size={9} />
                {LOCATION.zone}
              </span>
            </span>
          </button>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    active ? "bg-white/10 text-slate-50" : "text-slate-400 hover:bg-white/[0.06] hover:text-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-mint-500/30 bg-mint-500/[0.08] px-3 py-2">
              <Coins size={13} className="text-mint-400" />
              <span className="text-xs font-bold tabular-nums text-mint-300">
                {inr(activeUser?.walletBalance ?? 0)}
              </span>
            </div>
            <div className="hidden items-center gap-1.5 rounded-xl border border-grape-500/30 bg-grape-500/[0.08] px-3 py-2 xl:flex">
              <Sparkles size={13} className="text-grape-400" />
              <span className="text-xs font-bold tabular-nums text-grape-300">
                {(activeUser?.loyaltyPoints ?? 0).toLocaleString("en-IN")} pts
              </span>
            </div>

            <Link
              href="/vouchers"
              className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/20 sm:flex"
            >
              <Ticket size={13} /> Vault
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 px-3.5 py-2 text-xs font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500 active:scale-[0.97]"
            >
              <ShoppingBag size={14} strokeWidth={2.5} />
              Tray
              {count > 0 ? (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink-950 px-1 text-[10px] font-bold text-brand-400">
                  {count}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {/* -------- Row 2: discovery search + mode tabs (home only) -------- */}
        {isHome ? (
          <div className="flex flex-col gap-2.5 pb-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  mode === "DINE_IN"
                    ? "Search restaurants, localities or voucher deals…"
                    : "Search for biryani, burgers, pizza, healthy bowls…"
                }
                className="mg-input py-2.5 pl-10 pr-10 text-sm"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-white/10 hover:text-slate-200"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              ) : (
                <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 sm:flex">
                  <BadgeIndianRupee size={10} /> Live
                </span>
              )}
            </div>

            <div className="mg-scroll flex gap-1.5 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.03] p-1">
              {MODE_TABS.map((tab) => {
                const active = mode === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMode(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                      active
                        ? "bg-gradient-to-br from-brand-400 to-brand-600 text-ink-950 shadow-glow"
                        : "text-slate-400 hover:bg-white/[0.07] hover:text-slate-100"
                    }`}
                  >
                    <Icon size={13} strokeWidth={2.6} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
      </header>
    </>
  );
}
