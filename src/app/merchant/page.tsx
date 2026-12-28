"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BadgeIndianRupee,
  Bike,
  Building2,
  CheckCircle2,
  ChefHat,
  Clock,
  Cookie,
  Flame,
  FlaskConical,
  Layers,
  Loader2,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Ticket,
  Utensils,
  Wallet,
  XCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { inr, type ApiOrder } from "@/lib/types";
import { KITCHEN_NEXT, ORDER_STAGE_META } from "@/lib/constants";
import CustomerHeader from "@/components/CustomerHeader";
import SlaCountdown from "@/components/SlaCountdown";
import { StatTile, VegBadge, TempBadge } from "@/components/ui";

type RedeemResult = {
  success: boolean;
  message: string;
  code: string;
  vendorName: string;
  faceValue: number;
  paidAmount: number;
  customerName: string;
  customerCashback: number;
  merchantSettlement: number;
  platformFee: number;
  redeemedAt: string;
};

const BOARDS: Array<{ status: string; label: string; accent: string; action: string; icon: typeof Utensils }> = [
  { status: "ORDER_PLACED", label: "New Orders", accent: "border-brand-400/40 bg-brand-500/[0.07]", action: "Accept & Prep", icon: Utensils },
  { status: "INGREDIENTS_PREP", label: "Ingredients Prep", accent: "border-sky-400/40 bg-sky-500/[0.07]", action: "Send to Oven / Stove", icon: Cookie },
  { status: "COOKING_BAKING", label: "Cooking & Baking", accent: "border-amber-400/40 bg-amber-400/[0.07]", action: "Quality Check Done", icon: Flame },
  { status: "QUALITY_CHECK", label: "Quality Check", accent: "border-mint-500/40 bg-mint-500/[0.07]", action: "Ready for Rider", icon: FlaskConical },
  { status: "RIDER_ASSIGNED", label: "Handed to Rider", accent: "border-grape-500/40 bg-grape-500/[0.07]", action: "", icon: Bike },
];

