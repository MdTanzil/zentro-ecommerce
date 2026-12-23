export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  icon: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
}

export type ProductBadge = "HOT" | "SALE" | "BEST DEALS" | "SOLD OUT" | null;

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  category: string; // category slug
  price: number;
  oldPrice: number | null;
  rating: number;
  reviewCount: number;
  sold: number;
  stock: number;
  badge: ProductBadge;
  images: string[];
  colors: string[];
  sizes: string[];
  tags: string[];
  shortDescription: string;
  description: string;
  features: string[];
  specifications: Record<string, string>;
  featured?: boolean;
  dealEndsAt?: string | null;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string[];
  image: string;
  author: string;
  date: string;
  comments: number;
  category: string;
  tags: string[];
}

export type Role = "CUSTOMER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  phone?: string;
  avatarColor: string;
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;

export type OrderStatus =
  | "PENDING" | "CONFIRMED" | "PACKAGING" | "ON_THE_ROAD" | "DELIVERED" | "CANCELLED";

export interface OrderItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
  variant?: string;
}

export interface OrderActivity {
  status: string;
  note: string;
  at: string;
}

export interface Order {
  /** Sequential numeric order ID (1, 2, 3, ...) like a SQL auto-increment primary key. */
  seqId: number;
  id: string;
  number: string;
  userId: string | null;
  email: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  area: string;
  postalCode: string;
  zone?: "INSIDE_DHAKA" | "OUTSIDE_DHAKA";
  district?: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  tax: number;
  total: number;
  couponCode: string | null;
  paymentMethod: "COD" | "BKASH" | "NAGAD" | "CARD";
  paymentStatus: "UNPAID" | "PAID" | "PENDING_VERIFICATION";
  transactionId?: string;
  status: OrderStatus;
  activity: OrderActivity[];
  createdAt: string;
  expectedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string | null;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: "PERCENT" | "FLAT";
  value: number;
  minSubtotal: number;
  active: boolean;
  description: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  area: string;
  postalCode: string;
  zone?: "INSIDE_DHAKA" | "OUTSIDE_DHAKA";
  district?: string;
  isDefault: boolean;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  oldPrice: number | null;
  quantity: number;
  variant?: string;
  stock: number;
}
