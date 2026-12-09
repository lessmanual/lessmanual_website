// Pomiar oglądalności filmów (rdzeń bez efektów ubocznych). Mierzymy sekundy faktycznie obejrzane, a nie pozycję
// suwaka: widz, który przewinął na koniec, nie zalicza progów, których nie obejrzał (uwaga Bartka 09.12:
// „kto ile ogląda”). Wysyłkę do GA4 robi adapter `useWideoPomiar`.

export type Prog = "start" | 25 | 50 | 75 | 90 | 100;

const KOLEJNOSC_PROGOW: readonly Prog[] = ["start", 25, 50, 75, 90, 100];

// `timeupdate` przychodzi co ok. 0,25 s. Przyrost ponad ten próg to skok (przewinięcie), a nie oglądanie.
export const MAX_SKOK_S = 1.5;

// Suma przedziałów gubi końcówki między zdarzeniami, więc „obejrzał całość” liczymy od 97% długości.
const UDZIAL_KONCA = 0.97;

export type ZdarzenieProgu =
  | { nazwa: "wideo_start" }
  | { nazwa: "wideo_postep"; procent: 25 | 50 | 75 | 90 }
  | { nazwa: "wideo_koniec" };

// Przyrost obejrzanych sekund między dwoma odczytami `currentTime`; skok, cofnięcie i brak odniesienia = 0.
export function przyrostObejrzany(poprzedni: number | null, teraz: number): number {
  if (poprzedni === null) return 0;
  const roznica = teraz - poprzedni;
  return roznica > 0 && roznica <= MAX_SKOK_S ? roznica : 0;
}

function progOsiagniety(prog: Prog, obejrzane: number, dlugosc: number): boolean {
  if (prog === "start") return obejrzane > 0;
  const udzial = obejrzane / dlugosc;
  return prog === 100 ? udzial >= UDZIAL_KONCA : udzial * 100 >= prog;
}

// Progi, które trzeba wysłać teraz: osiągnięte, jeszcze niewysłane, w kolejności rosnącej.
export function progiDoWyslania(
  obejrzaneSekundy: number,
  dlugoscSekundy: number,
  juzWyslane: readonly Prog[],
): Prog[] {
  if (!Number.isFinite(dlugoscSekundy) || dlugoscSekundy <= 0) return [];
  return KOLEJNOSC_PROGOW.filter(
    (prog) => !juzWyslane.includes(prog) && progOsiagniety(prog, obejrzaneSekundy, dlugoscSekundy),
  );
}

export function zdarzenieDlaProgu(prog: Prog): ZdarzenieProgu {
  if (prog === "start") return { nazwa: "wideo_start" };
  if (prog === 100) return { nazwa: "wideo_koniec" };
  return { nazwa: "wideo_postep", procent: prog };
}
