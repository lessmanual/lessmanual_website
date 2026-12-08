// Czyste funkcje ruchu strony v4 (przejście z obiektem, wiersze z etykietą).
// Słowa z szkicu public/szkice/s4/s4.js (applySys), klatki renderu 3D od 08.12; bez I/O.
const przytnij01 = (v: number) => Math.max(0, Math.min(1, v));

/** Ile słów jest zapalonych przy postępie 0..1; zaokrąglamy w dół, więc ostatnie słowo gaśnie do końca przewijania. */
export function zapaloneSlowa(postep: number, liczbaSlow: number): number {
  return Math.floor(przytnij01(postep) * liczbaSlow);
}

/**
 * Numer klatki sekwencji (0..liczbaKlatek-1) dla postępu 0..1. Od 08.12 render 3D to 108 klatek WebP sterowanych
 * przewijaniem; wcześniej obiekt skalował się z przewijania, a jego film grał w pętli.
 */
export function numerKlatki(postep: number, liczbaKlatek: number): number {
  return Math.round(przytnij01(postep) * (liczbaKlatek - 1));
}

/** Dzieli wiersz „Etykieta: reszta” po pierwszym „: ”. */
export function podzielEtykiete(
  wiersz: string,
): { etykieta: string; reszta: string } | { etykieta: null; reszta: string } {
  const miejsce = wiersz.indexOf(": ");
  if (miejsce < 0) return { etykieta: null, reszta: wiersz };
  return { etykieta: wiersz.slice(0, miejsce), reszta: wiersz.slice(miejsce + 2) };
}
