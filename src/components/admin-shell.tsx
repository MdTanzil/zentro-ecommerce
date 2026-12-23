"use client";

import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FolderTree, LayoutDashboard, LogOut, Package, ShieldAlert, ShoppingBag, TicketPercent, Users,
} from "lucide-react";
import { Breadcrumb } from "./footer";
import { useShop } from "./store-context";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
  { href: "/admin/customers", label: "Customers", icon: Users },
];

export function AdminShell({ title, children }: { title: string; children: ReactNode }) {
  const { user, authLoading, setUser, toast } = useShop();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
  }, [authLoading, user, pathname, router]);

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

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    toast("Signed out. See you soon!");
    router.push("/");
  };

  return (
    <>
      <Breadcrumb items={[{ label: "Admin", href: "/admin" }, { label: title }]} />
      <div className="container-x grid items-start gap-6 py-8 lg:grid-cols-[260px_1fr] lg:py-10">
        <aside className="overflow-hidden rounded-md bg-ink-900 text-white">
          <div className="border-b border-white/10 p-5">
            <p className="flex items-center gap-2 font-bold uppercase tracking-wide">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 font-extrabold">Z</span>
              Zentro Admin
            </p>
            <p className="mt-2 truncate text-sm text-white/60">{user.email}</p>
          </div>
          <nav className="no-scrollbar flex overflow-x-auto p-2 lg:flex-col lg:overflow-visible">
            {NAV.map((item) => {
              const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-sm font-medium transition",
                    active ? "bg-primary-500 text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
                  )}>
                  <item.icon size={17} /> {item.label}
                </Link>
              );
            })}
            <button onClick={logout}
              className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-left text-sm font-medium text-red-300 transition hover:bg-white/10">
              <LogOut size={17} /> Log-out
            </button>
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </>
  );
}
