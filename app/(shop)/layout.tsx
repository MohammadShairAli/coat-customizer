import type { ReactNode } from "react";
import { ShopProvider } from "../look/shop";

// Shared by the suit view (/) and the category pages: the bag, wishlist, chosen colours and sizes
// live here, so they carry over when moving between them.
export default function ShopLayout({ children }: { children: ReactNode }) {
  return <ShopProvider>{children}</ShopProvider>;
}
