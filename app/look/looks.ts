export const SIZES = ["S", "M", "L", "XL"] as const;
export type Size = (typeof SIZES)[number];

export type Kind = "jacket" | "shirt" | "trouser";
export type Product = { id: string; kind: Kind; name: string; note: string; price: number; image: string };
export type Look = { id: string; name: string; hero: string; heroBack: string; products: Product[] };

export const LOOKS: Look[] = [
  {
    id: "look-01",
    name: "Charcoal Pinstripe",
    hero: "/assets/look-01/hero-mannequin-transparent.png",
    heroBack: "/assets/look-01/hero-back.png",
    products: [
      { id: "l1-jacket", kind: "jacket", name: "Charcoal Pinstripe Jacket", note: "Notch lapel, two-button, flap pockets.", price: 450, image: "/assets/look-01/jacket.png" },
      { id: "l1-shirt", kind: "shirt", name: "Classic White Shirt", note: "Crisp white poplin with a structured point collar.", price: 120, image: "/assets/look-01/shirt.png" },
      { id: "l1-trouser", kind: "trouser", name: "Tailored Charcoal Trouser", note: "Slim fit, pressed crease, matching cloth.", price: 180, image: "/assets/look-01/trouser.png" },
    ],
  },
  {
    id: "look-02",
    name: "Sage Corduroy",
    hero: "/assets/look-02/hero-mannequin.png",
    heroBack: "/assets/look-02/hero-back.png",
    products: [
      { id: "l2-jacket", kind: "jacket", name: "Sage Corduroy Jacket", note: "Soft-shouldered, fine-wale cord.", price: 420, image: "/assets/look-02/jacket.png" },
      { id: "l2-shirt", kind: "shirt", name: "Blue Oxford Shirt", note: "Soft blue oxford with a button-down collar.", price: 110, image: "/assets/look-02/shirt.png" },
      { id: "l2-trouser", kind: "trouser", name: "Stone Pleated Trouser", note: "Single pleat, relaxed taper.", price: 170, image: "/assets/look-02/trouser.png" },
    ],
  },
  {
    id: "look-03",
    name: "Camel Twill",
    hero: "/assets/look-03/hero-mannequin.png",
    heroBack: "/assets/look-03/hero-back.png",
    products: [
      { id: "l3-jacket", kind: "jacket", name: "Camel Twill Jacket", note: "Wool twill, refined notch lapel.", price: 480, image: "/assets/look-03/jacket.png" },
      { id: "l3-shirt", kind: "shirt", name: "Ecru Cotton Shirt", note: "Soft ecru brushed cotton with a point collar.", price: 125, image: "/assets/look-03/shirt.png" },
      { id: "l3-trouser", kind: "trouser", name: "Brown Flannel Trouser", note: "Mid-rise, pressed crease.", price: 190, image: "/assets/look-03/trouser.png" },
    ],
  },
  {
    id: "look-04",
    name: "Cream Linen",
    hero: "/assets/look-04/hero-mannequin.png",
    heroBack: "/assets/look-04/hero-back.png",
    products: [
      { id: "l4-jacket", kind: "jacket", name: "Cream Linen Jacket", note: "Breathable weave, peak lapel.", price: 460, image: "/assets/look-04/jacket.png" },
      { id: "l4-shirt", kind: "shirt", name: "Blue Cotton Shirt", note: "Crisp blue cotton with a clean point collar.", price: 120, image: "/assets/look-04/shirt.png" },
      { id: "l4-trouser", kind: "trouser", name: "Tailored Navy Trouser", note: "Flat front, clean pressed crease.", price: 185, image: "/assets/look-04/trouser.png" },
    ],
  },
  {
    id: "look-05",
    name: "Highland Check",
    hero: "/assets/look-05/hero-mannequin.png",
    heroBack: "/assets/look-05/hero-back.png",
    products: [
      { id: "l5-jacket", kind: "jacket", name: "Highland Check Jacket", note: "Bold plaid, structured shoulder.", price: 495, image: "/assets/look-05/jacket.png" },
      { id: "l5-shirt", kind: "shirt", name: "White Poplin Shirt", note: "Smooth white poplin with a structured collar.", price: 125, image: "/assets/look-05/shirt.png" },
      { id: "l5-trouser", kind: "trouser", name: "Charcoal Tailored Trouser", note: "Slim fit, pressed crease.", price: 180, image: "/assets/look-05/trouser.png" },
    ],
  },
];

/** Every piece across all looks, with the look it belongs to. */
export const PRODUCTS = LOOKS.flatMap((look, lookIndex) => look.products.map((product) => ({ product, look, lookIndex })));
export type CatalogItem = (typeof PRODUCTS)[number];

export const euro = (n: number) => `€${n.toLocaleString("en-IE")}`;
