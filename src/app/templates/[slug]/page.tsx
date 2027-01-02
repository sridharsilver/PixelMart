import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ExternalLink, Folder, Package } from "lucide-react";
import {
  getAllTemplates,
  getPublicTemplateBySlug,
  getRelatedTemplateCards,
  parseDescriptionParagraphs,
} from "@/lib/catalog";
import { CheckoutPanel } from "@/components/CheckoutPanel";
import { BundleUpsellCard } from "@/components/BundleCard";
import { ShareButtons } from "@/components/ShareButtons";
import { MobileBuyBar } from "@/components/MobileBuyBar";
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
    alternates: {
      canonical: `/templates/${template.slug}`,
    },
    openGraph: {
      type: "website",
      title: template.heading,
      description: template.description,
      url: `/templates/${template.slug}`,
      images: [{ url: template.previewImage, alt: template.heading }],
    },
    twitter: {
      card: "summary_large_image",
      title: template.heading,
      description: template.description,
      images: [template.previewImage],
    },
  };
}

export default async function TemplateDetailPage({ params }: TemplatePageProps) {
  const { slug } = await params;
  const template = getPublicTemplateBySlug(slug);
  if (!template) notFound();

  const related = getRelatedTemplateCards(template, 3);
  const { intro, outro } = parseDescriptionParagraphs(template.full_description);
  const demoBase = (process.env.NEXT_PUBLIC_DEMO_BASE_URL || "").replace(/\/$/, "");
  const liveDemoUrl = demoBase ? `/demo/${template.slug}` : null;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.pixelmart.download")
    .trim()
    .replace(/\/$/, "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: template.heading,
        description: template.description,
        image: `${siteUrl}${template.previewImage}`,
        category: template.category,
        brand: { "@type": "Brand", name: "PixelMart" },
        offers: {
          "@type": "Offer",
          url: `${siteUrl}/templates/${template.slug}`,
          priceCurrency: "USD",
          price: template.price.toFixed(2),
          availability: "https://schema.org/InStock",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: template.category,
            item: `${siteUrl}/category/${template.categorySlug}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: template.heading,
            item: `${siteUrl}/templates/${template.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8 lg:pb-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
        <Link href="/" className="inline-flex items-center gap-1 transition hover:text-cyan-300">
          <ArrowLeft className="h-3.5 w-3.5" />
          Home
        </Link>
        <span>/</span>
        <Link
          href={`/category/${template.categorySlug}`}
          className="transition hover:text-cyan-300"
        >
          {template.category}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-white">{template.heading}</span>
      </nav>

      {/* Main Layout */}
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Left: Preview & Description */}
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <Link
              href={`/category/${template.categorySlug}`}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-cyan-200 transition hover:border-cyan-400/60"
            >
              <Folder className="h-3.5 w-3.5" />
              {template.category}
            </Link>
            <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-slate-200">
              <Package className="h-3.5 w-3.5" />
              ZIP · {template.sizeLabel}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {template.heading}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-300/90">
            {template.description}
          </p>

          {/* Preview Image with Hover Live Demo Overlay */}
          <div className="glass-panel mt-6 overflow-hidden rounded-3xl p-2">
            {liveDemoUrl ? (
              <a
                href={liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block overflow-hidden rounded-2xl"
              >
                <img
                  src={template.previewImage}
                  alt={template.heading}
                  className="w-full object-cover transition duration-500 group-hover:scale-[1.03] group-hover:brightness-75"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/45 opacity-0 backdrop-blur-[2px] transition duration-300 group-hover:opacity-100">
                  <span className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white shadow-2xl shadow-indigo-500/50 transition duration-300 group-hover:scale-105">
                    <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7]" />
                    <ExternalLink className="h-4 w-4" />
                    Live Demo Preview
                  </span>
                </div>
              </a>
            ) : (
              <img
                src={template.previewImage}
                alt={template.heading}
                className="w-full rounded-2xl object-cover"
              />
            )}
          </div>

          {/* Overview */}
          <div className="glass-panel mt-8 rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white">Template Overview</h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              {intro.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {template.features.length > 0 && (
              <div className="mt-8 border-t border-white/10 pt-7">
                <h2 className="text-xl font-bold text-white">Key Features</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {template.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {outro && (
              <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm leading-relaxed text-slate-200">
                {outro}
              </div>
            )}
          </div>
        </div>

        {/* Right: Checkout Box */}
        <aside className="lg:col-span-4">
          <div id="checkout-box" className="sticky top-24 scroll-mt-24 space-y-4">
            <CheckoutPanel
              slug={template.slug}
              heading={template.heading}
              price={template.price}
              sizeLabel={template.sizeLabel}
              liveDemoUrl={liveDemoUrl}
            />
            <BundleUpsellCard />
            <ShareButtons
              url={`${siteUrl}/templates/${template.slug}`}
              title={template.heading}
              imageUrl={`${siteUrl}${template.previewImage}`}
            />
            <p className="text-center text-xs text-slate-400">
              By purchasing, you agree to our{" "}
              <Link href="/license" className="text-indigo-300 underline hover:text-cyan-300">
                License & Attribution terms
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>

      {/* Related Templates */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-white/10 pt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              More in {template.category}
            </h2>
            <Link
              href={`/category/${template.categorySlug}`}
              className="text-sm font-semibold text-cyan-300 hover:underline"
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
      {/* Mobile Sticky Bottom Buy Bar */}
      <MobileBuyBar initialPrice={template.price} liveDemoUrl={liveDemoUrl} />
    </div>
  );
}
