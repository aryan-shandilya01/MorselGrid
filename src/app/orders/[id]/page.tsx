"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeIndianRupee,
  Bike,
  Building2,
  ChefHat,
  Clock,
  Layers,
  Loader2,
  MapPin,
  Phone,
  Receipt,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Star,
  Timer,
  Truck,
  Zap,
} from "lucide-react";
import { api } from "@/lib/api";
import { inr, type ApiOrder } from "@/lib/types";
import { ORDER_STAGE_META, PRICING } from "@/lib/constants";
import { useStore } from "@/lib/store";
import CustomerHeader from "@/components/CustomerHeader";
import OrderStepper from "@/components/OrderStepper";
import RouteMap from "@/components/RouteMap";
import SlaCountdown from "@/components/SlaCountdown";
import { HygieneBadge, TempBadge, VegBadge } from "@/components/ui";

export default function OrderTrackerPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const pushToast = useStore((s) => s.pushToast);
  const catalog = useStore((s) => s.catalog);
  const [order, setOrder] = useState<ApiOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const data = await api.getOrder(id);
      setOrder((prev) => {
        if (prev && prev.status !== data.status && data.status === "DELIVERED" && data.isLateRefunded) {
          pushToast({
            tone: "success",
            title: "₹100 late-delivery credit issued",
            message: `${data.orderNumber} breached the 30-minute express SLA. The credit is already in your wallet.`,
          });
        }
        return data;
      });
      setError(null);
      setLastSynced(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load order");
    } finally {
      setLoading(false);
    }
  }, [id, pushToast]);

  useEffect(() => {
    void load();
    const interval = setInterval(load, 2500);
    return () => clearInterval(interval);
  }, [load]);

  if (loading) {
    return (
      <div className="min-h-screen pb-32">
        <CustomerHeader />
        <div className="mx-auto flex max-w-4xl items-center justify-center gap-3 px-4 py-24 text-slate-400">
          <Loader2 size={18} className="animate-spin text-brand-400" />
          <span className="text-sm">Loading live kitchen tracker…</span>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen pb-32">
        <CustomerHeader />
        <div className="mx-auto max-w-2xl px-4 py-20">
          <div className="mg-card p-8 text-center">
            <ShieldAlert size={26} className="mx-auto text-rose-400" />
            <p className="mt-3 text-sm font-bold text-slate-100">Order unavailable</p>
            <p className="mt-1 text-xs text-slate-500">{error ?? "This order could not be found."}</p>
            <Link href="/" className="mg-btn-primary mt-5">
              <ArrowLeft size={14} /> Back to discovery
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const meta = ORDER_STAGE_META[order.status];
  const brandGroups = order.items.reduce<Record<string, typeof order.items>>((acc, item) => {
    acc[item.brandName] = acc[item.brandName] ? [...acc[item.brandName], item] : [item];
    return acc;
  }, {});
  const isLive = order.status !== "DELIVERED" && order.status !== "CANCELLED";
  const hubHygiene = catalog?.hubs.find((h) => h.id === order.kitchenHubId)?.hygieneScore ?? null;

  return (
    <div className="min-h-screen pb-32">
      <CustomerHeader />

      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Link href="/" className="mg-btn-ghost px-3 py-2 text-xs">
            <ArrowLeft size={13} /> Discovery
          </Link>
          <div className="min-w-0 flex-1">
            <p className="mg-label">Domino&apos;s-model live kitchen tracker</p>
            <h1 className="flex flex-wrap items-center gap-2 text-xl font-extrabold tracking-tight text-slate-50 sm:text-2xl">
              {order.orderNumber}
              <span
                className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                  isLive
                    ? "border-brand-400/45 bg-brand-500/12 text-brand-300"
                    : order.status === "DELIVERED"
                      ? "border-mint-500/45 bg-mint-500/12 text-mint-400"
                      : "border-white/15 bg-white/5 text-slate-400"
                }`}
              >
                {meta?.label ?? order.status}
              </span>
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Placed{" "}
              {new Date(order.placedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} ·{" "}
              {order.hub?.name}
            </p>
          </div>
          <button
            type="button"
            onClick={load}
            className="mg-btn-ghost px-3 py-2 text-xs"
            title={lastSynced ? `Synced ${lastSynced.toLocaleTimeString("en-IN")}` : "Refresh"}
          >
            <RefreshCw size={13} /> {lastSynced ? "Live" : "Sync"}
          </button>
        </div>

        {/* Late refund banner */}
        {order.isLateRefunded ? (
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-mint-500/40 bg-mint-500/[0.09] p-4">
            <span className="inline-flex rounded-xl border border-mint-500/40 bg-mint-500/15 p-2 text-mint-400">
              <BadgeIndianRupee size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-mint-200">
                ₹{PRICING.LATE_REFUND_AMOUNT} late-delivery cashback credited
              </p>
              <p className="text-[11.5px] text-mint-300/80">
                This order breached the 30-minute express guarantee, so the SLA engine automatically credited your
                MorselGrid wallet. Check the ledger in your Wallet tab.
              </p>
            </div>
            <Link href="/vouchers" className="mg-btn-mint px-3 py-2 text-xs">
              <Receipt size={13} /> View ledger
            </Link>
          </div>
        ) : null}

        <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
          {/* LEFT */}
          <div className="space-y-4">
            <SlaCountdown
              slaDeadline={order.slaDeadline}
              deliveredAt={order.deliveredAt}
              isLateRefunded={order.isLateRefunded}
              circular
            />

            <RouteMap
              status={order.status}
              hubName={order.hub?.name ?? "Kitchen Hub"}
              address={order.deliveryAddress}
              distanceKm={order.distanceKm}
              riderName={order.rider?.name}
            />

            <div className="mg-card p-4">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <p className="mg-label">Kitchen pipeline</p>
                <span className="mg-chip py-0.5">
                  <ChefHat size={10} className="text-brand-400" /> {order.hub?.name ?? "Hub"}
                </span>
                {order.hub?.latitude ? (
                  <span className="mg-chip py-0.5">
                    <MapPin size={10} className="text-slate-400" /> {order.hub.latitude.toFixed(3)},{" "}
                    {order.hub.longitude.toFixed(3)}
                  </span>
                ) : null}
              </div>
              <OrderStepper
                status={order.status}
                timestamps={{
                  ORDER_PLACED: order.placedAt,
                  DELIVERED: order.deliveredAt,
                }}
              />
            </div>
          </div>

          {/* RIGHT */}
          <div className="space-y-4">
            {/* Rider card */}
            <div className="mg-card p-4">
              <p className="mg-label mb-2.5">Delivery partner</p>
              {order.rider ? (
                <div className="flex items-center gap-3">
                  {order.rider.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={order.rider.avatar} alt={order.rider.name} className="h-12 w-12 rounded-xl object-cover" />
                  ) : (
                    <span className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400">
                      <Bike size={18} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-bold text-slate-100">{order.rider.name}</p>
                    <p className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Phone size={10} /> {order.rider.phone ?? "—"}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md border border-mint-500/30 bg-mint-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-mint-400">
                        <Star size={9} fill="currentColor" /> 4.9 · Partner
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-sky-400/30 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                        <Bike size={9} /> {order.status === "DELIVERED" ? "Idle" : "On duty"}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-white/12 bg-white/[0.02] p-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-500">
                    <Bike size={16} />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-semibold text-slate-300">Awaiting rider assignment</p>
                    <p className="text-[11px] text-slate-500">
                      Once quality check clears, the gig appears in the Rider Partner pool.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bill */}
            <div className="mg-card p-4">
              <p className="mg-label mb-2.5">Bill reconciliation</p>
              <dl className="space-y-1.5 text-xs">
                <Row label="Item total" value={inr(order.itemTotal)} />
                {order.discountApplied > 0 ? (
                  <Row
                    label={`Multi-brand combo savings (${order.multiBrandCount} brands)`}
                    value={`− ${inr(order.discountApplied)}`}
                    tone="mint"
                  />
                ) : null}
                <Row
                  label={`Delivery fee (${order.distanceKm.toFixed(1)} km · ${order.surgeMultiplier}× surge)`}
                  value={inr(order.deliveryFee)}
                />
                <div className="my-2 h-px bg-white/10" />
                <div className="flex items-center justify-between">
                  <dt className="text-[13px] font-bold text-slate-100">Paid from wallet</dt>
                  <dd className="text-lg font-bold tabular-nums text-slate-50">{inr(order.totalAmount)}</dd>
                </div>
                <Row label="Wallet cashback earned" value={`+ ${inr(order.cashbackEarned)}`} tone="mint" />
                {order.isLateRefunded ? (
                  <Row label="Late-delivery SLA credit" value={`+ ${inr(order.lateRefundAmount)}`} tone="mint" />
                ) : null}
              </dl>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-brand-400/40 bg-brand-500/12 px-2.5 py-1 text-[10.5px] font-semibold text-brand-300">
                  <Zap size={10} /> {PRICING.SLA_MINUTES}-min Express SLA
                </span>
                {order.multiBrandCount > 1 ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-grape-500/40 bg-grape-500/12 px-2.5 py-1 text-[10.5px] font-semibold text-grape-300">
                    <Layers size={10} /> {order.multiBrandCount}-brand combo
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[10.5px] font-semibold text-slate-300">
                  <Truck size={10} /> {order.distanceKm.toFixed(1)} km
                </span>
              </div>
            </div>

            {/* Items */}
            <div className="mg-card p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="mg-label">Items in this order</p>
                <span className="inline-flex items-center gap-1 text-[10.5px] text-slate-400">
                  <Sparkles size={10} className="text-grape-400" /> {Object.keys(brandGroups).length} brands · 1 hub
                </span>
              </div>
              <div className="space-y-3">
                {Object.entries(brandGroups).map(([brandName, items]) => (
                  <div key={brandName}>
                    <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-grape-400">{brandName}</p>
                    <ul className="space-y-1.5">
                      {items.map((item) => (
                        <li key={item.menuItemId} className="flex items-center gap-2.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.image} alt={item.name} loading="lazy" className="h-9 w-9 rounded-lg object-cover" />
                          <VegBadge isVeg={item.isVeg} />
                          <span className="min-w-0 flex-1 truncate text-[12px] text-slate-200">{item.name}</span>
                          <TempBadge tag={item.temperatureTag} />
                          <span className="text-[11px] text-slate-500">×{item.quantity}</span>
                          <span className="w-14 text-right text-[11.5px] font-semibold tabular-nums text-slate-200">
                            {inr(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Address + hub hygiene */}
            <div className="mg-card p-4">
              <p className="mg-label mb-2">Delivery details</p>
              <div className="space-y-2 text-xs text-slate-300">
                <p className="flex items-start gap-2">
                  <MapPin size={13} className="mt-0.5 shrink-0 text-mint-400" />
                  <span>{order.deliveryAddress}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Building2 size={13} className="mt-0.5 shrink-0 text-brand-400" />
                  <span>
                    {order.hub?.name}
                    <br />
                    <span className="text-slate-500">{order.hub?.address}</span>
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock size={13} className="shrink-0 text-slate-400" />
                  <span>
                    SLA deadline{" "}
                    {new Date(order.slaDeadline).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {hubHygiene !== null ? <HygieneBadge score={hubHygiene} size="md" /> : null}
                  <span className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                    <Timer size={10} /> Cold-chain segregated
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "mint" }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-[11.5px] text-slate-400">{label}</dt>
      <dd className={`text-[11.5px] font-semibold tabular-nums ${tone === "mint" ? "text-mint-400" : "text-slate-200"}`}>
        {value}
      </dd>
    </div>
  );
}
