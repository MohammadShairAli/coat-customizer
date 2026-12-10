import type { Metadata } from "next";
import ShopTheLook from "./look/shop-the-look";

export const metadata: Metadata = {
  title: { absolute: "Suitique | Shop the Look — Tailored Jackets, Shirts & Trousers" },
  description: "Shop complete tailored looks from Suitique: jacket, shirt, and trousers in one bundle, each in your choice of colour.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return <ShopTheLook />;
}
