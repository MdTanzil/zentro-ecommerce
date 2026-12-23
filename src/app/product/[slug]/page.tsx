import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ensureLoaded, getProductBySlug, relatedProducts, store } from "@/lib/store";
import { Breadcrumb } from "@/components/footer";
import { ProductCard } from "@/components/product-card";
import { ProductDetail } from "@/components/product-detail";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  await ensureLoaded();
  const product = getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: { title: product.name, description: product.shortDescription, images: [product.images[0]] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensureLoaded();
  const product = getProductBySlug(slug);
  if (!product) notFound();
  const category = store.categories.find((c) => c.slug === product.category);
  const related = relatedProducts(product, 5);

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Shop", href: "/shop" },
          ...(category ? [{ label: category.name, href: `/shop?category=${category.slug}` }] : []),
          { label: product.name.length > 42 ? product.name.slice(0, 42) + "…" : product.name },
        ]}
      />
      <div className="container-x py-8 lg:py-10">
        <ProductDetail product={product} />
        <section className="mt-12">
          <h2 className="section-title">Related Product</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      </div>
    </>
  );
}
