// Zdarzenie GA4 z kliknięcia w moście bloga. Znacznik UTM na linku wewnętrznym nic nie zapisze (pierwsze źródło
// wygrywa, a osoba z wpisu weszła z Google), więc ruch z wpisów kosztowych mierzymy własnym zdarzeniem.
// `trackEvent` wysyła tylko po zgodzie na statystyki.

export const ZDARZENIE_MOSTU = "blog_most_klik";

export type CelMostu = "formularz" | "systemy";

export function zdarzenieMostu(
  slug: string,
  cel: CelMostu,
): { nazwa: typeof ZDARZENIE_MOSTU; parametry: { wpis: string; cel: CelMostu } } {
  return { nazwa: ZDARZENIE_MOSTU, parametry: { wpis: slug, cel } };
}
