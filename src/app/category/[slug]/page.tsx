import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getAllCategories,
  getCategoryBySlug,
  getTemplateCardsByCategory,
} from "@/lib/catalog";
import { TemplateCard } from "@/components/TemplateCard";
import { LiveSinglePrice } from "@/components/PricingProvider";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllCategories().map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};

  return {
    title: `${category.name} HTML5 Website Templates ($9.99)`,
    description: `Explore ${category.count} responsive ${category.name} HTML5 & Bootstrap website templates. Instant ZIP download via Crypto for $9.99 each.`,
    alternates: {
      canonical: `/category/${category.slug}`,
    },
    openGraph: {
      title: `${category.name} HTML5 Website Templates | PixelMart`,
      description: `Explore ${category.count} responsive ${category.name} HTML5 & Bootstrap website templates with live demos.`,
      url: `/category/${category.slug}`,
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const templates = getTemplateCardsByCategory(slug);
  const allCategories = getAllCategories();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.pixelmart.download")
    .trim()
    .replace(/\/$/, "");

  const faqs = [
    {
      question: `How many ${category.name} HTML5 templates are available on PixelMart?`,
      answer: `We currently offer ${category.count} responsive ${category.name} HTML5, CSS3, and Bootstrap website templates. Each template includes a live interactive demo and clean editable source files.`,
    },
    {
      question: `How much does a ${category.name} website template cost?`,
      answer: `Every single template is priced at a flat $9.99 USD one-time payment. Or unlock all 177 templates across all 20 categories in one bundle for $199 (save 88%).`,
    },
    {
      question: `Can I preview these ${category.name} templates on mobile before buying?`,
      answer: `Yes. Every template page includes a Live Demo Preview button with a built-in Desktop, Tablet, and Mobile viewport switcher.`,
    },
    {
      question: `How do I download my ZIP file after paying with crypto?`,
      answer: `Pay securely via NOWPayments (BTC, ETH, USDT, SOL, LTC & 300+ coins). Once confirmed, check the Track Order page with your Order ID or email to download your signed ZIP archive.`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${category.name} Website Templates`,
        description: `Browse ${category.count} responsive ${category.name} HTML5 & Bootstrap website templates.`,
        url: `${siteUrl}/category/${category.slug}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: category.name,
            item: `${siteUrl}/category/${category.slug}`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition hover:text-cyan-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Templates
      </Link>

      <div className="glass-panel mt-6 rounded-3xl p-6 sm:p-8">
        <span className="glass-pill inline-block rounded-full px-3 py-1 text-xs font-semibold text-cyan-200">
          {category.count} Templates
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {category.name} Website Templates
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300/90 sm:text-base">
          Responsive {category.name.toLowerCase()} templates built with HTML5, CSS3, and Bootstrap.
          Flat <LiveSinglePrice /> per package with instant Crypto checkout.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {allCategories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                cat.slug === slug
                  ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/30"
                  : "glass-pill text-slate-200 hover:border-indigo-400/60 hover:text-white"
              }`}
            >
              {cat.name} ({cat.count})
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template, idx) => (
          <TemplateCard key={template.slug} template={template} priority={idx < 6} />
        ))}
      </div>

      {/* Category FAQ Section (paired with FAQPage JSON-LD) */}
      <section className="glass-panel mt-14 rounded-3xl p-6 sm:p-8">
        <h2 className="text-2xl font-bold tracking-tight text-white">
          {category.name} Templates — FAQ
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {faqs.map((faq, idx) => (
            <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="text-sm font-bold text-white sm:text-base">{faq.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
