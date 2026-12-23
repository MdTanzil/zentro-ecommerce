import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Headset, PackageCheck, RotateCcw, ShieldCheck, Truck, Users } from "lucide-react";
import { Breadcrumb } from "@/components/footer";

export const metadata: Metadata = {
  title: "About Us",
  description: "Zentro is Bangladesh's electronics marketplace — genuine products, official warranty, cash on delivery.",
};

const stats = [
  { value: "50K+", label: "Happy Customers" },
  { value: "120+", label: "Official Brands" },
  { value: "64", label: "Districts Delivered" },
  { value: "4.8★", label: "Customer Rating" },
];

const team = [
  { name: "Md Tanzil", role: "Founder & CEO", color: "#FA8232" },
  { name: "Sharmin Akter", role: "Head of Operations", color: "#2DA5F3" },
  { name: "Ariful Islam", role: "Customer Experience Lead", color: "#2DB224" },
  { name: "Nusrat Jahan", role: "Product Manager", color: "#EBC80C" },
];

const values = [
  { icon: ShieldCheck, title: "100% Genuine", body: "Every product is sourced from official distributors with brand warranty." },
  { icon: Truck, title: "Fast Delivery", body: "24-hour delivery inside Dhaka, 2-4 days anywhere in Bangladesh." },
  { icon: RotateCcw, title: "Easy Replacement", body: "7-day replacement for manufacturing defects, no questions asked." },
  { icon: Headset, title: "24/7 Support", body: "Real humans on phone, chat and email — whenever you need us." },
];

export default function AboutPage() {
  return (
    <>
      <Breadcrumb items={[{ label: "About Us" }]} />
      <section className="container-x grid items-center gap-8 py-10 lg:grid-cols-2 lg:py-16">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-secondary-500">About Zentro</p>
          <h1 className="mt-2 text-4xl font-bold leading-tight">
            Genuine electronics, honest prices, delivered to your door.
          </h1>
          <p className="mt-4 leading-relaxed text-ink-600">
            Zentro started with a simple frustration: buying electronics in Bangladesh meant choosing between
            grey imports without warranty and overpriced official stores. We built the marketplace we always
            wanted — official products, transparent BDT pricing, cash on delivery, bKash and Nagad payment,
            and support that actually answers.
          </p>
          <p className="mt-3 leading-relaxed text-ink-600">
            Today, thousands of customers across all 64 districts trust Zentro for laptops, smartphones,
            audio, TVs, cameras and gaming gear. Everything you need, at the center.
          </p>
          <Link href="/shop" className="btn-primary mt-6">Start Shopping <ArrowRight size={15} /></Link>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-md">
          <Image
            src="https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=800&auto=format&fit=crop"
            alt="Electronics at Zentro" fill sizes="640px" className="object-cover" priority
          />
        </div>
      </section>

      <section className="bg-secondary-800 py-10 text-white">
        <div className="container-x grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-extrabold sm:text-4xl">{s.value}</p>
              <p className="mt-1 text-sm text-white/70">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-10 lg:py-14">
        <h2 className="section-title text-center">Why Shop With Zentro</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="card p-6 text-center transition hover:shadow-card">
              <v.icon size={36} strokeWidth={1.4} className="mx-auto text-primary-500" />
              <h3 className="mt-3 font-semibold">{v.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink-50/60 py-10 lg:py-14">
        <div className="container-x">
          <h2 className="section-title flex items-center justify-center gap-2 text-center">
            <Users size={24} className="text-primary-500" /> Our Core Team Members
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <div key={member.name} className="card p-6 text-center transition hover:shadow-card">
                <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full text-2xl font-extrabold text-white" style={{ backgroundColor: member.color }}>
                  {member.name.split(" ").map((n) => n[0]).join("")}
                </span>
                <h3 className="mt-4 font-semibold">{member.name}</h3>
                <p className="text-sm text-ink-600">{member.role}</p>
              </div>
            ))}
          </div>
          <blockquote className="mx-auto mt-10 max-w-2xl text-center">
            <PackageCheck size={28} className="mx-auto text-primary-500" />
            <p className="mt-3 text-lg font-medium leading-relaxed">
              “Ordered a laptop on Monday morning, it was at my home in Chattogram by Wednesday —
              sealed, official warranty card inside. This is how eCommerce should feel.”
            </p>
            <footer className="mt-3 text-sm text-ink-600">— Verified Zentro Customer</footer>
          </blockquote>
        </div>
      </section>
    </>
  );
}
