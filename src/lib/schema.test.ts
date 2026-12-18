import { describe, expect, it } from "vitest";
import { HOME_V4 } from "@/content/home-v4";
import { FAQ, LINKS, META, PROOF } from "@/content/site";
import {
  ORGANIZATION_NODE,
  PERSON_NODE,
  ORGANIZATION_SCHEMA,
  generateAboutPageSchema,
  generateArticleSchema,
  generateFaqPageSchema,
  generateServiceSchema,
  serializeJsonLd,
} from "./schema";

const organization = ORGANIZATION_NODE;

describe("ORGANIZATION_SCHEMA", () => {
  it("describes the company with the one sentence chatbots should quote", () => {
    expect(organization.name).toBe("LessManual");
    expect(organization.alternateName).toBe("LessManual.ai");
    expect(organization.description).toBe(META.llmsSentence);
    expect(organization.areaServed.name).toBe("Polska");
  });

  // Adres i NIP muszą być te same co w stopce (home-v4.ts, `dane`), regulaminie i polityce prywatności:
  // rozjazd między danymi strukturalnymi a stroną to sygnał niskiej wiarygodności dla botów.
  it("carries the registered address and NIP from the footer", () => {
    const footer = HOME_V4.stopka.dane;
    expect(footer).toContain(organization.address.streetAddress);
    expect(footer).toContain(organization.address.addressLocality);
    expect(footer).toContain(organization.address.postalCode);
    expect(footer).toContain(`NIP ${organization.taxID}`);
    expect(organization.identifier.value).toBe(organization.taxID);
  });

  it("links profiles that confirm the entity: company LinkedIn, the Google Maps listing and the YouTube channel", () => {
    expect(organization.sameAs).toEqual([LINKS.linkedinCompany, LINKS.googleProfile, LINKS.youtube]);
    // Osobisty profil Bartka należy tylko do Person (R6 P3).
    expect(organization.sameAs).not.toContain(LINKS.linkedinBartek);
    expect(organization.contactPoint.email).toBe(LINKS.email);
  });

  it("points the founder at the person node instead of repeating the person", () => {
    expect(organization.founder).toEqual({ "@id": PERSON_NODE["@id"] });
    expect(PERSON_NODE.name).toBe("Bartłomiej Chudzik");
    expect(PERSON_NODE.jobTitle).toBe("Założyciel");
    expect(PERSON_NODE.sameAs).toEqual([LINKS.linkedinBartek]);
  });

  // Google (review-snippet): gdy oceniany sam kontroluje opinie o sobie, Organization/LocalBusiness
  // nie kwalifikuje się do gwiazdek, a ocena w znacznikach musi być widoczna. Ocena z Map zostaje
  // tekstem (PROOF.google), w JSON-LD jej nie powielamy.
  it("never publishes AggregateRating or Review for the company itself", () => {
    const json = serializeJsonLd(ORGANIZATION_SCHEMA);
    expect(json).not.toContain("AggregateRating");
    expect(json).not.toContain('"Review"');
    expect(PROOF.google).not.toBeNull();
  });
});

describe("generateFaqPageSchema", () => {
  it("maps every question and answer 1:1", () => {
    const schema = generateFaqPageSchema(FAQ.items);
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toHaveLength(FAQ.items.length);
    expect(schema.mainEntity[0]).toEqual({
      "@type": "Question",
      name: FAQ.items[0]?.q,
      acceptedAnswer: { "@type": "Answer", text: FAQ.items[0]?.a },
    });
  });

  it("returns an empty entity list for no items", () => {
    expect(generateFaqPageSchema([]).mainEntity).toEqual([]);
  });
});

describe("generateServiceSchema", () => {
  it("keeps the signature used by the system pages and points at the organization", () => {
    const schema = generateServiceSchema({
      name: "System, który przepisuje dokumenty z maila do arkusza",
      description: "Opis",
      url: "https://www.lessmanual.ai/systemy/odczyt-dokumentow",
    });
    expect(schema["@type"]).toBe("Service");
    expect(schema.provider["@id"]).toBe("https://www.lessmanual.ai/#organization");
    expect(schema.areaServed.name).toBe("Polska");
  });
});

describe("generateAboutPageSchema", () => {
  it("describes Bartłomiej Chudzik as a person working for LessManual", () => {
    const schema = generateAboutPageSchema({
      name: "Kim jesteśmy",
      description: "Opis",
      url: "https://www.lessmanual.ai/o-nas",
    });
    expect(schema["@type"]).toBe("AboutPage");
    expect(schema.mainEntity["@type"]).toBe("Person");
    expect(schema.mainEntity.worksFor["@id"]).toBe("https://www.lessmanual.ai/#organization");
  });
});

describe("serializeJsonLd", () => {
  it("escapes the opening angle bracket so JSON-LD cannot close the script tag", () => {
    expect(serializeJsonLd({ a: "</script>" })).not.toContain("</script>");
  });
});

describe("ORGANIZATION_SCHEMA graph", () => {
  it("contains the organization, the founder and the website nodes", () => {
    const types = ORGANIZATION_SCHEMA["@graph"].map((node) => node["@type"]);
    expect(types).toEqual(["ProfessionalService", "Person", "WebSite"]);
  });
});

describe("generateArticleSchema", () => {
  // Poradnik poza blogiem ma wskazywać tę samą osobę i firmę co reszta strony (@id), inaczej AI widzi trzech różnych autorów.
  it("links the author and publisher to the same nodes as the organization graph", () => {
    const article = generateArticleSchema({
      headline: "Tytuł",
      description: "Opis",
      url: "https://www.lessmanual.ai/x",
      datePublished: "2026-12-18",
      dateModified: "2026-12-18",
    });
    expect(article["@type"]).toBe("Article");
    expect(article.author["@id"]).toBe(PERSON_NODE["@id"]);
    expect(article.publisher["@id"]).toBe(ORGANIZATION_NODE["@id"]);
    expect(article.mainEntityOfPage["@id"]).toBe("https://www.lessmanual.ai/x");
  });
});
