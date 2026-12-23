import { AsyncLocalStorage } from "node:async_hooks";
import { blogPosts as seedBlogPosts, brands as seedBrands, categories as seedCategories, products as seedProducts } from "./data";
import { hashPassword } from "./auth";
import type { Address, BlogPost, Brand, Category, Coupon, Order, Product, Review, User } from "./types";
import { defaultSiteContent, type SiteContent } from "./site-content";

/**
 * Data layer.
 *
 * Two modes, same in-memory shape so every page/route works unchanged:
 * - DATABASE_URL set (Neon/PostgreSQL): the database is the source of truth.
 *   `ensureLoaded()` reloads the whole store from Prisma at the start of
 *   every API request / server page, and `persistStore()` writes back only
 *   the rows that changed since that load (diff against a load-time
 *   snapshot) in one transaction after a successful mutation. Writing the
 *   whole store every time meant ~200 sequential queries; with the
 *   function in one region and Neon in another that blew the transaction
 *   timeout, so persistence must stay diff-based. Order IDs come from the
 *   Postgres autoincrement primary key.
 * - No DATABASE_URL: seeded in-memory store (local dev / pre-Neon deploy);
 *   data resets on restart, exactly as before.
 */

export interface Store {
  brands: Brand[];
  blogPosts: BlogPost[];
  categories: Category[];
  products: Product[];
  users: User[];
  orders: Order[];
  reviews: Review[];
  coupons: Coupon[];
  addresses: Address[];
  newsletter: string[];
  supportTickets: { id: string; email: string; subject: string; message: string; at: string }[];
  orderSeq: number;
  nextOrderId: number;
  settings: SiteContent;
}

function seedUsers(): User[] {
  return [
    {
      id: "u-admin", name: "Zentro Admin", email: "admin@zentro.com.bd",
      passwordHash: hashPassword("admin123"), role: "ADMIN",
      phone: "+8801700000000", avatarColor: "#FA8232",
      createdAt: "2026-01-05T10:00:00.000Z",
    },
    {
      id: "u-customer", name: "Kevin Gilbert", email: "customer@zentro.com.bd",
      passwordHash: hashPassword("customer123"), role: "CUSTOMER",
      phone: "+8801712345678", avatarColor: "#2DA5F3",
      createdAt: "2026-02-11T10:00:00.000Z",
    },
    {
      id: "u-rahim", name: "Rahim Uddin", email: "rahim@example.com",
      passwordHash: hashPassword("rahim12345"), role: "CUSTOMER",
      phone: "+8801812345678", avatarColor: "#2DB224",
      createdAt: "2026-05-20T10:00:00.000Z",
    },
  ];
}

function seedOrders(): Order[] {
  const bySlug = (slug: string) => seedProducts.find((p) => p.slug === slug)!;
  const item = (slug: string, qty: number) => {
    const p = bySlug(slug);
    return { productId: p.id, name: p.name, slug: p.slug, image: p.images[0], price: p.price, quantity: qty };
  };
  const mk = (
    number: string, userId: string | null, email: string, name: string,
    items: ReturnType<typeof item>[], status: Order["status"], daysAgo: number,
    paymentMethod: Order["paymentMethod"]
  ): Order => {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = subtotal >= 5000 ? 0 : 120;
    const created = new Date(Date.now() - daysAgo * 86400000);
    return {
      seqId: 0, id: `ord-${number}`, number, userId, email, customerName: name,
      phone: "+8801712345678", address: "House 12, Road 5, Dhanmondi", zone: "INSIDE_DHAKA", district: "Dhaka",
      city: "Dhaka", area: "Dhanmondi", postalCode: "1205",
      items, subtotal, shipping, discount: 0, tax: 0, total: subtotal + shipping,
      couponCode: null, paymentMethod,
      paymentStatus: status === "DELIVERED" ? "PAID" : "UNPAID",
      status,
      activity: [
        { status: "PENDING", note: "Order placed successfully.", at: created.toISOString() },
        ...(status !== "PENDING"
          ? [{ status: "CONFIRMED", note: "Order confirmed by Zentro team.", at: new Date(created.getTime() + 3600000).toISOString() }]
          : []),
        ...(status === "DELIVERED"
          ? [
              { status: "ON_THE_ROAD", note: "Your order is on the way.", at: new Date(created.getTime() + 86400000).toISOString() },
              { status: "DELIVERED", note: "Delivered. Thank you for shopping with Zentro!", at: new Date(created.getTime() + 2 * 86400000).toISOString() },
            ]
          : []),
      ],
      createdAt: created.toISOString(),
      expectedAt: new Date(created.getTime() + 3 * 86400000).toISOString(),
    };
  };
  const list: Order[] = [
    mk("ZNT96459761", "u-customer", "customer@zentro.com.bd", "Kevin Gilbert",
      [item("sony-wh-1000xm5", 1), item("airpods-pro-2", 1)], "ON_THE_ROAD", 1, "COD"),
    mk("ZNT96459755", "u-customer", "customer@zentro.com.bd", "Kevin Gilbert",
      [item("samsung-galaxy-s24-ultra", 1)], "DELIVERED", 9, "BKASH"),
    mk("ZNT96459748", "u-customer", "customer@zentro.com.bd", "Kevin Gilbert",
      [item("keychron-k8-pro", 1), item("logitech-mx-master-3s", 1)], "DELIVERED", 21, "COD"),
    mk("ZNT96459770", "u-rahim", "rahim@example.com", "Rahim Uddin",
      [item("playstation-5-slim", 1)], "PENDING", 0, "NAGAD"),
    mk("ZNT96459762", null, "guest@example.com", "Tanvir Hasan",
      [item("xiaomi-redmi-note-13-pro", 2)], "PACKAGING", 2, "COD"),
  ];
  // Sequential IDs in creation order: oldest order is #1, then 2, 3, ...
  [...list]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .forEach((o, i) => { o.seqId = i + 1; });
  return list;
}

