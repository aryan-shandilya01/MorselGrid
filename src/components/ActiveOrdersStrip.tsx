"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bike, ChefHat, PackageCheck, Receipt } from "lucide-react";
import { useStore } from "@/lib/store";
import { api } from "@/lib/api";
import { inr, type ApiOrder } from "@/lib/types";
import { ORDER_STAGE_META } from "@/lib/constants";
import SlaCountdown from "./SlaCountdown";

/** Live strip of the customer's recent orders — the doorway into the tracker. */
export default function ActiveOrdersStrip() {
  const activeUserId = useStore((s) => s.activeUserId());
  const bootstrapped = useStore((s) => s.bootstrapped);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeUserId) return;
    let cancelled = false;

    const load = async () => {
      try {
        const data = await api.getOrders({ userId: activeUserId, limit: 6 });
        if (!cancelled) setOrders(data);
      } catch {
        /* non-fatal */
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    const interval = setInterval(load, 4000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [activeUserId, bootstrapped]);

  if (loading) {
    return (
      <div className="mg-card mb-6 flex items-center gap-3 p-4">
        <div className="h-8 w-8 animate-pulse rounded-lg bg-white/10" />
        <div className="h-3 w-48 animate-pulse rounded bg-white/10" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mg-card mb-6 flex flex-wrap items-center gap-3 p-4">
        <span className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-slate-400">
          <Receipt size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-200">No orders yet</p>
          <p className="text-xs text-slate-500">
            Add dishes from any Kitchen Hub below — your live 30-minute tracker appears here the moment you pay.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6">
      <div className="mb-2.5 flex items-center justify-between">
        <p className="mg-label">Your live orders</p>
        <Link href="/vouchers" className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-400 hover:text-brand-300">
          Full history <ArrowRight size={11} />
        </Link>
      </div>
      <div className="mg-scroll flex gap-3 overflow-x-auto pb-1">
        {orders.map((order) => {
          const meta = ORDER_STAGE_META[order.status];
          const active = order.status !== "DELIVERED" && order.status !== "CANCELLED";
          return (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="mg-card mg-card-hover flex min-w-[270px] max-w-[320px] flex-1 flex-col gap-3 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-slate-50">{order.orderNumber}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">{order.hub?.name}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    active
                      ? "border-brand-400/40 bg-brand-500/12 text-brand-300"
                      : order.status === "DELIVERED"
                        ? "border-mint-500/40 bg-mint-500/12 text-mint-400"
                        : "border-white/15 bg-white/5 text-slate-400"
                  }`}
                >
                  {meta?.short ?? order.status}
                </span>
              </div>

              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <PackageCheck size={11} /> {order.items.reduce((n, i) => n + i.quantity, 0)} items
                </span>
                {order.rider ? (
                  <span className="inline-flex items-center gap-1 text-mint-400">
                    <Bike size={11} /> {order.rider.name.split(" ")[0]}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <ChefHat size={11} /> kitchen
                  </span>
                )}
                <span className="ml-auto font-bold text-slate-200">{inr(order.totalAmount)}</span>
              </div>

              <SlaCountdown
                compact
                slaDeadline={order.slaDeadline}
                deliveredAt={order.deliveredAt}
                isLateRefunded={order.isLateRefunded}
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
