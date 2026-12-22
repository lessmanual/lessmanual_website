import { describe, expect, it } from "vitest";
import { PROG_ZDECYDOWANY, WERSJA_PROGOW, ocen, punktyZaOpis, zdecyduj } from "@/content/formularz";
import {
  OPIS_DLUGI_BEZ_KONKRETU,
  OPIS_KROTKI,
  OPIS_PELNY,
  OPIS_Z_LICZBA,
  odpowiedz,
  odpowiedziPodstawowe,
  opis,
} from "./przyklady";
import type { OdpowiedziZgloszenia } from "./typy";

// Punktacja i ścieżki z R1 (CSO 08.12.2026, sekcja 3). Profile kontrolne są z tabeli „Profile kontrolne dla CTO”:
// każdy test opisuje, czemu dana firma ma trafić na dany ekran.

type Profil = {
  nazwa: string;
  odpowiedzi: OdpowiedziZgloszenia;
  poziom: "zdecydowany" | "wczesnie" | "szum" | "duza_firma";
  trasa: string;
  /** null = reguła twarda, punktów nie liczymy. */
  punkty: number | null;
  priorytet?: boolean;
};

const DWA_BOLE = odpowiedz("dokumenty", "maile");
const TRZY_BOLE = odpowiedz("dokumenty", "maile", "zamowienia");
const SIEDEM_BOLI = odpowiedz("dokumenty", "maile", "zamowienia", "oferty", "raporty", "telefony", "szukanie_informacji");
const SZESC_BOLI = odpowiedz("dokumenty", "maile", "zamowienia", "oferty", "raporty", "telefony");

