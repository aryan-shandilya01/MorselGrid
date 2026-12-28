"use client";

import Link from "next/link";
import { Lock, Mail, MapPin, Phone, ShieldCheck, Snowflake, Timer, Utensils } from "lucide-react";
import { LOCATION } from "./CustomerHeader";
import { PRICING } from "@/lib/constants";

const PLATFORM_LINKS = [
  { href: "/", label: "Home & Discovery" },
  { href: "/vouchers", label: "Wallet & Orders" },
  { href: "/merchant", label: "Merchant KDS" },
  { href: "/rider", label: "Rider Partner" },
];

const TRUST_POINTS = [
  { icon: ShieldCheck, label: "FSSAI hygiene audited" },
  { icon: Snowflake, label: "Cold-chain segregated" },
  { icon: Timer, label: `${PRICING.SLA_MINUTES}-min express SLA` },
  { icon: Lock, label: "PCI-secure wallet" },
];

/** Full consumer-app footer with real routes, support contacts and trust badges. */
export default function SiteFooter() {
  return (
    <footer className="mt-10 rounded-3xl border border-white/[0.07] bg-white/[0.02] p-6 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        {/* brand */}
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-glow">
              <Utensils size={17} className="text-ink-950" strokeWidth={2.6} />
            </span>
            <span className="text-[15px] font-extrabold tracking-tight text-slate-50">
              Morsel<span className="text-brand-400">Grid</span>
            </span>
          </Link>
          <p className="mt-3 max-w-xs text-[12px] leading-relaxed text-slate-400">
            One ecosystem for hyperlocal delivery, multi-brand cloud-kitchen food courts, dine-in voucher commerce and a
            live 30-minute express guarantee.
          </p>
          <div className="mt-4 flex items-center gap-2">
            {["IG", "X", "YT", "in"].map((label) => (
              <span
                key={label}
                className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-[11px] font-bold text-slate-300 transition hover:border-white/25 hover:text-slate-50"
                aria-hidden
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* platform */}
        <div>
          <p className="mg-label mb-3">Platform</p>
          <ul className="space-y-2">
            {PLATFORM_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[12.5px] text-slate-400 transition hover:text-brand-300">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* support */}
        <div>
          <p className="mg-label mb-3">Support</p>
          <ul className="space-y-2.5 text-[12.5px] text-slate-400">
            <li>
              <a href="mailto:care@morselgrid.com" className="inline-flex items-center gap-2 transition hover:text-brand-300">
                <Mail size={13} /> care@morselgrid.com
              </a>
            </li>
            <li>
              <a href="tel:+918008001234" className="inline-flex items-center gap-2 transition hover:text-brand-300">
                <Phone size={13} /> +91 800 800 1234
              </a>
            </li>
            <li className="inline-flex items-start gap-2">
              <MapPin size={13} className="mt-0.5 shrink-0 text-brand-400" />
              <span>
                {LOCATION.city}
                <br />
                <span className="text-slate-500">{LOCATION.zone}</span>
              </span>
            </li>
          </ul>
        </div>

        {/* trust */}
        <div>
          <p className="mg-label mb-3">Trust &amp; safety</p>
          <ul className="flex flex-wrap gap-2">
            {TRUST_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <li
                  key={point.label}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-slate-300"
                >
                  <Icon size={12} className="text-mint-400" /> {point.label}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-5 sm:flex-row">
        <p className="text-[11px] text-slate-500">
          © {new Date().getFullYear()} MorselGrid Technologies Pvt. Ltd. · All rights reserved.
        </p>
        <div className="flex items-center gap-2">
          {["UPI", "Visa", "Mastercard", "RuPay"].map((method) => (
            <span
              key={method}
              className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-slate-400"
            >
              {method}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
