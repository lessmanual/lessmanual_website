import { HOME_V4 } from "./home-v4";

// Dane trzech podglądów sekcji Współpraca (08.12, tor E3). Teksty biorą się z HOME_V4.wspolpraca; tu są tylko skróty
// do torów „My” i „Ty” oraz przypisanie kafli cen do etapów. Skróty wynikają z pełnych zdań kroków (bez nowych faktów).
// Wybrany wariant przejdzie do home-v4.ts, a ten plik zniknie.

export type RodzajPracy = "zakres" | "budowa" | "testy" | "pilnowanie" | "raport";

export type EtapWspolpracy = {
  nr: 1 | 2 | 3;
  naglowek: string;
  my: string;
  ty: string;
  dopisek: string | null;
  /** Skrót zdania „my” do wąskiego paska toru. */
  mySkrot: string;
  /** Ikony pracy po naszej stronie w tym etapie. */
  praca: readonly { rodzaj: RodzajPracy; podpis: string }[];
};

const SKROTY: Record<1 | 2 | 3, Pick<EtapWspolpracy, "mySkrot" | "praca">> = {
  1: {
    mySkrot: "Czytamy odpowiedzi i spisujemy zakres",
    praca: [{ rodzaj: "zakres", podpis: "Zakres na piśmie" }],
  },
  2: {
    mySkrot: "Budujemy i testujemy",
    praca: [
      { rodzaj: "budowa", podpis: "Budowa" },
      { rodzaj: "testy", podpis: "Testy" },
    ],
  },
  3: {
    mySkrot: "Pilnujemy i raportujemy co miesiąc",
    praca: [
      { rodzaj: "pilnowanie", podpis: "Pilnowanie" },
      { rodzaj: "raport", podpis: "Raport" },
    ],
  },
};

export const ETAPY_WSPOLPRACY: readonly EtapWspolpracy[] = HOME_V4.wspolpraca.kroki.map((krok) => ({
  nr: krok.nr,
  naglowek: krok.naglowek,
  my: krok.my,
  ty: krok.ty,
  dopisek: krok.dopisek,
  ...SKROTY[krok.nr],
}));

/** Etap, przy którym stoi kafel ceny (indeks zgodny z HOME_V4.wspolpraca.ceny.kafle). Hipoteza do potwierdzenia przez Bartka. */
export const ETAP_KAFLA_CENY: readonly (1 | 2 | 3)[] = [1, 1, 2, 3];

export const PODPIS_FILM_WKROTCE = "Film wkrótce";

export const ETYKIETA_MY = "My";
