import type { Metadata } from "next";
import { SiteFooter } from "@/components/site/SiteFooter";
import { FirmaNoca } from "@/components/home-noc/FirmaNoca";
import { PrzykladZamowienia } from "@/components/home-noc/PrzykladZamowienia";
import { Formularz, Glos, Narzedzia, Ocena, Opinie, Pytania, Serwery, Umowa, Wspolpraca } from "@/components/home-noc/Sekcje";
import styles from "@/components/home-noc/strona.module.css";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Wejscie } from "@/components/home-noc/Wejscie";
import { DzialProvider } from "@/components/home-v4/DzialProvider";
import { PasekMobilny } from "@/components/home-v4/PasekMobilny";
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

// Jedyny FAQPage na stronie: pytania v4, te same, które widać w sekcji Pytania.
const faqSchema = generateFaqPageSchema(HOME_V4.faq.pytania);
const serviceSchema = generateServiceSchema({
  name: "Systemy AI dla firm: wdrożenie etapami i opieka co miesiąc",
  description: META.description,
  url: SITE_URL,
});

// Zdanie o przerwie przy formularzu zależy od daty (przerwa.ts), więc strona odświeża się co godzinę.
export const revalidate = 3600;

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
      <div className={styles.strona}>
        <SiteHeader naZdjeciu />
        <DzialProvider>
          <main>
            <Wejscie />
            <FirmaNoca />
            <PrzykladZamowienia />
            <Glos />
            <Ocena />
            <Wspolpraca />
            <Umowa />
            <Serwery />
            <Opinie />
            <Narzedzia />
            <Pytania />
            {/* Formularz stoi na końcu, pod pytaniami: kto doczytał, nie przewija w górę. */}
            <Formularz />
          </main>
        </DzialProvider>
        <SiteFooter />
        <PasekMobilny />
      </div>
    </>
  );
}
