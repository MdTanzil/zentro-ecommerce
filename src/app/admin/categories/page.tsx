"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { formatBDT } from "@/lib/utils";
import type { Category } from "@/lib/types";

type CategoryRow = Category & { productCount: number; stockValue: number };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);

  useEffect(() => {
    fetch("/api/admin/categories").then((r) => r.json()).then((d) => setCategories(d.categories ?? [])).catch(() => {});
  }, []);

  return (
    <AdminShell title="Categories">
      <h1 className="text-xl font-semibold">Categories ({categories.length})</h1>
      <p className="mt-1 text-sm text-ink-600">
        Category structure follows the Figma design. Assign products to categories from the Products page.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => (
          <div key={c.slug} className="card overflow-hidden">
            <div className="relative aspect-[16/7]">
              <Image src={c.image} alt={c.name} fill sizes="360px" className="object-cover" />
            </div>
            <div className="p-5">
              <h2 className="font-semibold">{c.name}</h2>
              <p className="mt-1 text-sm text-ink-600">
                {c.productCount} products · Stock value {formatBDT(c.stockValue)}
              </p>
              <Link href={`/shop?category=${c.slug}`} className="btn-outline mt-4">View in Shop</Link>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
