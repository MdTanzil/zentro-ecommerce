"use client";

import Image from "next/image";
import Link from "next/link";
import { Facebook, Heart, Instagram, ShoppingCart, Twitter, X } from "lucide-react";
import { Breadcrumb } from "@/components/footer";
import { EmptyState, Price } from "@/components/ui";
import { useProductsByIds } from "@/components/product-list-page";
import { useShop } from "@/components/store-context";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useShop();
  const { products, loading } = useProductsByIds(wishlist);

  return (
    <>
      <Breadcrumb items={[{ label: "Wishlist" }]} />
      <div className="container-x py-8 lg:py-10">
        <h1 className="text-2xl font-semibold">Wishlist</h1>
        {loading ? (
          <p className="mt-6 text-ink-600">Loading wishlist...</p>
        ) : products.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="Your wishlist is empty"
              body="Tap the heart icon on any product to save it here for later."
              action={<Link href="/shop" className="btn-primary"><Heart size={15} /> Browse Products</Link>}
            />
          </div>
        ) : (
          <>
            <div className="card mt-6 overflow-x-auto">
              <table className="table-base min-w-[720px]">
                <thead>
                  <tr><th>Products</th><th>Price</th><th>Stock Status</th><th>Actions</th><th aria-label="Remove" /></tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Link href={`/product/${p.slug}`} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-ink-50">
                            <Image src={p.images[0]} alt={p.name} fill sizes="64px" className="object-cover" />
                          </Link>
                          <Link href={`/product/${p.slug}`} className="line-clamp-2 font-medium hover:text-secondary-500">{p.name}</Link>
                        </div>
                      </td>
                      <td><Price price={p.price} oldPrice={p.oldPrice} /></td>
                      <td>
                        {p.stock > 0
                          ? <span className="badge bg-success-50 text-green-700">In Stock</span>
                          : <span className="badge bg-danger-50 text-red-600">Out of Stock</span>}
                      </td>
                      <td>
                        <button className="btn-primary" disabled={p.stock <= 0} onClick={() => addToCart(p)}>
                          Add to Cart <ShoppingCart size={15} />
                        </button>
                      </td>
                      <td>
                        <button aria-label="Remove from wishlist" onClick={() => toggleWishlist(p)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-ink-100 text-ink-500 transition hover:border-danger-500 hover:text-danger-500">
                          <X size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-5 flex items-center gap-3 text-sm text-ink-600">
              Share wishlist:
              <a href="#" aria-label="Share on Facebook" className="hover:text-secondary-500"><Facebook size={16} /></a>
              <a href="#" aria-label="Share on Twitter" className="hover:text-secondary-500"><Twitter size={16} /></a>
              <a href="#" aria-label="Share on Instagram" className="hover:text-secondary-500"><Instagram size={16} /></a>
            </div>
          </>
        )}
      </div>
    </>
  );
}