function seedReviews(): Review[] {
  const names = ["Ariful Islam", "Sharmin Akter", "Tanvir Hasan", "Nusrat Jahan", "Mahmudul Hasan"];
  const comments = [
    "Original product, sealed pack, delivery was fast. Very satisfied with Zentro service.",
    "Price was better than local market and warranty card was included. Recommended.",
    "Packaging was excellent. Product quality is exactly as described.",
    "Cash on delivery made it easy. Support team answered all my questions on phone.",
    "Second time ordering from Zentro, never disappointed. Genuine product guaranteed.",
  ];
  const reviews: Review[] = [];
  seedProducts.slice(0, 12).forEach((p, pi) => {
    for (let i = 0; i < 3; i++) {
      reviews.push({
        id: `rev-${pi}-${i}`, productId: p.id, userId: null,
        author: names[(pi + i) % names.length],
        rating: 5 - ((pi + i) % 2),
        comment: comments[(pi + i) % comments.length],
        createdAt: new Date(Date.now() - (pi * 3 + i) * 86400000).toISOString(),
      });
    }
  });
  return reviews;
}

function createStore(): Store {
  return {
    brands: structuredClone(seedBrands),
    blogPosts: structuredClone(seedBlogPosts),
    categories: structuredClone(seedCategories),
    products: structuredClone(seedProducts),
    users: seedUsers(),
    orders: seedOrders(),
    reviews: seedReviews(),
    coupons: [
      { id: "cp1", code: "ZENTRO10", type: "PERCENT", value: 10, minSubtotal: 2000, active: true, description: "10% off orders over ৳2,000" },
      { id: "cp2", code: "WELCOME500", type: "FLAT", value: 500, minSubtotal: 10000, active: true, description: "৳500 off orders over ৳10,000" },
      { id: "cp3", code: "EID2026", type: "PERCENT", value: 15, minSubtotal: 5000, active: false, description: "Eid special 15% off (expired)" },
    ],
    addresses: [
      {
        id: "addr1", userId: "u-customer", label: "Home", name: "Kevin Gilbert",
        phone: "+8801712345678", address: "House 12, Road 5, Dhanmondi",
        city: "Dhaka", area: "Dhanmondi", postalCode: "1205", zone: "INSIDE_DHAKA", district: "Dhaka", isDefault: true,
      },
      {
        id: "addr2", userId: "u-customer", label: "Office", name: "Kevin Gilbert",
        phone: "+8801712345678", address: "Level 8, Gulshan Avenue",
        city: "Dhaka", area: "Gulshan", postalCode: "1212", zone: "INSIDE_DHAKA", district: "Dhaka", isDefault: false,
      },
    ],
    newsletter: [],
    supportTickets: [],
    orderSeq: 96459780,
    nextOrderId: 6,
    settings: { ...defaultSiteContent },
  };
}

