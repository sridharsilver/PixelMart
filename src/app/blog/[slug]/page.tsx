import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, ExternalLink } from "lucide-react";
import { getAllBlogPosts, getBlogPostBySlug } from "@/data/blog";
import { getPublicTemplateBySlug } from "@/lib/catalog";
import { BundleUpsellCard } from "@/components/BundleCard";
import { ShareButtons } from "@/components/ShareButtons";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};

  const leadTemplate = getPublicTemplateBySlug(post.featuredSlugs[0]);
  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      images: leadTemplate ? [{ url: leadTemplate.previewImage, alt: post.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: leadTemplate ? [leadTemplate.previewImage] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const demoBase = (process.env.NEXT_PUBLIC_DEMO_BASE_URL || "").replace(/\/$/, "");
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.pixelmart.download")
    .trim()
    .replace(/\/$/, "");

  const templates = post.featuredSlugs
    .map((s) => getPublicTemplateBySlug(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: post.title,
        description: post.description,
        datePublished: post.publishedAt,
        dateModified: post.publishedAt,
        author: { "@type": "Organization", name: "PixelMart" },
        publisher: { "@type": "Organization", name: "PixelMart", url: siteUrl },
        mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${siteUrl}/blog` },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: `${siteUrl}/blog/${post.slug}`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: post.faqs.map((f) => ({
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
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition hover:text-cyan-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Blog
      </Link>

      {/* Header */}
      <header className="glass-panel mt-6 rounded-3xl p-7 sm:p-10">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <Link
            href={`/category/${post.categorySlug}`}
            className="glass-pill rounded-full px-3 py-1 text-cyan-200 hover:border-cyan-400/60"
          >
            {post.categoryName}
          </Link>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            {post.readTime}
          </span>
          <span className="text-slate-400">Updated {post.publishedAt}</span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {post.title}
        </h1>
        <div className="mt-5 space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
          {post.intro.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </header>

      {/* Share Bar */}
      <div className="mt-5">
        <ShareButtons
          url={`${siteUrl}/blog/${post.slug}`}
          title={post.title}
          imageUrl={templates[0] ? `${siteUrl}${templates[0].previewImage}` : undefined}
        />
      </div>

      {/* Featured Templates */}
      <div className="mt-10 space-y-8">
        {templates.map((tpl, idx) => (
          <section key={tpl.slug} className="glass-panel overflow-hidden rounded-3xl p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                  #{idx + 1} · {tpl.category}
                </span>
                <h2 className="mt-1 text-2xl font-bold text-white">
                  <Link
                    href={`/templates/${tpl.slug}`}
                    className="transition hover:text-cyan-300"
                  >
                    {tpl.heading}
                  </Link>
                </h2>
              </div>
              <span className="rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-3 py-1 text-xs font-bold text-white">
                ${tpl.price.toFixed(2)}
              </span>
            </div>

            <Link
              href={`/templates/${tpl.slug}`}
              className="mt-4 block overflow-hidden rounded-2xl border border-white/10"
            >
              <img
                src={tpl.previewImage}
                alt={tpl.heading}
                loading={idx < 2 ? "eager" : "lazy"}
                decoding="async"
                className="w-full object-cover"
              />
            </Link>

            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              {tpl.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/templates/${tpl.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110"
              >
                View Details — ${tpl.price.toFixed(2)}
              </Link>
              {demoBase && (
                <a
                  href={`/demo/${tpl.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:border-cyan-400/60 hover:bg-white/15"
                >
                  <ExternalLink className="h-4 w-4 text-cyan-300" />
                  Live Demo Preview
                </a>
              )}
            </div>
          </section>
        ))}
      </div>

      {/* Quick Tips */}
      <section className="glass-panel mt-10 rounded-3xl p-6 sm:p-8">
        <h2 className="text-xl font-bold text-white">Customization & Speed Tips</h2>
        <ul className="mt-4 space-y-3 text-sm text-slate-200 sm:text-base">
          {post.tips.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Bundle Upsell */}
      <div className="mt-8">
        <BundleUpsellCard />
      </div>

      {/* FAQ Section */}
      <section className="glass-panel mt-8 rounded-3xl p-6 sm:p-8">
        <h2 className="text-xl font-bold text-white">Frequently Asked Questions</h2>
        <div className="mt-5 space-y-4">
          {post.faqs.map((faq, idx) => (
            <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="text-sm font-bold text-white sm:text-base">{faq.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
