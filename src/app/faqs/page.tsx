"use client";

import { FormEvent, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Breadcrumb } from "@/components/footer";
import { Accordion } from "@/components/ui";
import { useShop } from "@/components/store-context";

const FAQS = [
  {
    title: "How do I place an order on Zentro?",
    body: "Browse the shop, add products to your cart, then go to checkout and fill in your delivery details. Choose Cash on Delivery, bKash, Nagad or card, place the order, and we will call you to confirm before dispatch.",
  },
  {
    title: "Do you offer cash on delivery?",
    body: "Yes. Cash on delivery is available all over Bangladesh. You can check the sealed product box before paying the delivery agent.",
  },
  {
    title: "How does bKash / Nagad payment work?",
    body: "At checkout, select bKash or Nagad, send the order amount to the number shown, and enter your transaction ID. We verify the transaction and confirm your order within a few hours.",
  },
  {
    title: "Are your products genuine with warranty?",
    body: "Yes. Every product at Zentro comes from official distributors with brand warranty and a warranty card inside the box. Service is available at official brand service centres across Bangladesh.",
  },
  {
    title: "How long does delivery take?",
    body: "Inside Dhaka, most orders arrive within 24 hours. Outside Dhaka, delivery takes 2-4 working days. Orders over ৳5,000 get free delivery.",
  },
  {
    title: "What is your return and replacement policy?",
    body: "If a product has a manufacturing defect, you can claim a replacement within 7 days of delivery. Keep the box, accessories and invoice, and contact our support team to start the process.",
  },
  {
    title: "How can I track my order?",
    body: "Use the Track Order page with your order ID (for example ZNT96459761) and the email you used at checkout. Signed-in customers can also see live status from their dashboard.",
  },
  {
    title: "Do you have EMI facilities?",
    body: "EMI is available on selected products with partner bank credit cards. Look for the EMI note on the product page or ask our support team before ordering.",
  },
];

export default function FaqsPage() {
  const { toast } = useShop();
  const [form, setForm] = useState({ email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      toast(res.ok ? data.message : data.error || "Message could not be sent.");
      if (res.ok) setForm({ email: "", subject: "", message: "" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Breadcrumb items={[{ label: "FAQs" }]} />
      <div className="container-x grid items-start gap-8 py-8 lg:grid-cols-[1fr_380px] lg:py-10">
        <div>
          <h1 className="text-2xl font-semibold">Frequently Asked Questions</h1>
          <p className="mt-1 text-ink-600">Quick answers about ordering, payment, delivery and warranty.</p>
          <div className="mt-6">
            <Accordion items={FAQS.map((f) => ({ title: f.title, body: f.body }))} />
          </div>
        </div>
        <form onSubmit={submit} className="rounded-md bg-warning-50 p-6">
          <h2 className="text-lg font-semibold">Don&apos;t find your answer, Ask for support.</h2>
          <p className="mt-1 text-sm text-ink-600">Send us a message and we will reply within 24 hours.</p>
          <div className="mt-4 space-y-3">
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Email address" className="input" aria-label="Email address" />
            <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Subject" className="input" aria-label="Subject" />
            <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Message (optional details help us reply faster)" className="input resize-none" aria-label="Message" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary mt-4 w-full">
            {busy ? "Sending..." : <>Send Message <ArrowRight size={14} /></>}
          </button>
        </form>
      </div>
    </>
  );
}
