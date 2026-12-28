"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgePercent, ShieldCheck, Sparkles, Timer } from "lucide-react";
import { useStore } from "@/lib/store";
import { PRICING } from "@/lib/constants";

type Slide = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  href?: string;
  scroll?: boolean;
  image: string;
  theme: string;
  chips: Array<{ icon: typeof Timer; label: string }>;
};

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80";

/**
 * Auto-rotating promotional banner — the first thing a consumer sees, exactly
 * like the hero carousels on Zomato / Swiggy. Slides are built from live catalog
 * data so no copy is ever fabricated.
 */
export default function PromoBanner() {
  const catalog = useStore((s) => s.catalog);
  const setMode = useStore((s) => s.setMode);
  const [index, setIndex] = useState(0);

  const slides = useMemo<Slide[]>(() => {
    const hubs = catalog?.hubs ?? [];
    const brands = hubs.flatMap((h) => h.brands);
    const topBrand = [...brands].sort((a, b) => b.rating - a.rating)[0];
    const vouchers = catalog?.vouchers ?? [];
    const bestVoucher = [...vouchers].sort((a, b) => b.discountPercent - a.discountPercent)[0];

    return [
      {
        id: "sla",
        eyebrow: "Express guarantee",
        title: `${PRICING.SLA_MINUTES}-minute delivery, or ₹${PRICING.LATE_REFUND_AMOUNT} back`,
        subtitle:
          "Hot-sealed, temperature-tracked and rider-live. If the express clock is breached, the SLA engine credits your wallet automatically.",
        ctaLabel: "Order now",
        scroll: true,
        image: hubs[0]?.image ?? FALLBACK_IMG,
        theme: "from-brand-600/90 via-rose-600/70 to-ink-950/95",
        chips: [
          { icon: Timer, label: `${PRICING.SLA_MINUTES}-min SLA` },
          { icon: ShieldCheck, label: "Hygiene audited" },
          { icon: Sparkles, label: `${PRICING.ORDER_CASHBACK_PERCENT}% wallet cashback` },
        ],
      },
      {
        id: "brand",
        eyebrow: "Top rated near you",
        title: topBrand ? `${topBrand.name}` : "Chef-built kitchens",
        subtitle: topBrand
          ? `${topBrand.tagline} · ${topBrand.cuisine}. Rated ${topBrand.rating.toFixed(1)} by ${topBrand.ratingCount.toLocaleString("en-IN")} diners.`
          : "Discover chef-built virtual brands across every kitchen hub.",
        ctaLabel: "Explore menu",
        scroll: true,
        image: topBrand?.image ?? FALLBACK_IMG,
        theme: "from-grape-600/90 via-indigo-600/70 to-ink-950/95",
        chips: [
          { icon: Sparkles, label: "Multi-brand food court" },
          { icon: ShieldCheck, label: "Batch temp certified" },
        ],
      },
      {
        id: "dinein",
        eyebrow: "Magicpin dine-in",
        title: bestVoucher
          ? `Up to ${bestVoucher.discountPercent}% off dine-in vouchers`
          : "Discounted dine-in vouchers",
        subtitle: bestVoucher
          ? `${bestVoucher.vendorName} and more — buy prepaid vouchers from your wallet and redeem at the table.`
          : "Buy prepaid vouchers from your wallet, redeem at the table and earn instant cashback.",
        ctaLabel: "Grab a deal",
        href: "/vouchers",
        image: bestVoucher?.image ?? FALLBACK_IMG,
        theme: "from-mint-600/90 via-teal-600/70 to-ink-950/95",
        chips: [
          { icon: BadgePercent, label: "Instant savings" },
          { icon: Sparkles, label: "Wallet cashback" },
        ],
      },
    ];
  }, [catalog]);

  useEffect(() => {
    if (slides.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(id);
  }, [slides.length]);

  const active = slides[index] ?? slides[0];

  function goExplore() {
    setMode("ALL");
    document.getElementById("mg-menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-950">
      {/* slides */}
      <div className="relative h-[280px] sm:h-[300px]">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}
            aria-hidden={i !== index}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${slide.theme}`} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-luminosity"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink-950/95 via-ink-950/60 to-transparent" />
          </div>
        ))}

        {/* content */}
        <div className="relative flex h-full flex-col justify-center gap-3 p-6 sm:max-w-[62%] sm:p-9">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur">
            <Sparkles size={11} /> {active.eyebrow}
          </span>
          <h1 className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-[34px]">
            {active.title}
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-slate-200/90">{active.subtitle}</p>

          <div className="mt-1 flex flex-wrap items-center gap-2">
            {active.href ? (
              <Link href={active.href} className="mg-btn-primary px-5 py-2.5 text-sm">
                {active.ctaLabel} <ArrowRight size={15} />
              </Link>
            ) : (
              <button type="button" onClick={goExplore} className="mg-btn-primary px-5 py-2.5 text-sm">
                {active.ctaLabel} <ArrowRight size={15} />
              </button>
            )}
            <div className="hidden items-center gap-2 sm:flex">
              {active.chips.map((chip) => {
                const Icon = chip.icon;
                return (
                  <span
                    key={chip.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur"
                  >
                    <Icon size={12} /> {chip.label}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* dots */}
        {slides.length > 1 ? (
          <div className="absolute bottom-4 right-5 flex items-center gap-1.5">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Show slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? "w-6 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
