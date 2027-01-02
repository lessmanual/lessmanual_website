// Link do strony, na której stoimy, nie nawiguje: przewija na górę (QA 10.12, wada 20). Płynnie, chyba że użytkownik
// prosi o mniej ruchu. Wspólne dla nagłówka i stopki.
export function przewinNaGore(): void {
  const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: bezRuchu ? "instant" : "smooth" });
}

/** Przyciski „do góry”: fokus wraca na początek strony (logo w nagłówku), bo sam przycisk zaraz się schowa. */
export function wrocNaPoczatek(): void {
  przewinNaGore();
  const logo = document.querySelector("header a");
  if (logo instanceof HTMLElement) logo.focus({ preventScroll: true });
}

export function czyZModyfikatorem(zdarzenie: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): boolean {
  return zdarzenie.button !== 0 || zdarzenie.metaKey || zdarzenie.ctrlKey || zdarzenie.shiftKey || zdarzenie.altKey;
}
