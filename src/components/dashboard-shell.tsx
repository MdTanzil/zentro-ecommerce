"use client";

import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard, GitCompareArrows, Heart, History, LayoutDashboard, LogOut,
  MapPin, Package, Settings, ShieldCheck, ShoppingCart,
} from "lucide-react";
import { Breadcrumb } from "./footer";
import { useShop } from "./store-context";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/orders", label: "Order History", icon: Package },
  { href: "/track-order", label: "Track Order", icon: MapPin },
  { href: "/cart", label: "Shopping Cart", icon: ShoppingCart },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/compare", label: "Compare", icon: GitCompareArrows },
  { href: "/dashboard/addresses", label: "Cards & Address", icon: CreditCard },
  { href: "/dashboard/browsing-history", label: "Browsing History", icon: History },
  { href: "/dashboard/settings", label: "Setting", icon: Settings },
];

export function DashboardShell({ title, children }: { title: string; children: ReactNode }) {
  const { user, authLoading, setUser, toast } = useShop();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
    }
  }, [authLoading, user, pathname, router]);

  if (authLoading || !user) {
    return (
      <>
        <Breadcrumb items={[{ label: "Dashboard" }]} />
        <div className="container-x py-16 text-center text-ink-600">Loading your account...</div>
      </>
    );
  }

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    toast("Signed out. See you soon!");
    router.push("/");
  };

  return (
    <>
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: title }]} />
      <div className="container-x grid items-start gap-6 py-8 lg:grid-cols-[280px_1fr] lg:py-10">
        <aside className="card overflow-hidden">
          <div className="flex items-center gap-3 border-b border-ink-100 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white" style={{ backgroundColor: user.avatarColor }}>
              {user.name.charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.name}</p>
              <p className="truncate text-sm text-ink-600">{user.email}</p>
            </div>
          </div>
          <nav className="no-scrollbar flex overflow-x-auto p-2 lg:flex-col lg:overflow-visible">
            {NAV.map((item) => {
              const active = item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-sm font-medium transition",
                    active ? "bg-primary-500 text-white" : "text-ink-700 hover:bg-ink-50"
                  )}>
                  <item.icon size={17} /> {item.label}
                </Link>
              );
            })}
            {user.role === "ADMIN" && (
              <Link href="/admin" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-sm font-semibold text-primary-600 transition hover:bg-primary-50">
                <ShieldCheck size={17} /> Admin Panel
              </Link>
            )}
            <button onClick={logout}
              className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-left text-sm font-medium text-danger-500 transition hover:bg-danger-50">
              <LogOut size={17} /> Log-out
            </button>
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </>
  );
}
