"use client";

import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ConfirmOptions {
  title: string;
  /** Summary lines describing exactly what will change. */
  lines?: string[];
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface Pending extends ConfirmOptions {
  resolve: (ok: boolean) => void;
}

/**
 * Designed in-app confirmation dialog (never native window.confirm).
 * Usage: const [confirm, confirmDialog] = useConfirm();
 *        if (!(await confirm({ title: "...", lines: [...] }))) return;
 *        ...render {confirmDialog} once in the page.
 */
export function useConfirm(): [(opts: ConfirmOptions) => Promise<boolean>, ReactNode] {
  const [pending, setPending] = useState<Pending | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => setPending({ ...opts, resolve }));
  }, []);

  const settle = useCallback((ok: boolean) => {
    setPending((p) => {
      p?.resolve(ok);
      return null;
    });
  }, []);

  useEffect(() => {
    if (!pending) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") settle(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pending, settle]);

  const dialog = pending ? (
    <div
      className="fade-in fixed inset-0 z-[90] flex items-end justify-center bg-ink-900/60 sm:items-center sm:p-4"
      onClick={() => settle(false)}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={pending.title}
        className="relative w-full max-w-md rounded-t-lg bg-white p-5 shadow-dropdown sm:rounded-md sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => settle(false)}
          aria-label="Close"
          className="absolute right-3 top-3 rounded-full p-1.5 text-ink-600 transition hover:bg-ink-50 hover:text-ink-900"
        >
          <X size={18} />
        </button>
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
              pending.destructive ? "bg-danger-50 text-danger-500" : "bg-primary-50 text-primary-500"
            )}
          >
            {pending.destructive ? <AlertTriangle size={22} /> : <CheckCircle2 size={22} />}
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-semibold leading-snug text-ink-900">{pending.title}</h3>
            {pending.message && <p className="mt-1 text-sm text-ink-600">{pending.message}</p>}
          </div>
        </div>
        {pending.lines && pending.lines.length > 0 && (
          <ul className="mt-4 space-y-1.5 rounded-sm bg-ink-50 px-4 py-3 text-sm text-ink-700">
            {pending.lines.map((line, i) => (
              <li key={i} className="break-words">{line}</li>
            ))}
          </ul>
        )}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button ref={cancelRef} type="button" className="btn-outline-gray h-11" onClick={() => settle(false)}>
            {pending.cancelLabel ?? "Cancel"}
          </button>
          <button
            type="button"
            className={cn("btn h-11 text-white", pending.destructive ? "bg-danger-500 hover:opacity-90" : "bg-primary-500 hover:bg-primary-600")}
            onClick={() => settle(true)}
          >
            {pending.confirmLabel ?? "Confirm"}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return [confirm, dialog];
}
