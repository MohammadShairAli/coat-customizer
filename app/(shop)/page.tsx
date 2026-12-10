import type { Metadata } from "next";
import SuitView from "../look/suit-view";

export const metadata: Metadata = {
  title: { absolute: "Suitique | Shop the Look — Tailored Suits, Jackets, Shirts & Trousers" },
  description: "Shop complete tailored suits from Suitique: jacket, shirt, and trousers in one bundle, each in your choice of colour. Or shop every piece by category.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return <SuitView />;
}
