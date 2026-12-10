"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import SuitiqueLogo from "../suitique-logo";
import { NAV } from "./categories";
import { GarmentPhoto } from "./garment-image";
import { LOOKS, PRODUCTS, euro, type Product, type Size } from "./looks";

type CartLine = { key: string; product: Product; size: Size; qty: number; lookId: string; color: string | null };
type FlyingItem = { id: number; image: string; x: number; y: number; dx: number; dy: number; mx: number; my: number };

export const Icon = {
  search: <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4.3-4.3" />,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  bag: <path d="M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  left: <path d="m15 5-7 7 7 7" />,
  right: <path d="m9 5 7 7-7 7" />,
};

export const GARMENT_COLORS = ["#1f2a44", "#2b2d31", "#4a5a3f", "#6e4a36", "#8c7a63", "#7b2d35", "#e9e4da", "#a9bcd0"];

// The suit view opens on this look, with its first piece (the Camel Twill Jacket) selected.
const DEFAULT_LOOK_INDEX = Math.max(0, LOOKS.findIndex((l) => l.id === "look-03"));
const LOOK_OF = new Map(PRODUCTS.map(({ product, look }) => [product.id, look.id]));

export function Svg({ d, className = "h-5 w-5" }: { d: ReactNode; className?: string }) {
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

type Shop = {
  /** Suit view: which look is on stage, the slide direction, and the selected piece. */
  lookIndex: number;
  dir: number;
  selectedId: string | null;
  setSelectedId: (id: string) => void;
  stepLook: (step: number) => void;
  /** Put a look on stage (optionally selecting one piece) and go to the suit view. */
  openLook: (lookIndex: number, productId?: string) => void;
  colors: Record<string, string>;
  setColor: (id: string, color: string | null) => void;
  sizeOf: (p: Product) => Size;
  setSize: (id: string, size: Size) => void;
  resetPieces: (ids: string[]) => void;
  wish: Set<string>;
  toggleWish: (id: string) => void;
  add: (items: Product[], origin?: DOMRect, size?: Size) => void;
  notify: (message: string) => void;
  /** True while the bag, menu or search is open (keyboard shortcuts pause). */
  overlayOpen: boolean;
};

const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop must be used inside <ShopProvider>");
  return shop;
}

