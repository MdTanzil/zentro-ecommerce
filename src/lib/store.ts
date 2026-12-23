import { blogPosts, brands, categories as seedCategories, products as seedProducts } from "./data";
import { hashPassword } from "./auth";
import type { Address, Category, Coupon, Order, Product, Review, User } from "./types";
import { defaultSiteContent, type SiteContent } from "./site-content";

/**
 * Data layer.
 *
 * The catalog always comes from the seed data so the storefront renders fast
 * and works on Vercel before a database exists. Users, orders, reviews,
 * coupons and addresses live in an in-memory store seeded with demo data.
 *
 * When DATABASE_URL is set, writes are also persisted to PostgreSQL through
 * Prisma (best effort, see persistOrder/persistUser) and `npm run db:seed`
 * loads the full catalog into the database. Without DATABASE_URL nothing
 * breaks: the whole shop, checkout, auth and admin run on seed data.
 * In-memory data resets when the server restarts, which is fine for the demo.
 */

interface Store {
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

export { brands, blogPosts };

export function getProductBySlug(slug: string): Product | undefined {
  return store.products.find((p) => p.slug === slug);
}

export function relatedProducts(product: Product, count = 5): Product[] {
  return store.products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .concat(store.products.filter((p) => p.id !== product.id && p.category !== product.category))
    .slice(0, count);
}

/* Best-effort PostgreSQL persistence when DATABASE_URL is configured. */
async function prisma() {
  if (!process.env.DATABASE_URL) return null;
  try {
    // Cast: the generated client types only exist after `prisma generate`.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { PrismaClient } = (await import("@prisma/client")) as any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const g = globalThis as unknown as { __zentroPrisma?: any };
    g.__zentroPrisma ??= new PrismaClient();
    return g.__zentroPrisma;
  } catch {
    return null;
  }
}

export async function persistOrder(order: Order): Promise<void> {
  const db = await prisma();
  if (!db) return;
  try {
    await db.order.upsert({
      where: { number: order.number },
      update: {
        email: order.email, customerName: order.customerName, phone: order.phone,
        address: order.address, city: order.city, area: order.area,
        postalCode: order.postalCode, subtotal: order.subtotal, shipping: order.shipping,
        discount: order.discount, tax: order.tax, total: order.total,
        couponCode: order.couponCode, paymentMethod: order.paymentMethod,
        status: order.status, paymentStatus: order.paymentStatus,
        transactionId: order.transactionId, activity: order.activity as never,
      },
      create: {
        id: order.seqId,
        number: order.number, email: order.email, customerName: order.customerName,
        phone: order.phone, address: order.address, city: order.city, area: order.area,
        postalCode: order.postalCode, subtotal: order.subtotal, shipping: order.shipping,
        discount: order.discount, tax: order.tax, total: order.total,
        couponCode: order.couponCode, paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus, transactionId: order.transactionId,
        status: order.status, activity: order.activity as never,
        expectedAt: new Date(order.expectedAt),
        items: {
          create: order.items.map((i) => ({
            name: i.name, slug: i.slug, image: i.image,
            price: i.price, quantity: i.quantity, variant: i.variant,
          })),
        },
      },
    });
  } catch (err) {
    console.error("persistOrder failed (continuing with in-memory store):", err);
  }
}

export async function persistUser(user: User): Promise<void> {
  const db = await prisma();
  if (!db) return;
  try {
    await db.user.upsert({
      where: { email: user.email },
      update: { name: user.name, phone: user.phone },
      create: {
        name: user.name, email: user.email, passwordHash: user.passwordHash,
        role: user.role, phone: user.phone,
      },
    });
  } catch (err) {
    console.error("persistUser failed (continuing with in-memory store):", err);
  }
}