const PROFILE: readonly Profil[] = [
  {
    nazwa: "właściciel, 31-100 osób, decyduje sam, 15-30 tys., w tym miesiącu, pełny opis, 2 bóle",
    odpowiedzi: odpowiedziPodstawowe({ bol: DWA_BOLE, termin: odpowiedz("w_tym_miesiacu") }),
    poziom: "zdecydowany",
    trasa: "A",
    punkty: 100,
    priorytet: true,
  },
  {
    nazwa: "właściciel, 10-30, „chcę zobaczyć na danych”, 7-15 tys., w tym miesiącu, opis z liczbą, 3 bóle",
    odpowiedzi: odpowiedziPodstawowe({
      bol: TRZY_BOLE,
      wielkosc: odpowiedz("os_10_30"),
      etap: odpowiedz("najpierw_zobaczyc"),
      budzet: odpowiedz("7_15k"),
      termin: odpowiedz("w_tym_miesiacu"),
      opis: opis(OPIS_Z_LICZBA),
    }),
    poziom: "zdecydowany",
    trasa: "C",
    punkty: 82,
    priorytet: false,
  },
  {
    nazwa: "właściciel, 10-30, „decyduję sam”, 7-15 tys., 3 miesiące, opis z liczbą, 1 ból (droga A zmieniona na C)",
    odpowiedzi: odpowiedziPodstawowe({
      bol: odpowiedz("dokumenty"),
      wielkosc: odpowiedz("os_10_30"),
      budzet: odpowiedz("7_15k"),
      opis: opis(OPIS_Z_LICZBA),
    }),
    poziom: "zdecydowany",
    trasa: "C",
    punkty: 82,
  },
  {
    nazwa: "właściciel, 1-9, „decyduję sam”, 15-30 tys., w tym miesiącu, pełny opis, 1 ból",
    odpowiedzi: odpowiedziPodstawowe({
      bol: odpowiedz("dokumenty"),
      wielkosc: odpowiedz("os_1_9"),
      termin: odpowiedz("w_tym_miesiacu"),
    }),
    poziom: "zdecydowany",
    trasa: "A",
    punkty: 88,
    priorytet: true,
  },
  {
    nazwa: "właściciel, 10-30, „nie wiem, od czego zacząć”, budżet nieznany, pół roku, opis od 80 znaków bez liczb, 3 bóle",
    odpowiedzi: odpowiedziPodstawowe({
      bol: TRZY_BOLE,
      wielkosc: odpowiedz("os_10_30"),
      etap: odpowiedz("nie_wiem_od_czego"),
      budzet: odpowiedz("nie_wiem"),
      termin: odpowiedz("pol_roku"),
      opis: opis(OPIS_DLUGI_BEZ_KONKRETU),
    }),
    poziom: "wczesnie",
    trasa: "wczesnie",
    punkty: 65,
  },
  {
    nazwa: "właściciel, 31-100, „decyduję sam”, do 7 tys., 3 miesiące, pełny opis, 2 bóle (sufit budżetu)",
    odpowiedzi: odpowiedziPodstawowe({ bol: DWA_BOLE, budzet: odpowiedz("do_7k") }),
    poziom: "wczesnie",
    trasa: "wczesnie",
    punkty: 77,
  },
  {
    nazwa: "wspólnik, 31-100, „porównuję oferty”, budżet nieznany, rozglądam się, opis od 80 znaków bez liczb, 7 bólów",
    odpowiedzi: odpowiedziPodstawowe({
      bol: SIEDEM_BOLI,
      rola: odpowiedz("wspolnik"),
      etap: odpowiedz("porownuje_oferty"),
      budzet: odpowiedz("nie_wiem"),
      termin: odpowiedz("rozgladam_sie"),
      opis: opis(OPIS_DLUGI_BEZ_KONKRETU),
    }),
    poziom: "wczesnie",
    trasa: "wczesnie",
    punkty: 45,
  },
  {
    nazwa: "dyrektor, 101-250, „decyduje zarząd”, 30-60 tys., 3 miesiące",
    odpowiedzi: odpowiedziPodstawowe({
      rola: odpowiedz("dyrektor"),
      wielkosc: odpowiedz("os_101_250"),
      etap: odpowiedz("decyduje_zarzad"),
      budzet: odpowiedz("30_60k"),
    }),
    poziom: "duza_firma",
    trasa: "duza_firma",
    punkty: null,
  },
  {
    nazwa: "test z 08.12: zbieram oferty, 10-30, budżet do 5 tys. (dziś: kalendarz 45 minut)",
    odpowiedzi: odpowiedziPodstawowe({
      rola: odpowiedz("zbieram_oferty"),
      wielkosc: odpowiedz("os_10_30"),
      budzet: odpowiedz("do_7k"),
      termin: odpowiedz("w_tym_miesiacu"),
    }),
    poziom: "szum",
    trasa: "odsiew",
    punkty: null,
  },
  {
    nazwa: "właściciel, 1-9, „decyduję sam”, 7-15 tys.",
    odpowiedzi: odpowiedziPodstawowe({ wielkosc: odpowiedz("os_1_9"), budzet: odpowiedz("7_15k") }),
    poziom: "szum",
    trasa: "odsiew",
    punkty: null,
  },
  {
    nazwa: "rola „Inna”, 10-30, „porównuję oferty”, budżet nieznany, rozglądam się, krótki opis, 6 bólów",
    odpowiedzi: odpowiedziPodstawowe({
      bol: SZESC_BOLI,
      rola: odpowiedz("inna"),
      wielkosc: odpowiedz("os_10_30"),
      etap: odpowiedz("porownuje_oferty"),
      budzet: odpowiedz("nie_wiem"),
      termin: odpowiedz("rozgladam_sie"),
      opis: opis(OPIS_KROTKI),
    }),
    poziom: "szum",
    trasa: "odsiew",
    punkty: 27,
  },
];

describe("profile kontrolne z R1 (sekcja 3)", () => {
  it.each(PROFILE)("$nazwa", ({ odpowiedzi, poziom, trasa, punkty, priorytet }) => {
    const decyzja = zdecyduj(odpowiedzi);
    expect(decyzja.ocena.poziom).toBe(poziom);
    expect(decyzja.trasa).toBe(trasa);
    expect(decyzja.ocena.punkty).toBe(punkty);
    if (priorytet !== undefined) {
      expect(decyzja.znaczniki.includes("priorytet")).toBe(priorytet);
    }
  });

  it("wynik niesie wersję progów, bo kalibracja po 20 zgłoszeniach porównuje zgłoszenia z różnych wersji", () => {
    expect(zdecyduj(odpowiedziPodstawowe()).ocena.wersjaProgow).toBe(WERSJA_PROGOW);
  });
});

