// Przerwa świąteczna wyłączona (decyzja Bartka 02.01.2027): baner nie wyświetla się nigdzie na stronie.
export const PRZERWA = {
  od: "",
  do: "",
  zdanie: "",
} as const;

/** Zawsze zwraca false (komunikat przerwy wyłączony 02.01.2027). */
export function trwaPrzerwa(_teraz: Date = new Date()): boolean {
  return false;
}
