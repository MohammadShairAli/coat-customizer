import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, categoryBySlug } from "../../look/categories";
import CategoryView from "../../look/category-view";
import { PRODUCTS } from "../../look/looks";

const SITE_URL = "https://suite-customizer.blenspark.com";

// Only the known categories exist; any other path is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = categoryBySlug((await params).category);
  if (!category) return {};
  return {
    title: category.title,
    description: category.description,
    alternates: { canonical: `/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const category = categoryBySlug((await params).category);
  if (!category) notFound();

  const items = PRODUCTS.filter(({ product }) => product.kind === category.kind);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: category.label, item: `${SITE_URL}/${category.slug}` },
        ],
      },
      {
        "@type": "ItemList",
        name: `Suitique ${category.title}`,
        numberOfItems: items.length,
        itemListElement: items.map(({ product }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Product",
            name: product.name,
            description: product.note,
            image: `${SITE_URL}${product.image}`,
            brand: { "@type": "Brand", name: "Suitique" },
            offers: { "@type": "Offer", price: product.price, priceCurrency: "EUR", availability: "https://schema.org/InStock" },
          },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <CategoryView slug={category.slug} />
    </>
  );
}
