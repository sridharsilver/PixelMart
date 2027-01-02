"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { TemplateCardItem } from "@/lib/catalog";
import { usePricing } from "@/components/PricingProvider";

interface TemplateCardProps {
  template: TemplateCardItem;
  priority?: boolean;
}

export function TemplateCard({ template, priority = false }: TemplateCardProps) {
  const { singlePrice } = usePricing();
  const price = Number.isFinite(singlePrice) ? singlePrice : template.price;

  return (
    <Link
      href={`/templates/${template.slug}`}
      className="glass-card group flex flex-col overflow-hidden rounded-2xl"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900/70">
        <img
          src={template.previewImage}
          alt={template.heading}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-slate-950/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
          {template.category}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg shadow-indigo-500/35">
          ${price.toFixed(2)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-white transition group-hover:text-cyan-300">
          {template.heading}
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-300/80">
          {template.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs font-medium text-slate-400">
          <span>ZIP · {template.sizeLabel}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-indigo-300 transition group-hover:text-cyan-300">
            Explore
            <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
