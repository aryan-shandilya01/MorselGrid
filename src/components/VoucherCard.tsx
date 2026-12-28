"use client";

import { useState } from "react";
import { BadgeCheck, CalendarClock, Loader2, MapPin, Sparkles, Tag, Ticket } from "lucide-react";
import { useStore } from "@/lib/store";
import { api } from "@/lib/api";
import { inr, type ApiVoucher } from "@/lib/types";

export default function VoucherCard({
  voucher,
  onPurchased,
}: {
  voucher: ApiVoucher;
  onPurchased?: () => void;
}) {
  const activeUserId = useStore((s) => s.activeUserId());
  const activeUser = useStore((s) => s.activeUser());
  const refreshUser = useStore((s) => s.refreshUser);
  const pushToast = useStore((s) => s.pushToast);
  const [busy, setBusy] = useState(false);
  const [owned, setOwned] = useState(false);

  const savings = voucher.faceValue - voucher.discountedPrice;
  const cashback = Math.max(1, Math.round((voucher.faceValue * voucher.cashbackPercent) / 100));
  const balance = activeUser?.walletBalance ?? 0;
  const canAfford = balance >= voucher.discountedPrice;

  async function buy() {
    if (!activeUserId) return;
    setBusy(true);
    try {
      const purchased = await api.buyVoucher(activeUserId, voucher.id);
      setOwned(true);
      await refreshUser();
      pushToast({
        tone: "success",
        title: `Voucher ${purchased.code} unlocked`,
        message: `${inr(purchased.paidAmount)} debited · show the code at ${voucher.vendorName}.`,
      });
      onPurchased?.();
    } catch (error) {
      pushToast({
        tone: "error",
        title: "Could not buy voucher",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="mg-card mg-card-hover flex flex-col overflow-hidden">
      <div className="relative h-40 w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={voucher.image} alt={voucher.vendorName} loading="lazy" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-transparent" />

        <div className="absolute left-3 top-3">
          <span className="inline-flex items-center gap-1 rounded-lg border border-grape-400/45 bg-grape-500/25 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-white backdrop-blur">
            <Tag size={11} /> {voucher.discountPercent}% OFF
          </span>
        </div>
        <div className="absolute right-3 top-3">
          <span className="inline-flex items-center gap-1 rounded-lg border border-mint-500/40 bg-mint-500/20 px-2 py-1 text-[11px] font-bold text-mint-200 backdrop-blur">
            <Sparkles size={11} /> {voucher.cashbackPercent}% cashback
          </span>
        </div>

        <div className="absolute bottom-3 left-3 right-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-grape-300">{voucher.vendorType}</p>
          <h3 className="text-base font-bold leading-tight text-white">{voucher.vendorName}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-300">
            <MapPin size={10} /> {voucher.locality}, {voucher.city}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[12.5px] font-semibold leading-snug text-slate-100">{voucher.title}</p>
        <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-slate-400">{voucher.description}</p>

        <div className="mt-3 flex items-end justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500">Face value</p>
            <p className="text-sm font-bold text-slate-300 line-through decoration-rose-400/70">{inr(voucher.faceValue)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">You pay</p>
            <p className="text-xl font-bold tabular-nums text-slate-50">{inr(voucher.discountedPrice)}</p>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10.5px]">
          <span className="inline-flex items-center gap-1 rounded-md border border-mint-500/30 bg-mint-500/10 px-1.5 py-0.5 font-semibold text-mint-400">
            <BadgeCheck size={10} /> Save {inr(savings)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/5 px-1.5 py-0.5 font-medium text-slate-300">
            <Sparkles size={10} /> +{inr(cashback)} instant cashback
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/5 px-1.5 py-0.5 font-medium text-slate-400">
            <CalendarClock size={10} /> exp {new Date(voucher.expiryDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
          </span>
        </div>

        <p className="mt-2 text-[10.5px] italic leading-relaxed text-slate-500">{voucher.terms}</p>

        <button
          type="button"
          disabled={busy || (!canAfford && !owned)}
          onClick={buy}
          className={`mt-3 w-full py-2.5 ${owned ? "mg-btn-mint" : "mg-btn-grape"}`}
        >
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Ticket size={15} />}
          {owned ? "Bought — view in your vault" : busy ? "Processing…" : canAfford ? `Buy for ${inr(voucher.discountedPrice)}` : "Insufficient balance"}
        </button>
      </div>
    </article>
  );
}
