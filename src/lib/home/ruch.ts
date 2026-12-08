// Czyste funkcje ruchu strony v4 (przejście z obiektem, wiersze z etykietą).
// Wzory z szkicu public/szkice/s4/s4.js (applySys), bez I/O.
const przytnij01 = (v: number) => Math.max(0, Math.min(1, v));

/** Ile słów jest zapalonych przy postępie 0..1; zaokrąglamy w dół, więc ostatnie słowo gaśnie do końca przewijania. */
export function zapaloneSlowa(postep: number, liczbaSlow: number): number {
  return Math.floor(przytnij01(postep) * liczbaSlow);
}

export type ParametryObiektu = {
  skala: number;
  poswiataKrycie: number;
  poswiataSkala: number;
};

/**
 * Wartości zmiennych CSS obiektu dla postępu 0..1 (te same współczynniki co w s4.js).
 * Obrotu i błysku nie ma od 01.12: obiekt to render 3D w pętli (wideo), a obrót płaskiego filmu wyglądał sztucznie.
 */
export function parametryObiektu(postep: number): ParametryObiektu {
  const p = przytnij01(postep);
  const zaokraglij = (v: number, miejsca: number) => Number(v.toFixed(miejsca));
  return {
    skala: zaokraglij(0.94 + 0.16 * p, 3),
    poswiataKrycie: zaokraglij(0.7 + 0.5 * p, 3),
    poswiataSkala: zaokraglij(0.9 + 0.25 * p, 3),
  };
}

/** Dzieli wiersz „Etykieta: reszta” po pierwszym „: ”. */
export function podzielEtykiete(
  wiersz: string,
): { etykieta: string; reszta: string } | { etykieta: null; reszta: string } {
  const miejsce = wiersz.indexOf(": ");
  if (miejsce < 0) return { etykieta: null, reszta: wiersz };
  return { etykieta: wiersz.slice(0, miejsce), reszta: wiersz.slice(miejsce + 2) };
}
