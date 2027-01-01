import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Folder, Package } from "lucide-react";
import {
  getAllTemplates,
  getPublicTemplateBySlug,
  getRelatedTemplates,
  parseDescriptionParagraphs,
} from "@/lib/catalog";
import { CheckoutPanel } from "@/components/CheckoutPanel";
import { TemplateCard } from "@/components/TemplateCard";

interface TemplatePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllTemplates().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: TemplatePageProps): Promise<Metadata> {
  const { slug } = await params;
  const template = getPublicTemplateBySlug(slug);
  if (!template) return {};

  return {
    title: template.heading,
    description: template.description,
    openGraph: {
      title: template.heading,
      description: template.description,
      images: [{ url: template.previewImage }],
    },
  };
}

export default async function TemplateDetailPage({ params }: TemplatePageProps) {
  const { slug } = await params;
  const template = getPublicTemplateBySlug(slug);
  if (!template) notFound();

  const related = getRelatedTemplates(template, 3);
  const { intro, outro } = parseDescriptionParagraphs(template.full_description);
  const demoBase = (process.env.NEXT_PUBLIC_DEMO_BASE_URL || "").replace(/\/$/, "");
  const liveDemoUrl = demoBase ? `${demoBase}/${template.slug}/index.html` : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-indigo-600">
          <ArrowLeft className="h-3.5 w-3.5" />
          Home
        </Link>
        <span>/</span>
        <Link href={`/category/${template.categorySlug}`} className="hover:text-indigo-600">
          {template.category}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-slate-900">{template.heading}</span>
      </nav>

      {/* Main Layout */}
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Left: Preview & Description */}
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <Link
              href={`/category/${template.categorySlug}`}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-indigo-700 hover:bg-indigo-100"
            >
              <Folder className="h-3.5 w-3.5" />
              {template.category}
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-slate-700">
              <Package className="h-3.5 w-3.5" />
              ZIP · {template.sizeLabel}
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {template.heading}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">{template.description}</p>

          {/* Preview Image */}
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <img
              src={template.previewImage}
              alt={template.heading}
              className="w-full object-cover"
            />
          </div>

          {/* Overview */}
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">Template Overview</h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
              {intro.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {template.features.length > 0 && (
              <div className="mt-8 border-t border-slate-100 pt-7">
                <h2 className="text-xl font-bold text-slate-900">Key Features</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {template.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {outro && (
              <div className="mt-8 rounded-xl bg-slate-50 p-5 text-sm leading-relaxed text-slate-700">
                {outro}
              </div>
            )}
          </div>
        </div>

        {/* Right: Checkout Box */}
        <aside className="lg:col-span-4">
          <CheckoutPanel
            slug={template.slug}
            heading={template.heading}
            price={template.price}
            sizeLabel={template.sizeLabel}
            liveDemoUrl={liveDemoUrl}
          />
          <p className="mt-4 text-center text-xs text-slate-500">
            By purchasing, you agree to our{" "}
            <Link href="/license" className="underline hover:text-indigo-600">
              License & Attribution terms
            </Link>
            .
          </p>
        </aside>
      </div>

      {/* Related Templates */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              More in {template.category}
            </h2>
            <Link
              href={`/category/${template.categorySlug}`}
              className="text-sm font-semibold text-indigo-600 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <TemplateCard key={item.slug} template={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