describe("punkty", () => {
  it("składowe sumują się do wyniku, a pełny komplet daje 100", () => {
    const wynik = ocen(odpowiedziPodstawowe({ bol: DWA_BOLE, termin: odpowiedz("w_tym_miesiacu") }));
    expect(wynik.skladowe).toEqual({ bol: 5, rola: 20, wielkosc: 15, etap: 15, budzet: 20, termin: 15, opis: 10 });
    expect(wynik.punkty).toBe(100);
  });

  it("próg ZDECYDOWANY to 65 punktów: 65 przechodzi, 63 jeszcze nie", () => {
    expect(PROG_ZDECYDOWANY).toBe(65);
    // Wspólnik 18 + 31-100 osób 15 + „nie wiem, od czego zacząć” 10 + 15-30 tys. 20 + „rozglądam się” 0, bez bólu i opisu.
    const bazowe = {
      bol: SZESC_BOLI,
      rola: odpowiedz("wspolnik"),
      etap: odpowiedz("nie_wiem_od_czego"),
      termin: odpowiedz("rozgladam_sie"),
      opis: opis(OPIS_KROTKI),
    };
    const na63 = ocen(odpowiedziPodstawowe(bazowe));
    expect(na63.punkty).toBe(63);
    expect(na63.poziom).toBe("wczesnie");
    // Cztery bóle dają 2 punkty więcej: równo 65.
    const na65 = ocen(odpowiedziPodstawowe({ ...bazowe, bol: odpowiedz("dokumenty", "maile", "zamowienia", "oferty") }));
    expect(na65.punkty).toBe(65);
    expect(na65.poziom).toBe("zdecydowany");
  });

  it("ból: 1-3 zaznaczenia 5 pkt, 4-5 zaznaczeń 2 pkt, 6 i więcej 0 pkt", () => {
    const bol = (ids: string[]) => ocen(odpowiedziPodstawowe({ bol: odpowiedz(...ids) })).skladowe?.bol;
    expect(bol(["dokumenty"])).toBe(5);
    expect(bol(["dokumenty", "maile", "zamowienia"])).toBe(5);
    expect(bol(["dokumenty", "maile", "zamowienia", "oferty"])).toBe(2);
    expect(bol(["dokumenty", "maile", "zamowienia", "oferty", "raporty"])).toBe(2);
    expect(bol(["dokumenty", "maile", "zamowienia", "oferty", "raporty", "telefony"])).toBe(0);
  });

  it("opis: długość od 80 znaków, liczba i nazwa programu liczą się osobno", () => {
    expect(punktyZaOpis(OPIS_PELNY)).toBe(10);
    expect(punktyZaOpis(OPIS_Z_LICZBA)).toBe(7);
    expect(punktyZaOpis(OPIS_DLUGI_BEZ_KONKRETU)).toBe(4);
    expect(punktyZaOpis(OPIS_KROTKI)).toBe(0);
    // Liczba (365) i program (enova) bez długości: 3 + 3.
    expect(punktyZaOpis("Przepisujemy faktury do enova365.")).toBe(6);
    expect(punktyZaOpis("   ")).toBe(0);
  });
});

