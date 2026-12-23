import { PrismaClient } from "@prisma/client";
import { seedSnapshot } from "../src/lib/store";

/**
 * Idempotent baseline seed: inserts only rows that are missing (matched by
 * primary/natural key) and NEVER updates existing rows, so it is safe to
 * run on every build/deploy without wiping admin edits, prices or content.
 * Seed orders carry explicit IDs 1..5 in creation order on a fresh DB;
 * afterwards the autoincrement sequence is advanced past them.
 */
const db = new PrismaClient();

async function main() {
  const s = seedSnapshot();
  const categoryIdBySlug = new Map(s.categories.map((c) => [c.slug, c.id]));
  const brandByName = new Map(s.brands.map((b) => [b.name, b]));

  for (const c of s.categories) {
    await db.category.upsert({
      where: { slug: c.slug }, update: {},
      create: { id: c.id, name: c.name, slug: c.slug, image: c.image, icon: c.icon },
    });
  }
  for (const b of s.brands) {
    await db.brand.upsert({
      where: { slug: b.slug }, update: {},
      create: { id: b.id, name: b.name, slug: b.slug },
    });
  }
  // Resolve actual DB ids (rows may already exist with different ids).
  const dbCategories = await db.category.findMany();
  const dbBrands = await db.brand.findMany();
  const catId = (slug: string) =>
    dbCategories.find((c) => c.slug === slug)?.id ?? categoryIdBySlug.get(slug)!;
  const brandId = (name: string) =>
    dbBrands.find((b) => b.name === name)?.id ?? brandByName.get(name)!.id;

  for (const p of s.products) {
    await db.product.upsert({
      where: { slug: p.slug }, update: {},
      create: {
        id: p.id, name: p.name, slug: p.slug, sku: p.sku, price: p.price,
        oldPrice: p.oldPrice, rating: p.rating, reviewCount: p.reviewCount,
        sold: p.sold, stock: p.stock, badge: p.badge, images: p.images,
        colors: p.colors, sizes: p.sizes, tags: p.tags,
        shortDescription: p.shortDescription, description: p.description,
        features: p.features, specifications: p.specifications,
        featured: !!p.featured,
        dealEndsAt: p.dealEndsAt ? new Date(p.dealEndsAt) : null,
        categoryId: catId(p.category), brandId: brandId(p.brand),
        createdAt: new Date(p.createdAt),
      },
    });
  }
  for (const u of s.users) {
    await db.user.upsert({
      where: { email: u.email }, update: {},
      create: {
        id: u.id, name: u.name, email: u.email, passwordHash: u.passwordHash,
        role: u.role, phone: u.phone ?? null, avatarColor: u.avatarColor,
        createdAt: new Date(u.createdAt),
      },
    });
  }
  const dbUsers = await db.user.findMany();
  const userId = (id: string | null) =>
    id ? dbUsers.find((u) => u.id === id)?.id ?? null : null;
  const dbProducts = await db.product.findMany({ select: { id: true, slug: true } });
  const productIdBySlug = new Map(dbProducts.map((p) => [p.slug, p.id]));

  for (const c of s.coupons) {
    await db.coupon.upsert({
      where: { code: c.code }, update: {},
      create: {
        id: c.id, code: c.code, type: c.type, value: c.value,
        minSubtotal: c.minSubtotal, active: c.active, description: c.description,
      },
    });
  }
  for (const a of s.addresses) {
    const uid = userId(a.userId);
    if (!uid) continue;
    await db.address.upsert({
      where: { id: a.id }, update: {},
      create: {
        id: a.id, userId: uid, label: a.label, name: a.name, phone: a.phone,
        address: a.address, city: a.city, area: a.area, postalCode: a.postalCode,
        zone: a.zone ?? "INSIDE_DHAKA", district: a.district ?? null,
        isDefault: a.isDefault,
      },
    });
  }
  for (const r of s.reviews) {
    const pid = productIdBySlug.get(
      s.products.find((p) => p.id === r.productId)?.slug ?? ""
    );
    if (!pid) continue;
    await db.review.upsert({
      where: { id: r.id }, update: {},
      create: {
        id: r.id, productId: pid, userId: userId(r.userId), author: r.author,
        rating: r.rating, comment: r.comment, createdAt: new Date(r.createdAt),
      },
    });
  }
  for (const post of s.blogPosts) {
    await db.blogPost.upsert({
      where: { slug: post.slug }, update: {},
      create: { ...post },
    });
  }
  for (const [key, value] of Object.entries(s.settings)) {
    await db.siteSetting.upsert({ where: { key }, update: {}, create: { key, value } });
  }

  // Seed orders in creation order so a fresh DB gets IDs 1..5.
  const seedOrders = [...s.orders].sort((a, b) => a.seqId - b.seqId);
  for (const o of seedOrders) {
    const existing = await db.order.findUnique({ where: { number: o.number } });
    if (existing) continue;
    await db.order.create({
      data: {
        id: o.seqId, number: o.number, userId: userId(o.userId),
        email: o.email, customerName: o.customerName, phone: o.phone,
        address: o.address, city: o.city, area: o.area, postalCode: o.postalCode,
        zone: o.zone ?? "INSIDE_DHAKA", district: o.district ?? null,
        subtotal: o.subtotal, shipping: o.shipping, discount: o.discount,
        tax: o.tax, total: o.total, couponCode: o.couponCode,
        paymentMethod: o.paymentMethod, paymentStatus: o.paymentStatus,
        transactionId: o.transactionId ?? null, status: o.status,
        activity: o.activity as never,
        createdAt: new Date(o.createdAt), expectedAt: new Date(o.expectedAt),
        items: {
          create: o.items.map((i) => ({
            productId: productIdBySlug.get(i.slug) ?? null,
            name: i.name, slug: i.slug, image: i.image, price: i.price,
            quantity: i.quantity, variant: i.variant ?? null,
          })),
        },
      },
    });
  }
  await db.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('"Order"', 'id'), COALESCE((SELECT MAX(id) FROM "Order"), 1), (SELECT COUNT(*) FROM "Order") > 0)`
  );

  console.log(
    `Seed check complete: ${s.categories.length} categories, ${s.products.length} products, ` +
    `${s.users.length} users, ${s.coupons.length} coupons, ${seedOrders.length} orders ` +
    `(missing rows inserted, existing rows untouched).`
  );
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
