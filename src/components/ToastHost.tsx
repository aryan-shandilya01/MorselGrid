"use client";

import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useStore } from "@/lib/store";

const TONES = {
  success: { icon: CheckCircle2, ring: "border-mint-500/40", bar: "bg-mint-500", text: "text-mint-400" },
  error: { icon: AlertTriangle, ring: "border-rose-500/40", bar: "bg-rose-500", text: "text-rose-400" },
  info: { icon: Info, ring: "border-brand-400/40", bar: "bg-brand-400", text: "text-brand-300" },
} as const;

export default function ToastHost() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);

  return (
    <div className="pointer-events-none fixed right-3 top-3 z-[60] flex w-[min(92vw,380px)] flex-col gap-2">
      {toasts.map((toast) => {
        const tone = TONES[toast.tone];
        const Icon = tone.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-up overflow-hidden rounded-xl border ${tone.ring} bg-ink-900/95 shadow-card backdrop-blur-xl`}
          >
            <div className="flex items-start gap-3 p-3.5">
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone.text}`} size={18} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-100">{toast.title}</p>
                {toast.message ? <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{toast.message}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="rounded-md p-1 text-slate-500 transition hover:bg-white/10 hover:text-slate-200"
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
            <div className={`h-0.5 w-full ${tone.bar} opacity-60`} />
          </div>
        );
      })}
    </div>
  );
}
