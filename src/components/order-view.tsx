"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, ClipboardCheck, Package, PackageCheck, Truck } from "lucide-react";
import { StatusPill } from "./ui";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import type { Order } from "@/lib/types";
import { zoneLabel } from "@/lib/bd-address";

const STEPS = [
  { status: "PENDING", label: "Order Placed", icon: ClipboardCheck },
  { status: "PACKAGING", label: "Packaging", icon: Package },
  { status: "ON_THE_ROAD", label: "On The Road", icon: Truck },
  { status: "DELIVERED", label: "Delivered", icon: PackageCheck },
];

function stepIndex(status: Order["status"]): number {
  switch (status) {
    case "PENDING": return 0;
    case "CONFIRMED": return 0;
    case "PACKAGING": return 1;
    case "ON_THE_ROAD": return 2;
    case "DELIVERED": return 3;
    default: return -1;
  }
}

export function OrderProgress({ order }: { order: Order }) {
  const current = stepIndex(order.status);
  if (order.status === "CANCELLED") {
    return (
      <div className="rounded-md bg-danger-50 px-4 py-3 text-sm font-medium text-red-600">
        This order has been cancelled.
      </div>
    );
  }
  return (
    <div>
      <div className="flex items-start">
        {STEPS.map((step, i) => (
          <div key={step.status} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && (
              <span className={cn("absolute right-1/2 top-5 h-1 w-full -translate-y-1/2 rounded",
                i <= current ? "bg-success-500" : "bg-ink-100")} />
            )}
            <span className={cn("relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2",
              i < current ? "border-success-500 bg-success-500 text-white"
                : i === current ? "border-primary-500 bg-primary-500 text-white"
                : "border-ink-100 bg-white text-ink-400")}>
              {i < current ? <Check size={17} /> : <step.icon size={17} />}
            </span>
            <span className={cn("mt-2 text-xs font-medium sm:text-sm", i <= current ? "text-ink-900" : "text-ink-400")}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-sm bg-warning-50 px-3 py-2 text-center text-sm text-yellow-800">
        Expected arrival: <strong>{formatDate(order.expectedAt)}</strong>
      </p>
    </div>
  );
}

export function OrderDetailsView({ order }: { order: Order }) {
  return (
    <div className="space-y-6">
      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold">Order #{order.seqId} <span className="text-sm font-normal text-ink-500">({order.number})</span></h2>
          <StatusPill status={order.status} />
          <span className="text-sm text-ink-600">
            {order.items.reduce((s, i) => s + i.quantity, 0)} Products · Order placed on {formatDate(order.createdAt)}
          </span>
          <span className="ml-auto text-lg font-bold text-secondary-500">{formatBDT(order.total)}</span>
        </div>
        <div className="mt-6">
          <OrderProgress order={order} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="card overflow-hidden">
          <h3 className="border-b border-ink-100 px-5 py-4 font-semibold">Order Activity</h3>
          <ul className="space-y-0 px-5 py-2">
            {[...order.activity].reverse().map((a, i) => (
              <li key={i} className="relative flex gap-3 border-l border-ink-100 py-3 pl-5">
                <span className="absolute -left-[7px] top-4 h-3.5 w-3.5 rounded-full border-2 border-white bg-success-500" />
                <div>
                  <p className="text-sm font-medium">{a.note}</p>
                  <p className="text-xs text-ink-500">
                    {new Date(a.at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="overflow-x-auto border-t border-ink-100">
            <table className="table-base min-w-[560px]">
              <thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th></tr></thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.productId + (item.variant || "")}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-sm bg-ink-50">
                          <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />
                        </span>
                        <Link href={`/product/${item.slug}`} className="line-clamp-2 font-medium hover:text-secondary-500">{item.name}</Link>
                      </div>
                    </td>
                    <td className="whitespace-nowrap">{formatBDT(item.price)}</td>
                    <td>{item.quantity}</td>
                    <td className="whitespace-nowrap font-semibold">{formatBDT(item.price * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <h3 className="font-semibold">Billing / Shipping Address</h3>
            <p className="mt-3 text-sm font-medium">{order.customerName}</p>
            <p className="text-sm text-ink-600">{order.address}, {order.area}, {order.district ?? order.city} {order.postalCode}</p>
            <p className="mt-2 text-sm">
              <span className="badge bg-secondary-50 text-secondary-600">{zoneLabel(order.zone)}</span>
              <span className="ml-2 text-ink-600">Zila: {order.district ?? order.city} · Thana/Area: {order.area}</span>
            </p>
            <p className="mt-2 text-sm text-ink-600">Phone: {order.phone}</p>
            <p className="text-sm text-ink-600">Email: {order.email}</p>
          </div>
          <div className="card p-5">
            <h3 className="font-semibold">Payment</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-ink-600">Method</dt><dd className="font-medium">{order.paymentMethod}</dd></div>
              <div className="flex justify-between items-center"><dt className="text-ink-600">Status</dt><dd><StatusPill status={order.paymentStatus} /></dd></div>
              {order.transactionId && (
                <div className="flex justify-between"><dt className="text-ink-600">Transaction ID</dt><dd className="font-medium">{order.transactionId}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-ink-600">Sub-total</dt><dd>{formatBDT(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-600">Shipping</dt><dd>{order.shipping === 0 ? "Free" : formatBDT(order.shipping)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-600">Discount</dt><dd className="text-success-500">-{formatBDT(order.discount)}</dd></div>
              <div className="flex justify-between border-t border-ink-100 pt-2 font-semibold"><dt>Total</dt><dd>{formatBDT(order.total)}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
