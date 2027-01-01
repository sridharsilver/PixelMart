import templatesData from "@/data/templates.json";
import categoriesData from "@/data/categories.json";

export interface TemplateItem {
  slug: string;
  heading: string;
  description: string;
  full_description: string;
  features: string[];
  category: string;
  categorySlug: string;
  price: number;
  previewImage: string;
  zipFile: string;
  sizeBytes: number;
  sizeLabel: string;
}

export interface PublicTemplateItem extends Omit<TemplateItem, "zipFile"> {}

export interface TemplateCardItem {
  slug: string;
  heading: string;
  description: string;
  category: string;
  categorySlug: string;
  price: number;
  previewImage: string;
  sizeLabel: string;
}

export interface CategoryInfo {
  name: string;
  slug: string;
  count: number;
}

const ALL_TEMPLATES: TemplateItem[] = templatesData as TemplateItem[];
const ALL_CATEGORIES: CategoryInfo[] = categoriesData as CategoryInfo[];

export const SITE_NAME = "PixelMart";
export const DEFAULT_PRICE = Number(process.env.TEMPLATE_PRICE_USD || "9.99");

export function toPublicTemplate(item: TemplateItem): PublicTemplateItem {
  const { zipFile: _zipFile, ...rest } = item;
  return { ...rest, price: DEFAULT_PRICE };
}

export function getAllTemplates(): PublicTemplateItem[] {
  return ALL_TEMPLATES.map(toPublicTemplate);
}

export function getAllTemplateCards(): TemplateCardItem[] {
  return ALL_TEMPLATES.map((t) => ({
    slug: t.slug,
    heading: t.heading,
    description: t.description,
    category: t.category,
    categorySlug: t.categorySlug,
    price: DEFAULT_PRICE,
    previewImage: t.previewImage,
    sizeLabel: t.sizeLabel,
  }));
}

export function getTemplateCardsByCategory(categorySlug: string): TemplateCardItem[] {
  return ALL_TEMPLATES.filter((t) => t.categorySlug === categorySlug).map((t) => ({
    slug: t.slug,
    heading: t.heading,
    description: t.description,
    category: t.category,
    categorySlug: t.categorySlug,
    price: DEFAULT_PRICE,
    previewImage: t.previewImage,
    sizeLabel: t.sizeLabel,
  }));
}

export function getRelatedTemplateCards(template: PublicTemplateItem, limit = 3): TemplateCardItem[] {
  return ALL_TEMPLATES.filter(
    (t) => t.categorySlug === template.categorySlug && t.slug !== template.slug
  )
    .slice(0, limit)
    .map((t) => ({
      slug: t.slug,
      heading: t.heading,
      description: t.description,
      category: t.category,
      categorySlug: t.categorySlug,
      price: DEFAULT_PRICE,
      previewImage: t.previewImage,
      sizeLabel: t.sizeLabel,
    }));
}

export function getAllCategories(): CategoryInfo[] {
  return ALL_CATEGORIES;
}

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return ALL_CATEGORIES.find((c) => c.slug === slug);
}

export function getTemplateBySlug(slug: string): TemplateItem | undefined {
  return ALL_TEMPLATES.find((t) => t.slug === slug);
}

export function getPublicTemplateBySlug(slug: string): PublicTemplateItem | undefined {
  const item = getTemplateBySlug(slug);
  return item ? toPublicTemplate(item) : undefined;
}

export function getTemplatesByCategory(categorySlug: string): PublicTemplateItem[] {
  return ALL_TEMPLATES.filter((t) => t.categorySlug === categorySlug).map(toPublicTemplate);
}

export function getRelatedTemplates(template: PublicTemplateItem, limit = 4): PublicTemplateItem[] {
  return ALL_TEMPLATES.filter(
    (t) => t.categorySlug === template.categorySlug && t.slug !== template.slug
  )
    .slice(0, limit)
    .map(toPublicTemplate);
}

/** Split full_description into intro paragraphs and closing paragraph (bullets rendered from features array). */
export function parseDescriptionParagraphs(fullDescription: string): {
  intro: string[];
  outro: string | null;
} {
  const blocks = fullDescription
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const intro: string[] = [];
  let sawBullets = false;
  const afterBullets: string[] = [];

  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim());
    const isBulletBlock = lines.every((l) => l.startsWith("- "));
    const isFeatureHeading =
      lines.length === 1 &&
      lines[0].length <= 45 &&
      /^(key\s+features|features|included\s+features|highlights)/i.test(lines[0]);

    if (isBulletBlock || isFeatureHeading) {
      sawBullets = true;
      continue;
    }

    if (sawBullets) {
      afterBullets.push(block);
    } else {
      intro.push(block);
    }
  }

  return {
    intro,
    outro: afterBullets.length > 0 ? afterBullets.join("\n\n") : null,
  };
}
