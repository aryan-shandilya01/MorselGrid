"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bike, ChevronUp, ChefHat, Store, Wallet } from "lucide-react";
import { useStore, type AppView } from "@/lib/store";

const TABS: Array<{ id: AppView; href: string; short: string; label: string; sub: string; icon: typeof Store }> = [
  { id: "CUSTOMER", href: "/", short: "Customer", label: "Customer App", sub: "Order & track", icon: Store },
  { id: "MERCHANT", href: "/merchant", short: "Merchant", label: "Merchant KDS", sub: "Kitchen display", icon: ChefHat },
  { id: "RIDER", href: "/rider", short: "Rider", label: "Rider Partner", sub: "Delivery gigs", icon: Bike },
  { id: "WALLET", href: "/vouchers", short: "Wallet", label: "Wallet / Orders", sub: "Vouchers & ledger", icon: Wallet },
];

/**
 * Sleek collapsible demo role switcher. Collapsed it is a single pill pinned to
 * the bottom-left corner so it never blocks the viewport; tapping it expands a
 * compact menu of the four ecosystem surfaces.
 */
export default function RoleSwitcher() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);
  const activeUser = useStore((s) => s.activeUser());
  const cart = useStore((s) => s.cart);
  const cartCount = cart.reduce((n, l) => n + l.quantity, 0);

  const current =
    TABS.find((t) => pathname === t.href || (t.href !== "/" && pathname.startsWith(t.href))) ??
    TABS.find((t) => t.id === view) ??
    TABS[0];

  return (
    <div
      className={`pointer-events-none fixed left-4 z-50 flex flex-col items-start gap-2 ${
        cartCount > 0 ? "bottom-24 lg:bottom-4" : "bottom-4"
      }`}
    >
      {open ? (
        <nav className="pointer-events-auto w-60 animate-fade-up overflow-hidden rounded-2xl border border-white/10 bg-ink-900/95 p-1.5 shadow-[0_24px_70px_-24px_rgba(0,0,0,1)] backdrop-blur-2xl">
          <p className="flex items-center gap-2 px-2.5 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint-400 opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint-500" />
            </span>
            Live ecosystem
          </p>
          {TABS.map((tab) => {
            const isActive = view === tab.id || current.id === tab.id;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                onClick={() => {
                  setView(tab.id);
                  setOpen(false);
                }}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-br from-brand-400/95 to-brand-600/95 text-ink-950 shadow-glow"
                    : "text-slate-400 hover:bg-white/[0.07] hover:text-slate-100"
                }`}
              >
                <Icon size={15} strokeWidth={2.4} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-bold leading-tight">{tab.label}</span>
                  <span className={`block text-[10px] leading-tight ${isActive ? "text-ink-900/75" : "text-slate-500"}`}>
                    {tab.sub}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/12 bg-ink-900/90 py-2 pl-3 pr-2.5 text-xs font-semibold text-slate-200 shadow-[0_16px_40px_-18px_rgba(0,0,0,1)] backdrop-blur-2xl transition hover:border-white/25 hover:text-slate-50"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint-400 opacity-70" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-mint-500" />
        </span>
        <span className="text-slate-400">Demo Mode:</span>
        <span className="font-bold text-brand-400">{current.short}</span>
        {activeUser ? <span className="hidden text-slate-500 sm:inline">· {activeUser.name.split(" ")[0]}</span> : null}
        <ChevronUp
          size={14}
          className={`ml-0.5 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
    </div>
  );
}
