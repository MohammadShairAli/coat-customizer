"use client";

import Image from "next/image";
import { useEffect } from "react";
import ColorPicker from "./color-picker";
import { GarmentPhoto } from "./garment-image";
import { LOOKS, SIZES, euro } from "./looks";
import { Icon, Svg, useShop } from "./shop";

/** The default view: a complete suit on the mannequin, with its three pieces on the hanger rail. */
export default function SuitView() {
  const {
    lookIndex, dir, selectedId, setSelectedId, stepLook, openLook,
    colors, sizeOf, setSize, resetPieces, wish, toggleWish, add, notify, overlayOpen,
  } = useShop();

  const n = LOOKS.length;
  const look = LOOKS[lookIndex];
  const prev = LOOKS[(lookIndex - 1 + n) % n];
  const next = LOOKS[(lookIndex + 1) % n];
  const total = look.products.reduce((s, piece) => s + piece.price, 0);
  const selected = look.products.find((piece) => piece.id === selectedId) ?? look.products[0];
  // The detail panel stays mounted across selections: only its values and image change.
  const p = selected;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen) return;
      if (e.key === "ArrowLeft") stepLook(-1);
      if (e.key === "ArrowRight") stepLook(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <main className="shop-fade flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      {/* Left stage */}
      <section className="relative flex shrink-0 items-end justify-center overflow-hidden pt-4 pb-2 md:pb-10 lg:min-h-[70vh] lg:w-[60%] lg:p-0">
        <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none text-[18vw] font-semibold uppercase leading-none tracking-tighter text-[#1E1E1E]/[0.03] lg:text-[12vw]">
          {look.name.split(" ")[0]}
        </span>

        <button aria-label={`Previous look: ${prev.name}`} onClick={() => stepLook(-1)} className="group absolute bottom-[14%] left-[-3%] flex h-[62%] w-[26%] items-end justify-center md:bottom-[9%] md:left-[2%] md:h-[44%] md:w-[18%]">
          <Image src={prev.hero} alt="" fill sizes="(min-width:768px) 18vw, 26vw" className="object-contain object-bottom opacity-55 transition duration-300 [filter:drop-shadow(0_16px_16px_rgba(30,30,30,.12))] group-hover:scale-[1.03] group-hover:opacity-75" />
        </button>
        <button aria-label={`Next look: ${next.name}`} onClick={() => stepLook(1)} className="group absolute bottom-[14%] right-[-3%] flex h-[62%] w-[26%] items-end justify-center md:bottom-[9%] md:right-[2%] md:h-[44%] md:w-[18%]">
          <Image src={next.hero} alt="" fill sizes="(min-width:768px) 18vw, 26vw" className="object-contain object-bottom opacity-55 transition duration-300 [filter:drop-shadow(0_16px_16px_rgba(30,30,30,.12))] group-hover:scale-[1.03] group-hover:opacity-75" />
        </button>

        <div className="relative z-10 mb-[6%] h-[50vh] max-h-[860px] w-[56%] lg:h-[78vh] lg:w-[56%]" style={{ ["--dir" as string]: dir }}>
          {LOOKS.map((l, i) => (
            <div key={l.id} aria-hidden={i !== lookIndex} className={`look-layer hero-turn group absolute inset-0 cursor-[ew-resize] ${i === lookIndex ? "is-active" : ""}`}>
              <div className="hero-front absolute inset-0 [filter:drop-shadow(0_30px_25px_rgba(30,30,30,.18))]">
                <Image src={l.hero} alt={`${l.name} front view`} fill priority={i === lookIndex} sizes="(min-width:1024px) 34vw, 80vw" className="object-contain object-bottom" />
              </div>
              <div className="hero-back absolute inset-0 opacity-0 [filter:drop-shadow(0_30px_25px_rgba(30,30,30,.18))]">
                <Image src={l.heroBack} alt={`${l.name} rear view`} fill sizes="(min-width:1024px) 34vw, 80vw" className="object-contain object-bottom" />
              </div>
              <span className="pointer-events-none absolute bottom-6 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1E1E1E]/85 px-3 py-1.5 text-[9px] uppercase tracking-[0.18em] text-white opacity-0 backdrop-blur transition group-hover:opacity-100">Rear view</span>
            </div>
          ))}
          <div className="absolute -bottom-4 left-1/2 h-6 w-1/2 -translate-x-1/2 rounded-[50%] bg-black/15 blur-xl" />
        </div>

        <button aria-label="Previous look" onClick={() => stepLook(-1)} className="absolute left-5 top-1/2 z-20 hidden h-11 w-11 md:grid -translate-y-1/2 place-items-center rounded-full border border-[#E5E2DC] bg-white/80 shadow-sm backdrop-blur hover:bg-white">
          <Svg d={Icon.left} className="h-4 w-4" />
        </button>
        <button aria-label="Next look" onClick={() => stepLook(1)} className="absolute right-5 top-1/2 z-20 hidden h-11 w-11 md:grid -translate-y-1/2 place-items-center rounded-full border border-[#E5E2DC] bg-white/80 shadow-sm backdrop-blur hover:bg-white">
          <Svg d={Icon.right} className="h-4 w-4" />
        </button>

        <div className="absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 md:flex items-center gap-3 whitespace-nowrap text-[11px] uppercase tracking-[0.2em] text-[#6b6862]">
          <span>{String(lookIndex + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
          <span className="flex gap-1.5">
            {LOOKS.map((l, i) => (
              <button key={l.id} aria-label={`Go to ${l.name}`} onClick={() => openLook(i)} className={`h-1 rounded-full transition-all ${i === lookIndex ? "w-6 bg-[#1E1E1E]" : "w-2 bg-[#1E1E1E]/25"}`} />
            ))}
          </span>
          <span>{look.name}</span>
        </div>
      </section>

      {/* Right stage */}
      <section className="flex min-h-0 flex-col border-t border-[#E5E2DC] lg:w-[40%] lg:overflow-hidden lg:border-l lg:border-t-0">
        {/* Mobile: look title with arrows, then the three pieces side by side */}
        <div className="flex items-end justify-between px-4 pb-3 pt-4 md:hidden">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#8a8680]">Look {String(lookIndex + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</p>
            <h1 className="mt-0.5 text-lg font-medium">{look.name}</h1>
          </div>
          <div className="flex gap-2">
            <button aria-label="Previous look" onClick={() => stepLook(-1)} className="grid h-10 w-10 place-items-center rounded-full border border-[#E5E2DC] bg-white active:scale-95">
              <Svg d={Icon.left} className="h-4 w-4" />
            </button>
            <button aria-label="Next look" onClick={() => stepLook(1)} className="grid h-10 w-10 place-items-center rounded-full border border-[#E5E2DC] bg-white active:scale-95">
              <Svg d={Icon.right} className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2.5 px-4 pb-4 md:hidden">
          {look.products.map((piece) => (
            <div key={piece.id} className="flex min-w-0 flex-col">
              <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-[#EFECE6]">
                <GarmentPhoto src={piece.image} color={colors[piece.id]} alt={piece.name} sizes="33vw" className="object-contain p-1.5" />
                <button aria-label={wish.has(piece.id) ? "Remove from wishlist" : "Add to wishlist"} onClick={() => toggleWish(piece.id)} className={`absolute right-1 top-1 grid h-8 w-8 place-items-center ${wish.has(piece.id) ? "text-[#b85d3b]" : "text-[#8a8680]"}`}>
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill={wish.has(piece.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5}>{Icon.heart}</svg>
                </button>
              </div>
              <h2 className="mt-2 line-clamp-2 text-[12px] font-medium leading-tight">{piece.name}</h2>
              <p className="mt-1 text-[12px]">{euro(piece.price)}</p>
              <div className="mt-2 grid grid-cols-2 gap-1" role="radiogroup" aria-label={`${piece.name} size`}>
                {SIZES.map((s) => (
                  <button key={s} role="radio" aria-checked={sizeOf(piece) === s} onClick={() => setSize(piece.id, s)}
                    className={`h-8 border text-[11px] transition ${sizeOf(piece) === s ? "border-[#1E1E1E] bg-[#1E1E1E] text-white" : "border-[#E5E2DC] bg-white"}`}>
                    {s}
                  </button>
                ))}
              </div>
              <button onClick={(event) => add([piece], event.currentTarget.getBoundingClientRect())} className="mt-1.5 h-9 bg-[#1E1E1E] text-[10px] uppercase tracking-[0.2em] text-white active:scale-[.98]">Add</button>
            </div>
          ))}
        </div>

        <div className="hidden px-6 pb-4 pt-8 md:block md:px-10">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#8a8680]">In this look</p>
          <h1 className="mt-1 text-sm font-medium uppercase tracking-[0.18em]">Three pieces · Worn by him</h1>
        </div>

        <div className="relative mx-6 hidden h-48 shrink-0 border-y md:block border-[#E5E2DC] md:mx-10">
          <div className="absolute left-2 right-2 top-5 h-1 rounded-full bg-[#9A948A] shadow-[0_2px_5px_rgba(30,30,30,.18)]" aria-hidden />
          {LOOKS.map((l, li) => (
          <div key={`rail-${l.id}`} aria-hidden={li !== lookIndex} className={`look-layer absolute inset-x-0 bottom-2 top-4 grid grid-cols-3 gap-2 ${li === lookIndex ? "is-active" : ""}`}>
            {l.products.map((product, railIndex) => (
              <button
                key={`rail-${product.id}`}
                type="button"
                tabIndex={li === lookIndex ? 0 : -1}
                onClick={() => setSelectedId(product.id)}
                aria-label={`Show ${product.name}`}
                aria-pressed={selected.id === product.id}
                className={`group relative rounded-sm outline-none transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1E1E]`}
              >
                <span aria-hidden className={`absolute -bottom-1 left-1/2 h-0.5 -translate-x-1/2 rounded-full bg-[#1E1E1E] transition-all duration-300 ${li === lookIndex && selected.id === product.id ? "w-8" : "w-0"}`} />
                <GarmentPhoto
                  src={product.image}
                  color={colors[product.id]}
                  sizes="(min-width: 1024px) 13vw, 30vw"
                  className="hanger-sway object-contain object-top px-1 pt-1 [filter:drop-shadow(0_10px_10px_rgba(30,30,30,.12))]"
                  style={{ animationDelay: `${railIndex * -0.9}s` }}
                />
              </button>
            ))}
          </div>
          ))}
        </div>

        <div className="hidden min-h-0 flex-1 px-6 md:block md:px-10">
          <div className="flex gap-5 py-6">
            <div className="relative h-40 w-28 shrink-0 overflow-hidden rounded-sm bg-[#EFECE6]">
              <GarmentPhoto src={p.image} color={colors[p.id]} alt={p.name} sizes="112px" className="object-contain p-1.5" />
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
              <ColorPicker product={p} />
              <div className="mt-auto flex items-center gap-2 pt-3">
                <div className="flex gap-1" role="radiogroup" aria-label="Size">
                  {SIZES.map((s) => (
                    <button key={s} role="radio" aria-checked={sizeOf(p) === s} onClick={() => setSize(p.id, s)}
                      className={`h-7 min-w-8 border px-1.5 text-[11px] transition ${sizeOf(p) === s ? "border-[#1E1E1E] bg-[#1E1E1E] text-white" : "border-[#E5E2DC] hover:border-[#1E1E1E]"}`}>
                      {s}
                    </button>
                  ))}
                </div>
                <button onClick={(event) => add([p], event.currentTarget.getBoundingClientRect())} className="ml-auto h-7 flex-1 bg-[#1E1E1E] text-[11px] uppercase tracking-[0.2em] text-white transition hover:bg-black active:scale-[.98]">Add</button>
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-[#F7F5F0] px-6 py-5 md:px-10">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                resetPieces(look.products.map((piece) => piece.id));
                notify("Look reset to original colours and sizes");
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
  );
}
