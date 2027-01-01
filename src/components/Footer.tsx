"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layers3 } from "lucide-react";
import categoriesData from "@/data/categories.json";

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/demo/") || pathname?.startsWith("/admin")) {
    return null;
  }

  const topCategories = categoriesData.slice(0, 8);

  return (
    <footer className="mt-24 px-3 pb-8 sm:px-6">
      <div className="glass-panel mx-auto max-w-7xl rounded-3xl px-6 py-12 sm:px-10">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-lg shadow-indigo-500/30">
                <Layers3 className="h-5 w-5" />
              </span>
              <span className="text-xl font-bold tracking-tight">
                Pixel<span className="bg-gradient-to-r from-indigo-400 to-cyan-300 bg-clip-text text-transparent">Mart</span>
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300/80">
              Curated, responsive HTML5, CSS3, and Bootstrap website template bundles for agencies,
              startups, stores, and creators. Instant ZIP delivery via Crypto (USDT, BTC, ETH, SOL).
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-slate-200">
              <span className="glass-pill rounded-full px-3 py-1">Crypto via NOWPayments</span>
              <span className="glass-pill rounded-full px-3 py-1">USDT · USDC · BTC · ETH · BNB</span>
              <span className="glass-pill rounded-full px-3 py-1">Live Demo Previews</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
              Top Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300/85">
              {topCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="transition hover:text-cyan-300"
                  >
                    {cat.name} ({cat.count})
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
              Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300/85">
              <li>
                <Link href="/blog" className="transition hover:text-cyan-300">
                  Blog & Guides
                </Link>
              </li>
              <li>
                <Link href="/orders" className="transition hover:text-cyan-300">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-cyan-300">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/license" className="transition hover:text-cyan-300">
                  License & Attribution
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition hover:text-cyan-300">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition hover:text-cyan-300">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} PixelMart. All rights reserved.</p>
          <p>Encrypted crypto checkout powered by NOWPayments.</p>
        </div>
      </div>
    </footer>
  );
}
