// Przepisywanie treści wpisów po sanityzacji. Czyste funkcje, bez zapisu do bazy.

const FORM_HREF = "/#formularz";

// Linki do Cal.com (dowolna subdomena i ścieżka) w treści wpisów: CTA bloga prowadzi
// do formularza na stronie głównej (decyzja Bartka 11.11.2026).
const CAL_HREF = /href="https?:\/\/(?:[a-z0-9-]+\.)*cal\.com(?:[/?#][^"]*)?"/gi;

export function rewriteCalLinks(html: string): string {
  return html.replace(CAL_HREF, `href="${FORM_HREF}"`);
}

// Tabela w kontenerze z przewijaniem poziomym: szeroka tabela nie rozpycha strony na mobile.
export function wrapTables(html: string): string {
  return html
    .replace(/<table\b/gi, '<div class="lm-table-scroll" tabindex="0" role="region" aria-label="Tabela, przewiń w bok"><table')
    .replace(/<\/table>/gi, "</table></div>");
}

export function prepareBlogHtml(sanitizedHtml: string): string {
  return optimizeContentImages(wrapTables(rewriteCalLinks(keepThousandsTogether(sanitizedHtml))));
}

// Kwoty we wpisach z bazy mają zwykłą spację tysięcy („3 000 do 8 000 PLN”), więc na telefonie łamały się
// w środku liczby („3 / 000”, przegląd przed startem 16.12). Zamieniamy ją na twardą spację tylko w tekście
// między znacznikami, nigdy w atrybutach. Dwa przebiegi łapią też miliony („1 200 000”).
const THOUSANDS_GAP = /(\d) (\d{3})(?!\d)/g;

export function keepThousandsTogether(html: string): string {
  return html.replace(/>([^<]+)</g, (_match, text: string) => {
    const once = text.replace(THOUSANDS_GAP, "$1\u00a0$2");
    return `>${once.replace(THOUSANDS_GAP, "$1\u00a0$2")}<`;
  });
}

// Obrazy w treści wpisów to PNG z Supabase Storage po ok. 7 MB. Przy renderowaniu kierujemy je
// przez optymalizację obrazów Next (WebP, szerokość 828 px, mieści kolumnę 760 px), bez zmian w bazie.
const SUPABASE_IMG_SRC =
  /src="(https:\/\/mpshzmbgsupznnyhpyyl\.supabase\.co\/storage\/v1\/object\/public\/[^"]+)"/gi;

export function optimizeContentImages(html: string): string {
  return html.replace(SUPABASE_IMG_SRC, (_match, url: string) => {
    const decoded = url.replace(/&amp;/g, "&");
    return `src="/_next/image?url=${encodeURIComponent(decoded)}&amp;w=828&amp;q=75"`;
  });
}
