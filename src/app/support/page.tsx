"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, CreditCard, Headset, Mail, MessageCircle, Package,
  Phone, RotateCcw, Search, ShieldCheck, Truck, User,
} from "lucide-react";
import { Breadcrumb } from "@/components/footer";
import { useShop } from "@/components/store-context";

const TOPICS = [
  { icon: Package, title: "Track Your Order", body: "Check live delivery status with your order ID.", href: "/track-order" },
  { icon: RotateCcw, title: "Return & Replacement", body: "7-day replacement for manufacturing defects.", href: "/faqs" },
  { icon: CreditCard, title: "Payment Help", body: "COD, bKash, Nagad and card payment questions.", href: "/faqs" },
  { icon: ShieldCheck, title: "Warranty Service", body: "Official brand warranty and service centres.", href: "/faqs" },
  { icon: Truck, title: "Delivery Information", body: "Delivery time and charges across Bangladesh.", href: "/faqs" },
  { icon: User, title: "Account Help", body: "Sign in, password reset and profile settings.", href: "/dashboard/settings" },
];

export default function SupportPage() {
  const router = useRouter();
  const { toast, content } = useShop();
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({ email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);

  const searchHelp = (e: FormEvent) => {
    e.preventDefault();
    router.push("/faqs");
  };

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
      <Breadcrumb items={[{ label: "Customer Support" }]} />
      <section className="bg-ink-50/60 py-10 lg:py-14">
        <div className="container-x flex flex-col items-center text-center">
          <span className="badge bg-primary-500 text-white">Help Center</span>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{content.supportTitle}</h1>
          <form onSubmit={searchHelp} className="mt-6 flex w-full max-w-xl overflow-hidden rounded-sm border border-ink-100 bg-white">
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search help topics..." className="w-full px-4 py-3 text-sm outline-none" aria-label="Search help" />
            <button type="submit" className="btn-primary shrink-0 rounded-none">
              <Search size={15} /> Search
            </button>
          </form>
          <p className="mt-3 text-sm text-ink-600">
            Popular: <Link href="/track-order" className="font-medium text-secondary-500 hover:underline">Track order</Link>
            {" · "}<Link href="/faqs" className="font-medium text-secondary-500 hover:underline">Return policy</Link>
            {" · "}<Link href="/faqs" className="font-medium text-secondary-500 hover:underline">bKash payment</Link>
          </p>
        </div>
      </section>

      <section className="container-x py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((topic) => (
            <Link key={topic.title} href={topic.href} className="card group p-6 transition hover:border-primary-500 hover:shadow-card">
              <topic.icon size={30} strokeWidth={1.5} className="text-primary-500" />
              <h2 className="mt-3 font-semibold group-hover:text-primary-600">{topic.title}</h2>
              <p className="mt-1 text-sm text-ink-600">{topic.body}</p>
            </Link>
          ))}
        </div>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Contact Us</h2>
            {[
              { icon: Phone, title: "Call us now", body: `${content.supportPhone} (9 AM – 10 PM, every day)`, href: `tel:${content.supportPhone.replace(/[^+\d]/g, "")}` },
              { icon: MessageCircle, title: "Chat with us", body: "Live chat from the Zentro app and website.", href: "/faqs" },
              { icon: Mail, title: "Email us", body: `${content.supportEmail} — reply within 24 hours.`, href: `mailto:${content.supportEmail}` },
            ].map((option) => (
              <a key={option.title} href={option.href} className="card flex items-center gap-4 p-5 transition hover:border-primary-500 hover:shadow-card">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-600">
                  <option.icon size={22} />
                </span>
                <span>
                  <span className="block font-semibold">{option.title}</span>
                  <span className="text-sm text-ink-600">{option.body}</span>
                </span>
                <ArrowRight size={16} className="ml-auto text-ink-400" />
              </a>
            ))}
            <div className="flex items-center gap-3 rounded-md bg-secondary-50 px-5 py-4 text-sm text-secondary-600">
              <Headset size={20} />
              Average first response time: under 2 hours during support hours.
            </div>
          </div>

          <form onSubmit={submit} className="card p-6">
            <h2 className="text-xl font-semibold">Send a Message</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label" htmlFor="supportEmail">Email</label>
                <input id="supportEmail" type="email" required value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" placeholder="you@example.com" />
              </div>
              <div>
                <label className="label" htmlFor="supportSubject">Subject</label>
                <input id="supportSubject" required value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input" placeholder="How can we help?" />
              </div>
              <div>
                <label className="label" htmlFor="supportMessage">Message</label>
                <textarea id="supportMessage" required rows={5} value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })} className="input resize-none"
                  placeholder="Describe your issue. Include your order ID if you have one." />
              </div>
            </div>
            <button type="submit" disabled={busy} className="btn-primary mt-4 w-full">
              {busy ? "Sending..." : <>Send Message <ArrowRight size={14} /></>}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