const globalStore = globalThis as unknown as { __zentroStore?: Store };
export const store: Store = globalStore.__zentroStore ?? createStore();
globalStore.__zentroStore = store;

export const brands = seedBrands;
export const blogPosts = seedBlogPosts;

/** Fresh copy of the seed store, used by prisma/seed.ts. */
export function seedSnapshot(): Store {
  return createStore();
}

export function getProductBySlug(slug: string): Product | undefined {
  return store.products.find((p) => p.slug === slug);
}

export function relatedProducts(product: Product, count = 5): Product[] {
  return store.products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .concat(store.products.filter((p) => p.id !== product.id && p.category !== product.category))
    .slice(0, count);
}

/* ------------------------------------------------------------------ */
/* PostgreSQL (Neon) persistence via Prisma                            */
/* ------------------------------------------------------------------ */

export function dbEnabled(): boolean {
  return !!process.env.DATABASE_URL;
}

/**
 * Per-request context: within one API request the store is loaded from the
 * database exactly once (by withStore). Later ensureLoaded() calls in the
 * same request (e.g. currentUser() after a mutation has begun) must not
 * reload and clobber in-flight changes such as stock decrements.
 */
export const dbRequestContext = new AsyncLocalStorage<{ loaded: boolean }>();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any;

async function prisma(): Promise<Db | null> {
  if (!dbEnabled()) return null;
  // Cast: generated client types exist after `prisma generate`; the build
  // pipeline generates them whenever DATABASE_URL is present.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { PrismaClient } = (await import("@prisma/client")) as any;
  const g = globalThis as unknown as { __zentroPrisma?: Db };
  g.__zentroPrisma ??= new PrismaClient({ log: ["error"] });
  return g.__zentroPrisma;
}

const iso = (d: Date | string) => (d instanceof Date ? d.toISOString() : new Date(d).toISOString());

/** Reload the whole store from PostgreSQL. No-op without DATABASE_URL. */
export async function ensureLoaded(): Promise<void> {
  if (dbRequestContext.getStore()?.loaded) return;
  const db = await prisma();
  if (!db) return;
  const g = globalThis as unknown as { __zentroLoading?: Promise<void> };
  g.__zentroLoading ??= (async () => {
    try {
      await loadFromDb(db);
    } finally {
      g.__zentroLoading = undefined;
    }
  })();
  await g.__zentroLoading;
}

/**
 * Current frontend texts, read fresh on every call. With a database this is
 * a single small query (site settings only, not the whole store) so the root
 * layout can server-render the header/footer with the admin's latest texts —
 * a save in Site Content shows on the storefront immediately, with no
 * client-side fetch lag or flash of default text.
 */
export async function loadSiteContent(): Promise<SiteContent> {
  const db = await prisma();
  if (!db) return { ...defaultSiteContent, ...store.settings };
  try {
    const rows = await db.siteSetting.findMany();
    const saved: Record<string, string> = {};
    for (const row of rows) saved[row.key] = row.value;
    return { ...defaultSiteContent, ...saved } as SiteContent;
  } catch {
    return { ...defaultSiteContent, ...store.settings };
  }
}

