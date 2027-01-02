"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { CategoryInfo, TemplateCardItem } from "@/lib/catalog";
import { TemplateCard } from "./TemplateCard";
import { usePricing } from "./PricingProvider";

interface CatalogBrowserProps {
  templates: TemplateCardItem[];
  categories: CategoryInfo[];
  initialCategory?: string;
}

const PAGE_SIZE = 18;

export function CatalogBrowser({
  templates,
  categories,
  initialCategory = "all",
}: CatalogBrowserProps) {
  const { singlePrice } = usePricing();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((item) => {
      const catOk = selectedCategory === "all" || item.categorySlug === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.heading.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [templates, query, selectedCategory]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    setVisibleCount(PAGE_SIZE);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section id="catalog" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Glass Toolbar */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Explore Templates
            </h2>
            <p className="mt-1 text-sm text-slate-300/80">
              Showing <span className="font-semibold text-white">{filtered.length}</span>{" "}
              {filtered.length === 1 ? "template" : "templates"} · Flat price{" "}
              <span className="font-semibold text-cyan-300">${singlePrice.toFixed(2)}</span> each
            </p>
          </div>

          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search niche, style, or feature..."
              className="glass-input w-full rounded-xl py-2.5 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-slate-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryChange("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleCategoryChange("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCategory === "all"
                ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/30"
                : "glass-pill text-slate-200 hover:border-indigo-400/60 hover:text-white"
            }`}
          >
            All ({templates.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat.slug
                  ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/30"
                  : "glass-pill text-slate-200 hover:border-indigo-400/60 hover:text-white"
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {visible.length === 0 ? (
        <div className="glass-panel mt-10 rounded-3xl px-6 py-16 text-center">
          <p className="text-lg font-semibold text-white">No templates matched your search</p>
          <p className="mt-1 text-sm text-slate-300/80">
            Try another keyword or reset the category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
            className="mt-5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 hover:brightness-110"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((template, idx) => (
              <TemplateCard key={template.slug} template={template} priority={idx < 6} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-12 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="glass-pill rounded-xl px-7 py-3 text-sm font-semibold text-white transition hover:border-indigo-400/70 hover:bg-white/15"
              >
                Load More ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
