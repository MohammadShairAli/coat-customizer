"use client";

import { useEffect, useRef, useState } from "react";
import { GARMENT_COLORS, useShop } from "./shop";
import type { Product } from "./looks";

/** Tailoring shades offered in the custom colour panel. */
const FABRIC_SHADES = [
  "#1E1E1E", "#3A3A3C", "#5B5E63", "#8C8F94", "#C9C6BF", "#F2EEE6",
  "#1F2A44", "#2E4A6B", "#5A7BA0", "#3B4A3A", "#5E6B4E", "#8A8F6A",
  "#4A2C2A", "#6E3B2E", "#8B5A3C", "#A67B5B", "#C8A27C", "#E0CDB0",
  "#5C1F2B", "#8A2E3B", "#B85D3B", "#6B4E71", "#2F5D62", "#B89B5E",
];

const HEX = /^#[0-9a-f]{6}$/i;

function hueToHex(h: number) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    const v = 0.55 - 0.4 * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(v * 255).toString(16).padStart(2, "0");
  };
  return `#${f(5)}${f(3)}${f(1)}`;
}

/** Preset colour swatches, a custom colour panel and a reset to the photo's original colour. */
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
        <CustomColor product={product} dot={dot} current={current} onPick={(c) => setColor(product.id, c)} />
        {current && (
          <button type="button" onClick={() => setColor(product.id, null)} className="ml-1 text-[9px] uppercase tracking-[0.12em] text-[#77736c] underline underline-offset-2">Original</button>
        )}
      </div>
    </fieldset>
  );
}

function CustomColor({ product, dot, current, onPick }: { product: Product; dot: string; current: string | null | undefined; onPick: (c: string) => void }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ left: 0, top: 0, up: false });
  const [hex, setHex] = useState(current ?? "#808080");
  const [hue, setHue] = useState(210);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const isCustom = !!current && !GARMENT_COLORS.includes(current as (typeof GARMENT_COLORS)[number]);
  const W = 248;

  const place = () => {
    const r = button.current!.getBoundingClientRect();
    const up = r.bottom + 300 > window.innerHeight && r.top > 300;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - W / 2), window.innerWidth - W - 8);
    setPos({ left, top: up ? r.top - 8 : r.bottom + 8, up });
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    const close = () => setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  const pick = (c: string) => { setHex(c); onPick(c); };

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={`Custom colour for ${product.name}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => { if (!open) { place(); setHex(current ?? "#808080"); } setOpen(!open); }}
        className={`${dot} rounded-full border transition hover:scale-110 ${isCustom ? "border-[#1E1E1E] ring-1 ring-[#1E1E1E] ring-offset-2 ring-offset-[#F7F5F0]" : "border-black/20"} bg-[conic-gradient(#8A2E3B,#B89B5E,#5E6B4E,#2F5D62,#1F2A44,#6B4E71,#8A2E3B)]`}
        style={isCustom ? { background: current! } : undefined}
      />
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label={`Custom colour for ${product.name}`}
          className="fixed z-50 border border-[#E5E2DC] bg-[#F7F5F0] p-4 shadow-[0_18px_40px_-12px_rgba(30,30,30,.3)]"
          style={{ left: pos.left, top: pos.top, width: W, transform: pos.up ? "translateY(-100%)" : undefined }}
        >
          <p className="text-[9px] uppercase tracking-[0.2em] text-[#77736c]">Custom colour</p>
          <div className="mt-3 grid grid-cols-6 gap-1.5">
            {FABRIC_SHADES.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                onClick={() => pick(c)}
                className={`aspect-square rounded-full border transition hover:scale-110 ${hex.toLowerCase() === c.toLowerCase() ? "border-[#1E1E1E] ring-1 ring-[#1E1E1E] ring-offset-2 ring-offset-[#F7F5F0]" : "border-black/10"}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <label className="mt-4 block text-[9px] uppercase tracking-[0.2em] text-[#77736c]">
            Hue
            <input
              type="range" min={0} max={359} value={hue}
              onChange={(e) => { const h = +e.target.value; setHue(h); pick(hueToHex(h)); }}
              className="hue-range mt-2 block h-2 w-full cursor-pointer appearance-none rounded-full bg-[linear-gradient(90deg,#8c2626,#8c8c26,#268c26,#268c8c,#26268c,#8c268c,#8c2626)]"
            />
          </label>
          <div className="mt-4 flex items-center gap-2">
            <span className="h-8 w-8 shrink-0 rounded-full border border-black/15" style={{ backgroundColor: HEX.test(hex) ? hex : "transparent" }} />
            <input
              aria-label="Hex colour"
              value={hex}
              maxLength={7}
              onChange={(e) => { const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`; setHex(v); if (HEX.test(v)) onPick(v); }}
              className="h-8 min-w-0 flex-1 border border-[#E5E2DC] bg-white px-2 font-mono text-xs uppercase outline-none focus:border-[#1E1E1E]"
            />
            <button type="button" onClick={() => setOpen(false)} className="h-8 bg-[#1E1E1E] px-3 text-[10px] uppercase tracking-[0.2em] text-white hover:bg-black">Done</button>
          </div>
        </div>
      )}
    </>
  );
}
