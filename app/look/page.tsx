import type { Metadata } from "next";
import ShopTheLook from "./shop-the-look";

export const metadata: Metadata = {
  title: "Shop the Look — Tailored to Form",
  description: "Shop complete tailored looks: jacket, shirt, and trousers in one bundle.",
};

export default function LookPage() {
  return <ShopTheLook />;
}
