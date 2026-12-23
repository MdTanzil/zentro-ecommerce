import { PrismaClient } from "@prisma/client";
import { brands, categories, products } from "../src/lib/data";
import { hashPassword } from "../src/lib/auth";

const db = new PrismaClient();

async function main() {
  for (const c of categories) {
    await db.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, image: c.image },
      create: { name: c.name, slug: c.slug, image: c.image },
    });
  }
  for (const b of brands) {
    await db.brand.upsert({
      where: { slug: b.slug },
      update: { name: b.name },
      create: { name: b.name, slug: b.slug },
    });
  }
  for (const p of products) {
    const category = await db.category.findUniqueOrThrow({ where: { slug: p.category } });
    const brand = await db.brand.upsert({
      where: { slug: p.brand.toLowerCase() },
      update: {},
      create: { name: p.brand, slug: p.brand.toLowerCase() },
    });
    await db.product.upsert({
      where: { slug: p.slug },
      update: { price: p.price, oldPrice: p.oldPrice, stock: p.stock },
      create: {
        name: p.name, slug: p.slug, sku: p.sku, price: p.price, oldPrice: p.oldPrice,
        rating: p.rating, reviewCount: p.reviewCount, sold: p.sold, stock: p.stock,
        badge: p.badge, images: p.images, colors: p.colors, sizes: p.sizes, tags: p.tags,
        shortDescription: p.shortDescription, description: p.description,
        features: p.features, specifications: p.specifications, featured: !!p.featured,
        categoryId: category.id, brandId: brand.id,
      },
    });
  }
  await db.user.upsert({
    where: { email: "admin@zentro.com.bd" },
    update: {},
    create: {
      name: "Zentro Admin", email: "admin@zentro.com.bd",
      passwordHash: hashPassword("admin123"), role: "ADMIN",
    },
  });
  await db.user.upsert({
    where: { email: "customer@zentro.com.bd" },
    update: {},
    create: {
      name: "Kevin Gilbert", email: "customer@zentro.com.bd",
      passwordHash: hashPassword("customer123"), role: "CUSTOMER",
    },
  });
  for (const coupon of [
    { code: "ZENTRO10", type: "PERCENT", value: 10, minSubtotal: 2000, description: "10% off orders over ৳2,000" },
    { code: "WELCOME500", type: "FLAT", value: 500, minSubtotal: 10000, description: "৳500 off orders over ৳10,000" },
  ]) {
    await db.coupon.upsert({ where: { code: coupon.code }, update: {}, create: coupon });
  }
  console.log(`Seeded ${categories.length} categories, ${products.length} products, demo users and coupons.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
