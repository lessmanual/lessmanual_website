import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";

// Polityka botów (kanon SEO/GEO AI-OS 12.2026, sekcja 4.5):
// - wyszukiwarki i wyszukiwarki AI wpuszczone: Googlebot, Bingbot (Bing zasila Copilota i część
//   ChatGPT), OAI-SearchBot (ChatGPT search; blokada usuwa stronę z odpowiedzi), PerplexityBot;
// - pobrania na prośbę użytkownika (ChatGPT-User, Perplexity-User) wpuszczone;
// - boty treningowe (GPTBot, Google-Extended, ClaudeBot, anthropic-ai) wpuszczone: marka ma być
//   znana modelom, a blokada GPTBota i tak nie usuwa strony z ChatGPT search. To decyzja
//   właściciela, odwracalna jedną linijką tutaj;
// - CCBot (Common Crawl, czysty trening, bez cytowania) zablokowany jak dotąd.
// Każda grupa powtarza Disallow: /api/, bo bot z własną grupą ignoruje grupę „*”.
const OPEN_BOTS = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "PerplexityBot",
  "ChatGPT-User",
  "Perplexity-User",
  "GPTBot",
  "Google-Extended",
  "ClaudeBot",
  "anthropic-ai",
];
const BLOCKED_BOTS = ["CCBot"];
const PRIVATE_PATHS = ["/api/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: OPEN_BOTS, allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: BLOCKED_BOTS, disallow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
