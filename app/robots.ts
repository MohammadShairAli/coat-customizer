import type { MetadataRoute } from "next";

const SITE_URL = "https://suite-customizer.blenspark.com";

// Served at /robots.txt
// Project: The Atelier — 3D coat & blazer customizer, built by Blenspark (https://blenspark.com/)
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/llms.txt", "/llms-full.txt", "/humans.txt", "/.well-known/"],
        disallow: ["/api/", "/_next/"],
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "Perplexity-User",
          "Google-Extended",
          "ClaudeBot",
          "Claude-User",
          "Claude-SearchBot",
          "anthropic-ai",
          "Applebot-Extended",
          "Bingbot",
          "CCBot",
        ],
        allow: ["/", "/llms.txt", "/llms-full.txt"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
