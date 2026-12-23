"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink, FolderTree, LayoutDashboard, LogOut, Menu, Package, ShieldAlert,
  ShoppingBag, TicketPercent, Type, Users, X,
} from "lucide-react";
import { Breadcrumb } from "./footer";
import { Logo } from "./header";
import { useShop } from "./store-context";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/content", label: "Site Content", icon: Type },
];

export function AdminShell({ title, children }: { title: string; children: ReactNode }) {
  const { user, authLoading, logout } = useShop();
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
  }, [authLoading, user, pathname, router]);

  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  if (authLoading || !user) {
    return (
      <>
        <Breadcrumb items={[{ label: "Admin" }]} />
        <div className="container-x py-16 text-center text-ink-600">Checking admin access...</div>
      </>
    );
  }

  if (user.role !== "ADMIN") {
    return (
      <>
        <Breadcrumb items={[{ label: "Admin" }]} />
        <div className="container-x flex flex-col items-center py-16 text-center">
          <ShieldAlert size={56} strokeWidth={1.4} className="text-danger-500" />
          <h1 className="mt-4 text-2xl font-semibold">Admin access only</h1>
          <p className="mt-2 max-w-md text-ink-600">
            Your account ({user.email}) does not have admin permission. Sign in with the demo admin
            account <strong>admin@zentro.com.bd</strong> to explore the panel.
          </p>
          <Link href="/dashboard" className="btn-primary mt-6">Go to My Dashboard</Link>
        </div>
      </>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-gradient-to-b from-secondary-900 via-secondary-800 to-ink-900 text-white">
      <div className="border-b border-white/10 px-5 pb-5 pt-6">
        <div className="flex items-center justify-between gap-3">
          <Logo small />
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={() => setDrawerOpen(false)}
            className="rounded-full p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        </div>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-sm bg-primary-500 px-2 py-0.5 text-[11px] font-bold uppercase tracking-widest text-white">
          Admin Panel
        </p>
        <div className="mt-4 flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-bold text-white ring-2 ring-white/25"
            style={{ backgroundColor: user.avatarColor }}
          >
            {user.name.charAt(0)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{user.name}</span>
            <span className="block truncate text-xs text-white/60">{user.email}</span>
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin">
        {NAV.map((item) => {
          const active = item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-sm border-l-4 px-3.5 py-2.5 text-sm font-medium transition",
                active
                  ? "border-primary-500 bg-primary-500 text-white shadow-card"
                  : "border-transparent text-white/75 hover:border-secondary-400 hover:bg-white/10 hover:text-white"
              )}
            >
              <item.icon size={17} className={active ? "text-white" : "text-secondary-300"} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-sm border-l-4 border-transparent px-3.5 py-2.5 text-sm font-medium text-white/75 transition hover:border-secondary-400 hover:bg-white/10 hover:text-white"
        >
          <ExternalLink size={17} className="text-secondary-300" /> View Store
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-sm border-l-4 border-transparent px-3.5 py-2.5 text-left text-sm font-medium text-red-300 transition hover:border-danger-500 hover:bg-white/10 hover:text-red-200"
        >
          <LogOut size={17} /> Log-out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <Breadcrumb items={[{ label: "Admin", href: "/admin" }, { label: title }]} />
      <div className="container-x py-6 lg:py-10">
        <div className="mb-5 flex items-center justify-between rounded-md bg-secondary-800 px-4 py-3 text-white lg:hidden">
          <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-500 font-extrabold">Z</span>
            Zentro Admin
          </span>
          <button
            type="button"
            aria-label="Open admin menu"
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-2 rounded-sm bg-white/10 px-3 py-1.5 text-sm font-medium transition hover:bg-white/20"
          >
            <Menu size={17} /> Menu
          </button>
        </div>

        {drawerOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
            <button
              type="button"
              aria-label="Close admin menu"
              className="absolute inset-0 bg-ink-900/60"
              onClick={() => setDrawerOpen(false)}
            />
            <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-hidden shadow-dropdown">
              {sidebar}
            </aside>
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[272px_1fr]">
          <aside className="sticky top-36 hidden overflow-hidden rounded-md shadow-card lg:block">
            {sidebar}
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </>
  );
}
