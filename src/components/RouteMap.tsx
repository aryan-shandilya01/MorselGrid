"use client";

import { Bike, Building2, Home, Navigation, Route } from "lucide-react";
import { ORDER_FLOW } from "@/lib/constants";

/** Decorative city blocks — deterministic so the map never reshuffles on re-render. */
const BLOCKS: Array<{ x: number; y: number; w: number; h: number }> = [
  { x: 14, y: 20, w: 44, h: 30 },
  { x: 70, y: 16, w: 52, h: 24 },
  { x: 136, y: 24, w: 38, h: 26 },
  { x: 300, y: 18, w: 46, h: 30 },
  { x: 360, y: 26, w: 40, h: 22 },
  { x: 414, y: 16, w: 48, h: 26 },
  { x: 20, y: 108, w: 40, h: 34 },
  { x: 74, y: 116, w: 46, h: 28 },
  { x: 336, y: 118, w: 44, h: 32 },
  { x: 396, y: 126, w: 50, h: 26 },
  { x: 210, y: 150, w: 52, h: 30 },
  { x: 276, y: 156, w: 40, h: 24 },
  { x: 128, y: 152, w: 44, h: 30 },
];

/**
 * Dark-mode interactive city route map. The rider marker interpolates along the
 * hub → customer bezier as the order advances, synced with the live tracker.
 */
export default function RouteMap({
  status,
  hubName,
  address,
  distanceKm,
  riderName,
}: {
  status: string;
  hubName: string;
  address: string;
  distanceKm: number;
  riderName?: string | null;
}) {
  const index = Math.max(0, ORDER_FLOW.indexOf(status as (typeof ORDER_FLOW)[number]));
  const delivered = status === "DELIVERED";

  // Progress model: kitchen stages hold at the hub, delivery stages travel.
  const progress = delivered ? 1 : index <= 3 ? 0.04 : index === 4 ? 0.18 : index === 5 ? 0.62 : 0.04;

  // Quadratic bezier from hub (60,168) to home (440,58) via control (250,4)
  const p0 = { x: 60, y: 168 };
  const p1 = { x: 250, y: 4 };
  const p2 = { x: 440, y: 58 };
  const t = progress;
  const rider = {
    x: (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x,
    y: (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y,
  };

  const etaRemaining = delivered ? 0 : Math.max(2, Math.round(distanceKm * 3 * (1 - progress) + 4));
  const hubLabel = hubName.split("—").pop()?.trim().slice(0, 22) ?? "Kitchen Hub";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-950">
      {/* map grid backdrop */}
      <div
        className="absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
      />
      <div className="absolute -left-16 top-8 h-40 w-40 rounded-full bg-brand-500/10 blur-3xl" />
      <div className="absolute -right-10 bottom-0 h-40 w-40 rounded-full bg-mint-500/10 blur-3xl" />

      <div className="relative flex items-center justify-between gap-3 px-4 pt-3">
        <span className="mg-label">Live delivery route</span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-300">
          <Route size={11} /> {delivered ? "Completed" : "En route"}
        </span>
      </div>

      <svg viewBox="0 0 500 230" className="relative w-full" role="img" aria-label="Live delivery route simulation">
        <defs>
          <linearGradient id="routeGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
          <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(249,115,22,0.35)" />
            <stop offset="100%" stopColor="rgba(249,115,22,0)" />
          </radialGradient>
          <radialGradient id="homeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(16,185,129,0.35)" />
            <stop offset="100%" stopColor="rgba(16,185,129,0)" />
          </radialGradient>
        </defs>

        {/* city blocks */}
        <g>
          {BLOCKS.map((b, i) => (
            <rect
              key={i}
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx="4"
              fill="rgba(255,255,255,0.028)"
              stroke="rgba(255,255,255,0.055)"
              strokeWidth="1"
            />
          ))}
        </g>

        {/* arterial roads */}
        <g stroke="rgba(255,255,255,0.07)" strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M0 92 H500" />
          <path d="M240 0 V230" />
        </g>
        <g stroke="rgba(255,255,255,0.045)" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M0 190 H500" />
          <path d="M110 0 V230" />
          <path d="M392 0 V230" />
        </g>

        {/* park */}
        <rect x="176" y="98" width="56" height="40" rx="8" fill="rgba(16,185,129,0.08)" stroke="rgba(16,185,129,0.18)" strokeWidth="1" />

        {/* route base */}
        <path
          d="M60 168 Q250 4 440 58"
          fill="none"
          stroke="rgba(255,255,255,0.13)"
          strokeWidth="3"
          strokeDasharray="7 7"
        />
        {/* animated marching dashes on the full route */}
        <path
          d="M60 168 Q250 4 440 58"
          fill="none"
          stroke="rgba(125,211,252,0.4)"
          strokeWidth="2"
          strokeDasharray="3 11"
          className="animate-route-dash"
        />
        {/* travelled path */}
        <path
          d="M60 168 Q250 4 440 58"
          fill="none"
          stroke="url(#routeGradient)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="1000"
          strokeDashoffset={1000 - 1000 * progress}
          style={{ transition: "stroke-dashoffset 1.2s ease-out", filter: "drop-shadow(0 0 6px rgba(16,185,129,0.4))" }}
        />

        {/* hub */}
        <g>
          <circle cx="60" cy="168" r="30" fill="url(#hubGlow)" />
          <circle cx="60" cy="168" r="16" fill="rgba(249,115,22,0.18)" />
          <circle cx="60" cy="168" r="7" fill="#f97316" />
          <text x="60" y="202" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
            {hubLabel}
          </text>
        </g>

        {/* customer destination */}
        <g>
          <circle cx="440" cy="58" r="30" fill="url(#homeGlow)" />
          <circle cx="440" cy="58" r="16" fill="rgba(16,185,129,0.18)" />
          <circle cx="440" cy="58" r="7" fill="#10b981" />
          <circle cx="440" cy="58" r="16" fill="none" stroke="rgba(16,185,129,0.5)" strokeWidth="1.5" className="animate-glow-breathe" />
          <text x="440" y="34" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
            You
          </text>
        </g>

        {/* rider marker */}
        <g>
          <circle
            cx={rider.x}
            cy={rider.y}
            r="17"
            fill="none"
            stroke="rgba(56,189,248,0.55)"
            strokeWidth="1.5"
            className="animate-pulse-ring"
            style={{ transformOrigin: `${rider.x}px ${rider.y}px`, transition: "transform 1.2s ease-out" }}
          />
        </g>
        <g style={{ transition: "transform 1.2s ease-out" }} transform={`translate(${rider.x} ${rider.y})`}>
          <circle r="14" fill="rgba(56,189,248,0.18)" />
          <circle r="10" fill="#0ea5e9" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
          <text y="3.8" textAnchor="middle" fontSize="10" fill="#04121c" fontWeight="800">
            🛵
          </text>
        </g>
      </svg>

      <div className="relative flex flex-wrap items-center gap-3 border-t border-white/[0.07] bg-ink-950/70 px-4 py-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
          <Building2 size={12} className="text-brand-400" /> {hubName}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
          <Navigation size={12} className="text-sky-400" /> {distanceKm.toFixed(1)} km route
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
          <Home size={12} className="text-mint-400" /> {address.slice(0, 34)}
          {address.length > 34 ? "…" : ""}
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-300">
          {delivered ? <Route size={11} /> : <Bike size={11} />}
          {delivered ? "Route completed" : `${etaRemaining} min to you${riderName ? ` · ${riderName.split(" ")[0]}` : ""}`}
        </span>
      </div>
    </div>
  );
}
