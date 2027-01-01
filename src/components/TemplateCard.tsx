import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicTemplateItem } from "@/lib/catalog";

interface TemplateCardProps {
  template: PublicTemplateItem;
}

export function TemplateCard({ template }: TemplateCardProps) {
  return (
    <Link
      href={`/templates/${template.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={template.previewImage}
          alt={template.heading}
          loading="lazy"
          className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur">
          {template.category}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
          ${template.price.toFixed(2)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-900 transition group-hover:text-indigo-600">
          {template.heading}
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
          {template.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-medium text-slate-500">
          <span>ZIP · {template.sizeLabel}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-indigo-600">
            View Details
            <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
