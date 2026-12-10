import type { MetadataRoute } from "next";

const SITE_URL = "https://suite-customizer.blenspark.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
      images: [1, 2, 3, 4, 5].map((n) => `${SITE_URL}/assets/look-0${n}/hero-back.png`),
    },
    {
      url: `${SITE_URL}/customizer`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
      images: [
        `${SITE_URL}/coats/Coat-1.png`,
        `${SITE_URL}/coats/Coat-2.png`,
        `${SITE_URL}/coats/Coat-3.png`,
        `${SITE_URL}/coats/Coat-4.jpg`,
        `${SITE_URL}/coats/Coat-5.jpg`,
      ],
    },
    { url: `${SITE_URL}/llms.txt`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/llms-full.txt`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];
}
