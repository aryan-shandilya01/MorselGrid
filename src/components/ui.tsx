"use client";

import { Flame, Snowflake, Thermometer, ShieldCheck, Wind } from "lucide-react";

export function VegBadge({ isVeg, className = "" }: { isVeg: boolean; className?: string }) {
  const color = isVeg ? "#22c55e" : "#ef4444";
  return (
    <span
      title={isVeg ? "Vegetarian" : "Non-vegetarian"}
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] ${className}`}
      style={{ borderColor: color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
    </span>
  );
}

const TEMP_META: Record<string, { icon: typeof Flame; label: string; cls: string }> = {
  HOT: { icon: Flame, label: "Hot", cls: "border-brand-400/40 bg-brand-500/12 text-brand-300" },
  CHILLED: { icon: Wind, label: "Chilled", cls: "border-sky-400/40 bg-sky-500/12 text-sky-300" },
  FROZEN: { icon: Snowflake, label: "Frozen", cls: "border-indigo-400/40 bg-indigo-500/12 text-indigo-300" },
};

export function TempBadge({ tag }: { tag: string }) {
  const meta = TEMP_META[tag] ?? { icon: Thermometer, label: tag, cls: "border-white/15 bg-white/5 text-slate-300" };
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${meta.cls}`}>
      <Icon size={10} />
      {meta.label}
    </span>
  );
}

export function SpiceMeter({ level }: { level: number }) {
  if (!level) return null;
  return (
    <span className="inline-flex items-center gap-0.5" title={`Spice level ${level}/3`}>
      {Array.from({ length: level }).map((_, i) => (
        <Flame key={i} size={11} className="text-rose-400" />
      ))}
    </span>
  );
}

export function HygieneBadge({ score, size = "sm" }: { score: number; size?: "sm" | "md" }) {
  const tier = score >= 4.7 ? "A+" : score >= 4.5 ? "A" : "B";
  const tone =
    tier === "A+"
      ? "border-mint-500/40 bg-mint-500/10 text-mint-400"
      : tier === "A"
        ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-300"
        : "border-amber-400/35 bg-amber-500/10 text-amber-300";
  return (
    <span
      title={`FSSAI hygiene audit score ${score.toFixed(1)} / 5 · Grade ${tier}`}
      className={`inline-flex items-center gap-1 rounded-md border font-semibold ${tone} ${
        size === "md" ? "px-2 py-1 text-xs" : "px-1.5 py-0.5 text-[10px]"
      }`}
    >
      <ShieldCheck size={size === "md" ? 13 : 10} />
      {tier} · {score.toFixed(1)}
    </span>
  );
}

export function StarRating({ rating, count }: { rating: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-200">
      <span className="inline-flex items-center gap-0.5 rounded-md bg-mint-500/15 px-1.5 py-0.5 text-mint-400">
        ★ {rating.toFixed(1)}
      </span>
      {count !== undefined ? <span className="text-slate-500">({count.toLocaleString("en-IN")})</span> : null}
    </span>
  );
}

export function StatTile({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "mint" | "brand" | "grape";
}) {
  const tones = {
    default: "border-white/10 bg-white/[0.035]",
    mint: "border-mint-500/25 bg-mint-500/[0.07]",
    brand: "border-brand-400/25 bg-brand-500/[0.07]",
    grape: "border-grape-500/25 bg-grape-500/[0.07]",
  }[tone];
  return (
    <div className={`rounded-xl border p-3 ${tones}`}>
      <p className="mg-label">{label}</p>
      <p className="mt-1 text-lg font-bold tracking-tight text-slate-50">{value}</p>
      {hint ? <p className="mt-0.5 text-[11px] text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow ? <p className="mg-label mb-1">{eyebrow}</p> : null}
        <h2 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">{title}</h2>
        {subtitle ? <p className="mt-1 max-w-2xl text-sm text-slate-400">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  children,
  width = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  width?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-ink-950/80 backdrop-blur-sm"
      />
      <div className={`relative w-full ${width} animate-fade-up rounded-2xl border border-white/10 bg-ink-900/95 p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,1)]`}>
        {children}
      </div>
    </div>
  );
}