/** Store and page chrome shared by the suit view and the category pages; it stays mounted between them. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [lookIndex, setLookIndex] = useState(DEFAULT_LOOK_INDEX);
  const [dir, setDir] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sizes, setSizes] = useState<Record<string, Size>>({});
  const [colors, setColors] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wish, setWish] = useState<Set<string>>(new Set());
  const [bagOpen, setBagOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [flying, setFlying] = useState<FlyingItem | null>(null);
  const [bagPulse, setBagPulse] = useState(false);
  const [q, setQ] = useState("");

  const n = LOOKS.length;
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const subtotal = cart.reduce((s, l) => s + l.qty * l.product.price, 0);
  const sizeOf = (p: Product): Size => sizes[p.id] ?? "M";

  const openLook = (index: number, productId?: string) => {
    setDir(index >= lookIndex ? 1 : -1);
    setLookIndex(index);
    setSelectedId(productId ?? null);
    if (pathname !== "/") router.push("/");
  };

  const setColor = (id: string, color: string | null) =>
    setColors((all) => {
      const next = { ...all };
      if (color) next[id] = color;
      else delete next[id];
      return next;
    });

  const without = <T,>(all: Record<string, T>, ids: Set<string>) => Object.fromEntries(Object.entries(all).filter(([id]) => !ids.has(id)));

  const pulseBag = () => {
    setBagPulse(true);
    window.setTimeout(() => setBagPulse(false), 420);
  };

  const add = (items: Product[], origin?: DOMRect, size?: Size) => {
    if (origin) {
      const x = origin.left + origin.width / 2;
      const y = origin.top + origin.height / 2;
      const dx = window.innerWidth - 74 - x;
      const dy = 40 - y;
      setFlying({ id: Date.now(), image: items[0].image, x, y, dx, dy, mx: dx * 0.48, my: dy * 0.28 - 70 });
      window.setTimeout(() => {
        setFlying(null);
        pulseBag();
      }, 680);
    } else {
      pulseBag();
    }
    if (size) setSizes((all) => ({ ...all, ...Object.fromEntries(items.map((p) => [p.id, size])) }));
    const sizeFor = (p: Product) => size ?? sizeOf(p);
    setCart((c) => {
      const out = [...c];
      for (const p of items) {
        const pieceSize = sizeFor(p);
        const color = colors[p.id] ?? null;
        const key = `${p.id}-${pieceSize}-${color ?? "original"}`;
        const i = out.findIndex((l) => l.key === key);
        if (i >= 0) out[i] = { ...out[i], qty: out[i].qty + 1 };
        else out.push({ key, product: p, size: pieceSize, qty: 1, lookId: LOOK_OF.get(p.id) ?? "", color });
      }
      return out;
    });
    setToast(items.length > 1 ? `Complete look added — ${items.length} pieces` : `${items[0].name} (${sizeFor(items[0])}) added to bag`);
  };

  const shop: Shop = {
    lookIndex,
    dir,
    selectedId,
    setSelectedId,
    stepLook: (step) => {
      setDir(step);
      setLookIndex((i) => (i + step + n) % n);
    },
    openLook,
    colors,
    setColor,
    sizeOf,
    setSize: (id, size) => setSizes((all) => ({ ...all, [id]: size })),
    resetPieces: (list) => {
      const ids = new Set(list);
      setColors((all) => without(all, ids));
      setSizes((all) => without(all, ids) as Record<string, Size>);
    },
    wish,
    toggleWish: (id) =>
      setWish((w) => {
        const s = new Set(w);
        if (s.has(id)) s.delete(id);
        else s.add(id);
        return s;
      }),
    add,
    notify: setToast,
    overlayOpen: bagOpen || menuOpen || searchOpen,
  };

  const setQty = (key: string, delta: number) =>
    setCart((c) => c.map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0));

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  // The shop is an app-like full-height layout: each view scrolls inside its own <main>.
  useEffect(() => {
    const html = document.documentElement.style.overflow;
    const body = document.body.style.overflow;
    const overscroll = document.body.style.overscrollBehavior;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    return () => {
      document.documentElement.style.overflow = html;
      document.body.style.overflow = body;
      document.body.style.overscrollBehavior = overscroll;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setBagOpen(false);
      setMenuOpen(false);
      setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const tabs = (className: string) =>
    NAV.map((item) => {
      const active = pathname === item.href;
      return (
        <Link
          key={item.href}
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={`${className} relative whitespace-nowrap py-1 text-[11px] uppercase tracking-[0.2em] transition ${active ? "text-[#1E1E1E]" : "text-[#8a8680] hover:text-[#1E1E1E]"}`}
        >
          {item.label}
          <span aria-hidden className={`absolute -bottom-0.5 left-0 h-px bg-[#1E1E1E] transition-all duration-300 ${active ? "w-full" : "w-0"}`} />
        </Link>
      );
    });

  const results = q ? PRODUCTS.filter(({ product }) => product.name.toLowerCase().includes(q.toLowerCase())) : [];

  return (
    <ShopContext.Provider value={shop}>
      <div className="flex h-dvh flex-col overflow-hidden bg-[#F7F5F0] font-[family-name:var(--font-geist-sans)] text-[#1E1E1E]">
        <header className="relative z-30 shrink-0 border-b border-[#E5E2DC] bg-[#F7F5F0]/90 backdrop-blur">
          <div className="relative flex h-16 items-center justify-between px-6 md:h-20 md:px-10">
            <Link href="/" aria-label="Suitique — home" className="text-base md:text-lg"><SuitiqueLogo /></Link>
            <nav aria-label="Shop categories" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 md:flex">{tabs("")}</nav>
            <div className="flex items-center gap-5">
              <button aria-label="Search" onClick={() => setSearchOpen((v) => !v)} className="hover:opacity-60"><Svg d={Icon.search} /></button>
              <button aria-label="Wishlist" className="relative hover:opacity-60"><Svg d={Icon.heart} /><Badge n={wish.size} /></button>
              <button aria-label="Shopping bag" onClick={() => setBagOpen(true)} className={`relative hover:opacity-60 ${bagPulse ? "bag-pop" : ""}`}><Svg d={Icon.bag} /><Badge n={count} /></button>
              <button aria-label="Menu" onClick={() => setMenuOpen(true)} className="hover:opacity-60"><Svg d={Icon.menu} /></button>
            </div>
          </div>
          <nav aria-label="Shop categories" className="flex gap-7 overflow-x-auto px-6 pb-3 md:hidden">{tabs("shrink-0")}</nav>
        </header>

        {searchOpen && (
          <div className="relative z-20 shrink-0 border-b border-[#E5E2DC] bg-[#F7F5F0] px-6 py-4 md:px-10">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jackets, shirts, trousers…" className="w-full border-b border-[#1E1E1E] bg-transparent py-2 text-sm outline-none" />
            {q && (
              <ul className="mt-3 max-h-64 space-y-1 overflow-y-auto text-sm">
                {results.length === 0 && <li className="text-[#8a8680]">No pieces match “{q}”.</li>}
                {results.map(({ product, look, lookIndex: li }) => (
                  <li key={product.id}>
                    <button className="hover:underline" onClick={() => { openLook(li, product.id); setSearchOpen(false); setQ(""); }}>
                      {product.name} <span className="text-[#8a8680]">— {look.name} look · {euro(product.price)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {children}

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

        <div aria-live="polite" className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transition-all duration-300 ${toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}>
          <div className="flex items-center gap-3 bg-[#1E1E1E] px-5 py-3 text-xs text-white shadow-xl">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[#1E1E1E]">✓</span>
            {toast}
            <button onClick={() => { setBagOpen(true); setToast(null); }} className="ml-2 underline underline-offset-2">View bag</button>
          </div>
        </div>

        <div onClick={() => { setBagOpen(false); setMenuOpen(false); }} className={`fixed inset-0 z-40 bg-black/30 transition-opacity ${bagOpen || menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} />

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
                  <GarmentPhoto src={l.product.image} color={l.color} sizes="72px" className="object-contain p-1" />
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

        <aside aria-label="Menu" className={`fixed left-0 top-0 z-50 h-full w-full max-w-xs overflow-y-auto bg-[#F7F5F0] p-6 shadow-2xl transition-transform duration-300 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="mb-10 flex justify-between"><span className="text-sm uppercase tracking-[0.2em]">Menu</span><button aria-label="Close menu" onClick={() => setMenuOpen(false)}><Svg d={Icon.close} /></button></div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.25em] text-[#8a8680]">Shop</p>
          <ul className="mb-10 space-y-3 text-lg">
            {NAV.map((item) => (
              <li key={item.href}><Link href={item.href} onClick={() => setMenuOpen(false)} className={pathname === item.href ? "underline underline-offset-4" : "hover:opacity-60"}>{item.label}</Link></li>
            ))}
          </ul>
          <p className="mb-3 text-[11px] uppercase tracking-[0.25em] text-[#8a8680]">Looks</p>
          <ul className="space-y-3 text-lg">
            {LOOKS.map((l, i) => (
              <li key={l.id}><button onClick={() => { openLook(i); setMenuOpen(false); }} className={pathname === "/" && i === lookIndex ? "underline underline-offset-4" : "hover:opacity-60"}>{l.name}</button></li>
            ))}
          </ul>
          <Link href="/customizer" className="mt-10 block text-sm text-[#8a8680] hover:text-[#1E1E1E]">3D Customizer →</Link>
        </aside>

        <style>{`
          .look-layer { opacity: 0; pointer-events: none; transform: translateX(calc(var(--dir, 1) * 40px)) scale(.98); transition: opacity .6s ease, transform .7s cubic-bezier(.2,.7,.2,1); }
          .look-layer.is-active { opacity: 1; pointer-events: auto; transform: none; }
          .hero-front, .hero-back { transition: opacity .5s ease, transform .75s cubic-bezier(.2,.7,.2,1); }
          .hero-back { transform: perspective(900px) rotateY(-8deg) scale(.985); }
          .hero-turn:hover .hero-front { opacity: 0; transform: perspective(900px) rotateY(8deg) scale(.985); }
          .hero-turn:hover .hero-back { opacity: 1; transform: perspective(900px) rotateY(0) scale(1); }
          .hanger-sway { transform-origin: 50% 4%; animation: hangerSway 5.2s ease-in-out infinite; transition: filter .25s ease; will-change: transform; }
          button:hover > .hanger-sway { animation-duration: 2.4s; }
          .shop-fade { animation: shopFade .45s ease both; }
          .cart-fly { animation: cartFly .7s cubic-bezier(.2,.75,.25,1) forwards; }
          .bag-pop { animation: bagPop .42s cubic-bezier(.2,.8,.2,1); }
          @keyframes hangerSway {
            0%, 100% { transform: perspective(700px) rotateZ(-4deg) rotateX(0deg) rotateY(-6deg); }
            25% { transform: perspective(700px) rotateZ(0deg) rotateX(9deg) rotateY(0deg); }
            50% { transform: perspective(700px) rotateZ(4deg) rotateX(0deg) rotateY(6deg); }
            75% { transform: perspective(700px) rotateZ(0deg) rotateX(-9deg) rotateY(0deg); }
          }
          @keyframes hangerSwaySoft { 0%, 100% { transform: rotateZ(-1.5deg); } 50% { transform: rotateZ(1.5deg); } }
          @keyframes shopFade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
          @keyframes cartFly {
            0% { opacity: 1; transform: translate(0, 0) scale(1) rotate(0); }
            45% { opacity: .95; transform: translate(var(--fly-mx), var(--fly-my)) scale(.72) rotate(8deg); }
            100% { opacity: .2; transform: translate(var(--fly-x), var(--fly-y)) scale(.12) rotate(18deg); }
          }
          @keyframes bagPop { 0%, 100% { transform: scale(1); } 45% { transform: scale(1.38) rotate(-8deg); } 70% { transform: scale(.92) rotate(4deg); } }
          @media (prefers-reduced-motion: reduce) {
            .cart-fly, .bag-pop, .shop-fade { animation: none; }
            .hanger-sway, button:hover > .hanger-sway { animation: hangerSwaySoft 7s ease-in-out infinite; }
            .hero-front, .hero-back, .look-layer { transition: none; }
          }
        `}</style>
      </div>
    </ShopContext.Provider>
  );
}
