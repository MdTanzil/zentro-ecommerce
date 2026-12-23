import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import "./globals.css";
import { ShopProvider } from "@/components/store-context";
import { Header } from "@/components/header";
import { Footer, Newsletter } from "@/components/footer";
import { QuickView } from "@/components/quick-view";

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-public-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Zentro — Everything you need, at the center",
    template: "%s | Zentro",
  },
  description:
    "Zentro is Bangladesh's electronics marketplace: genuine laptops, smartphones, headphones, TVs and gaming gear with official warranty, cash on delivery, bKash and Nagad payment.",
  keywords: ["Zentro", "ecommerce Bangladesh", "electronics", "laptop", "smartphone", "cash on delivery"],
  openGraph: {
    title: "Zentro — Everything you need, at the center",
    description: "Genuine electronics with official warranty and fast delivery across Bangladesh.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={publicSans.variable}>
      <body className="font-sans">
        <ShopProvider>
          <Header />
          <main className="min-h-[60vh]">{children}</main>
          <Newsletter />
          <Footer />
          <QuickView />
        </ShopProvider>
      </body>
    </html>
  );
}
