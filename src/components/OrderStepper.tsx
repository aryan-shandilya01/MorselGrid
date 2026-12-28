"use client";

import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { ORDER_FLOW, ORDER_STAGE_META } from "@/lib/constants";

const STAGE_ICONS: Record<string, string> = {
  ORDER_PLACED: "🧾",
  INGREDIENTS_PREP: "🔪",
  COOKING_BAKING: "🔥",
  QUALITY_CHECK: "🧪",
  RIDER_ASSIGNED: "🛵",
  OUT_FOR_DELIVERY: "📦",
  DELIVERED: "🏠",
};

export default function OrderStepper({
  status,
  timestamps,
}: {
  status: string;
  timestamps?: Partial<Record<string, string | null>>;
}) {
  const cancelled = status === "CANCELLED";
  const currentIndex = ORDER_FLOW.indexOf(status as (typeof ORDER_FLOW)[number]);

  return (
    <div>
      {/* Glowing Domino's-style stage pills */}
      <div className="mg-scroll mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {ORDER_FLOW.map((stage, index) => {
          const meta = ORDER_STAGE_META[stage];
          const done = !cancelled && index < currentIndex;
          const active = !cancelled && index === currentIndex;
          const reached = done || active;
          return (
            <span
              key={stage}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all duration-300 ${
                active
                  ? "border-brand-400/70 bg-gradient-to-br from-brand-500/35 to-brand-600/20 text-brand-100 shadow-[0_0_20px_-2px_rgba(249,115,22,0.75)] animate-glow-breathe"
                  : done
                    ? "border-mint-500/45 bg-mint-500/12 text-mint-300"
                    : "border-white/10 bg-white/[0.03] text-slate-500"
              }`}
            >
              <span className={reached ? "" : "opacity-60"}>{STAGE_ICONS[stage]}</span>
              {meta.short}
              {active ? <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-brand-300 animate-soft-pulse" /> : null}
            </span>
          );
        })}
      </div>

      <ol className="relative space-y-0">
      {ORDER_FLOW.map((stage, index) => {
        const meta = ORDER_STAGE_META[stage];
        const done = !cancelled && index < currentIndex;
        const active = !cancelled && index === currentIndex;
        const pending = cancelled || index > currentIndex;
        const stamp = timestamps?.[stage];

        return (
          <li key={stage} className="relative flex gap-3.5 pb-4 last:pb-0">
            {/* rail */}
            {index < ORDER_FLOW.length - 1 ? (
              <span
                className={`absolute left-[15px] top-8 h-full w-0.5 rounded-full ${
                  done ? "bg-mint-500/60" : active ? "bg-gradient-to-b from-brand-400 to-white/10" : "bg-white/10"
                }`}
              />
            ) : null}

            {/* node */}
            <span
              className={`relative z-10 mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border text-sm transition-all ${
                done
                  ? "border-mint-500/50 bg-mint-500/15"
                  : active
                    ? "border-brand-400/70 bg-brand-500/20 shadow-glow"
                    : "border-white/12 bg-white/[0.03]"
              }`}
            >
              {active ? (
                <>
                  <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-brand-400/50" />
                  <Loader2 size={13} className="animate-spin text-brand-300" />
                </>
              ) : done ? (
                <CheckCircle2 size={15} className="text-mint-400" />
              ) : (
                <Circle size={11} className="text-slate-600" />
              )}
            </span>

            <div className={`min-w-0 flex-1 rounded-xl border p-2.5 transition-all ${
              active
                ? "border-brand-400/35 bg-brand-500/[0.07]"
                : done
                  ? "border-white/[0.07] bg-white/[0.02]"
                  : "border-transparent bg-transparent"
            }`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-[13px] font-bold ${pending ? "text-slate-500" : "text-slate-100"}`}>
                  {STAGE_ICONS[stage]} {meta.label}
                </span>
                <span
                  className={`rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                    meta.actor === "KITCHEN"
                      ? "border-brand-400/35 bg-brand-500/10 text-brand-300"
                      : meta.actor === "RIDER"
                        ? "border-sky-400/35 bg-sky-500/10 text-sky-300"
                        : "border-white/12 bg-white/5 text-slate-400"
                  }`}
                >
                  {meta.actor}
                </span>
                {stamp ? (
                  <span className="ml-auto font-mono text-[10px] text-slate-500">
                    {new Date(stamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                  </span>
                ) : null}
              </div>
              <p className={`mt-0.5 text-[11px] leading-relaxed ${pending ? "text-slate-600" : "text-slate-400"}`}>
                {meta.description}
              </p>
            </div>
          </li>
        );
      })}
      </ol>
    </div>
  );
}
