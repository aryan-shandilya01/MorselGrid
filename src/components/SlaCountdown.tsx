"use client";

import { useEffect, useState } from "react";
import { Timer, ShieldCheck, ShieldAlert } from "lucide-react";
import { PRICING } from "@/lib/constants";

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function formatClock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

type Props = {
  slaDeadline: string;
  deliveredAt?: string | null;
  isLateRefunded?: boolean;
  compact?: boolean;
  /** Render the hero circular MM:SS ring instead of the horizontal bar. */
  circular?: boolean;
};

/**
 * Live ticking MM:SS countdown to the 30-minute express guarantee.
 * Freezes and evaluates the verdict once the order is delivered.
 */
export default function SlaCountdown({ slaDeadline, deliveredAt, isLateRefunded, compact, circular }: Props) {
  const now = useNow(1000);
  const deadline = new Date(slaDeadline).getTime();
  const reference = deliveredAt ? new Date(deliveredAt).getTime() : now;
  const remaining = deadline - reference;
  const breached = remaining < 0;
  const delivered = Boolean(deliveredAt);

  const state = delivered
    ? breached
      ? "breached"
      : "met"
    : breached
      ? "breached"
      : remaining < 5 * 60 * 1000
        ? "critical"
        : "onTrack";

  const palette = {
    onTrack: "border-mint-500/35 bg-mint-500/10 text-mint-400",
    critical: "border-amber-400/40 bg-amber-400/10 text-amber-300",
    breached: "border-rose-500/40 bg-rose-500/10 text-rose-300",
    met: "border-mint-500/35 bg-mint-500/10 text-mint-400",
  }[state];

  const Icon = breached ? ShieldAlert : ShieldCheck;

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${palette}`}>
        <Timer size={12} />
        {delivered ? (breached ? "SLA breached" : "SLA met") : formatClock(remaining)}
      </span>
    );
  }

  if (circular) {
    const totalWindow = PRICING.SLA_MINUTES * 60 * 1000;
    const remainingClamped = Math.max(0, Math.min(totalWindow, remaining));
    const frac = delivered ? 1 : remainingClamped / totalWindow;
    const R = 54;
    const C = 2 * Math.PI * R;
    const stroke = breached ? "#fb7185" : state === "critical" ? "#fbbf24" : "#34d399";
    const glow =
      breached
        ? "drop-shadow(0 0 8px rgba(251,113,133,0.6))"
        : state === "critical"
          ? "drop-shadow(0 0 8px rgba(251,191,36,0.6))"
          : "drop-shadow(0 0 8px rgba(52,211,153,0.55))";
    const statusText = delivered
      ? breached
        ? "Delivered late — ₹100 credited to wallet"
        : "Delivered within the express window"
      : breached
        ? "SLA breached — auto ₹100 credit on delivery"
        : "On track for on-time delivery";
    const barColor = breached ? "bg-rose-500" : state === "critical" ? "bg-amber-400" : "bg-mint-500";

    return (
      <div className="mg-card flex flex-col items-center gap-4 p-4 sm:flex-row">
        <div className="relative h-32 w-32 shrink-0">
          <svg viewBox="0 0 132 132" className="h-32 w-32 -rotate-90">
            <circle cx="66" cy="66" r={R} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="10" />
            <circle
              cx="66"
              cy="66"
              r={R}
              fill="none"
              stroke={stroke}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - frac)}
              style={{ transition: "stroke-dashoffset 1s linear", filter: glow }}
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <p className="font-mono text-[26px] font-bold leading-none tabular-nums text-slate-50">
                {delivered ? "00:00" : formatClock(remaining)}
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">MM:SS</p>
            </div>
          </div>
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400 sm:justify-start">
            <Timer size={12} className="text-brand-400" /> {PRICING.SLA_MINUTES}-Minute Express Guarantee
          </p>
          <p className="mt-1.5 flex items-center justify-center gap-1.5 text-sm font-bold text-slate-100 sm:justify-start">
            <Icon size={15} />
            {statusText}
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/40">
            <div
              className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${barColor}`}
              style={{ width: `${Math.max(2, Math.min(100, frac * 100))}%` }}
            />
          </div>
          <p className="mt-1.5 text-[10px] uppercase tracking-widest text-slate-500">
            {delivered ? (isLateRefunded ? "closed · refunded" : "closed") : "time remaining to deliver"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border p-4 ${palette}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon size={18} />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] opacity-80">
              30-Minute Express Guarantee
            </p>
            <p className="text-sm font-semibold text-slate-100">
              {delivered
                ? breached
                  ? "Delivered late — ₹100 credited to wallet"
                  : "Delivered within the express window"
                : breached
                  ? "SLA breached — auto ₹100 credit on delivery"
                  : "On track for on-time delivery"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-3xl font-bold tabular-nums text-slate-50">
            {delivered ? "00:00" : formatClock(remaining)}
          </p>
          <p className="text-[10px] uppercase tracking-widest opacity-70">
            {delivered ? (isLateRefunded ? "refunded" : "closed") : "remaining"}
          </p>
        </div>
      </div>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/40">
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${
            breached ? "bg-rose-500" : state === "critical" ? "bg-amber-400" : "bg-mint-500"
          }`}
          style={{ width: `${delivered ? (breached ? 100 : 100) : Math.max(2, Math.min(100, (remaining / (30 * 60 * 1000)) * 100))}%` }}
        />
      </div>
    </div>
  );
}
