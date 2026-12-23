/**
 * Editable frontend texts. The admin "Site Content" page edits these values;
 * the storefront renders from them, falling back to these defaults.
 * Stored in the in-memory store until Neon/Postgres is connected
 * (see the SiteSetting model in prisma/schema.prisma).
 */
export interface SiteContent {
  storeName: string;
  tagline: string;
  topbarText: string;
  supportPhone: string;
  supportEmail: string;
  footerAddress: string;
  footerAbout: string;
  copyrightText: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroButton: string;
  promo1Label: string;
  promo1Title: string;
  promo1Text: string;
  promo2Title: string;
  promo2Text: string;
  banner1Label: string;
  banner1Title: string;
  banner1Text: string;
  banner2Label: string;
  banner2Title: string;
  banner2Text: string;
  wideBannerTitle: string;
  wideBannerText: string;
  bestDealsTitle: string;
  categoriesTitle: string;
  featuredTitle: string;
  accessoriesTitle: string;
  flashSaleTitle: string;
  bestSellersTitle: string;
  topRatedTitle: string;
  newArrivalTitle: string;
  latestNewsTitle: string;
  newsletterTitle: string;
  newsletterText: string;
  supportTitle: string;
  shippingInsideDhaka: string;
  shippingOutsideDhaka: string;
  freeShippingThreshold: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutIntro: string;
  aboutIntro2: string;
}

export const defaultSiteContent: SiteContent = {
  storeName: "Zentro",
  tagline: "Everything you need, at the center.",
  topbarText: "Welcome to Zentro online eCommerce store.",
  supportPhone: "+880 9612-345678",
  supportEmail: "support@zentro.com.bd",
  footerAddress: "House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh",
  footerAbout: "Everything you need, at the center.",
  copyrightText: "Zentro eCommerce © {year}. All rights reserved.",
  heroEyebrow: "— The best place to play",
  heroTitle: "PlayStation 5 Consoles",
  heroSubtitle:
    "Next-gen gaming with official warranty, cash on delivery and fast shipping anywhere in Bangladesh.",
  heroButton: "Shop Now",
  promo1Label: "Summer Sales",
  promo1Title: "New Google Pixel 8 Pro",
  promo1Text: "with official warranty",
  promo2Title: "Xiaomi Buds 4 Pro",
  promo2Text: "True wireless earbuds with ANC",
  banner1Label: "Introducing",
  banner1Title: "New Apple Watch Series 9",
  banner1Text: "Brighter display, double tap, carbon neutral case.",
  banner2Label: "Introducing New",
  banner2Title: "Xiaomi Redmi Note 13 Pro",
  banner2Text: "200MP camera, AMOLED display, 67W turbo charging.",
  wideBannerTitle: "MacBook Pro",
  wideBannerText:
    "Apple M3 power for creators and professionals, with official Apple warranty in Bangladesh.",
  bestDealsTitle: "Best Deals",
  categoriesTitle: "Shop with Categories",
  featuredTitle: "Featured Products",
  accessoriesTitle: "Computer Accessories",
  flashSaleTitle: "Flash Sale Today",
  bestSellersTitle: "Best Sellers",
  topRatedTitle: "Top Rated",
  newArrivalTitle: "New Arrival",
  latestNewsTitle: "Latest News",
  newsletterTitle: "Subscribe to our newsletter",
  newsletterText:
    "Get weekly deals, new arrivals and exclusive coupon codes for electronics in Bangladesh. No spam, ever.",
  supportTitle: "Hello, How we can help you!",
  shippingInsideDhaka: "60",
  shippingOutsideDhaka: "120",
  freeShippingThreshold: "5000",
  aboutEyebrow: "About Zentro",
  aboutTitle: "Genuine electronics, honest prices, delivered to your door.",
  aboutIntro:
    "Zentro started with a simple frustration: buying electronics in Bangladesh meant choosing between grey imports without warranty and overpriced official stores. We built the marketplace we always wanted — official products, transparent BDT pricing, cash on delivery, bKash and Nagad payment, and support that actually answers.",
  aboutIntro2:
    "Today, thousands of customers across all 64 districts trust Zentro for laptops, smartphones, audio, TVs, cameras and gaming gear. Everything you need, at the center.",
};

