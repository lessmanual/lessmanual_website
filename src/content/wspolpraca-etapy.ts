import { HOME_V4 } from "./home-v4";

// Etapy suwaka sekcji Współpraca (wariant C wybrany przez Bartka 08.12). Teksty biorą się z HOME_V4.wspolpraca;
// tu są tylko ikony pracy po naszej stronie. Cen w sekcji nie ma (decyzja Bartka 08.12: bez cennika jawnego).

export type RodzajPracy = "zakres" | "budowa" | "testy" | "pilnowanie" | "raport";

export type EtapWspolpracy = {
  nr: 1 | 2 | 3;
  naglowek: string;
  my: string;
  ty: string;
  dopisek: string | null;
  /** Ikony pracy po naszej stronie w tym etapie. */
  praca: readonly { rodzaj: RodzajPracy; podpis: string }[];
};

const PRACA: Record<1 | 2 | 3, EtapWspolpracy["praca"]> = {
  1: [{ rodzaj: "zakres", podpis: "Zakres na piśmie" }],
  2: [
    { rodzaj: "budowa", podpis: "Budowa" },
    { rodzaj: "testy", podpis: "Testy" },
  ],
  3: [
    { rodzaj: "pilnowanie", podpis: "Pilnowanie" },
    { rodzaj: "raport", podpis: "Raport" },
  ],
};

export const ETAPY_WSPOLPRACY: readonly EtapWspolpracy[] = HOME_V4.wspolpraca.kroki.map((krok) => ({
  nr: krok.nr,
  naglowek: krok.naglowek,
  my: krok.my,
  ty: krok.ty,
  dopisek: krok.dopisek,
  praca: PRACA[krok.nr],
}));

export const PODPIS_FILM_WKROTCE = "Film wkrótce";

export const ETYKIETA_MY = "My";