async function loadFromDb(db: Db): Promise<void> {
  const [categories, brands, products, users, orders, reviews, coupons, addresses, posts, newsletter, tickets, settings] =
    await Promise.all([
      db.category.findMany({ orderBy: { id: "asc" } }),
      db.brand.findMany({ orderBy: { id: "asc" } }),
      db.product.findMany({ include: { category: true, brand: true }, orderBy: { createdAt: "desc" } }),
      db.user.findMany({ orderBy: { createdAt: "asc" } }),
      db.order.findMany({ include: { items: true }, orderBy: { id: "desc" } }),
      db.review.findMany({ orderBy: { createdAt: "desc" } }),
      db.coupon.findMany({ orderBy: { code: "asc" } }),
      db.address.findMany({ orderBy: { id: "asc" } }),
      db.blogPost.findMany({ orderBy: { date: "desc" } }),
      db.newsletterSubscriber.findMany({ orderBy: { createdAt: "asc" } }),
      db.supportTicket.findMany({ orderBy: { createdAt: "asc" } }),
      db.siteSetting.findMany(),
    ]);

  // Fresh database that has not been seeded yet: push the seed store once.
  if (categories.length === 0 && products.length === 0) {
    await persistStore();
    return loadFromDb(db);
  }

  store.categories = categories.map((c: Db) => ({
    id: c.id, name: c.name, slug: c.slug, image: c.image ?? "", icon: c.icon ?? "LayoutGrid",
  }));
  store.brands = brands.map((b: Db) => ({ id: b.id, name: b.name, slug: b.slug }));
  store.products = products.map((p: Db) => ({
    id: p.id, name: p.name, slug: p.slug, sku: p.sku,
    brand: p.brand.name, category: p.category.slug,
    price: p.price, oldPrice: p.oldPrice, rating: p.rating, reviewCount: p.reviewCount,
    sold: p.sold, stock: p.stock, badge: p.badge, images: p.images, colors: p.colors,
    sizes: p.sizes, tags: p.tags, shortDescription: p.shortDescription,
    description: p.description, features: p.features,
    specifications: (p.specifications ?? {}) as Record<string, string>,
    featured: p.featured, dealEndsAt: p.dealEndsAt ? iso(p.dealEndsAt) : null,
    createdAt: iso(p.createdAt),
  }));
  store.users = users.map((u: Db) => ({
    id: u.id, name: u.name, email: u.email, passwordHash: u.passwordHash,
    role: u.role, phone: u.phone ?? undefined, avatarColor: u.avatarColor ?? "#2DA5F3",
    createdAt: iso(u.createdAt),
  }));
  store.orders = orders.map((o: Db) => ({
    seqId: o.id, id: `ord-${o.number}`, number: o.number, userId: o.userId,
    email: o.email, customerName: o.customerName, phone: o.phone, address: o.address,
    city: o.city, area: o.area, postalCode: o.postalCode,
    zone: o.zone, district: o.district ?? undefined,
    items: o.items.map((i: Db) => ({
      productId: i.productId ?? "", name: i.name, slug: i.slug, image: i.image,
      price: i.price, quantity: i.quantity, variant: i.variant ?? undefined,
    })),
    subtotal: o.subtotal, shipping: o.shipping, discount: o.discount, tax: o.tax,
    total: o.total, couponCode: o.couponCode, paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus, transactionId: o.transactionId ?? undefined,
    status: o.status, activity: (o.activity ?? []) as Order["activity"],
    createdAt: iso(o.createdAt), expectedAt: iso(o.expectedAt),
  }));
  store.reviews = reviews.map((r: Db) => ({
    id: r.id, productId: r.productId, userId: r.userId, author: r.author,
    rating: r.rating, comment: r.comment, createdAt: iso(r.createdAt),
  }));
  store.coupons = coupons.map((c: Db) => ({
    id: c.id, code: c.code, type: c.type, value: c.value,
    minSubtotal: c.minSubtotal, active: c.active, description: c.description,
  }));
  store.addresses = addresses.map((a: Db) => ({
    id: a.id, userId: a.userId, label: a.label, name: a.name, phone: a.phone,
    address: a.address, city: a.city, area: a.area, postalCode: a.postalCode,
    zone: a.zone, district: a.district ?? undefined, isDefault: a.isDefault,
  }));
  store.blogPosts = posts.map((p: Db) => ({ ...p }));
  store.newsletter = newsletter.map((n: Db) => n.email);
  store.supportTickets = tickets.map((t: Db) => ({
    id: t.id, email: t.email, subject: t.subject, message: t.message, at: iso(t.createdAt),
  }));
  const saved: Record<string, string> = {};
  for (const row of settings) saved[row.key] = row.value;
  store.settings = { ...defaultSiteContent, ...saved } as SiteContent;
  store.nextOrderId = (store.orders.reduce((m, o) => Math.max(m, o.seqId), 0) || 0) + 1;
  store.orderSeq = store.orders.reduce((m, o) => {
    const n = Number(o.number.replace(/^ZNT/, ""));
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 96459780);
  snapshotBaseline();
}

/**
 * Load-time snapshot used by persistStore() to write only changed rows.
 * Maps collection name -> row key -> JSON of the row as loaded.
 */
type Baseline = Map<string, Map<string, string>>;

function baselineRef(): { current: Baseline | null } {
  const g = globalThis as unknown as { __zentroBaseline?: { current: Baseline | null } };
  g.__zentroBaseline ??= { current: null };
  return g.__zentroBaseline;
}

function snapshotBaseline(): void {
  const snap = <T,>(items: T[], key: (item: T) => string) =>
    new Map(items.map((item) => [key(item), JSON.stringify(item)]));
  baselineRef().current = new Map<string, Map<string, string>>([
    ["categories", snap(store.categories, (c) => c.id)],
    ["brands", snap(store.brands, (b) => b.id)],
    ["users", snap(store.users, (u) => u.id)],
    ["products", snap(store.products, (p) => p.id)],
    ["coupons", snap(store.coupons, (c) => c.id)],
    ["addresses", snap(store.addresses, (a) => a.id)],
    ["reviews", snap(store.reviews, (r) => r.id)],
    ["blogPosts", snap(store.blogPosts, (p) => p.id)],
    ["supportTickets", snap(store.supportTickets, (t) => t.id)],
    ["newsletter", snap(store.newsletter, (email) => email)],
    ["settings", new Map(Object.entries(store.settings))],
    ["orders", snap(store.orders.filter((o) => o.seqId > 0), (o) => String(o.seqId))],
  ]);
}

/** Rows added/changed vs baseline, plus keys deleted since load. */
function diff<T>(
  baseline: Baseline | null,
  collection: string,
  items: T[],
  key: (item: T) => string
): { changed: T[]; deleted: string[] } {
  const before = baseline?.get(collection);
  if (!before) return { changed: items, deleted: [] };
  const changed = items.filter((item) => before.get(key(item)) !== JSON.stringify(item));
  const currentKeys = new Set(items.map(key));
  const deleted = [...before.keys()].filter((k) => !currentKeys.has(k));
  return { changed, deleted };
}

/**
 * Write changed rows back to PostgreSQL in one transaction.
 * Only rows that differ from the load-time snapshot are upserted and only
 * rows removed since load are deleted — a typical mutation is a handful of
 * queries, not the whole store. Orders with seqId <= 0 are new: Postgres
 * assigns the autoincrement ID and it is written back onto the in-memory
 * order object. No-op without DATABASE_URL.
 */
export async function persistStore(): Promise<void> {
  const db = await prisma();
  if (!db) return;
  const baseline = baselineRef().current;

  // Brands are referenced by name on products; keep the table in sync.
  const brandByName = new Map<string, Brand>();
  for (const b of store.brands) brandByName.set(b.name, b);
  for (const p of store.products) {
    if (!brandByName.has(p.brand)) {
      const slug = p.brand.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      brandByName.set(p.brand, { id: `brand-${slug}`, name: p.brand, slug });
    }
  }
  const brands = [...brandByName.values()];
  const categoryIdBySlug = new Map(store.categories.map((c) => [c.slug, c.id]));
  const productIds = new Set(store.products.map((p) => p.id));
  const userIds = new Set(store.users.map((u) => u.id));

  const categories = diff(baseline, "categories", store.categories, (c) => c.id);
  const brandDiff = diff(baseline, "brands", brands, (b) => b.id);
  const users = diff(baseline, "users", store.users, (u) => u.id);
  const products = diff(baseline, "products", store.products, (p) => p.id);
  const coupons = diff(baseline, "coupons", store.coupons, (c) => c.id);
  const addresses = diff(baseline, "addresses", store.addresses, (a) => a.id);
  const reviews = diff(baseline, "reviews", store.reviews, (r) => r.id);
  const blogPosts = diff(baseline, "blogPosts", store.blogPosts, (p) => p.id);
  const tickets = diff(baseline, "supportTickets", store.supportTickets, (t) => t.id);
  const newsletter = diff(baseline, "newsletter", store.newsletter, (email) => email);
  const settingsBefore = baseline?.get("settings");
  const settingsChanged = Object.entries(store.settings).filter(
    ([key, value]) => !settingsBefore || settingsBefore.get(key) !== value
  );
  const settingsDeleted = settingsBefore
    ? [...settingsBefore.keys()].filter((k) => !(k in store.settings))
    : [];
  const ordersBefore = baseline?.get("orders");
  const ordersChanged = store.orders.filter(
    (o) => o.seqId <= 0 || !ordersBefore || ordersBefore.get(String(o.seqId)) !== JSON.stringify(o)
  );
  const currentSeqIds = new Set(store.orders.map((o) => String(o.seqId)));
  const ordersDeleted = ordersBefore
    ? [...ordersBefore.keys()].filter((k) => !currentSeqIds.has(k)).map(Number)
    : [];

  const opCount =
    categories.changed.length + categories.deleted.length +
    brandDiff.changed.length + brandDiff.deleted.length +
    users.changed.length + users.deleted.length +
    products.changed.length + products.deleted.length +
    coupons.changed.length + coupons.deleted.length +
    addresses.changed.length + addresses.deleted.length +
    reviews.changed.length + reviews.deleted.length +
    blogPosts.changed.length + blogPosts.deleted.length +
    tickets.changed.length + tickets.deleted.length +
    newsletter.changed.length + newsletter.deleted.length +
    settingsChanged.length + settingsDeleted.length +
    ordersChanged.length + ordersDeleted.length;

  if (opCount > 0) {
    await db.$transaction(async (tx: Db) => {
      for (const c of categories.changed) {
        await tx.category.upsert({
          where: { id: c.id },
          update: { name: c.name, slug: c.slug, image: c.image, icon: c.icon },
          create: { id: c.id, name: c.name, slug: c.slug, image: c.image, icon: c.icon },
        });
      }
      for (const b of brandDiff.changed) {
        await tx.brand.upsert({
          where: { id: b.id },
          update: { name: b.name, slug: b.slug },
          create: { id: b.id, name: b.name, slug: b.slug },
        });
      }
      for (const u of users.changed) {
        await tx.user.upsert({
          where: { id: u.id },
          update: {
            name: u.name, email: u.email, passwordHash: u.passwordHash,
            role: u.role, phone: u.phone ?? null, avatarColor: u.avatarColor,
          },
          create: {
            id: u.id, name: u.name, email: u.email, passwordHash: u.passwordHash,
            role: u.role, phone: u.phone ?? null, avatarColor: u.avatarColor,
            createdAt: new Date(u.createdAt),
          },
        });
      }
      for (const p of products.changed) {
        const categoryId = categoryIdBySlug.get(p.category);
        if (!categoryId) continue;
        const data = {
          name: p.name, slug: p.slug, sku: p.sku, price: p.price, oldPrice: p.oldPrice,
          rating: p.rating, reviewCount: p.reviewCount, sold: p.sold, stock: p.stock,
          badge: p.badge, images: p.images, colors: p.colors, sizes: p.sizes, tags: p.tags,
          shortDescription: p.shortDescription, description: p.description,
          features: p.features, specifications: p.specifications,
          featured: !!p.featured,
          dealEndsAt: p.dealEndsAt ? new Date(p.dealEndsAt) : null,
          categoryId, brandId: brandByName.get(p.brand)!.id,
        };
        await tx.product.upsert({
          where: { id: p.id },
          update: data,
          create: { id: p.id, ...data, createdAt: new Date(p.createdAt) },
        });
      }
      for (const c of coupons.changed) {
        const data = {
          code: c.code, type: c.type, value: c.value,
          minSubtotal: c.minSubtotal, active: c.active, description: c.description,
        };
        await tx.coupon.upsert({ where: { id: c.id }, update: data, create: { id: c.id, ...data } });
      }
      for (const a of addresses.changed) {
        if (!userIds.has(a.userId)) continue;
        const data = {
          userId: a.userId, label: a.label, name: a.name, phone: a.phone,
          address: a.address, city: a.city, area: a.area, postalCode: a.postalCode,
          zone: a.zone ?? "INSIDE_DHAKA", district: a.district ?? null, isDefault: a.isDefault,
        };
        await tx.address.upsert({ where: { id: a.id }, update: data, create: { id: a.id, ...data } });
      }
      for (const r of reviews.changed) {
        if (!productIds.has(r.productId)) continue;
        const data = {
          productId: r.productId,
          userId: r.userId && userIds.has(r.userId) ? r.userId : null,
          author: r.author, rating: r.rating, comment: r.comment,
        };
        await tx.review.upsert({
          where: { id: r.id }, update: data,
          create: { id: r.id, ...data, createdAt: new Date(r.createdAt) },
        });
      }
      for (const post of blogPosts.changed) {
        const data = {
          title: post.title, slug: post.slug, excerpt: post.excerpt, body: post.body,
          image: post.image, author: post.author, date: post.date,
          comments: post.comments, category: post.category, tags: post.tags,
        };
        await tx.blogPost.upsert({ where: { id: post.id }, update: data, create: { id: post.id, ...data } });
      }
      for (const email of newsletter.changed) {
        await tx.newsletterSubscriber.upsert({ where: { email }, update: {}, create: { email } });
      }
      for (const t of tickets.changed) {
        await tx.supportTicket.upsert({
          where: { id: t.id }, update: {},
          create: { id: t.id, email: t.email, subject: t.subject, message: t.message, createdAt: new Date(t.at) },
        });
      }
      for (const [key, value] of settingsChanged) {
        await tx.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
      }

      let insertedOrder = false;
      for (const o of ordersChanged) {
        const data = {
          number: o.number,
          userId: o.userId && userIds.has(o.userId) ? o.userId : null,
          email: o.email, customerName: o.customerName, phone: o.phone,
          address: o.address, city: o.city, area: o.area, postalCode: o.postalCode,
          zone: o.zone ?? "INSIDE_DHAKA", district: o.district ?? null,
          subtotal: o.subtotal, shipping: o.shipping, discount: o.discount, tax: o.tax,
          total: o.total, couponCode: o.couponCode, paymentMethod: o.paymentMethod,
          paymentStatus: o.paymentStatus, transactionId: o.transactionId ?? null,
          status: o.status, activity: o.activity,
          expectedAt: new Date(o.expectedAt),
        };
        let orderId: number;
        if (o.seqId > 0) {
          const isNew = !ordersBefore?.has(String(o.seqId));
          const row = await tx.order.upsert({
            where: { id: o.seqId }, update: data,
            create: { id: o.seqId, ...data, createdAt: new Date(o.createdAt) },
          });
          orderId = row.id;
          if (isNew) insertedOrder = true;
        } else {
          // New order: Postgres autoincrement assigns the sequential ID.
          const row = await tx.order.create({
            data: { ...data, createdAt: new Date(o.createdAt) },
          });
          orderId = row.id;
          o.seqId = row.id;
          insertedOrder = true;
        }
        await tx.orderItem.deleteMany({ where: { orderId } });
        if (o.items.length) {
          await tx.orderItem.createMany({
            data: o.items.map((i) => ({
              orderId,
              productId: productIds.has(i.productId) ? i.productId : null,
              name: i.name, slug: i.slug, image: i.image,
              price: i.price, quantity: i.quantity, variant: i.variant ?? null,
            })),
          });
        }
      }

      // Delete rows removed from the store since load (admin deletions).
      if (reviews.deleted.length)
        await tx.review.deleteMany({ where: { id: { in: reviews.deleted } } });
      if (addresses.deleted.length)
        await tx.address.deleteMany({ where: { id: { in: addresses.deleted } } });
      if (ordersDeleted.length)
        await tx.order.deleteMany({ where: { id: { in: ordersDeleted } } });
      if (coupons.deleted.length)
        await tx.coupon.deleteMany({ where: { id: { in: coupons.deleted } } });
      if (blogPosts.deleted.length)
        await tx.blogPost.deleteMany({ where: { id: { in: blogPosts.deleted } } });
      if (tickets.deleted.length)
        await tx.supportTicket.deleteMany({ where: { id: { in: tickets.deleted } } });
      if (newsletter.deleted.length)
        await tx.newsletterSubscriber.deleteMany({ where: { email: { in: newsletter.deleted } } });
      if (products.deleted.length)
        await tx.product.deleteMany({ where: { id: { in: products.deleted } } });
      if (users.deleted.length)
        await tx.user.deleteMany({ where: { id: { in: users.deleted } } });
      if (categories.deleted.length)
        await tx.category.deleteMany({ where: { id: { in: categories.deleted } } });
      if (brandDiff.deleted.length)
        await tx.brand.deleteMany({ where: { id: { in: brandDiff.deleted } } });
      if (settingsDeleted.length)
        await tx.siteSetting.deleteMany({ where: { key: { in: settingsDeleted } } });

      if (insertedOrder) {
        // Keep the autoincrement sequence ahead of any explicitly-seeded IDs.
        await tx.$executeRawUnsafe(
          `SELECT setval(pg_get_serial_sequence('"Order"', 'id'), COALESCE((SELECT MAX(id) FROM "Order"), 1), (SELECT COUNT(*) FROM "Order") > 0)`
        );
      }
    }, { timeout: 30000, maxWait: 10000 });
  }

  store.brands = brands;
  store.nextOrderId = (store.orders.reduce((m, o) => Math.max(m, o.seqId), 0) || 0) + 1;
  snapshotBaseline();
}

/** Backwards-compatible helpers: whole-store sync covers both. */
export async function persistOrder(_order?: Order): Promise<void> {
  await persistStore();
}
export async function persistUser(_user?: User): Promise<void> {
  await persistStore();
}