describe("reguły twarde i sufit", () => {
  it("odsiew idzie przed dużą firmą: ponad 250 osób z budżetem do 7 tys. i „rozglądam się” to SZUM", () => {
    const decyzja = zdecyduj(
      odpowiedziPodstawowe({
        wielkosc: odpowiedz("os_250_plus"),
        budzet: odpowiedz("do_7k"),
        termin: odpowiedz("rozgladam_sie"),
      }),
    );
    expect(decyzja.trasa).toBe("odsiew");
    expect(decyzja.ocena.reguly.length).toBeGreaterThan(0);
  });

  it("firma 1-9 osób z budżetem 15-30 tys. nie jest odsiewana, bo kalendarz dostaje od 15 tys.", () => {
    const decyzja = zdecyduj(odpowiedziPodstawowe({ wielkosc: odpowiedz("os_1_9") }));
    expect(decyzja.ocena.poziom).toBe("zdecydowany");
  });

  // Decyzja Bartka 22.12.2026: tak wypełniła formularz przychodnia, której dzień wcześniej wysłaliśmy wycenę.
  it("rola „Zbieram oferty” i „Porównuję kilka ofert” idzie do Bartka, nie do odmowy", () => {
    const decyzja = zdecyduj(
      odpowiedziPodstawowe({ rola: odpowiedz("zbieram_oferty"), etap: odpowiedz("porownuje_oferty") }),
    );
    expect(decyzja.trasa).toBe("duza_firma");
  });

  it.each([
    ["wielkość ponad 250 osób", { wielkosc: odpowiedz("os_250_plus") }],
    ["rola „Zbieram oferty dla zarządu”", { rola: odpowiedz("zbieram_oferty") }],
    ["odpowiedź „Decyzję podejmuje zarząd albo dział zakupów”", { etap: odpowiedz("decyduje_zarzad") }],
  ])("%s to DUŻA FIRMA bez kalendarza i bez punktów", (_nazwa, zmiany) => {
    const decyzja = zdecyduj(odpowiedziPodstawowe(zmiany));
    expect(decyzja.trasa).toBe("duza_firma");
    expect(decyzja.ocena.punkty).toBeNull();
    expect(decyzja.ocena.skladowe).toBeNull();
  });

  it("sufit WCZEŚNIE: rola „Dyrektor” przy ponad 65 punktach nie daje ZDECYDOWANY", () => {
    const decyzja = zdecyduj(odpowiedziPodstawowe({ rola: odpowiedz("dyrektor"), termin: odpowiedz("w_tym_miesiacu") }));
    expect(decyzja.ocena.punkty).toBeGreaterThanOrEqual(PROG_ZDECYDOWANY);
    expect(decyzja.ocena.poziom).toBe("wczesnie");
    expect(decyzja.ocena.reguly).toEqual(["sufit:rola_dyrektor_lub_inna"]);
    expect(decyzja.znaczniki).not.toContain("priorytet");
  });

  it("sufit WCZEŚNIE: budżet nieznany z terminem „pół roku” nie daje ZDECYDOWANY", () => {
    const decyzja = zdecyduj(odpowiedziPodstawowe({ budzet: odpowiedz("nie_wiem"), termin: odpowiedz("pol_roku") }));
    expect(decyzja.ocena.poziom).toBe("wczesnie");
  });

  it("budżet nieznany z terminem „3 miesiące” może być ZDECYDOWANY, bo sufit dotyczy tylko odległego terminu", () => {
    const decyzja = zdecyduj(odpowiedziPodstawowe({ budzet: odpowiedz("nie_wiem") }));
    expect(decyzja.ocena.poziom).toBe("zdecydowany");
  });

  it("poniżej 35 punktów bez reguły twardej to SZUM z punktami w wyniku", () => {
    const decyzja = zdecyduj(
      odpowiedziPodstawowe({
        bol: SZESC_BOLI,
        rola: odpowiedz("dyrektor"),
        wielkosc: odpowiedz("os_1_9"),
        etap: odpowiedz("porownuje_oferty"),
        budzet: odpowiedz("nie_wiem"),
        termin: odpowiedz("rozgladam_sie"),
        opis: opis(OPIS_KROTKI),
      }),
    );
    expect(decyzja.ocena.poziom).toBe("szum");
    expect(decyzja.ocena.punkty).toBe(8 + 3 + 2 + 6);
    expect(decyzja.trasa).toBe("odsiew");
  });

  it("odsiew nie niesie znaczników, bo nie ma rozmowy, którą trzeba przygotować", () => {
    const decyzja = zdecyduj(odpowiedziPodstawowe({ wielkosc: odpowiedz("os_1_9"), budzet: odpowiedz("do_7k") }));
    expect(decyzja.znaczniki).toEqual([]);
  });
});

