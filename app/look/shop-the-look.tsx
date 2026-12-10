"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import GarmentImage from "./garment-image";
import { LOOKS, SIZES, euro, type Product, type Size } from "./looks";

type CartLine = {
  key: string;
  product: Product;
  size: Size;
  qty: number;
  lookId: string;
  color: string | null;
};
type FlyingItem = { id: number; image: string; x: number; y: number; dx: number; dy: number; mx: number; my: number };

const Icon = {
  search: <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4.3-4.3" />,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  bag: <path d="M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  left: <path d="m15 5-7 7 7 7" />,
  right: <path d="m9 5 7 7-7 7" />,
};


const GARMENT_COLORS = ["#1f2a44", "#2b2d31", "#4a5a3f", "#6e4a36", "#8c7a63", "#7b2d35", "#e9e4da", "#a9bcd0"];

function Svg({ d, className = "h-5 w-5" }: { d: React.ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {d}
    </svg>
  );
}

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#1E1E1E] px-1 text-[9px] font-medium text-white">{n}</span>;
}

export default function ShopTheLook() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [sizes, setSizes] = useState<Record<string, Size>>({});
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wish, setWish] = useState<Set<string>>(new Set());
  const [bagOpen, setBagOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [flying, setFlying] = useState<FlyingItem | null>(null);
  const [bagPulse, setBagPulse] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [colors, setColors] = useState<Record<string, string>>({});
  const setColor = (id: string, color: string | null) =>
    setColors((all) => {
      const next = { ...all };
      if (color) next[id] = color;
      else delete next[id];
      return next;
    });

  const n = LOOKS.length;
  const look = LOOKS[index];
  const prev = LOOKS[(index - 1 + n) % n];
  const next = LOOKS[(index + 1) % n];
  const total = look.products.reduce((s, p) => s + p.price, 0);
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const subtotal = cart.reduce((s, l) => s + l.qty * l.product.price, 0);
  const sizeOf = (p: Product): Size => sizes[p.id] ?? "M";
  const selected = look.products.find((p) => p.id === selectedId) ?? look.products[0];

  const go = (step: number) => {
    setDir(step);
    setIndex((i) => (i + step + n) % n);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    const previousOverscroll = document.body.style.overscrollBehavior;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";

    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      document.body.style.overscrollBehavior = previousOverscroll;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setBagOpen(false); setMenuOpen(false); setSearchOpen(false); }
      if (bagOpen || menuOpen || searchOpen) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const add = (items: Product[], origin?: DOMRect) => {
    if (origin) {
      const x = origin.left + origin.width / 2;
      const y = origin.top + origin.height / 2;
      const dx = window.innerWidth - 74 - x;
      const dy = 40 - y;
      setFlying({
        id: Date.now(),
        image: items[0].image,
        x,
        y,
        dx,
        dy,
        mx: dx * 0.48,
        my: dy * 0.28 - 70,
      });
      window.setTimeout(() => {
        setFlying(null);
        setBagPulse(true);
        window.setTimeout(() => setBagPulse(false), 420);
      }, 680);
    } else {
      setBagPulse(true);
      window.setTimeout(() => setBagPulse(false), 420);
    }
    setCart((c) => {
      const out = [...c];
      for (const p of items) {
        const size = sizeOf(p);
        const color = colors[p.id] ?? null;
        const key = `${p.id}-${size}-${color ?? "original"}`;
        const i = out.findIndex((l) => l.key === key);
        if (i >= 0) out[i] = { ...out[i], qty: out[i].qty + 1 };
        else out.push({ key, product: p, size, qty: 1, lookId: look.id, color });
      }
      return out;
    });
    setToast(items.length > 1 ? `Complete look added — ${items.length} pieces` : `${items[0].name} (${sizeOf(items[0])}) added to bag`);
  };

  const setQty = (key: string, delta: number) =>
    setCart((c) => c.map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0));

  const toggleWish = (id: string) =>
    setWish((w) => {
      const s = new Set(w);
      if (s.has(id)) s.delete(id); else s.add(id);
      return s;
    });

  const results = useMemo(() => LOOKS.flatMap((l, li) => l.products.map((p) => ({ p, li }))), []);
  const [q, setQ] = useState("");

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#F7F5F0] font-[family-name:var(--font-geist-sans)] text-[#1E1E1E]">
      {/* Nav */}
      <header className="relative z-30 flex h-20 shrink-0 items-center justify-between border-b border-[#E5E2DC] bg-[#F7F5F0]/90 px-6 backdrop-blur md:px-10">
        <Link href="/look" className="text-lg font-medium tracking-tight md:text-xl">Tailored to Form</Link>
        <nav className="flex items-center gap-5">
          <button aria-label="Search" onClick={() => setSearchOpen((v) => !v)} className="hover:opacity-60"><Svg d={Icon.search} /></button>
          <button aria-label="Wishlist" className="relative hover:opacity-60"><Svg d={Icon.heart} /><Badge n={wish.size} /></button>
          <button aria-label="Shopping bag" onClick={() => setBagOpen(true)} className={`relative hover:opacity-60 ${bagPulse ? "bag-pop" : ""}`}><Svg d={Icon.bag} /><Badge n={count} /></button>
          <button aria-label="Menu" onClick={() => setMenuOpen(true)} className="hover:opacity-60"><Svg d={Icon.menu} /></button>
        </nav>
      </header>

      {searchOpen && (
        <div className="sticky top-20 z-20 border-b border-[#E5E2DC] bg-[#F7F5F0] px-6 py-4 md:px-10">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pieces…" className="w-full border-b border-[#1E1E1E] bg-transparent py-2 text-sm outline-none" />
          {q && (
            <ul className="mt-3 space-y-1 text-sm">
              {results.filter(({ p }) => p.name.toLowerCase().includes(q.toLowerCase())).map(({ p, li }) => (
                <li key={p.id}>
                  <button className="hover:underline" onClick={() => { setDir(li >= index ? 1 : -1); setIndex(li); setSearchOpen(false); setQ(""); }}>
                    {p.name} <span className="text-[#8a8680]">— {euro(p.price)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        {/* Left stage */}
        <section className="relative flex min-h-[70vh] items-end justify-center overflow-hidden lg:w-[60%]">
          <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none text-[18vw] font-semibold uppercase leading-none tracking-tighter text-[#1E1E1E]/[0.03] lg:text-[12vw]">
            {look.name.split(" ")[0]}
          </span>

          <button aria-label={`Previous look: ${prev.name}`} onClick={() => go(-1)} className="group absolute bottom-[9%] left-[2%] hidden h-[44%] w-[18%] items-end justify-center md:flex">
            <Image src={prev.hero} alt="" fill sizes="18vw" className="object-contain object-bottom opacity-55 transition duration-300 [filter:drop-shadow(0_16px_16px_rgba(30,30,30,.12))] group-hover:scale-[1.03] group-hover:opacity-75" />
          </button>
          <button aria-label={`Next look: ${next.name}`} onClick={() => go(1)} className="group absolute bottom-[9%] right-[2%] hidden h-[44%] w-[18%] items-end justify-center md:flex">
            <Image src={next.hero} alt="" fill sizes="18vw" className="object-contain object-bottom opacity-55 transition duration-300 [filter:drop-shadow(0_16px_16px_rgba(30,30,30,.12))] group-hover:scale-[1.03] group-hover:opacity-75" />
          </button>

          <div className="relative z-10 mb-[6%] h-[78vh] max-h-[860px] w-[56%]" style={{ ["--dir" as string]: dir }}>
            {LOOKS.map((l, i) => (
              <div key={l.id} aria-hidden={i !== index} className={`look-layer hero-turn group absolute inset-0 cursor-[ew-resize] ${i === index ? "is-active" : ""}`}>
                <div className="hero-front absolute inset-0 [filter:drop-shadow(0_30px_25px_rgba(30,30,30,.18))]">
                  <Image src={l.hero} alt={`${l.name} front view`} fill priority={i === index} sizes="(min-width:1024px) 34vw, 80vw" className="object-contain object-bottom" />
                </div>
                <div className="hero-back absolute inset-0 opacity-0 [filter:drop-shadow(0_30px_25px_rgba(30,30,30,.18))]">
                  <Image src={l.heroBack} alt={`${l.name} rear view`} fill sizes="(min-width:1024px) 34vw, 80vw" className="object-contain object-bottom" />
                </div>
                <span className="pointer-events-none absolute bottom-6 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1E1E1E]/85 px-3 py-1.5 text-[9px] uppercase tracking-[0.18em] text-white opacity-0 backdrop-blur transition group-hover:opacity-100">Rear view</span>
              </div>
            ))}
            <div className="absolute -bottom-4 left-1/2 h-6 w-1/2 -translate-x-1/2 rounded-[50%] bg-black/15 blur-xl" />
          </div>

          <button aria-label="Previous look" onClick={() => go(-1)} className="absolute left-5 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[#E5E2DC] bg-white/80 shadow-sm backdrop-blur hover:bg-white">
            <Svg d={Icon.left} className="h-4 w-4" />
          </button>
          <button aria-label="Next look" onClick={() => go(1)} className="absolute right-5 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[#E5E2DC] bg-white/80 shadow-sm backdrop-blur hover:bg-white">
            <Svg d={Icon.right} className="h-4 w-4" />
          </button>

          <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-[#6b6862]">
            <span>{String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
            <span className="flex gap-1.5">
              {LOOKS.map((l, i) => (
                <button key={l.id} aria-label={`Go to ${l.name}`} onClick={() => { setDir(i >= index ? 1 : -1); setIndex(i); }} className={`h-1 rounded-full transition-all ${i === index ? "w-6 bg-[#1E1E1E]" : "w-2 bg-[#1E1E1E]/25"}`} />
              ))}
            </span>
            <span>{look.name}</span>
          </div>
        </section>

        {/* Right stage */}
        <section className="flex min-h-0 flex-col border-t border-[#E5E2DC] lg:w-[40%] lg:overflow-hidden lg:border-l lg:border-t-0">
          <div className="px-6 pb-4 pt-8 md:px-10">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#8a8680]">In this look</p>
            <h1 className="mt-1 text-sm font-medium uppercase tracking-[0.18em]">Three pieces · Worn by him</h1>
          </div>

          <div className="relative mx-6 h-48 shrink-0 border-y border-[#E5E2DC] md:mx-10">
            <div className="absolute left-2 right-2 top-5 h-1 rounded-full bg-[#9A948A] shadow-[0_2px_5px_rgba(30,30,30,.18)]" aria-hidden />
            {LOOKS.map((l, li) => (
            <div key={`rail-${l.id}`} aria-hidden={li !== index} className={`look-layer absolute inset-x-0 bottom-2 top-4 grid grid-cols-3 gap-2 ${li === index ? "is-active" : ""}`}>
              {l.products.map((product, railIndex) => (
                <button
                  key={`rail-${product.id}`}
                  type="button"
                  tabIndex={li === index ? 0 : -1}
                  onClick={() => setSelectedId(product.id)}
                  aria-label={`Show ${product.name}`}
                  aria-pressed={selected.id === product.id}
                  className={`group relative rounded-sm outline-none transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1E1E]`}
                >
                  <span aria-hidden className={`absolute -bottom-1 left-1/2 h-0.5 -translate-x-1/2 rounded-full bg-[#1E1E1E] transition-all duration-300 ${li === index && selected.id === product.id ? "w-8" : "w-0"}`} />
                  {colors[product.id] ? (
                    <GarmentImage
                      src={product.image}
                      color={colors[product.id]}
                      className="hanger-sway object-contain object-top px-1 pt-1 [filter:drop-shadow(0_10px_10px_rgba(30,30,30,.12))]"
                      style={{ animationDelay: `${railIndex * -0.9}s` }}
                    />
                  ) : (
                    <Image
                      src={product.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 13vw, 30vw"
                      className="hanger-sway object-contain object-top px-1 pt-1 [filter:drop-shadow(0_10px_10px_rgba(30,30,30,.12))]"
                      style={{ animationDelay: `${railIndex * -0.9}s` }}
                    />
                  )}
                </button>
              ))}
            </div>
            ))}
          </div>

          <div className="min-h-0 flex-1 px-6 md:px-10">
            {[selected].map((p) => (
              <div key={p.id} className="look-fade flex gap-5 py-6">
                <div className="relative h-40 w-28 shrink-0 overflow-hidden rounded-sm bg-[#EFECE6]">
                  {colors[p.id] ? (
                    <GarmentImage src={p.image} color={colors[p.id]} alt={p.name} className="object-contain p-1.5" />
                  ) : (
                    <Image src={p.image} alt={p.name} fill sizes="96px" className="object-contain p-1.5" />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-medium">{p.name}</h2>
                      <p className="mt-0.5 text-xs text-[#8a8680]">{p.note}</p>
                    </div>
                    <button aria-label={wish.has(p.id) ? "Remove from wishlist" : "Add to wishlist"} onClick={() => toggleWish(p.id)} className={wish.has(p.id) ? "text-[#b85d3b]" : "text-[#8a8680] hover:text-[#1E1E1E]"}>
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill={wish.has(p.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5}>{Icon.heart}</svg>
                    </button>
                  </div>
                  <p className="mt-2 text-sm">{euro(p.price)}</p>
                  <fieldset className="mt-3">
                    <legend className="mb-1.5 text-[9px] uppercase tracking-[0.18em] text-[#77736c]">Colour</legend>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {GARMENT_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          aria-label={`${p.name} in ${color}`}
                          aria-pressed={colors[p.id] === color}
                          onClick={() => setColor(p.id, color)}
                          className={`h-5 w-5 rounded-full border transition hover:scale-110 ${colors[p.id] === color ? "border-[#1E1E1E] ring-1 ring-[#1E1E1E] ring-offset-2 ring-offset-[#F7F5F0]" : "border-black/15"}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                      <label className="relative h-5 w-5 cursor-pointer overflow-hidden rounded-full border border-black/20 bg-[conic-gradient(red,yellow,lime,aqua,blue,magenta,red)]" aria-label={`Custom colour for ${p.name}`}>
                        <input
                          type="color"
                          value={colors[p.id] ?? "#808080"}
                          onChange={(event) => setColor(p.id, event.target.value)}
                          className="absolute inset-0 cursor-pointer opacity-0"
                        />
                      </label>
                      {colors[p.id] && (
                        <button type="button" onClick={() => setColor(p.id, null)} className="ml-1 text-[9px] uppercase tracking-[0.12em] text-[#77736c] underline underline-offset-2">Original</button>
                      )}
                    </div>
                  </fieldset>
                  <div className="mt-auto flex items-center gap-2 pt-3">
                    <div className="flex gap-1" role="radiogroup" aria-label="Size">
                      {SIZES.map((s) => (
                        <button key={s} role="radio" aria-checked={sizeOf(p) === s} onClick={() => setSizes((m) => ({ ...m, [p.id]: s }))}
                          className={`h-7 min-w-8 border px-1.5 text-[11px] transition ${sizeOf(p) === s ? "border-[#1E1E1E] bg-[#1E1E1E] text-white" : "border-[#E5E2DC] hover:border-[#1E1E1E]"}`}>
                          {s}
                        </button>
                      ))}
                    </div>
                    <button onClick={(event) => add([p], event.currentTarget.getBoundingClientRect())} className="ml-auto h-7 flex-1 bg-[#1E1E1E] text-[11px] uppercase tracking-[0.2em] text-white transition hover:bg-black active:scale-[.98]">Add</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="sticky bottom-0 bg-[#F7F5F0] px-6 py-5 md:px-10">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const ids = new Set(look.products.map((p) => p.id));
                  setColors((all) => Object.fromEntries(Object.entries(all).filter(([id]) => !ids.has(id))));
                  setSizes((all) => Object.fromEntries(Object.entries(all).filter(([id]) => !ids.has(id))) as Record<string, Size>);
                  setToast("Look reset to original colours and sizes");
                }}
                className="h-14 shrink-0 border border-[#1E1E1E] px-5 text-xs uppercase tracking-[0.25em] transition hover:bg-[#1E1E1E] hover:text-white active:scale-[.99]"
              >
                Reset
              </button>
              <button onClick={(event) => add(look.products, event.currentTarget.getBoundingClientRect())} className="flex h-14 flex-1 items-center justify-between bg-[#1E1E1E] px-6 text-white transition hover:bg-black active:scale-[.99]">
                <span className="text-xs uppercase tracking-[0.25em]">Add all to cart</span>
                <span className="text-sm">{euro(total)}</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {flying && (
        <div
          key={flying.id}
          aria-hidden
          className="cart-fly pointer-events-none fixed z-[70] h-[72px] w-14 rounded-sm bg-white/90 p-1 shadow-xl"
          style={{
            left: flying.x - 28,
            top: flying.y - 36,
            ["--fly-x" as string]: `${flying.dx}px`,
            ["--fly-y" as string]: `${flying.dy}px`,
            ["--fly-mx" as string]: `${flying.mx}px`,
            ["--fly-my" as string]: `${flying.my}px`,
          }}
        >
          <Image src={flying.image} alt="" fill sizes="56px" className="object-contain p-1" />
        </div>
      )}

      {/* Toast */}
      <div aria-live="polite" className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transition-all duration-300 ${toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}>
        <div className="flex items-center gap-3 bg-[#1E1E1E] px-5 py-3 text-xs text-white shadow-xl">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[#1E1E1E]">✓</span>
          {toast}
          <button onClick={() => { setBagOpen(true); setToast(null); }} className="ml-2 underline underline-offset-2">View bag</button>
        </div>
      </div>

      {/* Overlay */}
      <div onClick={() => { setBagOpen(false); setMenuOpen(false); }} className={`fixed inset-0 z-40 bg-black/30 transition-opacity ${bagOpen || menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} />

      {/* Bag drawer */}
      <aside aria-label="Shopping bag" className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-[#F7F5F0] shadow-2xl transition-transform duration-300 ${bagOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex h-20 items-center justify-between border-b border-[#E5E2DC] px-6">
          <h2 className="text-sm uppercase tracking-[0.2em]">Bag ({count})</h2>
          <button aria-label="Close bag" onClick={() => setBagOpen(false)}><Svg d={Icon.close} /></button>
        </div>
        <ul className="flex-1 divide-y divide-[#E5E2DC] overflow-y-auto px-6">
          {cart.length === 0 && <li className="py-16 text-center text-sm text-[#8a8680]">Your bag is empty.</li>}
          {cart.map((l) => (
            <li key={l.key} className="flex gap-4 py-5">
              <div className="relative h-24 w-18 shrink-0 bg-[#EFECE6]">
                {l.color ? (
                  <GarmentImage src={l.product.image} color={l.color} className="object-contain p-1" />
                ) : (
                  <Image src={l.product.image} alt="" fill sizes="72px" className="object-contain p-1" />
                )}
              </div>
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-2 text-sm"><span>{l.product.name}</span><span>{euro(l.product.price * l.qty)}</span></div>
                <span className="mt-1 flex items-center gap-2 text-xs text-[#8a8680]">
                  Size {l.size}
                  {l.color && (
                    <>
                      <i className="h-2.5 w-2.5 rounded-full border border-black/10" style={{ backgroundColor: l.color }} /> {l.color}
                    </>
                  )}
                </span>
                <div className="mt-auto flex items-center gap-3">
                  <div className="flex items-center border border-[#E5E2DC]">
                    <button aria-label="Decrease quantity" onClick={() => setQty(l.key, -1)} className="h-7 w-7 hover:bg-[#EFECE6]">−</button>
                    <span className="w-6 text-center text-xs">{l.qty}</span>
                    <button aria-label="Increase quantity" onClick={() => setQty(l.key, 1)} className="h-7 w-7 hover:bg-[#EFECE6]">+</button>
                  </div>
                  <button onClick={() => setQty(l.key, -l.qty)} className="text-xs text-[#8a8680] underline underline-offset-2">Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="border-t border-[#E5E2DC] p-6">
          <div className="mb-4 flex justify-between text-sm"><span>Subtotal</span><span>{euro(subtotal)}</span></div>
          <button disabled={!cart.length} className="h-12 w-full bg-[#1E1E1E] text-xs uppercase tracking-[0.25em] text-white disabled:opacity-40">Checkout</button>
        </div>
      </aside>

      {/* Menu drawer */}
      <aside aria-label="Menu" className={`fixed left-0 top-0 z-50 h-full w-full max-w-xs bg-[#F7F5F0] p-6 shadow-2xl transition-transform duration-300 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-10 flex justify-between"><span className="text-sm uppercase tracking-[0.2em]">Menu</span><button aria-label="Close menu" onClick={() => setMenuOpen(false)}><Svg d={Icon.close} /></button></div>
        <p className="mb-3 text-[11px] uppercase tracking-[0.25em] text-[#8a8680]">Looks</p>
        <ul className="space-y-3 text-lg">
          {LOOKS.map((l, i) => (
            <li key={l.id}><button onClick={() => { setDir(i >= index ? 1 : -1); setIndex(i); setMenuOpen(false); }} className={i === index ? "underline underline-offset-4" : "hover:opacity-60"}>{l.name}</button></li>
          ))}
        </ul>
        <Link href="/" className="mt-10 block text-sm text-[#8a8680] hover:text-[#1E1E1E]">3D Customizer →</Link>
      </aside>

      <style>{`
        .look-enter { animation: lookIn .55s cubic-bezier(.2,.7,.2,1); }
        .look-layer { opacity: 0; pointer-events: none; transform: translateX(calc(var(--dir, 1) * 40px)) scale(.98); transition: opacity .6s ease, transform .7s cubic-bezier(.2,.7,.2,1); }
        .look-layer.is-active { opacity: 1; pointer-events: auto; transform: none; }
        .look-fade { animation: fadeIn .45s ease; }
        .hero-front, .hero-back { transition: opacity .5s ease, transform .75s cubic-bezier(.2,.7,.2,1); }
        .hero-back { transform: perspective(900px) rotateY(-8deg) scale(.985); }
        .hero-turn:hover .hero-front { opacity: 0; transform: perspective(900px) rotateY(8deg) scale(.985); }
        .hero-turn:hover .hero-back { opacity: 1; transform: perspective(900px) rotateY(0) scale(1); }
        .hanger-sway { transform-origin: 50% 6%; animation: hangerSway 4.8s ease-in-out infinite; transition: filter .25s ease; }
        button:hover > .hanger-sway { animation-duration: 1.4s; }
        .cart-fly { animation: cartFly .7s cubic-bezier(.2,.75,.25,1) forwards; }
        .bag-pop { animation: bagPop .42s cubic-bezier(.2,.8,.2,1); }
        @keyframes lookIn { from { opacity: 0; transform: translateX(calc(var(--dir) * 60px)) scale(.97); } to { opacity: 1; transform: none; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @keyframes hangerSway { 0%, 100% { transform: rotate(-1.25deg) translateX(-1px); } 50% { transform: rotate(1.25deg) translateX(1px); } }
        @keyframes cartFly {
          0% { opacity: 1; transform: translate(0, 0) scale(1) rotate(0); }
          45% { opacity: .95; transform: translate(var(--fly-mx), var(--fly-my)) scale(.72) rotate(8deg); }
          100% { opacity: .2; transform: translate(var(--fly-x), var(--fly-y)) scale(.12) rotate(18deg); }
        }
        @keyframes bagPop { 0%, 100% { transform: scale(1); } 45% { transform: scale(1.38) rotate(-8deg); } 70% { transform: scale(.92) rotate(4deg); } }
        @media (prefers-reduced-motion: reduce) {
          .hanger-sway, .cart-fly, .bag-pop { animation: none; }
          .hero-front, .hero-back, .look-layer { transition: none; }
        }
      `}</style>
    </div>
  );
}
