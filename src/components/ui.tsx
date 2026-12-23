"use client";

import { ReactNode, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Minus, Plus, Star, X } from "lucide-react";
import { cn, formatBDT } from "@/lib/utils";

/* shadcn/ui-style primitives, styled with the Figma design tokens. */

export function Button({
  variant = "primary", className, ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "outline-gray" | "ghost";
}) {
  const styles = {
    primary: "btn-primary",
    secondary: "btn-secondary",
    outline: "btn-outline",
    "outline-gray": "btn-outline-gray",
    ghost: "btn text-ink-700 hover:text-primary-500 normal-case tracking-normal",
  } as const;
  return <button className={cn(styles[variant], className)} {...props} />;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("input", props.className)} />;
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= Math.round(value) ? "fill-primary-500 text-primary-500" : "fill-ink-100 text-ink-100"}
        />
      ))}
    </span>
  );
}

export function Price({ price, oldPrice, className }: { price: number; oldPrice?: number | null; className?: string }) {
  return (
    <span className={cn("flex flex-wrap items-baseline gap-2", className)}>
      {oldPrice && oldPrice > price && (
        <span className="text-sm text-ink-400 line-through">{formatBDT(oldPrice)}</span>
      )}
      <span className="font-semibold text-secondary-500">{formatBDT(price)}</span>
    </span>
  );
}

export function ProductBadgeTag({ badge, discount }: { badge: string | null; discount: number }) {
  if (discount > 0) {
    return <span className="badge bg-danger-500 text-white">{discount}% OFF</span>;
  }
  if (!badge) return null;
  const colors: Record<string, string> = {
    HOT: "bg-warning-500 text-ink-900",
    SALE: "bg-success-500 text-white",
    "BEST DEALS": "bg-secondary-500 text-white",
    "SOLD OUT": "bg-ink-400 text-white",
  };
  return <span className={cn("badge", colors[badge] ?? "bg-ink-900 text-white")}>{badge}</span>;
}

export function Modal({
  open, onClose, children, wide,
}: { open: boolean; onClose: () => void; children: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fade-in fixed inset-0 z-[80] flex items-end justify-center bg-ink-900/60 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className={cn("relative max-h-[92vh] w-full overflow-y-auto rounded-t-lg bg-white p-5 shadow-dropdown sm:rounded-md sm:p-6", wide ? "max-w-3xl" : "max-w-md")}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 rounded-full p-1.5 text-ink-600 transition hover:bg-ink-50 hover:text-ink-900">
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}

export function Tabs({
  tabs, active, onChange,
}: { tabs: string[]; active: string; onChange: (t: string) => void }) {
  return (
    <div className="no-scrollbar flex gap-6 overflow-x-auto border-b border-ink-100">
      {tabs.map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className={cn(
            "whitespace-nowrap border-b-2 pb-3 text-sm font-semibold uppercase tracking-wide transition",
            active === t ? "border-primary-500 text-ink-900" : "border-transparent text-ink-500 hover:text-ink-900"
          )}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

export function Accordion({ items }: { items: { title: string; body: ReactNode }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="overflow-hidden rounded-md border border-ink-100">
      {items.map((item, i) => (
        <div key={i} className={i > 0 ? "border-t border-ink-100" : ""}>
          <button
            onClick={() => setOpen(open === i ? -1 : i)}
            className={cn(
              "flex w-full items-center justify-between px-5 py-4 text-left font-medium transition",
              open === i ? "bg-primary-500 text-white" : "bg-white hover:bg-ink-50"
            )}
          >
            {item.title}
            <span className="text-xl leading-none">{open === i ? "−" : "+"}</span>
          </button>
          {open === i && <div className="px-5 py-4 text-sm leading-relaxed text-ink-600">{item.body}</div>}
        </div>
      ))}
    </div>
  );
}

export function Pagination({
  page, totalPages, onChange,
}: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2);
  return (
    <div className="flex items-center justify-center gap-2">
      <button aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-100 transition hover:border-primary-500 hover:text-primary-500 disabled:opacity-40">
        <ChevronLeft size={16} />
      </button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && pages[i - 1] !== p - 1 && <span className="text-ink-400">…</span>}
          <button onClick={() => onChange(p)}
            className={cn("h-10 w-10 rounded-full border text-sm font-semibold transition",
              p === page ? "border-primary-500 bg-primary-500 text-white" : "border-ink-100 hover:border-primary-500 hover:text-primary-500")}>
            {String(p).padStart(2, "0")}
          </button>
        </span>
      ))}
      <button aria-label="Next page" disabled={page === totalPages} onClick={() => onChange(page + 1)}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-100 transition hover:border-primary-500 hover:text-primary-500 disabled:opacity-40">
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

export function QuantityStepper({
  value, onChange, max = 99, small,
}: { value: number; onChange: (v: number) => void; max?: number; small?: boolean }) {
  return (
    <div className={cn("inline-flex items-center rounded-sm border border-ink-100", small ? "h-9" : "h-11")}>
      <button aria-label="Decrease quantity" onClick={() => onChange(Math.max(1, value - 1))}
        className="flex h-full w-9 items-center justify-center text-ink-600 transition hover:text-primary-500">
        <Minus size={14} />
      </button>
      <span className="w-10 text-center text-sm font-semibold">{String(value).padStart(2, "0")}</span>
      <button aria-label="Increase quantity" onClick={() => onChange(Math.min(max, value + 1))}
        className="flex h-full w-9 items-center justify-center text-ink-600 transition hover:text-primary-500">
        <Plus size={14} />
      </button>
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-ink-600">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    PENDING: "bg-warning-50 text-yellow-700",
    CONFIRMED: "bg-secondary-50 text-secondary-600",
    PACKAGING: "bg-primary-50 text-primary-700",
    ON_THE_ROAD: "bg-primary-50 text-primary-700",
    DELIVERED: "bg-success-50 text-green-700",
    COMPLETED: "bg-success-50 text-green-700",
    CANCELLED: "bg-danger-50 text-red-600",
    PAID: "bg-success-50 text-green-700",
    UNPAID: "bg-warning-50 text-yellow-700",
    PENDING_VERIFICATION: "bg-warning-50 text-yellow-700",
  };
  return (
    <span className={cn("badge", map[status] ?? "bg-ink-50 text-ink-700")}>
      {status.replaceAll("_", " ")}
    </span>
  );
}

export type SortDir = "asc" | "desc";

export function SortHeader({
  label, active, dir, onClick,
}: { label: string; active: boolean; dir: SortDir; onClick: () => void }) {
  return (
    <th aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : undefined}>
      <button
        type="button"
        onClick={onClick}
        title={`Sort by ${label}`}
        className={cn(
          "inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide transition hover:text-primary-600",
          active ? "text-primary-600" : "text-ink-600"
        )}
      >
        {label}
        {active
          ? (dir === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />)
          : <ArrowUpDown size={13} className="text-ink-300" />}
      </button>
    </th>
  );
}
