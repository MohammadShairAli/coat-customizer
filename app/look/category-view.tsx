"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categoryBySlug } from "./categories";
import ColorPicker from "./color-picker";
import { GarmentPhoto } from "./garment-image";
import { PRODUCTS, SIZES, euro, type CatalogItem } from "./looks";
import { Icon, Svg, useShop } from "./shop";

const SORTS = {
  featured: { label: "Featured", compare: () => 0 },
  "price-asc": { label: "Price: low to high", compare: (a: CatalogItem, b: CatalogItem) => a.product.price - b.product.price },
  "price-desc": { label: "Price: high to low", compare: (a: CatalogItem, b: CatalogItem) => b.product.price - a.product.price },
  name: { label: "Name: A–Z", compare: (a: CatalogItem, b: CatalogItem) => a.product.name.localeCompare(b.product.name) },
} as const;
type SortKey = keyof typeof SORTS;

export default function CategoryView({ slug }: { slug: string }) {
  const category = categoryBySlug(slug)!;
  const [sort, setSort] = useState<SortKey>("featured");
  const items = PRODUCTS.filter(({ product }) => product.kind === category.kind).sort(SORTS[sort].compare);

  return (
    <main key={slug} className="shop-fade min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-7xl px-6 pb-16 pt-8 md:px-10 md:pt-12">
        <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.2em] text-[#8a8680]">
          <Link href="/" className="hover:text-[#1E1E1E]">Home</Link>
          <span className="mx-2" aria-hidden>/</span>
          <span className="text-[#1E1E1E]" aria-current="page">{category.label}</span>
        </nav>

        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-medium tracking-tight md:text-4xl">{category.title}</h1>
            <p className="mt-2 max-w-xl text-sm text-[#6b6862]">{category.description}</p>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-y border-[#E5E2DC] py-3 text-xs">
          <span className="uppercase tracking-[0.18em] text-[#77736c]">{items.length} pieces</span>
          <SortMenu value={sort} onChange={setSort} />
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {items.map((item) => <ProductCard key={item.product.id} item={item} />)}
        </ul>

        <Link href="/" className="group mt-16 flex items-center justify-between border border-[#1E1E1E] px-6 py-5 transition hover:bg-[#1E1E1E] hover:text-white">
          <span>
            <span className="block text-[11px] uppercase tracking-[0.25em] text-[#8a8680] group-hover:text-white/60">Prefer it all together?</span>
            <span className="mt-1 block text-sm uppercase tracking-[0.18em]">Shop complete suits</span>
          </span>
          <Svg d={Icon.right} className="h-5 w-5 transition group-hover:translate-x-1" />
        </Link>
      </div>
    </main>
  );
}

function ProductCard({ item: { product, look, lookIndex } }: { item: CatalogItem }) {
  const { colors, wish, toggleWish, add, openLook } = useShop();
  const wished = wish.has(product.id);

  return (
    <li className="group flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#EFECE6]">
        <button type="button" onClick={() => openLook(lookIndex, product.id)} aria-label={`View ${product.name} in the ${look.name} look`} className="absolute inset-0">
          <GarmentPhoto
            src={product.image}
            color={colors[product.id]}
            alt={product.name}
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
            className="object-contain object-top p-[8%] transition duration-500 [filter:drop-shadow(0_12px_12px_rgba(30,30,30,.12))] group-hover:scale-[1.04]"
          />
        </button>
        <span className="pointer-events-none absolute left-3 top-3 max-w-[calc(100%-3.75rem)] truncate bg-[#F7F5F0]/85 px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-[#6b6862] backdrop-blur">
          {colors[product.id] ? "Custom colour" : look.name}
        </span>
        <button
          type="button"
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          onClick={() => toggleWish(product.id)}
          className={`absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-[#F7F5F0]/85 backdrop-blur transition ${wished ? "text-[#b85d3b]" : "text-[#6b6862] hover:text-[#1E1E1E]"}`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill={wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} aria-hidden>{Icon.heart}</svg>
        </button>
        {/* Quick add: always shown on touch screens, on hover or keyboard focus on larger ones. */}
        <div className="absolute inset-x-2 bottom-2 bg-[#F7F5F0]/92 p-2 backdrop-blur transition duration-300 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-within:translate-y-0 md:focus-within:opacity-100">
          <p className="mb-1.5 text-center text-[9px] uppercase tracking-[0.2em] text-[#77736c]">Quick add</p>
          <div className="grid grid-cols-4 gap-1">
            {SIZES.map((size) => (
              <button
                key={size}
                type="button"
                aria-label={`Add ${product.name} in size ${size} to bag`}
                onClick={(event) => add([product], event.currentTarget.getBoundingClientRect(), size)}
                className="h-7 border border-[#E5E2DC] bg-white/70 text-[11px] transition hover:border-[#1E1E1E] hover:bg-[#1E1E1E] hover:text-white"
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <h2 className="text-sm font-medium leading-snug">{product.name}</h2>
        <span className="shrink-0 text-sm">{euro(product.price)}</span>
      </div>
      <p className="mt-0.5 text-xs text-[#8a8680]">{product.note}</p>
      <div className="mt-3"><ColorPicker product={product} compact /></div>
      <button type="button" onClick={() => openLook(lookIndex, product.id)} className="mt-3 self-start whitespace-nowrap text-[10px] uppercase tracking-[0.12em] md:text-[11px] md:tracking-[0.18em] text-[#1E1E1E] underline decoration-[#1E1E1E]/30 underline-offset-4 transition hover:decoration-[#1E1E1E]">
        Complete the look →
      </button>
    </li>
  );
}

/** Themed sort dropdown: a listbox in place of the browser's native select. */
function SortMenu({ value, onChange }: { value: SortKey; onChange: (key: SortKey) => void }) {
  const [open, setOpen] = useState(false);
  const keys = Object.keys(SORTS) as SortKey[];
  const [active, setActive] = useState(keys.indexOf(value));
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const choose = (key: SortKey) => { onChange(key); setOpen(false); button.current?.focus(); };
  const openMenu = () => { setActive(keys.indexOf(value)); setOpen(true); };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % keys.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i - 1 + keys.length) % keys.length); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(keys.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(keys[active]); }
    else if (e.key === "Escape" || e.key === "Tab") { setOpen(false); if (e.key === "Escape") button.current?.focus(); }
  };

  return (
    <div ref={root} className="relative flex items-center gap-2">
      <span id="sort-label" className="uppercase tracking-[0.18em] text-[#77736c]">Sort</span>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby="sort-label sort-value"
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); openMenu(); } }}
        className={`flex h-8 items-center gap-2 border px-3 text-xs text-[#1E1E1E] transition ${open ? "border-[#1E1E1E] bg-white" : "border-[#E5E2DC] bg-white/60 hover:border-[#1E1E1E]"}`}
      >
        <span id="sort-value">{SORTS[value].label}</span>
        <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <ul
        ref={list}
        role="listbox"
        tabIndex={-1}
        aria-labelledby="sort-label"
        aria-activedescendant={open ? `sort-${keys[active]}` : undefined}
        onKeyDown={onListKey}
        className={`absolute right-0 top-full z-30 mt-2 min-w-52 origin-top-right border border-[#E5E2DC] bg-[#F7F5F0] py-1.5 shadow-[0_18px_40px_-12px_rgba(30,30,30,.25)] outline-none transition duration-200 ${open ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0"}`}
      >
        {keys.map((key, i) => (
          <li
            key={key}
            id={`sort-${key}`}
            role="option"
            aria-selected={key === value}
            onPointerEnter={() => setActive(i)}
            onClick={() => choose(key)}
            className={`flex cursor-pointer items-center justify-between gap-6 px-4 py-2.5 text-xs transition-colors ${i === active ? "bg-[#EFECE6]" : ""} ${key === value ? "font-medium text-[#1E1E1E]" : "text-[#6b6862]"}`}
          >
            {SORTS[key].label}
            {key === value && <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden><path d="m5 12 5 5 9-10" /></svg>}
          </li>
        ))}
      </ul>
    </div>
  );
}
