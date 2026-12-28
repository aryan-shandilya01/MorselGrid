"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChefHat,
  Clock,
  Layers,
  Search,
  SlidersHorizontal,
  Star,
  Ticket,
  Timer,
  TrendingUp,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { inr } from "@/lib/types";
import { PRICING } from "@/lib/constants";
import CustomerHeader from "@/components/CustomerHeader";
import PromoBanner from "@/components/PromoBanner";
import CategoryRail from "@/components/CategoryRail";
import ActiveOrdersStrip from "@/components/ActiveOrdersStrip";
import BrandCarousel from "@/components/BrandCarousel";
import MenuItemCard from "@/components/MenuItemCard";
import VoucherCard from "@/components/VoucherCard";
import CartDrawer from "@/components/CartDrawer";
import CartConflictModal from "@/components/CartConflictModal";
import MobileCartBar from "@/components/MobileCartBar";
import SiteFooter from "@/components/SiteFooter";
import { HygieneBadge, SectionHeading, StarRating } from "@/components/ui";

export default function HomePage() {
  const catalog = useStore((s) => s.catalog);
  const mode = useStore((s) => s.mode);
  const search = useStore((s) => s.search);
  const vegOnly = useStore((s) => s.vegOnly);
  const toggleVegOnly = useStore((s) => s.toggleVegOnly);
  const bestsellerOnly = useStore((s) => s.bestsellerOnly);
  const toggleBestsellerOnly = useStore((s) => s.toggleBestsellerOnly);
  const minHygiene = useStore((s) => s.minHygiene);
  const setMinHygiene = useStore((s) => s.setMinHygiene);
  const selectedHubId = useStore((s) => s.selectedHubId);
  const setSelectedHub = useStore((s) => s.setSelectedHub);
  const bootstrapped = useStore((s) => s.bootstrapped);

  const [voucherCity, setVoucherCity] = useState<string>("ALL");
  const [tempFilter, setTempFilter] = useState<string>("ALL");

  const hubs = catalog?.hubs ?? [];
  const vouchers = catalog?.vouchers ?? [];

  const activeHub = useMemo(() => {
    if (!hubs.length) return null;
    return hubs.find((h) => h.id === selectedHubId) ?? hubs[0];
  }, [hubs, selectedHubId]);

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    const predicate = (name: string, description: string, brandName: string, cuisine: string, category: string) => {
      if (!q) return true;
      return (
        name.toLowerCase().includes(q) ||
        description.toLowerCase().includes(q) ||
        brandName.toLowerCase().includes(q) ||
        cuisine.toLowerCase().includes(q) ||
        category.toLowerCase().includes(q)
      );
    };
    return { predicate };
  }, [search]);

  const voucherCities = useMemo(
    () => ["ALL", ...Array.from(new Set(vouchers.map((v) => v.city)))],
    [vouchers],
  );

  const filteredVouchers = useMemo(
    () =>
      vouchers.filter((v) => {
        if (voucherCity !== "ALL" && v.city !== voucherCity) return false;
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          v.title.toLowerCase().includes(q) ||
          v.vendorName.toLowerCase().includes(q) ||
          v.vendorType.toLowerCase().includes(q) ||
          v.locality.toLowerCase().includes(q) ||
          v.city.toLowerCase().includes(q)
        );
      }),
    [vouchers, voucherCity, search],
  );

  const hubSections = useMemo(() => {
    if (!catalog) return [];
    const hubList = mode === "MULTI_BRAND" && activeHub ? [activeHub] : catalog.hubs;
    return hubList
      .map((hub) => ({
        hub,
        brands: hub.brands
          .map((brand) => ({
            brand,
            items: brand.menuItems.filter((item) => {
              if (brand.hygieneScore < minHygiene) return false;
              if (vegOnly && !item.isVeg) return false;
              if (bestsellerOnly && !item.isBestseller) return false;
              if (tempFilter !== "ALL" && item.temperatureTag !== tempFilter) return false;
              return matches.predicate(item.name, item.description, brand.name, brand.cuisine, item.category);
            }),
          }))
          .filter((entry) => entry.items.length > 0),
      }))
      .filter((section) => section.brands.length > 0);
  }, [catalog, mode, activeHub, minHygiene, vegOnly, bestsellerOnly, tempFilter, matches]);

  const totalVisible = hubSections.reduce(
    (sum, s) => sum + s.brands.reduce((n, b) => n + b.items.length, 0),
    0,
  );

  const filtersActive = vegOnly || bestsellerOnly || minHygiene > 0 || tempFilter !== "ALL" || search.trim() !== "";

  function resetFilters() {
    useStore.setState({ vegOnly: false, bestsellerOnly: false, minHygiene: 0, search: "" });
    setTempFilter("ALL");
  }

  return (
    <div className="min-h-screen pb-32">
      <CustomerHeader />

      <main className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* ---------------- Promo banner ---------------- */}
        <section className="pt-5">
          <PromoBanner />
        </section>

        {/* ---------------- Live orders ---------------- */}
        <section className="pt-6">
          <ActiveOrdersStrip />
        </section>

        {/* ---------------- Category rail ---------------- */}
        {mode !== "DINE_IN" ? (
          <section className="pt-6">
            <CategoryRail />
          </section>
        ) : null}

        {/* ---------------- Brand & hub carousel ---------------- */}
        {mode !== "DINE_IN" ? (
          <section className="pt-7">
            <BrandCarousel />
          </section>
        ) : null}

        {/* ---------------- Hub selector for multi-brand court ---------------- */}
        {mode === "MULTI_BRAND" ? (
          <section className="pt-5">
            <SectionHeading
              eyebrow="EatSure model"
              title="Cloud-Kitchen Food Court"
              subtitle="Every virtual brand below operates out of one physical Kitchen Hub. Mix them freely — one cart, one rider, one delivery fee."
            />
            <div className="mg-scroll flex gap-3 overflow-x-auto pb-2">
              {hubs.map((hub) => {
                const active = activeHub?.id === hub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setSelectedHub(hub.id)}
                    className={`min-w-[290px] flex-1 overflow-hidden rounded-2xl border text-left transition-all ${
                      active
                        ? "border-grape-500/50 bg-grape-500/[0.08] shadow-glow"
                        : "border-white/[0.07] bg-white/[0.03] hover:border-white/20"
                    }`}
                  >
                    <div className="relative h-24">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={hub.image} alt={hub.name} loading="lazy" className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 to-transparent" />
                      <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-100">{hub.city}</span>
                        <HygieneBadge score={hub.hygieneScore} />
                      </div>
                    </div>
                    <div className="p-3">
                      <p className="text-[13px] font-bold text-slate-50">{hub.name}</p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">{hub.address}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="mg-chip py-0.5">
                          <Layers size={9} /> {hub.brands.length} brands
                        </span>
                        <span className="mg-chip py-0.5">
                          <ChefHat size={9} /> {hub.prepSlaMinutes} min prep
                        </span>
                        <span className="mg-chip py-0.5">
                          <Clock size={9} /> {hub.brands.reduce((n, b) => n + b.menuItems.length, 0)} dishes
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* ---------------- Filters ---------------- */}
        <section className="mt-6 border-y border-white/[0.06] py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
              <SlidersHorizontal size={12} />
              {mode === "DINE_IN"
                ? `${filteredVouchers.length} live deals`
                : `${totalVisible} dishes across ${hubs.length} kitchen hubs`}
            </span>

            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              {mode !== "DINE_IN" ? (
                <>
                  <button
                    type="button"
                    onClick={toggleVegOnly}
                    className={`mg-chip transition ${
                      vegOnly ? "border-mint-500/50 bg-mint-500/15 text-mint-300" : "hover:border-white/25"
                    }`}
                  >
                    <span className="h-3 w-3 rounded-[3px] border-[1.5px] border-mint-500">
                      <span className="ml-[3px] mt-[3px] block h-1 w-1 rounded-full bg-mint-500" />
                    </span>
                    Pure Veg
                  </button>
                  <button
                    type="button"
                    onClick={toggleBestsellerOnly}
                    className={`mg-chip transition ${
                      bestsellerOnly ? "border-brand-400/50 bg-brand-500/15 text-brand-300" : "hover:border-white/25"
                    }`}
                  >
                    <TrendingUp size={11} /> Bestsellers
                  </button>
                  <select
                    value={tempFilter}
                    onChange={(e) => setTempFilter(e.target.value)}
                    className="mg-chip cursor-pointer bg-ink-900 py-1.5 pr-1 outline-none hover:border-white/25"
                  >
                    <option value="ALL">Any temperature</option>
                    <option value="HOT">Hot</option>
                    <option value="CHILLED">Chilled</option>
                    <option value="FROZEN">Frozen</option>
                  </select>
                  <select
                    value={minHygiene}
                    onChange={(e) => setMinHygiene(Number(e.target.value))}
                    className="mg-chip cursor-pointer bg-ink-900 py-1.5 pr-1 outline-none hover:border-white/25"
                  >
                    <option value={0}>Any hygiene grade</option>
                    <option value={4.5}>Grade A &amp; above (4.5+)</option>
                    <option value={4.7}>Grade A+ only (4.7+)</option>
                  </select>
                </>
              ) : (
                <select
                  value={voucherCity}
                  onChange={(e) => setVoucherCity(e.target.value)}
                  className="mg-chip cursor-pointer bg-ink-900 py-1.5 pr-1 outline-none hover:border-white/25"
                >
                  {voucherCities.map((c) => (
                    <option key={c} value={c}>
                      {c === "ALL" ? "All cities" : c}
                    </option>
                  ))}
                </select>
              )}

              {filtersActive ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mg-chip hover:border-rose-400/40 hover:text-rose-300"
                >
                  <X size={11} /> Reset
                </button>
              ) : null}
            </div>
          </div>

          {mode === "MULTI_BRAND" && activeHub ? (
            <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-grape-400">
              <Layers size={11} /> Single delivery fee across every brand in {activeHub.name}
            </p>
          ) : null}
        </section>

        {/* ---------------- Content ---------------- */}
        <div id="mg-menu" className="scroll-mt-28 pt-6">
          {!bootstrapped ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="mg-card h-72 animate-pulse bg-white/[0.02]" />
              ))}
            </div>
          ) : mode === "DINE_IN" ? (
            <section className="pb-6">
              <SectionHeading
                eyebrow="Magicpin model"
                title="Prepaid Dine-In Voucher Marketplace"
                subtitle="Buy discounted restaurant vouchers from your wallet, get a unique MAG-XXXX redemption code plus instant cashback. Merchants validate and redeem at the table."
                action={
                  <Link href="/vouchers" className="mg-btn-ghost text-xs">
                    <Ticket size={13} /> My voucher vault
                  </Link>
                }
              />
              {filteredVouchers.length === 0 ? (
                <EmptyState
                  title="No dine-in deals match your search"
                  body="Try another city or clear the search to see all live voucher offers."
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredVouchers.map((voucher) => (
                    <VoucherCard key={voucher.id} voucher={voucher} />
                  ))}
                </div>
              )}
            </section>
          ) : hubSections.length === 0 ? (
            <EmptyState
              title="No dishes match your filters"
              body="Loosen the dietary, hygiene or temperature filters, or clear your search to see the full menu."
            />
          ) : (
            <section className="space-y-10 pb-6">
              {hubSections.map(({ hub, brands }) => (
                <div key={hub.id}>
                  <div className="mg-card mb-4 flex flex-wrap items-center gap-3 p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={hub.image} alt={hub.name} loading="lazy" className="h-14 w-14 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-50">{hub.name}</h3>
                        <HygieneBadge score={hub.hygieneScore} size="md" />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {hub.address} · {hub.city}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                      <span className="mg-chip">
                        <Layers size={10} className="text-grape-400" /> {hub.brands.length} virtual brands
                      </span>
                      <span className="mg-chip">
                        <Truck size={10} className="text-brand-400" /> from {inr(PRICING.BASE_DELIVERY_FEE)}
                      </span>
                      <span className="mg-chip">
                        <Timer size={10} className="text-mint-400" /> {PRICING.SLA_MINUTES}-min SLA
                      </span>
                    </div>
                  </div>

                  <div className="space-y-7">
                    {brands.map(({ brand, items }) => (
                      <div key={brand.id}>
                        <div className="mb-3 flex flex-wrap items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={brand.image}
                            alt={brand.name}
                            loading="lazy"
                            className="h-11 w-11 rounded-xl object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-[15px] font-bold text-slate-50">{brand.name}</h4>
                              <StarRating rating={brand.rating} count={brand.ratingCount} />
                              <HygieneBadge score={brand.hygieneScore} />
                            </div>
                            <p className="mt-0.5 text-[11.5px] text-slate-400">
                              {brand.cuisine} · {brand.tagline}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-lg border border-grape-500/25 bg-grape-500/[0.08] px-2 py-1 text-[10px] font-semibold text-grape-300">
                            <Star size={9} fill="currentColor" /> {items.length} dishes
                          </span>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {items.map((item) => (
                            <MenuItemCard key={item.id} hub={hub} brand={brand} item={item} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>

        {/* ---------------- Footer ---------------- */}
        <SiteFooter />
      </main>

      <CartDrawer />
      <CartConflictModal />
      <MobileCartBar />
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="mg-card flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <span className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-slate-500">
        <Search size={22} />
      </span>
      <p className="text-sm font-bold text-slate-200">{title}</p>
      <p className="max-w-sm text-xs leading-relaxed text-slate-500">{body}</p>
    </div>
  );
}
