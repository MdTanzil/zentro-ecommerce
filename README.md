# Zentro — eCommerce Marketplace

**Everything you need, at the center.**

Zentro is a fully featured electronics eCommerce website for Bangladesh, built with
Next.js for both the storefront and the backend. The design follows the
[Clicon eCommerce Marketplace Figma template](https://www.figma.com/design/5GUh9j2FdoxNuTNfZQGtPD/Clicon---eCommerce-Marketplace-Website-Figma-Template--Community---Community-?node-id=305-2004)
— its own colours (primary orange `#FA8232`, secondary blue `#2DA5F3`, dark navy
topbar, blue header, near-black footer), Public Sans typography, and page layouts.
Prices are in BDT (৳).

**Live demo:** https://zentro-ecommerce-lake.vercel.app — production runs on
Neon PostgreSQL (Singapore region) via `DATABASE_URL`, so orders, customers,
products and site content persist across restarts and redeploys.

## Features

### Storefront
- Homepage with hero promos, features strip, Best Deals countdown, categories,
  Featured Products tabs, promo banners, Computer Accessories, flash sale /
  best sellers / top rated / new arrival lists, and latest blog news
- Shop page with category, price range, brand and tag filters, live search,
  sorting, active filter chips and pagination
- Product details with image gallery, colour/size variants, quantity stepper,
  description / specification / review tabs, and related products
- Quick view modal, category mega menu, cart preview and user menu in the header
- Cart with coupon codes, wishlist, and compare (up to 3 products) — all saved
  in the browser and synced with header badges
- Checkout with billing/shipping forms and Cash on Delivery, bKash, Nagad
  (transaction ID) and demo card payment
- Order tracking by order ID + email with a 4-step progress timeline
- Blog, About, FAQs, Customer Support and a custom 404 page
- Fully responsive: mobile menu drawer, search below the header, 2-column
  product grid, filter drawer on the shop page, accordion footer

### Customer account
- Sign up / sign in, forget & reset password, email verification
- Dashboard with order stats, order history and order details
- Rate delivered products, manage addresses, browsing history,
  profile settings and change password

### Admin panel (`/admin`)
- Dashboard stats: revenue, orders, products, customers, low stock
- Product management (add / edit / delete) with search, sorting and pagination
- Order management: sequential numeric order IDs (1, 2, 3, ...), sorting by
  ID/date/total, status updates plus full order editing (customer, address,
  payment, shipping/discount, line quantities with stock adjustment)
- Category management (add / edit / delete, guarded while products use it)
- Customer management (add / edit / delete, role and password reset, sorting,
  and a customer detail view with their full order history)
- Site Content: edit storefront texts (topbar, hero, banners, section
  headings, newsletter, footer, support/about) and delivery charges
  (inside Dhaka ৳60 / outside Dhaka ৳120 / free-delivery threshold) from the
  admin panel; changes show on the storefront immediately after saving
- Bangladesh delivery address: Inside Dhaka (area/thana suggestions) or
  Outside Dhaka (zila suggestions for all 64 districts, then thana/upazila
  filtered by zila) at checkout, in dashboard addresses and in admin edits.
  Cards are never saved — there is no saved-card option anywhere
- Coupon management; admin sidebar matches the storefront design with a
  mobile drawer
- Guarded to the admin role on both the page and the API

### Backend (Next.js API routes)
- Products API with search / filter / sort / pagination
- Orders API (place order, track order), coupon validation, reviews
- Auth with hashed passwords (scrypt) and signed session cookies
- Account and admin APIs with role checks

## Demo accounts

| Role     | Email                    | Password      |
| -------- | ------------------------ | ------------- |
| Customer | `customer@zentro.com.bd` | `customer123` |
| Admin    | `admin@zentro.com.bd`    | `admin123`    |

Try coupon `ZENTRO10` (10% off over ৳2,000) or `WELCOME500` (৳500 off over
৳10,000). Demo verification / password-reset code: `123456`.
Demo tracking: order `ZNT96459761` with email `customer@zentro.com.bd`.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. **No database or env setup is needed** — the shop
runs fully on built-in seed data (28 electronics products, demo users, orders,
reviews and coupons), so it can go live before a database is connected.

## Database (optional, for production persistence)

The Prisma schema (`prisma/schema.prisma`) models users, products, categories,
brands, orders, order items, reviews, coupons, addresses and wishlist items
for PostgreSQL (e.g. Neon).

1. Create a PostgreSQL database and copy `.env.example` to `.env`.
2. Set `DATABASE_URL` and a long random `AUTH_SECRET`.
3. Run:

```bash
npm run db:push    # create tables
npm run db:seed    # load catalog, demo users and coupons
```

When `DATABASE_URL` is set, **everything** is database-backed through Prisma:
products, categories, brands, orders (sequential autoincrement IDs from
Postgres), users, coupons, reviews, addresses, blog posts, site content and
delivery charges. The build pipeline (`scripts/build.mjs`) automatically runs
`prisma generate`, `prisma db push` and the idempotent seed before
`next build` — the seed only inserts missing baseline rows and never
overwrites admin edits, so redeploys are safe. On Neon, set `DATABASE_URL`
to the **pooled** connection string; the build derives the direct endpoint
for schema push/seed automatically (`DIRECT_URL` can override it).

Without `DATABASE_URL`, everything runs on the in-memory seed store, which
resets when the server restarts — perfect for demos, not for real orders.

## Environment variables

| Variable       | Required | Purpose                                             |
| -------------- | -------- | --------------------------------------------------- |
| `DATABASE_URL` | No       | PostgreSQL (Neon pooled) connection string; enables full DB mode |
| `DIRECT_URL`   | No       | Direct DB endpoint for schema push/seed (auto-derived on Neon) |
| `AUTH_SECRET`  | Yes (prod) | Secret used to sign session cookies               |

## Tech stack

- Next.js 15 (App Router) + TypeScript — storefront and backend in one app
- Tailwind CSS with Figma design tokens, shadcn/ui-style components, Lucide icons
- Prisma + PostgreSQL (optional), Public Sans font
- Deploys cleanly to Vercel

## Project structure

```
src/app/          Pages (storefront, dashboard, admin) and API routes
src/components/   Header, footer, product cards, dashboard/admin shells, UI
src/lib/          Seed catalog, store + Prisma data layer, auth helpers, types
prisma/           Database schema and seed script
```
