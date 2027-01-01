import { Coins, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { getAllCategories, getAllTemplates } from "@/lib/catalog";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export default function HomePage() {
  const templates = getAllTemplates();
  const categories = getAllCategories();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3.5 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            177 Templates · 20 Categories · Flat $9.99 Each
          </span>

          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Launch Faster With{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Ready-to-Use
            </span>{" "}
            HTML5 Templates
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Clean, responsive HTML5, CSS3, and Bootstrap website packages crafted for agencies,
            startups, local businesses, stores, and portfolios. Instant ZIP delivery with{" "}
            <span className="font-semibold text-slate-900">Crypto</span> (USDT, BTC, ETH, SOL).
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#catalog"
              className="rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700"
            >
              Explore All 177 Templates
            </a>
            <a
              href="/license"
              className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600"
            >
              View License Info
            </a>
          </div>

          <div className="mx-auto mt-10 flex max-w-2xl flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Coins className="h-4 w-4 text-amber-500" />
              USDT, BTC, ETH, SOL & 300+ Coins
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-indigo-500" />
              Powered by NOWPayments
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-emerald-500" />
              Instant Signed ZIP Download
            </span>
          </div>
        </div>
      </section>

      <CatalogBrowser templates={templates} categories={categories} />
    </>
  );
}
