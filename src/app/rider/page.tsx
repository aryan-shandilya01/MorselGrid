"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BadgeIndianRupee,
  Bike,
  Building2,
  CheckCircle2,
  Clock,
  HandCoins,
  Loader2,
  MapPin,
  Navigation,
  PackageCheck,
  RefreshCw,
  Route,
  ShieldAlert,
  Timer,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { inr, type ApiOrder } from "@/lib/types";
import { ORDER_STAGE_META } from "@/lib/constants";
import CustomerHeader from "@/components/CustomerHeader";
import SlaCountdown from "@/components/SlaCountdown";
import { StatTile } from "@/components/ui";

export default function RiderPage() {
  const activeUser = useStore((s) => s.activeUser());
  const bootstrapped = useStore((s) => s.bootstrapped);
  const refreshUser = useStore((s) => s.refreshUser);
  const pushToast = useStore((s) => s.pushToast);

  const [openGigs, setOpenGigs] = useState<ApiOrder[]>([]);
  const [myGigs, setMyGigs] = useState<ApiOrder[]>([]);
  const [history, setHistory] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const riderId = activeUser?.id ?? null;

  const load = useCallback(async () => {
    if (!riderId) return;
    try {
      const [open, mine, all] = await Promise.all([
        api.getOrders({ open: true, limit: 40 }),
        api.getOrders({ riderId, limit: 40 }),
        api.getOrders({ limit: 120 }),
      ]);
      setOpenGigs(open.filter((o) => o.riderId === null || o.riderId === riderId));
      setMyGigs(mine.filter((o) => o.status !== "DELIVERED" && o.status !== "CANCELLED"));
      setHistory(all.filter((o) => o.riderId === riderId && o.status === "DELIVERED"));
    } catch (error) {
      pushToast({
        tone: "error",
        title: "Rider sync failed",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setLoading(false);
    }
  }, [riderId, pushToast]);

  useEffect(() => {
    void load();
    const interval = setInterval(() => void load(), 3000);
    return () => clearInterval(interval);
  }, [load]);

  const earnings = useMemo(() => {
    // Rider payout model: ₹28 base + ₹6/km, plus a ₹15 express bonus per on-time run.
    return history.reduce((sum, o) => {
      const payout = 28 + o.distanceKm * 6 + (o.isLateRefunded ? 0 : 15);
      return sum + payout;
    }, 0);
  }, [history]);

  const onTimeRate = useMemo(() => {
    if (!history.length) return 100;
    return Math.round((history.filter((o) => !o.isLateRefunded).length / history.length) * 100);
  }, [history]);

  async function accept(order: ApiOrder) {
    if (!riderId) return;
    setBusyId(order.id);
    try {
      const updated = await api.updateStatus(order.id, { acceptAsRiderId: riderId });
      setOpenGigs((prev) => prev.filter((o) => o.id !== order.id));
      setMyGigs((prev) => [updated, ...prev]);
      pushToast({
        tone: "success",
        title: `Gig ${updated.orderNumber} accepted`,
        message: `${updated.hub?.name ?? "Kitchen Hub"} → ${updated.deliveryAddress.slice(0, 34)} · ${updated.distanceKm.toFixed(1)} km`,
      });
    } catch (error) {
      pushToast({
        tone: "error",
        title: "Could not accept gig",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function advance(order: ApiOrder) {
    const next = order.status === "RIDER_ASSIGNED" ? "OUT_FOR_DELIVERY" : "DELIVERED";
    setBusyId(order.id);
    try {
      const updated = await api.updateStatus(order.id, { status: next });
      setMyGigs((prev) =>
        next === "DELIVERED" ? prev.filter((o) => o.id !== order.id) : prev.map((o) => (o.id === order.id ? updated : o)),
      );
      if (next === "DELIVERED") {
        setHistory((prev) => [updated, ...prev]);
        await refreshUser();
        pushToast({
          tone: updated.isLateRefunded ? "info" : "success",
          title: `${updated.orderNumber} delivered`,
          message: updated.isLateRefunded
            ? "Delivery landed after the 30-minute window — ₹100 was auto-credited to the customer."
            : "Delivered within the express SLA window. Nice run.",
        });
      } else {
        pushToast({ tone: "info", title: `${updated.orderNumber} picked up`, message: `${ORDER_STAGE_META[next]?.label}` });
      }
      await load();
    } catch (error) {
      pushToast({
        tone: "error",
        title: "Could not update delivery",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-screen pb-32">
      <CustomerHeader />

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mg-label">Rider Partner App</p>
            <h1 className="flex flex-wrap items-center gap-2 text-xl font-extrabold tracking-tight text-slate-50 sm:text-2xl">
              <Bike size={20} className="text-sky-400" />
              {activeUser?.name ?? "Delivery Partner"}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              {bootstrapped ? "Gig pool refreshing every 3s · SLA verdict fires the moment you mark delivered" : "booting…"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-mint-500/30 bg-mint-500/[0.08] px-3 py-2 text-xs font-bold text-mint-300">
              <Wallet size={13} /> {inr(activeUser?.walletBalance ?? 0)} wallet
            </span>
            <button type="button" onClick={load} className="mg-btn-ghost text-xs">
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Sync
            </button>
          </div>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile label="Open gigs" value={String(openGigs.length)} tone="brand" hint="ready for pickup" />
          <StatTile label="Active deliveries" value={String(myGigs.length)} hint="on your manifest" />
          <StatTile label="Session earnings" value={inr(earnings)} tone="mint" hint={`${history.length} completed runs`} />
          <StatTile label="On-time rate" value={`${onTimeRate}%`} tone={onTimeRate >= 80 ? "mint" : "grape"} hint="express SLA compliance" />
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          {/* Open gigs */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl border border-brand-400/35 bg-brand-500/10 text-brand-300">
                <PackageCheck size={15} />
              </span>
              <div>
                <h2 className="text-[14px] font-bold text-slate-50">Open delivery gigs</h2>
                <p className="text-[11px] text-slate-500">Food packed and waiting at the Kitchen Hub</p>
              </div>
              <span className="ml-auto rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[10.5px] font-bold text-slate-300">
                {openGigs.length}
              </span>
            </div>

            {loading ? (
              <div className="mg-card flex items-center justify-center gap-2 py-14 text-xs text-slate-400">
                <Loader2 size={15} className="animate-spin text-brand-400" /> Loading gig pool…
              </div>
            ) : openGigs.length === 0 ? (
              <div className="mg-card flex flex-col items-center gap-2 px-6 py-14 text-center">
                <span className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-slate-500">
                  <Bike size={20} />
                </span>
                <p className="text-[13px] font-bold text-slate-200">No gigs waiting</p>
                <p className="max-w-sm text-[11.5px] leading-relaxed text-slate-500">
                  Gigs appear the moment a merchant taps <strong className="text-slate-300">Ready for Rider</strong> in the
                  KDS. Switch to Merchant KDS from the pill below to push one through.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {openGigs.map((order) => (
                  <article key={order.id} className="mg-card p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[13.5px] font-bold text-slate-50">{order.orderNumber}</p>
                          <span className="rounded-full border border-brand-400/40 bg-brand-500/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-300">
                            {ORDER_STAGE_META[order.status]?.label ?? order.status}
                          </span>
                          {order.multiBrandCount > 1 ? (
                            <span className="rounded-full border border-grape-500/40 bg-grape-500/12 px-2 py-0.5 text-[10px] font-bold text-grape-300">
                              {order.multiBrandCount}-brand combo
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Building2 size={11} className="text-brand-400" /> {order.hub?.name}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Navigation size={11} className="text-sky-400" /> {order.distanceKm.toFixed(1)} km
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={11} /> {order.items.reduce((n, i) => n + i.quantity, 0)} items
                          </span>
                        </p>
                        <p className="mt-1 flex items-start gap-1.5 text-[11px] text-slate-500">
                          <MapPin size={11} className="mt-0.5 shrink-0 text-mint-400" />
                          <span className="line-clamp-1">{order.deliveryAddress}</span>
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <SlaCountdown
                          compact
                          slaDeadline={order.slaDeadline}
                          deliveredAt={order.deliveredAt}
                          isLateRefunded={order.isLateRefunded}
                        />
                        <span className="text-[13px] font-bold tabular-nums text-slate-50">
                          {inr(28 + order.distanceKm * 6 + 15)}
                        </span>
                        <span className="text-[9.5px] uppercase tracking-widest text-slate-500">payout</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => accept(order)}
                      className="mg-btn-primary mt-3 w-full py-2.5 text-xs"
                    >
                      {busyId === order.id ? <Loader2 size={13} className="animate-spin" /> : <Bike size={13} />}
                      Accept delivery gig
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* My manifest */}
          <section className="space-y-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl border border-sky-400/35 bg-sky-500/10 text-sky-300">
                <Route size={15} />
              </span>
              <div>
                <h2 className="text-[14px] font-bold text-slate-50">My manifest</h2>
                <p className="text-[11px] text-slate-500">Accept → pick up → deliver</p>
              </div>
              <span className="ml-auto rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[10.5px] font-bold text-slate-300">
                {myGigs.length}
              </span>
            </div>

            {myGigs.length === 0 ? (
              <div className="mg-card px-5 py-10 text-center">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-500">
                  <Navigation size={17} />
                </span>
                <p className="mt-2.5 text-[12.5px] font-bold text-slate-200">No active deliveries</p>
                <p className="mt-1 text-[11px] text-slate-500">Accept a gig from the pool to start a run.</p>
              </div>
            ) : (
              myGigs.map((order) => {
                const next = order.status === "RIDER_ASSIGNED" ? "OUT_FOR_DELIVERY" : "DELIVERED";
                const label = next === "OUT_FOR_DELIVERY" ? "Picked Up" : "Mark Delivered";
                return (
                  <article key={order.id} className="mg-card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-slate-50">{order.orderNumber}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {order.customer?.name ?? "Customer"} · {order.customer?.phone ?? "—"}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-sky-400/40 bg-sky-500/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-300">
                        {ORDER_STAGE_META[order.status]?.short ?? order.status}
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-1.5 rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5 text-[11px]">
                      <p className="flex items-start gap-1.5 text-slate-300">
                        <Building2 size={11} className="mt-0.5 shrink-0 text-brand-400" />
                        <span>{order.hub?.name}</span>
                      </p>
                      <p className="flex items-start gap-1.5 text-slate-300">
                        <MapPin size={11} className="mt-0.5 shrink-0 text-mint-400" />
                        <span>{order.deliveryAddress}</span>
                      </p>
                      <p className="flex items-center gap-1.5 text-slate-400">
                        <Navigation size={11} className="shrink-0 text-sky-400" />
                        {order.distanceKm.toFixed(1)} km route · {order.items.reduce((n, i) => n + i.quantity, 0)} items
                      </p>
                    </div>

                    <div className="mt-2.5">
                      <SlaCountdown
                        compact
                        slaDeadline={order.slaDeadline}
                        deliveredAt={order.deliveredAt}
                        isLateRefunded={order.isLateRefunded}
                      />
                    </div>

                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => advance(order)}
                      className={`mt-2.5 w-full py-2.5 text-xs ${next === "DELIVERED" ? "mg-btn-mint" : "mg-btn-primary"}`}
                    >
                      {busyId === order.id ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : next === "DELIVERED" ? (
                        <CheckCircle2 size={13} />
                      ) : (
                        <PackageCheck size={13} />
                      )}
                      {label}
                    </button>
                  </article>
                );
              })
            )}

            {/* Completed */}
            <div className="mg-card p-4">
              <div className="mb-2.5 flex items-center gap-2">
                <TrendingUp size={14} className="text-mint-400" />
                <p className="mg-label">Completed runs</p>
                <span className="ml-auto text-[10.5px] font-bold text-mint-400">{inr(earnings)} earned</span>
              </div>
              {history.length === 0 ? (
                <p className="py-3 text-center text-[11.5px] text-slate-500">No completed deliveries this session.</p>
              ) : (
                <ul className="space-y-2">
                  {history.slice(0, 8).map((o) => (
                    <li key={o.id} className="flex items-center gap-2.5 rounded-lg border border-white/[0.07] bg-white/[0.03] p-2.5">
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border ${
                          o.isLateRefunded
                            ? "border-amber-400/35 bg-amber-400/10 text-amber-300"
                            : "border-mint-500/30 bg-mint-500/10 text-mint-400"
                        }`}
                      >
                        {o.isLateRefunded ? <AlertTriangle size={12} /> : <HandCoins size={12} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11.5px] font-semibold text-slate-100">{o.orderNumber}</p>
                        <p className="truncate text-[10px] text-slate-500">
                          {o.hub?.name} · {o.distanceKm.toFixed(1)} km ·{" "}
                          {o.deliveredAt ? new Date(o.deliveredAt).toLocaleTimeString("en-IN") : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11.5px] font-bold tabular-nums text-mint-400">
                          {inr(28 + o.distanceKm * 6 + (o.isLateRefunded ? 0 : 15))}
                        </p>
                        {o.isLateRefunded ? <p className="text-[9.5px] text-amber-400">late · no bonus</p> : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {history.some((o) => o.isLateRefunded) ? (
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-400/[0.08] p-4">
                <ShieldAlert size={15} className="mt-0.5 shrink-0 text-amber-300" />
                <p className="text-[11px] leading-relaxed text-amber-200/85">
                  Some runs breached the 30-minute express guarantee. The customer was auto-credited ₹100 and the express
                  bonus was withheld for those runs.
                </p>
              </div>
            ) : null}

            <div className="mg-card flex items-center gap-2.5 p-3.5">
              <Timer size={14} className="shrink-0 text-slate-500" />
              <p className="text-[10.5px] leading-relaxed text-slate-500">
                Payout model: ₹28 base + ₹6/km + ₹15 express bonus per on-time run. Marking a gig delivered triggers the
                backend SLA engine and writes the customer ledger entry instantly.
              </p>
            </div>

            <div className="mg-card flex items-center gap-2.5 p-3.5">
              <BadgeIndianRupee size={14} className="shrink-0 text-mint-400" />
              <p className="text-[10.5px] leading-relaxed text-slate-500">
                Rider wallet is the same ledger used for dine-in settlements — open the Wallet tab to audit every credit.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
