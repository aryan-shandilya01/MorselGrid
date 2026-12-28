"use client";

import { AlertTriangle, ArrowRightLeft, Store, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { Modal } from "./ui";

/**
 * EatSure constraint surfaced as a first-class UI moment: a cart is bound to a
 * single physical Kitchen Hub, so adding from another hub must be an explicit
 * replace-or-cancel decision rather than a silent failure.
 */
export default function CartConflictModal() {
  const conflict = useStore((s) => s.conflict);
  const dismiss = useStore((s) => s.dismissConflict);
  const confirm = useStore((s) => s.confirmReplaceCart);

  return (
    <Modal open={Boolean(conflict)} onClose={dismiss} width="max-w-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-xl border border-amber-400/40 bg-amber-400/12 p-2 text-amber-300">
            <AlertTriangle size={18} />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-50">Different Kitchen Hub detected</h3>
            <p className="text-xs text-slate-400">One cart · one hub · one delivery fee</p>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="rounded-lg border border-white/10 p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-slate-100"
          aria-label="Close"
        >
          <X size={14} />
        </button>
      </div>

      <div className="mt-4 space-y-2 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 text-xs">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 rounded-md bg-white/10 p-1 text-slate-300">
            <Store size={12} />
          </span>
          <p className="text-slate-300">
            Current cart: <strong className="font-semibold text-slate-100">{conflict?.currentHubName}</strong>
          </p>
        </div>
        <div className="flex items-start gap-2">
          <span className="mt-0.5 rounded-md bg-brand-500/15 p-1 text-brand-300">
            <ArrowRightLeft size={12} />
          </span>
          <p className="text-slate-300">
            New item <strong className="font-semibold text-slate-100">{conflict?.incoming.item.name}</strong> from{" "}
            <strong className="font-semibold text-slate-100">{conflict?.incoming.brandName}</strong> lives in{" "}
            <strong className="font-semibold text-slate-100">{conflict?.incoming.hub.name}</strong>.
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-400">
        MorselGrid bundles every brand inside a single Kitchen Hub into one order and one delivery fee. Replacing will
        discard your existing lines.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button type="button" onClick={dismiss} className="mg-btn-ghost py-2.5">
          Keep current cart
        </button>
        <button type="button" onClick={confirm} className="mg-btn-primary py-2.5">
          Replace cart
        </button>
      </div>
    </Modal>
  );
}
