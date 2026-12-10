"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Recolours a garment photo in the browser.
 *
 * The whole garment is recoloured except the hanger strip at the top. Cloth is recoloured by
 * luminance transfer in linear light: the chosen colour is scaled by how bright each pixel is relative
 * to the cloth's median brightness. This keeps folds, weave and pattern exactly, and never mixes the
 * original hue into the new one.
 */

type Source = { width: number; height: number; rgba: Uint8ClampedArray; mask: Uint8ClampedArray; lum: Float32Array; refLum: number };

const MAX_SIDE = 1000;
const cache = new Map<string, Promise<Source>>();

const toLinear = new Float32Array(256).map((_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});

function toSrgb(v: number) {
  const c = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, c)) * 255);
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function pixels(img: HTMLImageElement, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height).data;
}

function loadSource(src: string): Promise<Source> {
  let entry = cache.get(src);
  if (!entry) {
    entry = loadImage(src).then((img) => {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const width = Math.round(img.naturalWidth * scale);
      const height = Math.round(img.naturalHeight * scale);
      const rgba = pixels(img, width, height);
      const mask = garmentMask(rgba, width, height);
      const lum = new Float32Array(width * height);
      const hist = new Float64Array(512);
      let total = 0;
      for (let p = 0, i = 0; p < lum.length; p++, i += 4) {
        const y = 0.2126 * toLinear[rgba[i]] + 0.7152 * toLinear[rgba[i + 1]] + 0.0722 * toLinear[rgba[i + 2]];
        lum[p] = y;
        const w = mask[i] / 255;
        if (w > 0.5) {
          hist[Math.min(511, Math.floor(Math.sqrt(y) * 512))] += w;
          total += w;
        }
      }
      // weighted median brightness of the cloth (sqrt-binned for precision in the darks)
      let acc = 0;
      let bin = 0;
      for (; bin < 512; bin++) if ((acc += hist[bin]) >= total / 2) break;
      const refLum = Math.max(1e-4, ((bin + 0.5) / 512) ** 2);
      return { width, height, rgba, mask, lum, refLum };
    });
    entry.catch(() => cache.delete(src));
    cache.set(src, entry);
  }
  return entry;
}

/** Whole garment, minus the hanger strip at the top (hook; for trousers also the bar and clips). */
function garmentMask(rgba: Uint8ClampedArray, width: number, height: number) {
  const rowWidth = new Int32Array(height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (rgba[(y * width + x) * 4 + 3] > 200) rowWidth[y]++;
  const max = Math.max(...rowWidth);
  const firstRow = (from: number, test: (w: number) => boolean) => {
    for (let y = from; y < height; y++) if (test(rowWidth[y])) return y;
    return from;
  };
  // Trouser hangers have a wide bar near the top, then a narrow gap (clips) before the waistband.
  const bar = firstRow(0, (w) => w > 0.6 * max);
  const isTrouserHanger = bar < height * 0.2;
  let top: number;
  if (isTrouserHanger) {
    const gap = firstRow(bar, (w) => w < 0.3 * max);
    top = firstRow(gap, (w) => w > 0.6 * max) + Math.round(height * 0.004);
  } else {
    top = firstRow(0, (w) => w > 0.05 * max);
  }
  const feather = Math.max(2, Math.round(height * 0.004));
  const mask = new Uint8ClampedArray(rgba.length);
  for (let y = top; y < height; y++) {
    const ramp = Math.min(1, (y - top + 1) / feather);
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      mask[i] = rgba[i + 3] * ramp;
    }
  }
  return mask;
}

function hexToLinear(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [toLinear[(n >> 16) & 255], toLinear[(n >> 8) & 255], toLinear[n & 255]];
}

function paint(canvas: HTMLCanvasElement, s: Source, color: string) {
  const [tr, tg, tb] = hexToLinear(color);
  const out = new ImageData(s.width, s.height);
  const d = out.data;
  const { rgba, mask, lum, refLum } = s;
  // Lifting dark cloth to a light colour amplifies grain and blows out highlights: flatten the shading curve then.
  const lift = (0.2126 * tr + 0.7152 * tg + 0.0722 * tb) / refLum;
  const gamma = lift > 1 ? 1 / (1 + 0.25 * Math.log(lift)) : 1;
  for (let p = 0, i = 0; p < lum.length; p++, i += 4) {
    const w = mask[i] / 255;
    d[i + 3] = rgba[i + 3];
    if (w === 0) {
      d[i] = rgba[i];
      d[i + 1] = rgba[i + 1];
      d[i + 2] = rgba[i + 2];
      continue;
    }
    const k = gamma === 1 ? lum[p] / refLum : (lum[p] / refLum) ** gamma;
    let r = tr * k;
    let g = tg * k;
    let b = tb * k;
    const peak = Math.max(r, g, b);
    if (peak > 1) {
      // highlight would clip: roll off toward white instead of shifting hue
      const t = (peak - 1) / peak;
      r = (r / peak) * (1 - t) + t;
      g = (g / peak) * (1 - t) + t;
      b = (b / peak) * (1 - t) + t;
    }
    if (w === 1) {
      d[i] = toSrgb(r);
      d[i + 1] = toSrgb(g);
      d[i + 2] = toSrgb(b);
    } else {
      // feathered mask edge: blend in linear light so seams stay invisible
      d[i] = toSrgb(toLinear[rgba[i]] * (1 - w) + r * w);
      d[i + 1] = toSrgb(toLinear[rgba[i + 1]] * (1 - w) + g * w);
      d[i + 2] = toSrgb(toLinear[rgba[i + 2]] * (1 - w) + b * w);
    }
  }
  canvas.width = s.width;
  canvas.height = s.height;
  canvas.getContext("2d")!.putImageData(out, 0, 0);
}

export default function GarmentImage({ src, color, alt = "", className = "", style, onPainted }: {
  src: string;
  color?: string | null;
  alt?: string;
  className?: string;
  style?: CSSProperties;
  /** Called once the recoloured garment has been drawn. */
  onPainted?: () => void;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const painted = useRef(onPainted);
  useEffect(() => {
    painted.current = onPainted;
  });

  useEffect(() => {
    let live = true;
    if (!color) return;
    loadSource(src)
      .then((s) => {
        if (live && ref.current) {
          paint(ref.current, s, color);
          painted.current?.();
        }
      })
      .catch(() => {
        if (live) painted.current?.();
      });
    return () => {
      live = false;
    };
  }, [src, color]);

  return <canvas ref={ref} role="img" aria-label={alt || undefined} className={`absolute inset-0 h-full w-full ${className}`} style={style} />;
}

/**
 * A garment photo, optionally recoloured, with a spinner over it until the image is ready.
 * Changing `src` or `color` shows the spinner again until the new version is drawn.
 */
export function GarmentPhoto({ src, color, alt = "", sizes, className = "", style }: {
  src: string;
  color?: string | null;
  alt?: string;
  sizes: string;
  className?: string;
  style?: CSSProperties;
}) {
  const key = `${src}|${color ?? ""}`;
  const [readyKey, setReadyKey] = useState<string | null>(null);
  const loading = readyKey !== key;
  const done = () => setReadyKey(key);

  return (
    <>
      {color ? (
        <GarmentImage src={src} color={color} alt={alt} className={className} style={style} onPainted={done} />
      ) : (
        <Image src={src} alt={alt} fill sizes={sizes} className={className} style={style} onLoad={done} onError={done} />
      )}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-300 ${loading ? "opacity-100" : "opacity-0"}`}
      >
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#1E1E1E]/15 border-t-[#1E1E1E]/70" />
      </span>
    </>
  );
}
