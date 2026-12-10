// Link do strony, na której stoimy, nie nawiguje: przewija na górę (QA 10.12, wada 20). Płynnie, chyba że użytkownik
// prosi o mniej ruchu. Wspólne dla nagłówka i stopki.
export function przewinNaGore(): void {
  const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: bezRuchu ? "instant" : "smooth" });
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
