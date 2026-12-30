import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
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

// Kroje: Big Shoulders 700 (nagłówki) i Outfit 400/700 (tekst), pliki w public/kroje, @font-face w globals.css.
// Pierwszy ekran każdej strony ma H1 i tekst, więc te dwa pliki mają preload (37 kB; do 30.12.2026 Inter
// i Instrument Serif ważyły tu 60 kB). Outfit 700 dochodzi sam, bez preloadu.
const KROJE = ["bigshoulders-700", "outfit-400"] as const;

export const viewport: Viewport = {
  themeColor: "#0E0F13",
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
  for (const kroj of KROJE) {
    preload(`/kroje/${kroj}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
  return (
    <html lang="pl" suppressHydrationWarning>
      <head>
        {/* Przed malowaniem: chowa baner cookies u osób z ważną zgodą (bez czekania na JS). */}
        <script dangerouslySetInnerHTML={{ __html: SKRYPT_ZGODY_PRZED_MALOWANIEM }} />
      </head>
      <body>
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
