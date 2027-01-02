import type { NextConfig } from "next";
import path from "path";
import { buildSecurityHeaders } from "./src/lib/security-headers";

const SECURITY_HEADERS = buildSecurityHeaders(
  process.env.NODE_ENV === "development",
  process.env.NEXT_PUBLIC_SUPABASE_URL,
);

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Okładki bloga z Supabase Storage (PNG ok. 7 MB) idą przez optymalizację obrazów Next.
  images: {
    // Okładka wpisu to element LCP na telefonie (Paczka 4, 11.11). AVIF jest ok. 20-30% lżejszy
    // od WebP; przeglądarka bez AVIF dostaje WebP. Mniejsze szerokości (360-680) pozwalają
    // telefonowi pobrać plik pod swój ekran zamiast domyślnego minimum 640/750. 828 zostaje dla
    // obrazów w treści (blog-content.ts). Jakości: 70 dla okładki, 75 domyślna (Next 16 wymaga listy).
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 420, 480, 560, 640, 680, 750, 828, 1080, 1200, 1920, 2048],
    qualities: [70, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "mpshzmbgsupznnyhpyyl.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async redirects() {
    // Stara oferta (/oferta/*) zastąpiona stroną systemów (11.11.2026). Kolejność ma znaczenie:
    // konkretne adresy przed catch-allem /oferta/:path*.
    return [
      // Przyciski w 18 starych wpisach bloga prowadziły do stron, których nie ma (przegląd 30.12).
      { source: "/chatbot-ai", destination: "/kontakt", statusCode: 301 },
      { source: "/offer-generator", destination: "/kontakt", statusCode: 301 },
      { source: "/seo-content", destination: "/kontakt", statusCode: 301 },
      { source: "/ai-sdr", destination: "/kontakt", statusCode: 301 },
      { source: "/voice-agent", destination: "/kontakt", statusCode: 301 },
      { source: "/oferta", destination: "/systemy", statusCode: 301 },
      {
        source: "/oferta/hot-lead-catcher",
        destination: "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi",
        statusCode: 301,
      },
      {
        source: "/oferta/content-machine",
        destination: "/systemy/marketing/tresci-sklepu-pod-google",
        statusCode: 301,
      },
      {
        source: "/oferta/content-machine/:path*",
        destination: "/systemy/marketing/tresci-sklepu-pod-google",
        statusCode: 301,
      },
      {
        source: "/oferta/seo-content",
        destination: "/systemy/marketing/tresci-sklepu-pod-google",
        statusCode: 301,
      },
      {
        source: "/oferta/seo-content/:path*",
        destination: "/systemy/marketing/tresci-sklepu-pod-google",
        statusCode: 301,
      },
      { source: "/oferta/pipeline-machine", destination: "/systemy", statusCode: 301 },
      { source: "/oferta/ai-sdr", destination: "/systemy", statusCode: 301 },
      // R2-SEO P0-6: zapytania tych starych stron („automatyzacja obsługi klienta”, „generator ofert”) mają odpowiedź we wpisach,
      // a /systemy takiej treści nie ma.
      { source: "/oferta/obsluga-klienta", destination: "/blog/automatyzacja-obslugi-klienta-5-procesow", statusCode: 301 },
      { source: "/oferta/generator-ofert", destination: "/blog/generator-ofert-agencja-marketingowa", statusCode: 301 },
      { source: "/oferta/indywidualne-wdrozenia", destination: "/", statusCode: 301 },
      { source: "/oferta/:path*", destination: "/systemy", statusCode: 301 },
      // Slugi z poprzedniej wersji podstron systemów (wersja 2 tekstów) przeniesione na hierarchię działów Fali 2.
      {
        source: "/systemy/wyszukiwanie-przetargow",
        destination: "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi",
        statusCode: 301,
      },
      {
        source: "/systemy/tresci-sklepu",
        destination: "/systemy/marketing/tresci-sklepu-pod-google",
        statusCode: 301,
      },
      { source: "/systemy/zapytania-ofertowe", destination: "/systemy", statusCode: 301 },
      // Fala 2 (01.01.2027): 4 dawne podstrony /systemy/* przeniesione 301 do hierarchii działów /systemy/<dzial>/<modul>.
      {
        source: "/systemy/odczyt-dokumentow",
        destination: "/systemy/logistyka/odczyt-dokumentow",
        statusCode: 301,
      },
      {
        source: "/systemy/panel-firmy",
        destination: "/systemy/operacje/panel-firmy",
        statusCode: 301,
      },
      {
        source: "/systemy/okazje-sprzedazowe-i-przetargi",
        destination: "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi",
        statusCode: 301,
      },
      {
        source: "/systemy/tresci-sklepu-pod-google",
        destination: "/systemy/marketing/tresci-sklepu-pod-google",
        statusCode: 301,
      },
      // Krótki adres do przepisania ręcznie ze slajdu na TikToku (Bartek 22.12). `http://ocena...` nie odpowiada, a ta domena sama
      // przechodzi na https. Znacznik `rolka` liczy wejścia z karuzel i rolek w raporcie oceny.
      { source: "/ocena", destination: "https://ocena.lessmanual.ai/?z=rolka", statusCode: 301 },
      { source: "/demo-hero", destination: "/", statusCode: 301 },
      { source: "/demo-hero-final", destination: "/", statusCode: 301 },
      { source: "/demo-layouts", destination: "/", statusCode: 301 },
      // Narzędzia wycofane przed publikacją v3 (audyt zgodności P11): SafeDraft i lead magnet
      // przetwarzały dane bez opisu w polityce prywatności.
      // Newsletter z poprzedniej wersji: v3 nie ma tej strony (adresy zapisane wcześniej opisuje § 4.7 polityki).
      { source: "/newsletter", destination: "/", statusCode: 301 },
      { source: "/newsletter/:path*", destination: "/", statusCode: 301 },
      { source: "/safedraft", destination: "/", statusCode: 301 },
      { source: "/safedraft/:path*", destination: "/", statusCode: 301 },
      { source: "/ai-growth-opportunity-map", destination: "/", statusCode: 301 },
      { source: "/ai-growth-opportunity-map/:path*", destination: "/", statusCode: 301 },
      // Wpis kosztowy bez roku w adresie (decyzja Bartka 13.12, wariant B z materialy/cmo/blog-2026-12/PUBLIKACJA.md):
      // rok postarza wpis co roku, a 301 przenosi pozycję. Slug w bazie zmienia CTO w godzinie 0 zaraz po wdrożeniu.
      // Dwie literówki to adresy, które Search Console pokazuje jako 404.
      { source: "/blog/ile-kosztuje-agent-ai-cennik-2026", destination: "/blog/ile-kosztuje-agent-ai", statusCode: 301 },
      { source: "/blog/ile-kosztuje-agenta-ai-cennik-2026", destination: "/blog/ile-kosztuje-agent-ai", statusCode: 301 },
      { source: "/blog/ile-kgosztuje-agent-ai-cennik-2026", destination: "/blog/ile-kosztuje-agent-ai", statusCode: 301 },
      // Literówka z Search Console (404) do wpisu o koszcie wdrożenia; adres i treść wpisu bez zmian (CEO 13.12).
      {
        source: "/blog/ile-kosztuje-wdrozenie-ai-v-firmie-cennik-2026",
        destination: "/blog/ile-kosztuje-wdrozenie-ai-2026",
        statusCode: 301,
      },
      // Cztery starsze wpisy o tym samym temacie prowadzą do „Co to jest agent AI?” (CMO, zgoda Bartka 28.12.2026).
      // Wdrażać dopiero, gdy /blog/co-to-jest-agent-ai odpowiada 200. Ta sama lista: src/lib/blog-przekierowane.ts.
      { source: "/blog/agent-ai-vs-chatbot-vs-rpa-co-wybrac", destination: "/blog/co-to-jest-agent-ai", statusCode: 301 },
      {
        source: "/blog/agent-ai-vs-automatyzacja-kiedy-firma-potrzebuje-agenta",
        destination: "/blog/co-to-jest-agent-ai",
        statusCode: 301,
      },
      { source: "/blog/agentic-workflows-czym-sa-jak-wdrozyc", destination: "/blog/co-to-jest-agent-ai", statusCode: 301 },
      { source: "/blog/jak-zbudowac-agenta-ai-bez-dzialu-it", destination: "/blog/co-to-jest-agent-ai", statusCode: 301 },
    ];
  },
  // Pliki dla agentów AI (api-catalog, openapi, agent-skills, mcp, oauth) opisywały usunięte
  // /api/generate-email i /api/offers, więc zniknęły razem z nagłówkiem Link. Dla czatbotów zostaje llms.txt.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: SECURITY_HEADERS,
      },
    ];
  },
};

export default nextConfig;
