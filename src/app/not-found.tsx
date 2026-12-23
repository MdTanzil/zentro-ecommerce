import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-x flex flex-col items-center py-20 text-center">
      <p className="text-[120px] font-extrabold leading-none text-primary-500 sm:text-[160px]">404</p>
      <h1 className="mt-2 text-2xl font-semibold">Oops! Page not found</h1>
      <p className="mt-2 max-w-md text-ink-600">
        The page you are looking for does not exist or has been moved. Let&apos;s get you back to shopping.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn-primary"><ArrowLeft size={15} /> Go Back to Shop</Link>
        <Link href="/" className="btn-outline"><Home size={15} /> Go to Home</Link>
      </div>
    </div>
  );
}