export interface ContentField {
  key: keyof SiteContent;
  label: string;
  multiline?: boolean;
}

export const contentGroups: { title: string; fields: ContentField[] }[] = [
  {
    title: "Store & Header",
    fields: [
      { key: "storeName", label: "Store name (logo text)" },
      { key: "tagline", label: "Tagline" },
      { key: "topbarText", label: "Topbar announcement text" },
      { key: "supportPhone", label: "Support phone" },
      { key: "supportEmail", label: "Support email" },
    ],
  },
  {
    title: "Homepage Hero",
    fields: [
      { key: "heroEyebrow", label: "Hero small heading" },
      { key: "heroTitle", label: "Hero title" },
      { key: "heroSubtitle", label: "Hero subtitle", multiline: true },
      { key: "heroButton", label: "Hero button text" },
    ],
  },
  {
    title: "Homepage Promo Cards & Banners",
    fields: [
      { key: "promo1Label", label: "Top promo card 1 — label" },
      { key: "promo1Title", label: "Top promo card 1 — title" },
      { key: "promo1Text", label: "Top promo card 1 — text after price" },
      { key: "promo2Title", label: "Top promo card 2 — title" },
      { key: "promo2Text", label: "Top promo card 2 — subtitle" },
      { key: "banner1Label", label: "Middle banner 1 — badge" },
      { key: "banner1Title", label: "Middle banner 1 — title" },
      { key: "banner1Text", label: "Middle banner 1 — text", multiline: true },
      { key: "banner2Label", label: "Middle banner 2 — badge" },
      { key: "banner2Title", label: "Middle banner 2 — title" },
      { key: "banner2Text", label: "Middle banner 2 — text", multiline: true },
      { key: "wideBannerTitle", label: "Full-width banner — title" },
      { key: "wideBannerText", label: "Full-width banner — text", multiline: true },
    ],
  },
  {
    title: "Homepage Section Headings",
    fields: [
      { key: "bestDealsTitle", label: "Best Deals heading" },
      { key: "categoriesTitle", label: "Categories heading" },
      { key: "featuredTitle", label: "Featured Products heading" },
      { key: "accessoriesTitle", label: "Computer Accessories heading" },
      { key: "flashSaleTitle", label: "Flash Sale column heading" },
      { key: "bestSellersTitle", label: "Best Sellers column heading" },
      { key: "topRatedTitle", label: "Top Rated column heading" },
      { key: "newArrivalTitle", label: "New Arrival column heading" },
      { key: "latestNewsTitle", label: "Latest News heading" },
    ],
  },
  {
    title: "Newsletter",
    fields: [
      { key: "newsletterTitle", label: "Newsletter heading" },
      { key: "newsletterText", label: "Newsletter subtext", multiline: true },
    ],
  },
  {
    title: "Footer",
    fields: [
      { key: "footerAbout", label: "Footer about text", multiline: true },
      { key: "footerAddress", label: "Footer contact address", multiline: true },
      { key: "copyrightText", label: "Copyright line (use {year} for current year)" },
    ],
  },
  {
    title: "Delivery Charges",
    fields: [
      { key: "shippingInsideDhaka", label: "Delivery charge inside Dhaka (৳)" },
      { key: "shippingOutsideDhaka", label: "Delivery charge outside Dhaka (৳)" },
      { key: "freeShippingThreshold", label: "Free delivery on orders over (৳, 0 = never free)" },
    ],
  },
  {
    title: "Support & About Pages",
    fields: [
      { key: "supportTitle", label: "Support page heading" },
      { key: "aboutEyebrow", label: "About page small heading" },
      { key: "aboutTitle", label: "About page heading", multiline: true },
      { key: "aboutIntro", label: "About page intro paragraph", multiline: true },
      { key: "aboutIntro2", label: "About page second paragraph", multiline: true },
    ],
  },
];
