"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BadgeIndianRupee,
  CalendarClock,
  Check,
  Copy,
  Coins,
  Loader2,
  QrCode as QrIcon,
  Receipt,
  RefreshCw,
  Sparkles,
  Ticket,
  TrendingDown,
  TrendingUp,
  Wallet,
  XCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { inr, type ApiOrder, type ApiPurchasedVoucher, type ApiWalletTransaction } from "@/lib/types";
import { LEDGER_META } from "@/lib/constants";
import CustomerHeader from "@/components/CustomerHeader";
import VoucherCard from "@/components/VoucherCard";
import QrCode from "@/components/QrCode";
import OrderStepper from "@/components/OrderStepper";
import SlaCountdown from "@/components/SlaCountdown";
import { Modal, SectionHeading, StatTile } from "@/components/ui";

type Tab = "VAULT" | "BUY" | "ORDERS" | "LEDGER";

const TABS: Array<{ id: Tab; label: string; icon: typeof Ticket }> = [
  { id: "VAULT", label: "Voucher Vault", icon: Ticket },
  { id: "BUY", label: "Buy Dine-In Deals", icon: BadgeCheck },
  { id: "ORDERS", label: "My Orders", icon: Receipt },
  { id: "LEDGER", label: "Wallet Ledger", icon: Wallet },
];

