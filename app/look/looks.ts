export const SIZES = ["S", "M", "L", "XL"] as const;
export type Size = (typeof SIZES)[number];

export type Product = { id: string; name: string; note: string; price: number; image: string };
export type Look = { id: string; name: string; hero: string; heroBack: string; products: Product[] };

export const LOOKS: Look[] = [
  {
    id: "look-01",
    name: "Charcoal Pinstripe",
    hero: "/assets/look-01/hero-mannequin-transparent.png",
    heroBack: "/assets/look-01/hero-back.png",
    products: [
      { id: "l1-jacket", name: "Charcoal Pinstripe Jacket", note: "Notch lapel, two-button, flap pockets.", price: 450, image: "/assets/look-01/jacket-hanger.png" },
      { id: "l1-shirt", name: "Classic White Shirt", note: "Crisp white poplin with a structured point collar.", price: 120, image: "/assets/look-01/shirt-hanger.png" },
      { id: "l1-trouser", name: "Tailored Charcoal Trouser", note: "Slim fit, pressed crease, matching cloth.", price: 180, image: "/assets/look-01/trousers.png" },
    ],
  },
  {
    id: "look-02",
    name: "Sage Corduroy",
    hero: "/assets/look-02/hero-mannequin.png",
    heroBack: "/assets/look-02/hero-back.png",
    products: [
      { id: "l2-jacket", name: "Sage Corduroy Jacket", note: "Soft-shouldered, fine-wale cord.", price: 420, image: "/assets/look-02/jacket-hanger.png" },
      { id: "l2-shirt", name: "Blue Oxford Shirt", note: "Soft blue oxford with a button-down collar.", price: 110, image: "/assets/look-02/shirt-hanger.png" },
      { id: "l2-trouser", name: "Stone Pleated Trouser", note: "Single pleat, relaxed taper.", price: 170, image: "/assets/look-02/trousers.png" },
    ],
  },
  {
    id: "look-03",
    name: "Camel Twill",
    hero: "/assets/look-03/hero-mannequin.png",
    heroBack: "/assets/look-03/hero-back.png",
    products: [
      { id: "l3-jacket", name: "Camel Twill Jacket", note: "Wool twill, refined notch lapel.", price: 480, image: "/assets/look-03/jacket-hanger.png" },
      { id: "l3-shirt", name: "Ecru Cotton Shirt", note: "Soft ecru brushed cotton with a point collar.", price: 125, image: "/assets/look-03/shirt-hanger.png" },
      { id: "l3-trouser", name: "Brown Flannel Trouser", note: "Mid-rise, pressed crease.", price: 190, image: "/assets/look-03/trousers.png" },
    ],
  },
  {
    id: "look-04",
    name: "Cream Linen",
    hero: "/assets/look-04/hero-mannequin.png",
    heroBack: "/assets/look-04/hero-back.png",
    products: [
      { id: "l4-jacket", name: "Cream Linen Jacket", note: "Breathable weave, peak lapel.", price: 460, image: "/assets/look-04/jacket-hanger.png" },
      { id: "l4-shirt", name: "Blue Cotton Shirt", note: "Crisp blue cotton with a clean point collar.", price: 120, image: "/assets/look-04/shirt-hanger.png" },
      { id: "l4-trouser", name: "Tailored Navy Trouser", note: "Flat front, clean pressed crease.", price: 185, image: "/assets/look-04/trousers.png" },
    ],
  },
  {
    id: "look-05",
    name: "Highland Check",
    hero: "/assets/look-05/hero-mannequin.png",
    heroBack: "/assets/look-05/hero-back.png",
    products: [
      { id: "l5-jacket", name: "Highland Check Jacket", note: "Bold plaid, structured shoulder.", price: 495, image: "/assets/look-05/jacket-hanger.png" },
      { id: "l5-shirt", name: "White Poplin Shirt", note: "Smooth white poplin with a structured collar.", price: 125, image: "/assets/look-05/shirt-hanger.png" },
      { id: "l5-trouser", name: "Charcoal Tailored Trouser", note: "Slim fit, pressed crease.", price: 180, image: "/assets/look-05/trousers.png" },
    ],
  },
];

export const euro = (n: number) => `€${n.toLocaleString("en-IE")}`;
