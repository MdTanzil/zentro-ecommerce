import type { BlogPost, Brand, Category, Product } from "./types";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?q=80&w=800&auto=format&fit=crop`;

export const categories: Category[] = [
  { id: "c1", name: "Computer & Laptop", slug: "computer-laptop", image: img("1496181133206-80ce9b88a853"), icon: "Laptop" },
  { id: "c2", name: "SmartPhone", slug: "smartphone", image: img("1511707171634-5f897ff02aa9"), icon: "Smartphone" },
  { id: "c3", name: "Headphones", slug: "headphones", image: img("1505740420928-5e560c06d30e"), icon: "Headphones" },
  { id: "c4", name: "Accessories", slug: "accessories", image: img("1587829741301-dc798b83add3"), icon: "Keyboard" },
  { id: "c5", name: "Camera & Photo", slug: "camera-photo", image: img("1516035069371-29a1b244cc32"), icon: "Camera" },
  { id: "c6", name: "TV & Homes", slug: "tv-homes", image: img("1593359677879-a4bb92f829d1"), icon: "Tv" },
  { id: "c7", name: "Gaming Console", slug: "gaming", image: img("1606144042614-b2417e99c4e3"), icon: "Gamepad2" },
  { id: "c8", name: "Watches & Accessories", slug: "watches", image: img("1546868871-7041f2a55e12"), icon: "Watch" },
];

export const brands: Brand[] = [
  "Apple", "Samsung", "Sony", "Xiaomi", "HP", "Dell", "LG", "Google",
  "Microsoft", "JBL", "Asus", "Canon", "OnePlus", "Panasonic",
].map((name, i) => ({ id: `b${i + 1}`, name, slug: name.toLowerCase() }));

export const popularTags = [
  "Game", "iPhone", "TV", "Asus Laptops", "Macbook", "SSD", "Graphics Card",
  "Power Bank", "Smart TV", "Speaker", "Tablet", "Microwave", "Samsung",
];

type Seed = Partial<Product> & Pick<Product, "name" | "slug" | "brand" | "category" | "price" | "images">;

function p(seed: Seed, i: number): Product {
  return {
    id: `p${i + 1}`,
    sku: `ZNT-${1000 + i}`,
    oldPrice: null,
    rating: 4.5,
    reviewCount: 120,
    sold: 300,
    stock: 25,
    badge: null,
    colors: ["#191C1F", "#ADB7BC", "#2DA5F3"],
    sizes: [],
    tags: [],
    shortDescription: "Official warranty, fast delivery across Bangladesh, and easy 7-day replacement from Zentro.",
    description:
      "Bring home genuine electronics with official warranty and Zentro's trusted after-sales support. Every unit is checked before dispatch, packed safely, and delivered fast anywhere in Bangladesh with cash on delivery available.",
    features: [
      "Official brand warranty",
      "Free and fast delivery inside Dhaka",
      "7-day easy replacement for manufacturing defects",
      "Cash on delivery, bKash and Nagad accepted",
      "24/7 customer support",
    ],
    specifications: { Brand: seed.brand, Warranty: "Official", Delivery: "24-72 hours", Origin: "Imported" },
    featured: false,
    dealEndsAt: null,
    createdAt: new Date(Date.now() - i * 86400000 * 3).toISOString(),
    ...seed,
  };
}

const seeds: Seed[] = [
  { name: "Apple MacBook Pro 14-inch M3 Chip 16GB RAM 512GB SSD", slug: "macbook-pro-14-m3", brand: "Apple", category: "computer-laptop", price: 219999, oldPrice: 249999, rating: 4.9, reviewCount: 21671, sold: 1840, stock: 14, badge: "BEST DEALS", featured: true, tags: ["Macbook", "SSD", "Laptop"], sizes: ["13-inch", "14-inch", "16-inch"], images: [img("1517336714731-489689fd1ca8"), img("1496181133206-80ce9b88a853"), img("1531297484001-80022131f5a1")], specifications: { Chip: "Apple M3", RAM: "16GB", Storage: "512GB SSD", Display: "14.2-inch Liquid Retina XDR", Warranty: "1 Year Apple" } },
  { name: "HP Pavilion 15 Intel Core i5 13th Gen 16GB 512GB SSD", slug: "hp-pavilion-15-i5", brand: "HP", category: "computer-laptop", price: 86500, oldPrice: 98500, rating: 4.6, reviewCount: 3420, sold: 920, stock: 22, featured: true, tags: ["Laptop", "SSD"], images: [img("1496181133206-80ce9b88a853"), img("1593640408182-31c70c8268f5")] },
  { name: "Asus ROG Strix Gaming Laptop RTX 4060 16GB RAM", slug: "asus-rog-strix-rtx4060", brand: "Asus", category: "computer-laptop", price: 168000, oldPrice: 189000, rating: 4.8, reviewCount: 1980, sold: 640, stock: 9, badge: "HOT", featured: true, tags: ["Game", "Asus Laptops", "Graphics Card"], images: [img("1531297484001-80022131f5a1"), img("1587831990711-23ca6441447b")] },
  { name: "Dell XPS 13 Intel Core Ultra 7 16GB 1TB SSD Touch", slug: "dell-xps-13-ultra7", brand: "Dell", category: "computer-laptop", price: 178500, rating: 4.7, reviewCount: 1210, sold: 410, stock: 11, tags: ["Laptop", "SSD"], images: [img("1593640408182-31c70c8268f5"), img("1496181133206-80ce9b88a853")] },
  { name: "Apple iPhone 15 Pro Max 256GB Titanium", slug: "iphone-15-pro-max", brand: "Apple", category: "smartphone", price: 159999, oldPrice: 174999, rating: 4.9, reviewCount: 18930, sold: 3210, stock: 18, badge: "HOT", featured: true, tags: ["iPhone", "Smart TV"], sizes: ["128GB", "256GB", "512GB"], images: [img("1510557880182-3d4d3cba35a5"), img("1598327105666-5b89351aff97")] },
  { name: "Samsung Galaxy S24 Ultra 5G 12GB RAM 256GB", slug: "samsung-galaxy-s24-ultra", brand: "Samsung", category: "smartphone", price: 134999, oldPrice: 149999, rating: 4.8, reviewCount: 12480, sold: 2740, stock: 20, featured: true, tags: ["Samsung"], sizes: ["256GB", "512GB"], images: [img("1610945415295-d9bbf067e59c"), img("1511707171634-5f897ff02aa9")] },
  { name: "Xiaomi Redmi Note 13 Pro 8GB RAM 256GB AMOLED", slug: "xiaomi-redmi-note-13-pro", brand: "Xiaomi", category: "smartphone", price: 34999, oldPrice: 39999, rating: 4.5, reviewCount: 8640, sold: 5120, stock: 46, badge: "SALE", featured: true, tags: ["Samsung"], images: [img("1598327105666-5b89351aff97"), img("1601784551446-20c9e07cdbdb")] },
  { name: "Google Pixel 8 Pro 12GB RAM 128GB Tensor G3", slug: "google-pixel-8-pro", brand: "Google", category: "smartphone", price: 98999, oldPrice: 112000, rating: 4.7, reviewCount: 4320, sold: 1180, stock: 13, tags: [], images: [img("1580910051074-3eb694886505"), img("1511707171634-5f897ff02aa9")] },
  { name: "OnePlus 12 5G 16GB RAM 512GB Snapdragon 8 Gen 3", slug: "oneplus-12", brand: "OnePlus", category: "smartphone", price: 94999, rating: 4.6, reviewCount: 2980, sold: 860, stock: 0, badge: "SOLD OUT", images: [img("1601784551446-20c9e07cdbdb"), img("1580910051074-3eb694886505")] },
  { name: "Sony WH-1000XM5 Wireless Noise Cancelling Headphones", slug: "sony-wh-1000xm5", brand: "Sony", category: "headphones", price: 38999, oldPrice: 45999, rating: 4.9, reviewCount: 15230, sold: 4210, stock: 31, badge: "BEST DEALS", featured: true, tags: ["Speaker"], images: [img("1505740420928-5e560c06d30e"), img("1618366712010-f4ae9c647dcb"), img("1484704849700-f032a568e944")] },
  { name: "JBL Tune 770NC Adaptive Noise Cancelling Headphones", slug: "jbl-tune-770nc", brand: "JBL", category: "headphones", price: 12999, oldPrice: 16999, rating: 4.5, reviewCount: 6710, sold: 3890, stock: 54, badge: "SALE", featured: true, images: [img("1583394838336-acd977736f90"), img("1546435770-a3e426bf472b")] },
  { name: "Apple AirPods Pro 2nd Generation with MagSafe Case", slug: "airpods-pro-2", brand: "Apple", category: "headphones", price: 28999, oldPrice: 32999, rating: 4.8, reviewCount: 19840, sold: 6230, stock: 38, featured: true, tags: ["iPhone"], images: [img("1606220945770-b5b6c2c55bf1"), img("1590658268037-6bf12165a8df")] },
  { name: "Xiaomi Buds 4 Pro True Wireless Earbuds ANC", slug: "xiaomi-buds-4-pro", brand: "Xiaomi", category: "headphones", price: 8999, oldPrice: 11999, rating: 4.4, reviewCount: 4120, sold: 2980, stock: 67, images: [img("1590658268037-6bf12165a8df"), img("1606220945770-b5b6c2c55bf1")] },
  { name: "Canon EOS R50 Mirrorless Camera with 18-45mm Lens", slug: "canon-eos-r50", brand: "Canon", category: "camera-photo", price: 104999, oldPrice: 118000, rating: 4.8, reviewCount: 1870, sold: 520, stock: 8, featured: true, tags: ["Camera"], images: [img("1516035069371-29a1b244cc32"), img("1502920917128-1aa500764cbd"), img("1471341971476-ae15ff5dd4ea")] },
  { name: "Sony Alpha ZV-E10 II Vlog Camera 4K Video", slug: "sony-zv-e10-ii", brand: "Sony", category: "camera-photo", price: 119999, rating: 4.7, reviewCount: 1340, sold: 380, stock: 7, badge: "HOT", images: [img("1526170375885-4d8ecf77b99f"), img("1516035069371-29a1b244cc32")] },
  { name: "Samsung 55-inch Crystal 4K UHD Smart TV", slug: "samsung-55-crystal-4k", brand: "Samsung", category: "tv-homes", price: 72999, oldPrice: 89999, rating: 4.6, reviewCount: 5210, sold: 1490, stock: 16, featured: true, tags: ["TV", "Smart TV", "Samsung"], sizes: ["43-inch", "55-inch", "65-inch"], images: [img("1593359677879-a4bb92f829d1"), img("1593784991095-a205069470b6")] },
  { name: "LG 65-inch OLED evo C3 4K Smart TV", slug: "lg-65-oled-c3", brand: "LG", category: "tv-homes", price: 219999, oldPrice: 259999, rating: 4.9, reviewCount: 2210, sold: 430, stock: 5, badge: "BEST DEALS", tags: ["TV", "Smart TV"], sizes: ["55-inch", "65-inch"], images: [img("1593784991095-a205069470b6"), img("1522869635100-9f4c5e86aa37")] },
  { name: "Sony PlayStation 5 Slim Console 1TB with Controller", slug: "playstation-5-slim", brand: "Sony", category: "gaming", price: 64999, oldPrice: 72999, rating: 4.9, reviewCount: 9870, sold: 2340, stock: 12, badge: "HOT", featured: true, tags: ["Game"], images: [img("1606144042614-b2417e99c4e3"), img("1550009158-9ebf69173e03")] },
  { name: "Microsoft Xbox Series X 1TB Gaming Console", slug: "xbox-series-x", brand: "Microsoft", category: "gaming", price: 61999, oldPrice: 68999, rating: 4.8, reviewCount: 6540, sold: 1420, stock: 10, featured: true, tags: ["Game"], images: [img("1550009158-9ebf69173e03"), img("1606144042614-b2417e99c4e3")] },
  { name: "Logitech MX Master 3S Wireless Performance Mouse", slug: "logitech-mx-master-3s", brand: "Microsoft", category: "accessories", price: 10999, oldPrice: 13999, rating: 4.8, reviewCount: 7430, sold: 3110, stock: 44, images: [img("1527864550417-7fd91fc51a46"), img("1615663245857-ac93bb7c39e7")] },
  { name: "Keychron K8 Pro Mechanical Wireless Keyboard RGB", slug: "keychron-k8-pro", brand: "Asus", category: "accessories", price: 12499, oldPrice: 14999, rating: 4.6, reviewCount: 3890, sold: 1760, stock: 29, featured: true, images: [img("1618384887929-16ec33fab9ef"), img("1587829741301-dc798b83add3")] },
  { name: "Dell 27-inch 4K USB-C Monitor UltraSharp", slug: "dell-27-4k-monitor", brand: "Dell", category: "accessories", price: 58999, oldPrice: 67999, rating: 4.7, reviewCount: 2640, sold: 720, stock: 15, tags: ["SSD"], images: [img("1615663245857-ac93bb7c39e7"), img("1527443224154-c4a3942d3acf")] },
  { name: "Samsung 980 Pro 1TB NVMe PCIe 4.0 SSD", slug: "samsung-980-pro-1tb", brand: "Samsung", category: "accessories", price: 13999, oldPrice: 17999, rating: 4.8, reviewCount: 9120, sold: 4410, stock: 73, badge: "SALE", tags: ["SSD", "Samsung"], images: [img("1591799264318-7e6ef8ddb7ea"), img("1498049794561-7780e7231661")] },
  { name: "Apple Watch Series 9 GPS 45mm Midnight Sport Band", slug: "apple-watch-series-9", brand: "Apple", category: "watches", price: 52999, oldPrice: 59999, rating: 4.8, reviewCount: 8320, sold: 1980, stock: 21, featured: true, tags: ["iPhone"], sizes: ["41mm", "45mm"], images: [img("1546868871-7041f2a55e12"), img("1523275335684-37898b6baf30")] },
  { name: "Samsung Galaxy Watch 6 Classic 47mm LTE", slug: "galaxy-watch-6-classic", brand: "Samsung", category: "watches", price: 42999, oldPrice: 49999, rating: 4.6, reviewCount: 3410, sold: 940, stock: 17, tags: ["Samsung"], images: [img("1523275335684-37898b6baf30"), img("1546868871-7041f2a55e12")] },
  { name: "JBL Flip 6 Portable Waterproof Bluetooth Speaker", slug: "jbl-flip-6", brand: "JBL", category: "headphones", price: 14999, oldPrice: 18999, rating: 4.7, reviewCount: 5980, sold: 2670, stock: 36, tags: ["Speaker"], images: [img("1608043152269-423dbba4e7e1"), img("1589003077984-894e133dabab")] },
  { name: "Google Nest Hub 2nd Gen Smart Display Speaker", slug: "google-nest-hub-2", brand: "Google", category: "tv-homes", price: 11499, oldPrice: 13999, rating: 4.5, reviewCount: 2870, sold: 1120, stock: 28, images: [img("1545454675-3531b543be5d"), img("1589003077984-894e133dabab")] },
  { name: "Panasonic 32-inch HD Smart TV with Voice Remote", slug: "panasonic-32-hd-tv", brand: "Panasonic", category: "tv-homes", price: 28999, oldPrice: 34999, rating: 4.3, reviewCount: 1930, sold: 810, stock: 24, badge: "SALE", tags: ["TV", "Smart TV"], images: [img("1522869635100-9f4c5e86aa37"), img("1593359677879-a4bb92f829d1")] },
];

export const products: Product[] = seeds.map(p);

export const blogPosts: BlogPost[] = [
  {
    id: "post1", slug: "best-laptop-for-students-bangladesh-2026",
    title: "Best Laptop for Students in Bangladesh in 2026: Complete Buying Guide",
    excerpt: "From budget-friendly study machines to powerful creators' laptops, here is how to pick the right one without overspending.",
    body: [
      "Choosing a student laptop in Bangladesh comes down to three things: how long the battery lasts during load-shedding, whether the display is comfortable for long study sessions, and whether service centres are easy to reach.",
      "For most students, a modern Core i5 or Ryzen 5 with 16GB RAM and a 512GB SSD is the sweet spot. It handles classes, coding, light design work and entertainment without breaking the budget.",
      "At Zentro every laptop ships with official warranty, free delivery inside Dhaka, and cash on delivery — so you can check the sealed box before you pay.",
    ],
    image: img("1496181133206-80ce9b88a853"), author: "Zentro Team", date: "2026-12-19", comments: 48, category: "Buying Guide", tags: ["Laptop", "Students"],
  },
  {
    id: "post2", slug: "iphone-vs-samsung-flagship-camera",
    title: "iPhone vs Samsung Flagship Cameras: Which One Should You Buy?",
    excerpt: "We compared colour science, night mode, zoom and video stabilisation so you can decide with confidence.",
    body: [
      "Both flagships take stunning photos, but they see the world differently. iPhone leans natural and true-to-life, while Samsung pushes vivid colour and stronger zoom.",
      "For video creators, the iPhone's stabilisation and consistent colour between lenses still lead. For travellers who shoot faraway subjects, Samsung's periscope zoom is hard to beat.",
      "Whichever you choose, buy the official variant with local warranty — grey imports can cost you dearly when a repair is needed.",
    ],
    image: img("1510557880182-3d4d3cba35a5"), author: "Zentro Team", date: "2026-12-15", comments: 73, category: "Comparison", tags: ["iPhone", "Samsung"],
  },
  {
    id: "post3", slug: "how-to-choose-noise-cancelling-headphones",
    title: "How to Choose Noise Cancelling Headphones for Dhaka Commutes",
    excerpt: "ANC strength, battery life, comfort in humidity — the checklist that actually matters on a CNG or bus ride.",
    body: [
      "Dhaka traffic is loud, and good active noise cancellation turns a stressful commute into podcast time. Look for adaptive ANC that adjusts to your surroundings automatically.",
      "Battery life above 30 hours means charging once a week. Breathable ear cushions matter more than you think in our humidity.",
      "Sony, JBL and Apple all offer excellent options at Zentro with official warranty and easy replacement.",
    ],
    image: img("1505740420928-5e560c06d30e"), author: "Zentro Team", date: "2026-12-10", comments: 31, category: "Audio", tags: ["Headphones", "ANC"],
  },
  {
    id: "post4", slug: "gaming-pc-build-guide-bdt",
    title: "Building a Gaming PC in Bangladesh: Where Your Taka Works Hardest",
    excerpt: "GPU first, then CPU, then everything else — a practical priority list for 1080p and 1440p gaming rigs.",
    body: [
      "For gaming, the graphics card decides your frame rate more than anything else. Spend there first, pair it with a modern 6-core CPU, and do not overspend on RGB.",
      "A fast NVMe SSD and 16GB of dual-channel RAM keep load times short and frame rates stable.",
      "Zentro stocks official GPUs, SSDs and peripherals with warranty, and our team can help you check compatibility before you order.",
    ],
    image: img("1587831990711-23ca6441447b"), author: "Zentro Team", date: "2026-12-05", comments: 56, category: "Gaming", tags: ["Game", "Graphics Card"],
  },
  {
    id: "post5", slug: "smart-tv-buying-guide-4k-oled-qled",
    title: "4K, QLED or OLED? Smart TV Buying Guide for Bangladeshi Homes",
    excerpt: "Panel types explained simply, plus the sizes that actually fit typical living rooms in Dhaka apartments.",
    body: [
      "OLED gives perfect blacks and the best movie experience, QLED gets brighter for sunny rooms, and Crystal 4K panels offer the best value for everyday viewing.",
      "Measure your viewing distance: for most Dhaka living rooms, 55 inches is the sweet spot between immersion and comfort.",
      "All Zentro TVs include official panel warranty and free installation guidance over the phone.",
    ],
    image: img("1593359677879-a4bb92f829d1"), author: "Zentro Team", date: "2026-11-28", comments: 24, category: "Buying Guide", tags: ["TV", "Smart TV"],
  },
  {
    id: "post6", slug: "camera-for-content-creators-budget",
    title: "Best Cameras for Content Creators on a Budget",
    excerpt: "Mirrorless picks for YouTube, reels and product photography that will not empty your wallet.",
    body: [
      "A modern mirrorless camera with good autofocus and 4K video is all most creators need. Spend the savings on a fast lens and good light.",
      "Look for a flip screen, microphone input, and reliable eye-tracking autofocus for solo shooting.",
      "Canon and Sony options at Zentro come with official warranty and creator-friendly EMI on selected cards.",
    ],
    image: img("1516035069371-29a1b244cc32"), author: "Zentro Team", date: "2026-11-20", comments: 39, category: "Camera", tags: ["Camera"],
  },
];
