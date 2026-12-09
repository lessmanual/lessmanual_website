import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { DzialProvider } from "@/components/home-v4/DzialProvider";
import { HeroV4 } from "@/components/home-v4/HeroV4";
import { DowodLiczby } from "@/components/home-v4/DowodLiczby";
import { GdzieUciekaCzas } from "@/components/home-v4/GdzieUciekaCzas";
import { ModulDzialow } from "@/components/home-v4/ModulDzialow";
import { WspolpracaSuwak } from "@/components/wspolpraca/WspolpracaSuwak";
import { Bezpieczenstwo } from "@/components/home-v4/Bezpieczenstwo";
import { OpinieRzad } from "@/components/home-v4/OpinieRzad";
import { FaqV4 } from "@/components/home-v4/FaqV4";
import { PasekMobilny } from "@/components/home-v4/PasekMobilny";
import { FormSection } from "@/components/home/FormSection";
import { JsonLd } from "@/components/pages/JsonLd";
import { filmySeo, videoObjectSchema } from "@/content/filmy-seo";
import { HOME_V4 } from "@/content/home-v4";
import { META, SITE_URL } from "@/content/site";
import { generateFaqPageSchema, generateServiceSchema, serializeJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
  title: { absolute: META.title },
  description: META.description,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: META.ogTitle,
    description: META.ogDescription,
    url: SITE_URL,
    siteName: "LessManual.ai",
    locale: "pl_PL",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: META.ogTitle,
    description: META.ogDescription,
  },
};

// Jedyny FAQPage na stronie: 7 pytań v4, te same, które widać w FaqV4.
const faqSchema = generateFaqPageSchema(HOME_V4.faq.pytania);
const serviceSchema = generateServiceSchema({
  name: "Systemy AI dla firm: wdrożenie etapami i opieka co miesiąc",
  description: META.description,
  url: SITE_URL,
});

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceSchema) }}
      />
      {/* VideoObject każdego filmu na stronie (hero i panele systemów), z transkrypcją widoczną też pod filmem. */}
      {filmySeo().map((film) => (
        <JsonLd key={film.id} data={videoObjectSchema(film)} />
      ))}
      <SiteHeader />
      <DzialProvider>
        <main>
          <HeroV4 />
          <DowodLiczby />
          <GdzieUciekaCzas />
          <ModulDzialow />
          <WspolpracaSuwak />
          <Bezpieczenstwo />
          <OpinieRzad />
          <FaqV4 />
          {/* Formularz stoi na końcu, pod pytaniami: kto doczytał, nie przewija w górę (09.12, wezwanie końcowe usunięte). */}
          <FormSection />
        </main>
      </DzialProvider>
      <SiteFooter />
      <PasekMobilny />
    </>
  );
}
