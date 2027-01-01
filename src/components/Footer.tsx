import Link from "next/link";
import { Layers3 } from "lucide-react";
import { getAllCategories } from "@/lib/catalog";

export function Footer() {
  const topCategories = getAllCategories().slice(0, 8);

  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-950 text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600">
                <Layers3 className="h-5 w-5" />
              </span>
              <span className="text-xl font-bold tracking-tight">
                Pixel<span className="text-indigo-400">Mart</span>
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              Curated, responsive HTML5, CSS3, and Bootstrap website template bundles for agencies,
              startups, stores, and creators. Instant ZIP delivery via Crypto (USDT, BTC, ETH, SOL).
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-slate-300">
              <span className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1">
                Crypto via NOWPayments
              </span>
              <span className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1">
                USDT, BTC, ETH, SOL
              </span>
              <span className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1">
                Instant ZIP Download
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Top Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {topCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="transition hover:text-indigo-400"
                  >
                    {cat.name} ({cat.count})
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Legal</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/license" className="transition hover:text-indigo-400">
                  License & Attribution
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition hover:text-indigo-400">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition hover:text-indigo-400">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} PixelMart. All rights reserved.</p>
          <p>Secure crypto checkout powered by NOWPayments.</p>
        </div>
      </div>
    </footer>
  );
}
