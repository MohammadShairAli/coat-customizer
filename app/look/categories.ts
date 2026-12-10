import type { Kind } from "./looks";

export type Category = {
  slug: string;
  kind: Kind;
  label: string;
  title: string;
  description: string;
};

export const CATEGORIES: Category[] = [
  {
    slug: "jackets",
    kind: "jacket",
    label: "Jackets",
    title: "Tailored Jackets",
    description: "Sport coats and blazers in twill, corduroy, linen, pinstripe and check. Pick any colour, then complete the look.",
  },
  {
    slug: "shirts",
    kind: "shirt",
    label: "Shirts",
    title: "Shirts",
    description: "Poplin, oxford and brushed-cotton shirts cut to sit cleanly under a jacket.",
  },
  {
    slug: "trousers",
    kind: "trouser",
    label: "Trousers",
    title: "Trousers",
    description: "Pressed, pleated and flannel trousers that pair with every jacket in the collection.",
  },
];

/** Header navigation: the full suit view first, then each category. */
export const NAV = [{ href: "/", label: "Suits" }, ...CATEGORIES.map((c) => ({ href: `/${c.slug}`, label: c.label }))];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