export default function VouchersPage() {
  const catalog = useStore((s) => s.catalog);
  const activeUserId = useStore((s) => s.activeUserId());
  const activeUser = useStore((s) => s.activeUser());
  const bootstrapped = useStore((s) => s.bootstrapped);
  const pushToast = useStore((s) => s.pushToast);

  const [tab, setTab] = useState<Tab>("VAULT");
  const [owned, setOwned] = useState<ApiPurchasedVoucher[]>([]);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [ledger, setLedger] = useState<ApiWalletTransaction[]>([]);
  const [lifetime, setLifetime] = useState({ credits: 0, debits: 0 });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ApiPurchasedVoucher | null>(null);
  const [expandedOrder, setExpandedOrder] = useState<ApiOrder | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const vouchers = catalog?.vouchers ?? [];

  const load = useCallback(async () => {
    if (!activeUserId) return;
    try {
      const [mine, wallet, myOrders] = await Promise.all([
        api.getMyVouchers(activeUserId),
        api.getWallet(activeUserId),
        api.getOrders({ userId: activeUserId, limit: 30 }),
      ]);
      setOwned(mine);
      setLedger(wallet.transactions);
      setLifetime({ credits: wallet.lifetimeCredits, debits: wallet.lifetimeDebits });
      setOrders(myOrders);
    } catch (error) {
      pushToast({
        tone: "error",
        title: "Could not load your wallet data",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setLoading(false);
    }
  }, [activeUserId, pushToast]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const interval = setInterval(() => void load(), 6000);
    return () => clearInterval(interval);
  }, [load]);

  const stats = useMemo(() => {
    const active = owned.filter((v) => !v.isRedeemed);
    const redeemed = owned.filter((v) => v.isRedeemed);
    return {
      activeCount: active.length,
      redeemedCount: redeemed.length,
      activeValue: active.reduce((s, v) => s + v.faceValue, 0),
      totalSaved: owned.reduce((s, v) => s + (v.faceValue - v.paidAmount), 0),
    };
  }, [owned]);

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      pushToast({ tone: "error", title: "Clipboard unavailable", message: `Code is ${code}` });
    }
  }

  return (
    <div className="min-h-screen pb-32">
      <CustomerHeader />

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <SectionHeading
          eyebrow="Magicpin model"
          title="Voucher Vault, Wallet & Orders"
          subtitle="Prepaid dine-in vouchers with unique MAG-XXXX codes, instant cashback on redemption and a complete atomic wallet ledger across delivery and dine-in."
          action={
            <button type="button" onClick={load} className="mg-btn-ghost text-xs">
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Sync
            </button>
          }
        />

        {/* Stats */}
        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            label="Wallet balance"
            value={inr(activeUser?.walletBalance ?? 0)}
            hint={`${(activeUser?.loyaltyPoints ?? 0).toLocaleString("en-IN")} loyalty points`}
            tone="mint"
          />
          <StatTile label="Active vouchers" value={String(stats.activeCount)} hint={`${inr(stats.activeValue)} face value`} tone="grape" />
          <StatTile label="Lifetime savings" value={inr(stats.totalSaved)} hint={`${stats.redeemedCount} redeemed`} tone="brand" />
          <StatTile
            label="Ledger movement"
            value={`${inr(lifetime.credits)} in`}
            hint={`${inr(lifetime.debits)} out`}
          />
        </div>

        {/* Tabs */}
        <div className="mb-5 flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            const count = t.id === "VAULT" ? owned.length : t.id === "ORDERS" ? orders.length : t.id === "LEDGER" ? ledger.length : undefined;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? "bg-gradient-to-br from-brand-400 to-brand-600 text-ink-950 shadow-glow"
                    : "text-slate-400 hover:bg-white/[0.07] hover:text-slate-100"
                }`}
              >
                <Icon size={13} strokeWidth={2.6} />
                {t.label}
                {count !== undefined ? (
                  <span className={`rounded-full px-1.5 text-[10px] ${active ? "bg-ink-950/25 text-ink-950" : "bg-white/10 text-slate-300"}`}>
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {!bootstrapped || loading ? (
          <div className="flex items-center justify-center gap-3 py-20 text-slate-400">
            <Loader2 size={18} className="animate-spin text-brand-400" />
            <span className="text-sm">Loading vault…</span>
          </div>
        ) : tab === "VAULT" ? (
          owned.length === 0 ? (
            <EmptyBlock
              icon={Ticket}
              title="Your vault is empty"
              body="Buy a discounted dine-in voucher and it lands here instantly with a unique MAG-XXXX code plus QR."
              action={
                <button type="button" onClick={() => setTab("BUY")} className="mg-btn-grape">
                  Browse dine-in deals <ArrowRight size={14} />
                </button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {owned.map((v) => {
                const expired = new Date(v.expiresAt).getTime() < Date.now();
                return (
                  <article key={v.id} className="mg-card mg-card-hover flex flex-col overflow-hidden">
                    <div className="relative h-32">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={v.voucher.image} alt={v.voucher.vendorName} loading="lazy" className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
                      <div className="absolute left-3 top-3">
                        {v.isRedeemed ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-ink-950/80 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-300 backdrop-blur">
                            <Check size={10} /> Redeemed
                          </span>
                        ) : expired ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/20 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-rose-200 backdrop-blur">
                            <XCircle size={10} /> Expired
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-mint-500/40 bg-mint-500/20 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-mint-200 backdrop-blur">
                            <BadgeCheck size={10} /> Active
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-3 left-3 right-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-grape-300">{v.voucher.vendorType}</p>
                        <p className="text-[14px] font-bold text-white">{v.voucher.vendorName}</p>
                        <p className="text-[11px] text-slate-300">
                          {v.voucher.locality}, {v.voucher.city}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-grape-500/40 bg-grape-500/[0.07] p-2.5">
                        <div>
                          <p className="mg-label">Redemption code</p>
                          <p className="font-mono text-lg font-extrabold tracking-[0.16em] text-grape-300">{v.code}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyCode(v.code)}
                          className="mg-btn-ghost px-2.5 py-2 text-[11px]"
                          aria-label={`Copy code ${v.code}`}
                        >
                          {copied === v.code ? <Check size={12} className="text-mint-400" /> : <Copy size={12} />}
                          {copied === v.code ? "Copied" : "Copy"}
                        </button>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                        <MiniStat label="Face value" value={inr(v.faceValue)} />
                        <MiniStat label="You paid" value={inr(v.paidAmount)} />
                        <MiniStat label="Saved" value={inr(v.faceValue - v.paidAmount)} tone="mint" />
                      </div>

                      <p className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-slate-500">
                        <CalendarClock size={10} /> Purchased {new Date(v.purchasedAt).toLocaleDateString("en-IN")} · expires{" "}
                        {new Date(v.expiresAt).toLocaleDateString("en-IN")}
                        {v.isRedeemed && v.redeemedAt ? ` · redeemed ${new Date(v.redeemedAt).toLocaleDateString("en-IN")}` : ""}
                      </p>

                      <button
                        type="button"
                        onClick={() => setSelected(v)}
                        className="mg-btn-grape mt-3 w-full py-2.5 text-xs"
                      >
                        <QrIcon size={14} /> Show QR & redemption code
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        ) : tab === "BUY" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vouchers.map((voucher) => (
              <VoucherCard key={voucher.id} voucher={voucher} onPurchased={load} />
            ))}
          </div>
        ) : tab === "ORDERS" ? (
          orders.length === 0 ? (
            <EmptyBlock
              icon={Receipt}
              title="No delivery orders yet"
              body="Order from any Kitchen Hub and the live 30-minute tracker will appear here."
              action={
                <Link href="/" className="mg-btn-primary">
                  Start an order <ArrowRight size={14} />
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              <p className="text-[11px] text-slate-500">
                Delivered {orders.filter((o) => o.status === "DELIVERED").length} · in flight{" "}
                {orders.filter((o) => o.status !== "DELIVERED" && o.status !== "CANCELLED").length}
              </p>
              {orders.map((order) => (
                <div key={order.id} className="mg-card overflow-hidden">
                  <div className="flex flex-wrap items-center gap-3 p-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-400">
                      <Receipt size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[13.5px] font-bold text-slate-50">{order.orderNumber}</p>
                        <span className="rounded-full border border-white/12 bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                          {order.status.replace(/_/g, " ")}
                        </span>
                        {order.isLateRefunded ? (
                          <span className="rounded-full border border-mint-500/40 bg-mint-500/12 px-2 py-0.5 text-[10px] font-bold text-mint-400">
                            ₹100 late credit
                          </span>
                        ) : null}
                        {order.multiBrandCount > 1 ? (
                          <span className="rounded-full border border-grape-500/40 bg-grape-500/12 px-2 py-0.5 text-[10px] font-bold text-grape-300">
                            {order.multiBrandCount}-brand combo
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11.5px] text-slate-400">
                        {order.hub?.name} · {order.items.reduce((n, i) => n + i.quantity, 0)} items ·{" "}
                        {new Date(order.placedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <SlaCountdown
                        compact
                        slaDeadline={order.slaDeadline}
                        deliveredAt={order.deliveredAt}
                        isLateRefunded={order.isLateRefunded}
                      />
                      <span className="text-base font-bold tabular-nums text-slate-50">{inr(order.totalAmount)}</span>
                      <button
                        type="button"
                        onClick={() => setExpandedOrder(order)}
                        className="mg-btn-ghost px-2.5 py-2 text-[11px]"
                      >
                        Pipeline
                      </button>
                      <Link href={`/orders/${order.id}`} className="mg-btn-primary px-3 py-2 text-[11px]">
                        Track <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="mg-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] p-4">
              <div>
                <p className="mg-label">Atomic wallet ledger</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Every credit and debit written in the same transaction as its business event.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-mint-500/30 bg-mint-500/[0.08] px-2.5 py-1.5 text-[11px] font-bold text-mint-300">
                  <TrendingUp size={12} /> {inr(lifetime.credits)}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/[0.08] px-2.5 py-1.5 text-[11px] font-bold text-rose-300">
                  <TrendingDown size={12} /> {inr(lifetime.debits)}
                </span>
              </div>
            </div>

            {ledger.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">No wallet activity yet.</div>
            ) : (
              <ul className="divide-y divide-white/[0.06]">
                {ledger.map((tx) => {
                  const meta = LEDGER_META[tx.category] ?? { label: tx.category, tone: "credit" as const };
                  const isCredit = tx.type === "CREDIT";
                  return (
                    <li key={tx.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${
                          meta.tone === "reward"
                            ? "border-mint-500/35 bg-mint-500/12 text-mint-400"
                            : isCredit
                              ? "border-mint-500/25 bg-mint-500/[0.08] text-mint-400"
                              : "border-rose-500/25 bg-rose-500/[0.08] text-rose-400"
                        }`}
                      >
                        {meta.tone === "reward" ? <Sparkles size={14} /> : isCredit ? <Coins size={14} /> : <BadgeIndianRupee size={14} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12.5px] font-semibold text-slate-100">{meta.label}</p>
                        <p className="truncate text-[11px] text-slate-500">{tx.description}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-[13px] font-bold tabular-nums ${isCredit ? "text-mint-400" : "text-rose-400"}`}>
                          {isCredit ? "+" : "−"} {inr(tx.amount)}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          bal {inr(tx.balanceAfter)} · {new Date(tx.createdAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </main>

      {/* Voucher code + QR modal */}
      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} width="max-w-md">
        {selected ? (
          <div className="text-center">
            <div className="flex items-start justify-between gap-3 text-left">
              <div>
                <p className="mg-label">Magicpin dine-in voucher</p>
                <h3 className="mt-0.5 text-base font-bold text-slate-50">{selected.voucher.vendorName}</h3>
                <p className="text-[11.5px] text-slate-400">{selected.voucher.title}</p>
              </div>
              {selected.isRedeemed ? (
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-300">
                  Redeemed
                </span>
              ) : (
                <span className="rounded-full border border-mint-500/40 bg-mint-500/12 px-2.5 py-1 text-[10px] font-bold uppercase text-mint-400">
                  Active
                </span>
              )}
            </div>

            <div className="mt-4 flex justify-center">
              <QrCode value={selected.code} />
            </div>

            <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 text-left">
              <p className="mg-label mb-1.5">How to redeem</p>
              <ol className="space-y-1 text-[11.5px] text-slate-400">
                <li>1 · Show this QR at the {selected.voucher.vendorName} reception.</li>
                <li>2 · Or read out the code — the merchant types it into the Magicpin terminal.</li>
                <li>3 · ₹{selected.faceValue} of dining value settles instantly, plus cashback in your wallet.</li>
              </ol>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <MiniStat label="Face value" value={inr(selected.faceValue)} />
              <MiniStat label="Paid" value={inr(selected.paidAmount)} />
              <MiniStat label="Expires" value={new Date(selected.expiresAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })} />
            </div>

            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => copyCode(selected.code)} className="mg-btn-ghost flex-1 py-2.5 text-xs">
                {copied === selected.code ? <Check size={13} className="text-mint-400" /> : <Copy size={13} />}
                {copied === selected.code ? "Code copied" : "Copy code"}
              </button>
              <button type="button" onClick={() => setSelected(null)} className="mg-btn-primary flex-1 py-2.5 text-xs">
                Done
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Order pipeline modal */}
      <Modal open={Boolean(expandedOrder)} onClose={() => setExpandedOrder(null)} width="max-w-lg">
        {expandedOrder ? (
          <div>
            <p className="mg-label">Kitchen pipeline</p>
            <h3 className="mt-0.5 text-base font-bold text-slate-50">{expandedOrder.orderNumber}</h3>
            <p className="text-[11.5px] text-slate-400">{expandedOrder.hub?.name}</p>
            <div className="mt-4">
              <OrderStepper
                status={expandedOrder.status}
                timestamps={{ ORDER_PLACED: expandedOrder.placedAt, DELIVERED: expandedOrder.deliveredAt }}
              />
            </div>
            <Link href={`/orders/${expandedOrder.id}`} className="mg-btn-primary mt-4 w-full py-2.5 text-xs">
              Open live tracker <ArrowRight size={13} />
            </Link>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone?: "mint" }) {
  return (
    <div className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2 py-1.5 text-center">
      <p className="text-[9.5px] uppercase tracking-widest text-slate-500">{label}</p>
      <p className={`text-[12.5px] font-bold tabular-nums ${tone === "mint" ? "text-mint-400" : "text-slate-100"}`}>{value}</p>
    </div>
  );
}

function EmptyBlock({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: typeof Ticket;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mg-card flex flex-col items-center justify-center gap-2.5 px-6 py-16 text-center">
      <span className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-slate-500">
        <Icon size={22} />
      </span>
      <p className="text-sm font-bold text-slate-200">{title}</p>
      <p className="max-w-sm text-xs leading-relaxed text-slate-500">{body}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
