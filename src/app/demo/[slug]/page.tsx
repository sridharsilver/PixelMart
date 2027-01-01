import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllTemplates, getPublicTemplateBySlug } from "@/lib/catalog";
import { DemoViewer } from "@/components/DemoViewer";

interface DemoPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllTemplates().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: DemoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const template = getPublicTemplateBySlug(slug);
  if (!template) return {};

  return {
    title: `Live Demo — ${template.heading}`,
    description: `Interactive live preview of ${template.heading}. ${template.description}`,
    robots: { index: false, follow: true },
  };
}

export default async function DemoPage({ params }: DemoPageProps) {
  const { slug } = await params;
  const template = getPublicTemplateBySlug(slug);
  if (!template) notFound();

  const demoBase = (process.env.NEXT_PUBLIC_DEMO_BASE_URL || "").replace(/\/$/, "");
  if (!demoBase) {
    notFound();
  }

  return (
    <DemoViewer
      slug={template.slug}
      heading={template.heading}
      price={template.price}
      demoUrl={`${demoBase}/${template.slug}/index.html`}
    />
  );
}
