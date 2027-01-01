"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layers3, Sparkles } from "lucide-react";
import { usePricing } from "@/components/PricingProvider";

export function Header() {
  const pathname = usePathname();
  const { singlePrice } = usePricing();
  if (pathname?.startsWith("/demo/") || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-b from-[#050814]/95 via-[#050814]/70 to-transparent px-3 pb-2 pt-3 sm:px-6">
      <div className="glass-header mx-auto flex h-16 max-w-7xl items-center justify-between rounded-2xl px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/30 transition group-hover:scale-105">
            <Layers3 className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-white">
            Pixel<span className="bg-gradient-to-r from-indigo-400 to-cyan-300 bg-clip-text text-transparent">Mart</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm font-medium text-slate-300 md:flex">
          <Link
            href="/"
            className="rounded-xl px-3.5 py-2 transition hover:bg-white/10 hover:text-white"
          >
            All Templates
          </Link>
          <Link
            href="/category/agency"
            className="rounded-xl px-3.5 py-2 transition hover:bg-white/10 hover:text-white"
          >
            Agency
          </Link>
          <Link
            href="/category/business"
            className="rounded-xl px-3.5 py-2 transition hover:bg-white/10 hover:text-white"
          >
            Business
          </Link>
          <Link
            href="/category/ecommerce"
            className="rounded-xl px-3.5 py-2 transition hover:bg-white/10 hover:text-white"
          >
            eCommerce
          </Link>
          <Link
            href="/category/landing-page"
            className="rounded-xl px-3.5 py-2 transition hover:bg-white/10 hover:text-white"
          >
            Landing
          </Link>
          <Link
            href="/blog"
            className="rounded-xl px-3.5 py-2 transition hover:bg-white/10 hover:text-white"
          >
            Blog
          </Link>
          <Link
            href="/orders"
            className="rounded-xl px-3.5 py-2 transition hover:bg-white/10 hover:text-white"
          >
            Track Order
          </Link>
          <Link
            href="/license"
            className="rounded-xl px-3.5 py-2 transition hover:bg-white/10 hover:text-white"
          >
            License
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/#catalog"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>${singlePrice.toFixed(2)} Flat</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
