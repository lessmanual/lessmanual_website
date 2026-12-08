// Kanał zgłoszenia do `source` w CRM (`formularz_www:<kanał>`), R1: z parametru `utm_source` albo z adresu strony
// odsyłającej, bez dodatkowego pytania w formularzu. Czysta funkcja: przeglądarka wysyła surowe wartości,
// serwer je normalizuje (nic z przeglądarki nie trafia do CRM w surowej postaci).

const MAKS_KANAL = 40;
const WLASNA_DOMENA = "lessmanual.ai";

/** Hosty odsyłające, którym nadajemy krótką nazwę kanału (R1: chatgpt.com, perplexity.ai, gemini.google.com, google, linkedin). */
const NAZWY_HOSTOW: readonly { pasuje: (host: string) => boolean; kanal: string }[] = [
  { pasuje: (host) => host === "chatgpt.com" || host === "chat.openai.com", kanal: "chatgpt.com" },
  { pasuje: (host) => host === "perplexity.ai" || host.endsWith(".perplexity.ai"), kanal: "perplexity.ai" },
  { pasuje: (host) => host === "gemini.google.com", kanal: "gemini.google.com" },
  { pasuje: (host) => /(^|\.)google\.[a-z.]+$/.test(host), kanal: "google" },
  { pasuje: (host) => host === "linkedin.com" || host.endsWith(".linkedin.com") || host === "lnkd.in", kanal: "linkedin" },
];

function czystyUtm(utm: string | null): string | null {
  if (utm === null) {
    return null;
  }
  const kanal = utm
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAKS_KANAL);
  return kanal.length > 0 ? kanal : null;
}

function kanalZReferrera(referrer: string | null): string | null {
  if (referrer === null || referrer.trim().length === 0) {
    return null;
  }
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
  if (host === WLASNA_DOMENA || host.endsWith(`.${WLASNA_DOMENA}`)) {
    return null;
  }
  const znany = NAZWY_HOSTOW.find((wpis) => wpis.pasuje(host));
  return (znany?.kanal ?? host).slice(0, MAKS_KANAL);
}

/** `utm_source` wygrywa nad stroną odsyłającą; brak obu daje null (źródło zostaje samym `formularz_www`). */
export function kanalZrodla(utmSource: string | null, referrer: string | null): string | null {
  return czystyUtm(utmSource) ?? kanalZReferrera(referrer);
}
