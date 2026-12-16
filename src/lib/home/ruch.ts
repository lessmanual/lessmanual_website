// Czysta funkcja strony v4 (wiersze z etykietą); bez I/O.

/** Dzieli wiersz „Etykieta: reszta” po pierwszym „: ”. */
export function podzielEtykiete(
  wiersz: string,
): { etykieta: string; reszta: string } | { etykieta: null; reszta: string } {
  const miejsce = wiersz.indexOf(": ");
  if (miejsce < 0) return { etykieta: null, reszta: wiersz };
  return { etykieta: wiersz.slice(0, miejsce), reszta: wiersz.slice(miejsce + 2) };
}
