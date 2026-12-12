import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CookieBanner } from "@/components/legal/CookieBanner";
import { ORGANIZATION_SCHEMA, serializeJsonLd } from "@/lib/schema";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { ZapamietajZrodlo } from "@/components/analytics/ZapamietajZrodlo";
import { WebVitals } from "@/components/analytics/WebVitals";
import { BzykDefs } from "@/components/site/Bzyk";
import { DoGory } from "@/components/site/DoGory";
import { META, SITE_URL } from "@/content/site";
import { SKRYPT_ZGODY_PRZED_MALOWANIEM } from "@/lib/consent";

// Fonty z własnej domeny, przycięte do znaków strony (łacina podstawowa, Latin-1, polskie litery,
// polskie cudzysłowy i myślniki; pliki z Google Fonts z parametrem text=, licencja SIL OFL).
// Inter 400-600 ma 44 kB zamiast 133 kB (latin + latin-ext z next/font/google), Instrument Serif
// 16 kB zamiast 24 kB. Mniej bajtów przed pierwszym malowaniem = zapas LCP na telefonie (delta QA
// 11.11). Znak spoza zestawu (np. w treści bloga) przeglądarka pokaże fontem zastępczym.
// Wariant B (decyzja CEO 11.11, RAPORT_BUDOWY.md, „Paczka 4”): fonty marki od pierwszej wizyty,
// czyli preload + swap, bez inlineCss (`optional` dawał lepsze LCP, ale nowy odwiedzający widział
// Arial i Times). Inter jest w pierwszym ekranie każdej strony i jest jednym plikiem zmiennej
// grubości 400-600, więc nie da się preloadować samych użytych grubości. Instrument Serif jest
// tylko w H1 strony głównej, ale preload per strona nie działa: Turbopack (Next 16.2) wpisuje font
// do manifestu wszystkich tras także po deklaracji w app/page.tsx (sprawdzone 11.11, manifest
// next-font). Dlatego oba fonty mają preload tutaj; serif to 16 kB.
// Od 01.12 cała strona jest w Interze (uwaga Bartka: wąski szeryf w pytaniu Bzyka i cytatach wyglądał jak wklejka).
// Instrument Serif zostaje tylko jako kursywa akcentu w H1 (jak w szkicu S4), więc prosty krój
// (instrument-serif-regular-pl.woff2, 14 kB) wypadł z preloadu i z repozytorium. Gdyby prosty szeryf wrócił,
// musi być w TEJ SAMEJ rodzinie co kursywa (jedno wywołanie localFont), inaczej tekst dostaje zły krój.
const instrumentSerif = localFont({
  src: [{ path: "./fonts/instrument-serif-italic-pl.woff2", weight: "400", style: "italic" }],
  variable: "--font-instrument-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  preload: true,
});

const inter = localFont({
  src: "./fonts/inter-pl-400-600.woff2",
  variable: "--font-inter",
  weight: "400 600",
  display: "swap",
  adjustFontFallback: "Arial",
  preload: true,
});

export const viewport: Viewport = {
  themeColor: "#F4EFE8",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: META.title,
    template: "%s | LessManual",
  },
  description: META.description,
  openGraph: {
    title: META.ogTitle,
    description: META.ogDescription,
    siteName: "LessManual.ai",
    locale: "pl_PL",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: META.ogTitle,
    description: META.ogDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" suppressHydrationWarning>
      <head>
        {/* Przed malowaniem: chowa baner cookies u osób z ważną zgodą (bez czekania na JS). */}
        <script dangerouslySetInnerHTML={{ __html: SKRYPT_ZGODY_PRZED_MALOWANIEM }} />
      </head>
      <body className={`${instrumentSerif.variable} ${inter.variable}`}>
        <BzykDefs />
        <GoogleAnalytics />
        <ZapamietajZrodlo />
        <WebVitals />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(ORGANIZATION_SCHEMA),
          }}
        />
        {children}
        <DoGory />
        <CookieBanner />
      </body>
    </html>
  );
}