export default function MerchantPage() {
  const activeUser = useStore((s) => s.activeUser());
  const bootstrapped = useStore((s) => s.bootstrapped);
  const refreshUser = useStore((s) => s.refreshUser);
  const pushToast = useStore((s) => s.pushToast);
  const catalog = useStore((s) => s.catalog);

  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState<string | null>(null);
  const [redeemResult, setRedeemResult] = useState<RedeemResult | null>(null);
  const [redeemHistory, setRedeemHistory] = useState<RedeemResult[]>([]);

  const hubId = activeUser?.hubId ?? null;

  const load = useCallback(async () => {
    if (!hubId) {
      setLoading(false);
      return;
    }
    try {
      const data = await api.getOrders({ hubId, limit: 100 });
      setOrders(data);
    } catch (error) {
      pushToast({
        tone: "error",
        title: "KDS sync failed",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setLoading(false);
    }
  }, [hubId, pushToast]);

  useEffect(() => {
    void load();
    const interval = setInterval(() => void load(), 3000);
    return () => clearInterval(interval);
  }, [load]);

  const liveOrders = useMemo(
    () => orders.filter((o) => o.status !== "DELIVERED" && o.status !== "CANCELLED"),
    [orders],
  );

  const brandSummary = useMemo(() => {
    const map = new Map<string, { brandName: string; quantity: number; revenue: number }>();
    for (const order of liveOrders) {
      for (const item of order.items) {
        const entry = map.get(item.brandName) ?? { brandName: item.brandName, quantity: 0, revenue: 0 };
        entry.quantity += item.quantity;
        entry.revenue += item.price * item.quantity;
        map.set(item.brandName, entry);
      }
    }
    return [...map.values()].sort((a, b) => b.quantity - a.quantity);
  }, [liveOrders]);

  const metrics = useMemo(() => {
    const delivered = orders.filter((o) => o.status === "DELIVERED");
    const late = delivered.filter((o) => o.isLateRefunded);
    const revenue = delivered.reduce((s, o) => s + o.totalAmount, 0);
    const onTimeRate = delivered.length ? Math.round(((delivered.length - late.length) / delivered.length) * 100) : 100;
    return {
      incoming: orders.filter((o) => o.status === "ORDER_PLACED").length,
      inKitchen: orders.filter((o) => ["INGREDIENTS_PREP", "COOKING_BAKING", "QUALITY_CHECK"].includes(o.status)).length,
      awaitingRider: orders.filter((o) => o.status === "RIDER_ASSIGNED").length,
      inTransit: orders.filter((o) => o.status === "OUT_FOR_DELIVERY").length,
      deliveredToday: delivered.length,
      revenue,
      onTimeRate,
      slaBreaches: late.length,
    };
  }, [orders]);

  const hub = catalog?.hubs.find((h) => h.id === hubId) ?? null;

  async function advance(order: ApiOrder) {
    const next = KITCHEN_NEXT[order.status];
    if (!next) return;
    setBusyId(order.id);
    try {
      const updated = await api.updateStatus(order.id, { status: next });
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      pushToast({
        tone: "success",
        title: `${updated.orderNumber} → ${ORDER_STAGE_META[next]?.label ?? next}`,
        message:
          next === "RIDER_ASSIGNED"
            ? "Gig published to the Rider Partner pool with the original 30-minute SLA deadline."
            : "Customer live tracker updated instantly.",
      });
    } catch (error) {
      pushToast({
        tone: "error",
        title: "Could not advance order",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setRedeeming(true);
    setRedeemError(null);
    setRedeemResult(null);
    try {
      const result = await api.redeemVoucher(code.trim(), activeUser?.id);
      setRedeemResult(result);
      setRedeemHistory((prev) => [result, ...prev].slice(0, 8));
      setCode("");
      await refreshUser();
      pushToast({
        tone: "success",
        title: `Voucher ${result.code} redeemed`,
        message: `${inr(result.merchantSettlement)} settled to the merchant wallet · ${inr(result.customerCashback)} cashback to the customer.`,
      });
    } catch (error) {
      setRedeemError(error instanceof Error ? error.message : "Redemption failed");
    } finally {
      setRedeeming(false);
    }
  }

  return (
    <div className="min-h-screen pb-32">
      <CustomerHeader />

      <main className="mx-auto max-w-[1500px] px-4 pt-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mg-label">Merchant Kitchen Display System</p>
            <h1 className="flex flex-wrap items-center gap-2 text-xl font-extrabold tracking-tight text-slate-50 sm:text-2xl">
              <ChefHat size={20} className="text-brand-400" />
              {hub?.name ?? "Kitchen Hub"}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              {hub ? `${hub.address} · ${hub.city}` : "No hub bound to this merchant identity."} ·{" "}
              {bootstrapped ? "live KDS polling every 3s" : "booting…"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-mint-500/30 bg-mint-500/[0.08] px-3 py-2 text-xs font-bold text-mint-300">
              <Wallet size={13} /> {inr(activeUser?.walletBalance ?? 0)} settlements
            </span>
            <button type="button" onClick={load} className="mg-btn-ghost text-xs">
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Sync KDS
            </button>
          </div>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <StatTile label="New orders" value={String(metrics.incoming)} tone="brand" hint="awaiting acceptance" />
          <StatTile label="In kitchen" value={String(metrics.inKitchen)} hint="prep · cook · QC" />
          <StatTile label="Awaiting rider" value={String(metrics.awaitingRider)} tone="grape" hint="published to pool" />
          <StatTile label="Out for delivery" value={String(metrics.inTransit)} hint="on the road" />
          <StatTile label="Delivered" value={String(metrics.deliveredToday)} tone="mint" hint={`${metrics.onTimeRate}% on time`} />
          <StatTile
            label="SLA breaches"
            value={String(metrics.slaBreaches)}
            hint={`₹${metrics.slaBreaches * 100} auto-credited`}
          />
        </div>

        <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
          {/* --------------- KDS boards --------------- */}
          <div>
            <div className="mg-scroll flex gap-4 overflow-x-auto pb-3">
              {BOARDS.map((board) => {
                const boardOrders = liveOrders.filter((o) => o.status === board.status);
                const Icon = board.icon;
                return (
                  <section key={board.status} className="flex w-[300px] shrink-0 flex-col">
                    <header className={`mb-2.5 flex items-center gap-2 rounded-xl border px-3 py-2 ${board.accent}`}>
                      <Icon size={14} className="text-slate-200" />
                      <h2 className="text-[12.5px] font-bold text-slate-100">{board.label}</h2>
                      <span className="ml-auto rounded-full bg-ink-950/60 px-2 py-0.5 text-[10px] font-bold text-slate-200">
                        {boardOrders.length}
                      </span>
                    </header>

                    <div className="mg-scroll flex max-h-[62vh] flex-col gap-2.5 overflow-y-auto pr-1">
                      {boardOrders.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-[11px] text-slate-600">
                          Nothing here
                        </div>
                      ) : (
                        boardOrders.map((order) => (
                          <article key={order.id} className="mg-card p-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate text-[12.5px] font-bold text-slate-50">{order.orderNumber}</p>
                                <p className="mt-0.5 truncate text-[10.5px] text-slate-400">
                                  {order.customer?.name ?? "Customer"} · {order.items.reduce((n, i) => n + i.quantity, 0)} items
                                </p>
                              </div>
                              <span className="shrink-0 text-[11.5px] font-bold tabular-nums text-slate-200">
                                {inr(order.totalAmount)}
                              </span>
                            </div>

                            <ul className="mt-2 space-y-1 border-t border-white/[0.06] pt-2">
                              {order.items.map((item) => (
                                <li key={item.menuItemId} className="flex items-center gap-1.5">
                                  <VegBadge isVeg={item.isVeg} />
                                  <span className="min-w-0 flex-1 truncate text-[11px] text-slate-300">{item.name}</span>
                                  <TempBadge tag={item.temperatureTag} />
                                  <span className="text-[10.5px] font-bold text-slate-400">×{item.quantity}</span>
                                </li>
                              ))}
                            </ul>

                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              {order.multiBrandCount > 1 ? (
                                <span className="inline-flex items-center gap-1 rounded-md border border-grape-500/40 bg-grape-500/12 px-1.5 py-0.5 text-[9.5px] font-bold text-grape-300">
                                  <Layers size={9} /> {order.multiBrandCount} brands
                                </span>
                              ) : null}
                              <SlaCountdown
                                compact
                                slaDeadline={order.slaDeadline}
                                deliveredAt={order.deliveredAt}
                                isLateRefunded={order.isLateRefunded}
                              />
                            </div>

                            {board.action ? (
                              <button
                                type="button"
                                disabled={busyId === order.id}
                                onClick={() => advance(order)}
                                className="mg-btn-primary mt-2.5 w-full py-2 text-[11px]"
                              >
                                {busyId === order.id ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
                                {board.action}
                              </button>
                            ) : (
                              <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] py-2 text-[10.5px] font-semibold text-slate-400">
                                <Bike size={11} /> {order.rider ? `${order.rider.name.split(" ")[0]} collecting` : "Waiting for rider"}
                              </div>
                            )}
                          </article>
                        ))
                      )}
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Brand grouping */}
            <div className="mg-card mt-5 p-4">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <p className="mg-label">Live load by virtual brand</p>
                <span className="mg-chip py-0.5">
                  <Building2 size={10} className="text-grape-400" /> shared kitchen · {brandSummary.length} brands active
                </span>
              </div>
              {brandSummary.length === 0 ? (
                <p className="py-4 text-center text-[11.5px] text-slate-500">No live items on the line.</p>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {brandSummary.map((b) => (
                    <div key={b.brandName} className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[12px] font-bold text-slate-100">{b.brandName}</p>
                        <span className="shrink-0 rounded-md border border-grape-500/30 bg-grape-500/10 px-1.5 py-0.5 text-[10px] font-bold text-grape-300">
                          {b.quantity} qty
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-grape-400 to-brand-400"
                          style={{ width: `${Math.min(100, (b.quantity / Math.max(1, brandSummary[0].quantity)) * 100)}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[10.5px] text-slate-500">{inr(b.revenue)} on the line</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* --------------- Magicpin terminal --------------- */}
          <aside className="space-y-4">
            <div className="mg-card overflow-hidden">
              <div className="border-b border-white/[0.07] bg-gradient-to-br from-grape-500/[0.14] to-transparent p-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-grape-400 to-grape-600 text-white">
                    <ScanLine size={16} />
                  </span>
                  <div>
                    <p className="text-[13px] font-bold text-slate-50">Magicpin Merchant Terminal</p>
                    <p className="text-[10.5px] text-slate-400">Validate & redeem customer voucher codes</p>
                  </div>
                </div>
              </div>

              <form onSubmit={redeem} className="p-4">
                <label className="mg-label" htmlFor="voucher-code">
                  Voucher code
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="voucher-code"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.toUpperCase());
                      setRedeemError(null);
                    }}
                    placeholder="MAG-XXXX"
                    autoComplete="off"
                    className="mg-input font-mono text-base font-bold tracking-[0.18em] placeholder:tracking-normal placeholder:font-normal"
                  />
                  <button type="submit" disabled={redeeming || !code.trim()} className="mg-btn-grape px-4">
                    {redeeming ? <Loader2 size={15} className="animate-spin" /> : <Ticket size={15} />}
                    {redeeming ? "" : "Redeem"}
                  </button>
                </div>
                <p className="mt-1.5 text-[10.5px] text-slate-500">
                  Double redemption is blocked at the database level — a code can settle exactly once.
                </p>

                {redeemError ? (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/[0.09] p-3">
                    <XCircle size={14} className="mt-0.5 shrink-0 text-rose-400" />
                    <p className="text-[11.5px] leading-relaxed text-rose-200">{redeemError}</p>
                  </div>
                ) : null}

                {redeemResult ? (
                  <div className="mt-3 rounded-xl border border-mint-500/40 bg-mint-500/[0.09] p-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-mint-400" />
                      <p className="text-[12px] font-bold text-mint-200">{redeemResult.message}</p>
                    </div>
                    <dl className="mt-2.5 space-y-1 text-[11px]">
                      <TermRow label="Vendor" value={redeemResult.vendorName} />
                      <TermRow label="Customer" value={redeemResult.customerName} />
                      <TermRow label="Face value" value={inr(redeemResult.faceValue)} />
                      <TermRow label="Settled to merchant" value={inr(redeemResult.merchantSettlement)} tone="mint" />
                      <TermRow label="Platform fee" value={inr(redeemResult.platformFee)} />
                      <TermRow label="Customer cashback" value={inr(redeemResult.customerCashback)} tone="mint" />
                    </dl>
                  </div>
                ) : null}
              </form>
            </div>

            <div className="mg-card p-4">
              <p className="mg-label mb-2.5">Redemption session log</p>
              {redeemHistory.length === 0 ? (
                <p className="py-3 text-center text-[11.5px] text-slate-500">No codes redeemed in this session yet.</p>
              ) : (
                <ul className="space-y-2">
                  {redeemHistory.map((r) => (
                    <li key={`${r.code}-${r.redeemedAt}`} className="flex items-center gap-2.5 rounded-lg border border-white/[0.07] bg-white/[0.03] p-2.5">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-mint-500/30 bg-mint-500/10 text-mint-400">
                        <CheckCircle2 size={12} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[11.5px] font-bold text-slate-100">{r.code}</p>
                        <p className="truncate text-[10px] text-slate-500">
                          {r.vendorName} · {new Date(r.redeemedAt).toLocaleTimeString("en-IN")}
                        </p>
                      </div>
                      <span className="text-[11.5px] font-bold tabular-nums text-mint-400">+{inr(r.merchantSettlement)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mg-card p-4">
              <p className="mg-label mb-2">Brand hygiene certification</p>
              <ul className="space-y-2">
                {(hub?.brands ?? []).map((brand) => (
                  <li key={brand.id} className="flex items-center gap-2.5 rounded-lg border border-white/[0.07] bg-white/[0.03] p-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={brand.image} alt={brand.name} loading="lazy" className="h-8 w-8 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-semibold text-slate-100">{brand.name}</p>
                      <p className="truncate text-[10px] text-slate-500">{brand.cuisine}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-md border border-mint-500/30 bg-mint-500/10 px-1.5 py-0.5 text-[10px] font-bold text-mint-400">
                      <ShieldCheck size={9} /> {brand.hygieneScore.toFixed(1)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] p-2.5">
                <Clock size={12} className="text-slate-500" />
                <p className="text-[10.5px] text-slate-500">
                  Hub prep SLA target {hub?.prepSlaMinutes ?? 12} min · delivery SLA 30 min from order placement.
                </p>
              </div>
            </div>

            {metrics.slaBreaches > 0 ? (
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-400/[0.08] p-4">
                <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-300" />
                <div>
                  <p className="text-[12px] font-bold text-amber-200">
                    {metrics.slaBreaches} SLA breach{metrics.slaBreaches > 1 ? "es" : ""} in this window
                  </p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-amber-200/75">
                    ₹{metrics.slaBreaches * 100} was auto-credited to affected customers from the late-delivery guarantee
                    fund. Tighten the prep-to-QC handoff to protect margin.
                  </p>
                </div>
              </div>
            ) : null}

            <div className="mg-card p-4">
              <p className="mg-label mb-2">Completed today</p>
              {orders.filter((o) => o.status === "DELIVERED").length === 0 ? (
                <p className="py-3 text-center text-[11.5px] text-slate-500">No deliveries settled yet.</p>
              ) : (
                <ul className="space-y-2">
                  {orders
                    .filter((o) => o.status === "DELIVERED")
                    .slice(0, 6)
                    .map((o) => (
                      <li key={o.id} className="flex items-center gap-2.5 text-[11px]">
                        <span className="grid h-6 w-6 place-items-center rounded-md border border-mint-500/25 bg-mint-500/10 text-mint-400">
                          <BadgeIndianRupee size={11} />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-slate-300">{o.orderNumber}</span>
                        {o.isLateRefunded ? <span className="text-[10px] font-bold text-rose-400">late</span> : null}
                        <span className="font-bold tabular-nums text-slate-200">{inr(o.totalAmount)}</span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function TermRow({ label, value, tone }: { label: string; value: string; tone?: "mint" }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-slate-400">{label}</dt>
      <dd className={`font-semibold tabular-nums ${tone === "mint" ? "text-mint-400" : "text-slate-200"}`}>{value}</dd>
    </div>
  );
}
