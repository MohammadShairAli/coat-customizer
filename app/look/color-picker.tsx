"use client";

import { GARMENT_COLORS, useShop } from "./shop";
import type { Product } from "./looks";

/** Preset colour swatches, a custom colour picker and a reset to the photo's original colour. */
export default function ColorPicker({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { colors, setColor } = useShop();
  const current = colors[product.id];
  const dot = compact ? "h-4 w-4" : "h-5 w-5";

  return (
    <fieldset className={compact ? "" : "mt-3"}>
      <legend className={compact ? "sr-only" : "mb-1.5 text-[9px] uppercase tracking-[0.18em] text-[#77736c]"}>Colour</legend>
      <div className={`flex flex-wrap items-center ${compact ? "gap-1" : "gap-1.5"}`}>
        {GARMENT_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`${product.name} in ${color}`}
            aria-pressed={current === color}
            onClick={() => setColor(product.id, color)}
            className={`${dot} rounded-full border transition hover:scale-110 ${current === color ? "border-[#1E1E1E] ring-1 ring-[#1E1E1E] ring-offset-2 ring-offset-[#F7F5F0]" : "border-black/15"}`}
            style={{ backgroundColor: color }}
          />
        ))}
        <label className={`relative ${dot} cursor-pointer overflow-hidden rounded-full border border-black/20 bg-[conic-gradient(red,yellow,lime,aqua,blue,magenta,red)]`} aria-label={`Custom colour for ${product.name}`}>
          <input type="color" value={current ?? "#808080"} onChange={(event) => setColor(product.id, event.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
        {current && (
          <button type="button" onClick={() => setColor(product.id, null)} className="ml-1 text-[9px] uppercase tracking-[0.12em] text-[#77736c] underline underline-offset-2">Original</button>
        )}
      </div>
    </fieldset>
  );
}