describe("droga A, B, C", () => {
  it.each([
    ["rozmowa_i_zakres", "A"],
    ["nie_wiem_od_czego", "B"],
    ["najpierw_zobaczyc", "C"],
    ["proba_nieudana", "C"],
  ])("odpowiedź %s prowadzi do drogi %s, bo tak mapuje pytanie 4 o to, co musi się stać", (etap, droga) => {
    expect(zdecyduj(odpowiedziPodstawowe({ etap: odpowiedz(etap) })).trasa).toBe(droga);
  });

  it("„Próbowaliśmy już z kimś” prowadzi do drogi C ze znacznikiem, bo zaczynamy od pilota", () => {
    const d = zdecyduj(odpowiedziPodstawowe({ etap: odpowiedz("proba_nieudana") }));
    expect(d.trasa).toBe("C");
    expect(d.znaczniki).toContain("wczesniejsza_proba_nieudana");
  });

  it("duża firma z nieudaną próbą zostaje dużą firmą, ale znacznik idzie do CRM, bo Bartek ma znać historię", () => {
    const d = zdecyduj(
      odpowiedziPodstawowe({ etap: odpowiedz("proba_nieudana"), wielkosc: odpowiedz("os_250_plus") }),
    );
    expect(d.trasa).toBe("duza_firma");
    expect(d.znaczniki).toContain("wczesniejsza_proba_nieudana");
  });
});

describe("znaczniki", () => {
  it("budżet 7-15 tys. zł przy drodze A zmienia ją na C (pilot) i zostawia znacznik, bo klasa S zaczyna się od 15 500 zł", () => {
    const decyzja = zdecyduj(odpowiedziPodstawowe({ budzet: odpowiedz("7_15k") }));
    expect(decyzja.trasa).toBe("C");
    expect(decyzja.znaczniki).toContain("budzet_ponizej_S");
  });

  it("budżet 7-15 tys. zł przy drodze B zostaje drogą B bez znacznika, bo Mapa jest już właściwym krokiem", () => {
    const decyzja = zdecyduj(
      odpowiedziPodstawowe({ budzet: odpowiedz("7_15k"), etap: odpowiedz("nie_wiem_od_czego") }),
    );
    expect(decyzja.trasa).toBe("B");
    expect(decyzja.znaczniki).not.toContain("budzet_ponizej_S");
  });

  it("budżet od 15 tys. zł przy drodze A zostaje drogą A bez znaczników", () => {
    const decyzja = zdecyduj(odpowiedziPodstawowe({ budzet: odpowiedz("30_60k") }));
    expect(decyzja.trasa).toBe("A");
    expect(decyzja.znaczniki).toEqual([]);
  });

  it("„W tym miesiącu” z budżetem od 15 tys. zł dostaje priorytet (najbliższe 3 dni robocze)", () => {
    const decyzja = zdecyduj(
      odpowiedziPodstawowe({ termin: odpowiedz("w_tym_miesiacu"), budzet: odpowiedz("30_60k") }),
    );
    expect(decyzja.znaczniki).toContain("priorytet");
  });

  it("„W tym miesiącu” z budżetem 7-15 tys. zł nie dostaje priorytetu", () => {
    const decyzja = zdecyduj(
      odpowiedziPodstawowe({ termin: odpowiedz("w_tym_miesiacu"), budzet: odpowiedz("7_15k") }),
    );
    expect(decyzja.znaczniki).not.toContain("priorytet");
  });

  it("budżet od 15 tys. zł bez pilnego terminu nie dostaje priorytetu", () => {
    const decyzja = zdecyduj(odpowiedziPodstawowe({ budzet: odpowiedz("ponad_60k") }));
    expect(decyzja.znaczniki).not.toContain("priorytet");
  });
});

describe("osoba decyzyjna", () => {
  it("właściciel decydujący sam jest decydentem", () => {
    expect(zdecyduj(odpowiedziPodstawowe()).decydent).toBe(true);
  });

  // Decydenta wyznacza sama rola: o sposobie decyzji mówi pytanie 4 (punkty i droga), nie to pole.
  it("wspólnik jest decydentem", () => {
    expect(zdecyduj(odpowiedziPodstawowe({ rola: odpowiedz("wspolnik") })).decydent).toBe(true);
  });

  it("dyrektor nie jest decydentem", () => {
    expect(zdecyduj(odpowiedziPodstawowe({ rola: odpowiedz("dyrektor") })).decydent).toBe(false);
  });

  it("osoba zbierająca oferty nie jest decydentem", () => {
    expect(zdecyduj(odpowiedziPodstawowe({ rola: odpowiedz("zbieram_oferty") })).decydent).toBe(false);
  });
});
