import { Coins, Globe, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { getAllCategories, getAllTemplateCards } from "@/lib/catalog";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { BundleButton } from "@/components/BundleCard";
import { LiveSinglePrice } from "@/components/PricingProvider";

export default function HomePage() {
  const templates = getAllTemplateCards();
  const categories = getAllCategories();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.pixelmart.download")
    .trim()
    .replace(/\/$/, "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "PixelMart",
        url: siteUrl,
      },
      {
        "@type": "WebSite",
        name: "PixelMart",
        url: siteUrl,
        description:
          "177 responsive HTML5, CSS3, and Bootstrap website templates across 20 niches with live demos and instant ZIP downloads.",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-6 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <div className="glass-panel relative overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-12 sm:py-20">
          {/* Subtle inner glow */}
          <div
            className="pointer-events-none absolute -top-28 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-indigo-500/25 blur-3xl"
            aria-hidden="true"
          />

          <span className="glass-pill relative inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-cyan-200">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            177 Templates · 20 Niches · Flat <LiveSinglePrice /> Each
          </span>

          <h1 className="relative mx-auto mt-6 max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Build Stunning Sites With{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
              Glass-Ready
            </span>{" "}
            HTML5 Templates
          </h1>

          <p className="relative mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300/90 sm:text-lg">
            Modern, responsive HTML5, CSS3, and Bootstrap website packages built for agencies,
            startups, stores, and creators. Preview live demos and unlock instant ZIP delivery with{" "}
            <span className="font-semibold text-white">Crypto</span>.
          </p>

          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#catalog"
              className="rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-indigo-500/35 transition hover:brightness-110"
            >
              Explore All 177 Templates
            </a>
            <BundleButton
              label="All 177 Bundle — $199 (Save 88%)"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300/35 bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-yellow-500/20 px-6 py-3.5 text-sm font-bold text-amber-100 backdrop-blur-md transition hover:border-amber-300/60 hover:brightness-110"
            />
          </div>

          {/* Metric Strip */}
          <div className="relative mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="glass-pill rounded-2xl px-4 py-3.5">
              <p className="text-xl font-extrabold text-white">177</p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-300/80">Ready Templates</p>
            </div>
            <div className="glass-pill rounded-2xl px-4 py-3.5">
              <p className="text-xl font-extrabold text-cyan-300">
                <LiveSinglePrice />
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-300/80">Flat Price</p>
            </div>
            <div className="glass-pill rounded-2xl px-4 py-3.5">
              <p className="text-xl font-extrabold text-indigo-300">5+</p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-300/80">Crypto Coins</p>
            </div>
            <div className="glass-pill rounded-2xl px-4 py-3.5">
              <p className="text-xl font-extrabold text-emerald-300">Live</p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-300/80">Interactive Demos</p>
            </div>
          </div>

          <div className="relative mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Coins className="h-4 w-4 text-amber-400" />
              USDT, USDC, BTC, ETH, BNB
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-indigo-300" />
              NOWPayments Secured
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-cyan-300" />
              Instant Global Access
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-emerald-400" />
              Fast ZIP Delivery
            </span>
          </div>
        </div>
      </section>

      <CatalogBrowser templates={templates} categories={categories} />
    </>
  );
}
