import { HOME_V4 } from "./home-v4";

// Etapy suwaka sekcji Współpraca (wariant C wybrany przez Bartka 08.12). Teksty biorą się z HOME_V4.wspolpraca.
// Cen w sekcji nie ma (decyzja Bartka 08.12: bez cennika jawnego).

export type EtapWspolpracy = {
  nr: 1 | 2 | 3;
  naglowek: string;
  my: string;
  ty: string;
  dopisek: string | null;
};

export const ETAPY_WSPOLPRACY: readonly EtapWspolpracy[] = HOME_V4.wspolpraca.kroki.map((krok) => ({
  nr: krok.nr,
  naglowek: krok.naglowek,
  my: krok.my,
  ty: krok.ty,
  dopisek: krok.dopisek,
}));

export const ETYKIETA_MY = "My";
