import type { BlogPost } from "./supabase";
import { normalizePublicProse } from "./public-prose";
import { LINKS, META, SITE_URL } from "@/content/site";

type FAQItem = { q: string; a: string };
type FAQCategory = { category: string; items: readonly FAQItem[] };

export function generateFAQSchema(faqItems: readonly FAQCategory[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.flatMap((cat) =>
      cat.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      }))
    ),
  };
}

export function generateBlogPostSchema(post: BlogPost) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: normalizePublicProse(post.title_pl),
    description: normalizePublicProse(
      post.meta_description_pl || post.description_pl || "",
    ),
    image: post.featured_image || undefined,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    wordCount: post.word_count || undefined,
    author: { ...PERSON_NODE },
    // Redaktor = człowiek z odpowiedzialnością redakcyjną za tekst (AI Act art. 50 ust. 4).
    editor: {
      "@type": "Person",
      name: "Bartłomiej Chudzik",
      url: "https://www.lessmanual.ai",
    },
    publisher: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "LessManual", url: SITE_URL },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.lessmanual.ai/blog/${post.slug}`,
    },
    keywords: [post.primary_keyword, ...(post.secondary_keywords || [])].filter(
      Boolean
    ),
  };
}

export function generateBreadcrumbSchema(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// Dane firmy w jednym miejscu: te same, które stoją w stopce, regulaminie i polityce prywatności
// (stopka: home-v4.ts, klucz `dane`; regulamin § 1). Zmiana adresu = zmiana tu i tam.
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const PERSON_ID = `${SITE_URL}/#bartek`;

const ORGANIZATION_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "ul. Długa 33",
  addressLocality: "Cendrowice",
  postalCode: "05-530",
  addressRegion: "mazowieckie",
  addressCountry: "PL",
} as const;

// Założyciel jako osobny węzeł z @id: firma, strona „Kim jesteśmy” i wpisy bloga wskazują tę samą osobę,
// zamiast trzech niezależnych opisów, które mogłyby się rozjechać.
export const PERSON_NODE = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Bartłomiej Chudzik",
  givenName: "Bartłomiej",
  familyName: "Chudzik",
  jobTitle: "Założyciel",
  image: `${SITE_URL}/bartek-2026-12.jpg`,
  url: `${SITE_URL}/o-nas`,
  sameAs: [LINKS.linkedinBartek],
  worksFor: { "@id": ORGANIZATION_ID },
} as const;

// Opis i profile pochodzą z src/content/site.ts, więc nie rozjeżdżają się z tekstem strony.
// ProfessionalService (podtyp Organization): firma usługowa z adresem rejestrowym ze stopki.
// NIE dodajemy tu AggregateRating. Google (review-snippet): gdy oceniany sam kontroluje opinie o sobie,
// strony z danymi Organization/LocalBusiness „are ineligible for star review feature”, a ocena w znacznikach
// musi być widoczna na stronie. Ocena 5,0 z wizytówki Google zostaje jako tekst w sekcji dowodów
// (PROOF.google) i w llms.txt; w danych strukturalnych nic by nie dała, a groziłaby uwagą o nadużyciu znaczników.
export const ORGANIZATION_NODE = {
  "@type": "ProfessionalService",
  "@id": ORGANIZATION_ID,
  name: "LessManual",
  alternateName: "LessManual.ai",
  legalName: "LessManual Bartłomiej Chudzik",
  url: SITE_URL,
  description: META.llmsSentence,
  logo: `${SITE_URL}/logo-icon.png`,
  image: `${SITE_URL}/logo-icon.png`,
  email: LINKS.email,
  // NIP jednoosobowej działalności (regulamin § 1). identifier z propertyID pozwala maszynom
  // rozpoznać, że to NIP, a taxID jest standardowym polem schema.org.
  taxID: "1231589909",
  identifier: { "@type": "PropertyValue", propertyID: "NIP", value: "1231589909" },
  address: ORGANIZATION_ADDRESS,
  founder: { "@id": PERSON_ID },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    email: LINKS.email,
    availableLanguage: "pl",
    areaServed: "PL",
  },
  sameAs: [LINKS.linkedinCompany, LINKS.googleProfile, LINKS.youtube],
  areaServed: {
    "@type": "Country",
    name: "Polska",
  },
} as const;

const WEBSITE_NODE = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "LessManual",
  alternateName: "LessManual.ai",
  url: SITE_URL,
  inLanguage: "pl-PL",
  publisher: {
    "@id": ORGANIZATION_ID,
  },
} as const;

export const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [ORGANIZATION_NODE, PERSON_NODE, WEBSITE_NODE],
};

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function generateItemListSchema(
  items: { name: string; url: string; description: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url,
      description: item.description,
    })),
  };
}

export function generateServiceSchema(service: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    url: service.url,
    provider: {
      "@id": "https://www.lessmanual.ai/#organization",
    },
    areaServed: {
      "@type": "Country",
      name: "Polska",
    },
  };
}

// Poradnik poza blogiem (np. /czy-proces-nadaje-sie-do-ai): ten sam autor i wydawca co wpisy bloga, żeby AI
// łączyło tekst z firmą i Bartkiem przez @id, a nie przez osobny opis.
export function generateArticleSchema(page: {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.headline,
    description: page.description,
    url: page.url,
    inLanguage: "pl-PL",
    datePublished: page.datePublished,
    dateModified: page.dateModified,
    author: { ...PERSON_NODE },
    publisher: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "LessManual", url: SITE_URL },
    mainEntityOfPage: { "@type": "WebPage", "@id": page.url },
  };
}

export function generateFaqPageSchema(items: ReadonlyArray<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function generateAboutPageSchema(page: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: page.name,
    description: page.description,
    url: page.url,
    inLanguage: "pl-PL",
    about: { "@id": `${SITE_URL}/#organization` },
    mainEntity: { ...PERSON_NODE },
  };
}
