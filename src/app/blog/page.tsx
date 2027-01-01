import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Clock } from "lucide-react";
import { getAllBlogPosts } from "@/data/blog";
import { getPublicTemplateBySlug } from "@/lib/catalog";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.pixelmart.download")
  .trim()
  .replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Blog – HTML5 & Bootstrap Template Guides",
  description:
    "Curated roundups, customization tips, and guides featuring the best responsive HTML5 and Bootstrap website templates across agency, restaurant, eCommerce, and startup niches.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    type: "website",
    title: "PixelMart Blog – HTML5 & Bootstrap Template Guides",
    description:
      "Curated website template guides and frontend tips to help you launch faster in 2027.",
    url: `${siteUrl}/blog`,
  },
};

export default function BlogIndexPage() {
  const posts = getAllBlogPosts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "PixelMart Blog",
    url: `${siteUrl}/blog`,
    description:
      "Curated roundups and practical guides for responsive HTML5 and Bootstrap website templates.",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="glass-panel rounded-3xl p-7 sm:p-10">
        <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold text-cyan-200">
          <BookOpen className="h-3.5 w-3.5" />
          Guides & Collections
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          PixelMart Blog
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300/90 sm:text-base">
          Hand-picked HTML5 and Bootstrap template roundups, performance tips, and launch guides
          to help you pick the right design faster.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {posts.map((post) => {
          const leadTemplate = getPublicTemplateBySlug(post.featuredSlugs[0]);
          return (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="glass-card group flex flex-col overflow-hidden rounded-3xl"
            >
              {leadTemplate && (
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900/70">
                  <img
                    src={leadTemplate.previewImage}
                    alt={post.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-slate-950/60 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                    {post.categoryName}
                  </span>
                </div>
              )}

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {post.readTime}
                  </span>
                  <span>·</span>
                  <span>{post.featuredSlugs.length} templates featured</span>
                </div>

                <h2 className="mt-3 text-xl font-bold leading-snug text-white transition group-hover:text-cyan-300">
                  {post.title}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300/85">
                  {post.description}
                </p>

                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-indigo-300 transition group-hover:text-cyan-300">
                  Read Guide
                  <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
