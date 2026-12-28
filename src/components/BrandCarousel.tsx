"use client";

import { Building2, Clock, Layers, Star, Store } from "lucide-react";
import { useStore } from "@/lib/store";
import { inr } from "@/lib/types";
import { PRICING } from "@/lib/constants";
import { HygieneBadge, TempBadge } from "./ui";

/**
 * "Explore Virtual Brands & Kitchen Hubs" — Zomato-style restaurant cards with
 * a cover photo, rating pill, offer ribbon, delivery estimate and certifications.
 */
export default function BrandCarousel() {
  const catalog = useStore((s) => s.catalog);
  const setSearch = useStore((s) => s.setSearch);
  const setMode = useStore((s) => s.setMode);
  const selectedHubId = useStore((s) => s.selectedHubId);
  const setSelectedHub = useStore((s) => s.setSelectedHub);

  const hubs = catalog?.hubs ?? [];
  if (!hubs.length) return null;

  function exploreBrand(name: string, hubId: string) {
    setSelectedHub(hubId);
    setSearch(name);
    setMode("ALL");
    document.getElementById("mg-menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="pb-2">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mg-label mb-1">Discover</p>
          <h2 className="text-lg font-bold tracking-tight text-slate-50 sm:text-xl">
            Explore Virtual Brands &amp; Kitchen Hubs
          </h2>
        </div>
        <div className="mg-scroll flex gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedHub(null)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
              selectedHubId === null
                ? "border-brand-400/45 bg-brand-500/12 text-brand-300"
                : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-white/20 hover:text-slate-100"
            }`}
          >
            <Layers size={11} /> All hubs
          </button>
          {hubs.map((hub) => {
            const active = selectedHubId === hub.id;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => setSelectedHub(hub.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  active
                    ? "border-brand-400/45 bg-brand-500/12 text-brand-300"
                    : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-white/20 hover:text-slate-100"
                }`}
              >
                <Building2 size={11} /> {hub.city}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mg-scroll flex gap-4 overflow-x-auto pb-2">
        {hubs
          .filter((hub) => (selectedHubId ? hub.id === selectedHubId : true))
          .flatMap((hub) =>
            hub.brands.map((brand) => {
              const prices = brand.menuItems.map((m) => m.price);
              const forOne = prices.length ? Math.min(...prices) : 0;
              const eta = hub.prepSlaMinutes + 14;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => exploreBrand(brand.name, hub.id)}
                  className="mg-card mg-card-hover group w-[300px] shrink-0 overflow-hidden text-left"
                >
                  <div className="relative h-36 w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={brand.image}
                      alt={brand.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-transparent" />

                    {/* offer ribbon */}
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md border border-rose-400/45 bg-gradient-to-br from-rose-500/40 to-brand-500/30 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-rose-50 shadow-[0_0_18px_-6px_rgba(244,63,94,0.9)] backdrop-blur">
                      {PRICING.MULTI_BRAND_SAVINGS_PERCENT}% off up to {inr(PRICING.MULTI_BRAND_SAVINGS_CAP)}
                    </span>

                    <span className="absolute right-2.5 top-2.5">
                      <TempBadge tag={brand.temperatureTag} />
                    </span>

                    {/* rating + eta */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-mint-500 px-1.5 py-0.5 text-[11px] font-extrabold text-ink-950">
                        <Star size={10} fill="currentColor" /> {brand.rating.toFixed(1)}
                        <span className="font-semibold opacity-70">({(brand.ratingCount / 1000).toFixed(1)}k)</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-ink-950/75 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200 backdrop-blur">
                        <Clock size={9} /> {eta}–{eta + 5} min
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-bold text-slate-50">{brand.name}</p>
                        <p className="mt-0.5 truncate text-[11px] font-semibold text-grape-400">
                          {brand.cuisine} · {brand.tagline}
                        </p>
                      </div>
                      <HygieneBadge score={brand.hygieneScore} />
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                        <Store size={9} /> {brand.menuItems.length} dishes
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                        {inr(forOne)} for one
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
                      <span className="inline-flex min-w-0 items-center gap-1 text-[10.5px] text-slate-500">
                        <Building2 size={10} className="shrink-0 text-brand-400" />
                        <span className="truncate">{hub.name.replace("MorselGrid Kitchen Hub — ", "")}</span>
                      </span>
                      <span className="shrink-0 text-[11px] font-bold text-brand-400 transition group-hover:translate-x-0.5">
                        Explore →
                      </span>
                    </div>
                  </div>
                </button>
              );
            }),
          )}
      </div>
    </section>
  );
}
