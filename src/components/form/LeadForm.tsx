"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import {
  EKRAN_DUZA_FIRMA,
  EKRAN_WCZESNIE,
  ID_OPISU,
  KALENDARZ_ZGODA,
  KOMUNIKATY,
  KONTAKT,
  KONTAKT_DUZA_FIRMA,
  NIE_TERAZ,
  OPIS_MAPY,
  PO_WYSLANIU,
  PRZYKLADY_WCZESNIE,
  PYTANIA,
  PYTANIE_DROGA,
  START,
  WERSJA_FORMULARZA,
  ZGODA_MARKETING,
  ekranWynikuDrogi,
  odpowiedzDlaDrogi,
  zdecyduj,
  type OdpowiedzKonfig,
  type PytanieKonfig,
  type StanAutoodpowiedziKlienta,
  type Trasa,
  type TrasaZKalendarzem,
} from "@/content/formularz";
import { PRZERWA, trwaPrzerwa } from "@/content/przerwa";
import { LINKS } from "@/content/site";
import { trackEvent, ZDARZENIE_KALENDARZA, ZDARZENIE_ODSIEWU } from "@/lib/analytics";
import { twardeSpacje } from "@/lib/twarde-spacje";
import { zrodloDoFormularza, zrodloZAdresu, type ZrodloWejscia } from "@/lib/zrodlo-wejscia";
import {
  ZDARZENIE_ZGODY_COOKIES,
  czytajZgodeCookies,
  zapiszZgodeCookies,
} from "@/lib/consent";
import { adresKalendarza, terminZKomunikatu } from "@/lib/lead/kalendarz";
import { czytajStanAutoodpowiedzi } from "@/lib/lead/odpowiedz-api";
import { jestPoprawnymEmailem, sprawdzKontakt, sprawdzOpis, type SurowyKontakt } from "@/lib/lead/parsuj";
import type { PoleKontaktu, WybranaOdpowiedz } from "@/lib/lead/typy";
import {
  nasluchujPrefill,
  odbierzOczekujace,
  zastosujPrefill,
  type PrefillFormularza,
} from "@/lib/home/prefill";
import { ArrowRight } from "@/components/site/Icons";
import { wyslijZZapasem } from "@/lib/lead/wysylka";
import styles from "./LeadForm.module.css";

// Bez ekranu „start”: pierwsze pytanie widać od razu (uwaga Bartka 01.12, pusta karta z jednym przyciskiem).
type Ekran =
  | { rodzaj: "pytanie"; indeks: number }
  | { rodzaj: "kontakt" }
  | { rodzaj: "nie_teraz" }
  | { rodzaj: "wczesnie" }
  | { rodzaj: "odsiew_gotowe" }
  | { rodzaj: "duza_firma_gotowe" }
  | { rodzaj: "droga"; trasa: TrasaZKalendarzem };

type Odpowiedzi = Record<string, WybranaOdpowiedz>;
type BledyKontaktu = Partial<Record<PoleKontaktu, string>>;

const LICZBA_PYTAN = PYTANIA.length;
/** Tyle widać zaznaczenie odpowiedzi jednokrotnej, zanim formularz sam przejdzie do następnego pytania. */
const PAUZA_PO_WYBORZE_MS = 250;
const KLAWISZE_STRZALEK = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

/** Odpowiedź jednokrotna przechodzi dalej sama, chyba że wymaga dopisania tekstu (wtedy jest „Dalej”). */
function przechodziSama(pytanie: PytanieKonfig, odpowiedz: OdpowiedzKonfig): boolean {
  return pytanie.typ === "single" && odpowiedz.pole === undefined;
}
const PUSTY_KONTAKT: SurowyKontakt = { imie: "", firma: "", strona: "", email: "", telefon: "", skad: "" };

function jestObiektem(wartosc: unknown): wartosc is Record<string, unknown> {
  return typeof wartosc === "object" && wartosc !== null && !Array.isArray(wartosc);
}

function jestTrasaZKalendarzem(wartosc: unknown): wartosc is TrasaZKalendarzem {
  return wartosc === "A" || wartosc === "B" || wartosc === "C" || wartosc === "wczesnie";
}

type WynikWyslania =
  | { ok: true; trasa: Trasa; rezerwacja: string | null; autoodpowiedz: StanAutoodpowiedziKlienta }
  | { ok: false; komunikat: string };

/** Fire-and-forget: brak zapisu terminu nie może psuć rezerwacji, którą klient już zrobił w Cal.com. */
async function wyslijTermin(rezerwacja: string, termin: string): Promise<void> {
  try {
    await fetch("/api/formularz/termin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rezerwacja, termin }),
    });
  } catch {
    // Zgłoszenie jest już w CRM, a Bartek zobaczy rezerwację w Cal.com.
  }
}

async function wyslijZgloszenie(tresc: object): Promise<WynikWyslania> {
  try {
    // Najpierw adres chroniony przez BotID; gdy ochrona w przeglądarce zawiedzie, adres zapasowy (src/lib/lead/wysylka.ts).
    const cialo = JSON.stringify(tresc);
    const odpowiedz = await wyslijZZapasem((adres, sygnal) =>
      fetch(adres, { method: "POST", headers: { "Content-Type": "application/json" }, body: cialo, signal: sygnal }),
    );
    const json: unknown = await odpowiedz.json().catch(() => null);
    if (odpowiedz.ok && jestObiektem(json) && json.ok === true) {
      if (jestTrasaZKalendarzem(json.route) || json.route === "odsiew" || json.route === "duza_firma") {
        return {
          ok: true,
          trasa: json.route,
          rezerwacja: typeof json.rezerwacja === "string" ? json.rezerwacja : null,
          autoodpowiedz: czytajStanAutoodpowiedzi(json),
        };
      }
    }
    // Jedna kwestia błędu dla każdej przyczyny (TEKSTY v3, sekcja 13); szczegół jest w logu serwera.
    return { ok: false, komunikat: KOMUNIKATY.bladWysylki };
  } catch {
    return { ok: false, komunikat: KOMUNIKATY.bladWysylki };
  }
}

function dopiszTekst(wybrane: WybranaOdpowiedz | undefined, id: string, wartosc: string): WybranaOdpowiedz {
  return { ids: wybrane?.ids ?? [], teksty: { ...(wybrane?.teksty ?? {}), [id]: wartosc } };
}

const MAKS_DLUGOSC_KALKULATORA = 300;

/** Bezpieczne oczyszczenie parametru `?kalkulator=...` z adresu URL przed wstawieniem do opisu problemu. */
function oczyscParametrKalkulatora(surowy: string | null): string | null {
  if (surowy === null) return null;
  const czysty = surowy
    .replace(/[\u0000-\u001F\u007F]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAKS_DLUGOSC_KALKULATORA);
  return czysty.length > 0 ? czysty : null;
}

/** Mapowanie parametru `?system=...` (z kalkulatora zwrotu) na identyfikatory odpowiedzi w pierwszym pytaniu (`bol`). */
function bolDlaParametruSystem(system: string | null, notatka: string | null): readonly string[] {
  const opisMalymi = (notatka ?? "").toLowerCase();
  switch (system) {
    case "sprzedaz":
      return ["szukanie_klientow", "oferty"];
    case "operacje":
      if (opisMalymi.includes("raport")) {
        return ["raporty", "programy_nie_lacza"];
      }
      if (opisMalymi.includes("zamów") || opisMalymi.includes("zamow") || opisMalymi.includes("ofert")) {
        return ["zamowienia", "oferty"];
      }
      return ["zamowienia", "raporty"];
    case "logistyka":
      return ["dokumenty"];
    case "recepcja":
      return ["telefony", "maile"];
    default:
      return [];
  }
}

type PoleTekstoweProps = {
  id: string;
  etykieta: string;
  wartosc: string;
  blad?: string;
  typ?: "text" | "email" | "tel" | "url";
  autoComplete?: string;
  placeholder?: string;
  onZmiana: (wartosc: string) => void;
};

function PoleTekstowe({ id, etykieta, wartosc, blad, typ = "text", autoComplete, placeholder, onZmiana }: PoleTekstoweProps) {
  const opisId = `${id}-blad`;
  return (
    <div className={styles.pole}>
      <label htmlFor={id} className={styles.etykieta}>
        {etykieta}
      </label>
      <input
        id={id}
        type={typ}
        value={wartosc}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={blad ? true : undefined}
        aria-describedby={blad ? opisId : undefined}
        className={styles.wejscie}
        onChange={(zdarzenie) => onZmiana(zdarzenie.target.value)}
      />
      {blad ? (
        <p id={opisId} className={styles.blad}>
          {blad}
        </p>
      ) : null}
    </div>
  );
}

export function LeadForm() {
  const reduce = useReducedMotion() === true;
  const identyfikator = useId();
  const idKwestii = `${identyfikator}-kwestia`;
  const idEmailaOdsiewu = `${identyfikator}-email-odsiew`;
  const idZgody = `${identyfikator}-zgoda`;
  const [ekran, setEkran] = useState<Ekran>({ rodzaj: "pytanie", indeks: 0 });
  const [odpowiedzi, setOdpowiedzi] = useState<Odpowiedzi>({});
  const [bladPytania, setBladPytania] = useState<string | null>(null);
  // Wejście z „Zacznij od Mapy AI” (`?droga=B`): nad pierwszym pytaniem jedno zdanie o Mapie, żeby formularz
  // nie milczał o tym, po co kliknięto (QA 10.12).
  const [zMapa, setZMapa] = useState(false);
  // Wejście z kalkulatora zwrotu (`?kalkulator=...`): krótka notatka trafia automatycznie do pola opisu.
  const [notatkaKalkulatora, setNotatkaKalkulatora] = useState<string | null>(null);
  const [kontakt, setKontakt] = useState<SurowyKontakt>(PUSTY_KONTAKT);
  const [bledyKontaktu, setBledyKontaktu] = useState<BledyKontaktu>({});
  const [zgoda, setZgoda] = useState(false);
  const [zgodaMarketing, setZgodaMarketing] = useState(false);
  const [bladZgody, setBladZgody] = useState<string | null>(null);
  const [pokazKalendarz, setPokazKalendarz] = useState(false);
  const [rezerwacja, setRezerwacja] = useState<string | null>(null);
  const ramkaRef = useRef<HTMLIFrameElement | null>(null);
  const terminWyslanyRef = useRef(false);
  const [emailOdsiewu, setEmailOdsiewu] = useState("");
  const [bladEmailaOdsiewu, setBladEmailaOdsiewu] = useState<string | null>(null);
  const [pulapka, setPulapka] = useState("");
  const [wysylanie, setWysylanie] = useState(false);
  const [bladSerwera, setBladSerwera] = useState<string | null>(null);
  // Mail „w kilka minut” tylko wtedy, gdy agent faktycznie przyjął zgłoszenie (odpowiedź API, src/lib/lead/odpowiedz-api.ts).
  const [autoodpowiedz, setAutoodpowiedz] = useState<StanAutoodpowiedziKlienta>("brak");
  // Licznik nieudanych prób wysyłki na ekranie „Nie teraz”: po jego zmianie (po renderze) idzie fokus i ogłoszenie błędu.
  const [probyOdsiewu, setProbyOdsiewu] = useState(0);
  const celFokusuOdsiewuRef = useRef<string | null>(null);
  const startRef = useRef(0);
  const rozpoczetoRef = useRef(false);
  const przejscieRef = useRef<number | null>(null);
  const strzalkaRef = useRef(false);
  const naglowekRef = useRef<HTMLHeadingElement | null>(null);
  const poprzedniKluczRef = useRef<string | null>(null);
  // Źródło wejścia (R1): `utm_source` z adresu i strona odsyłająca, bez pytania w formularzu; do CRM idzie kanał.
  const zrodloRef = useRef<ZrodloWejscia>({
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    referrer: null,
    strona_wejscia: null,
  });

  // Czas wypełnienia (antyspam po stronie serwera) liczymy od montażu, a od pierwszej odpowiedzi, gdy ta padnie.
  useEffect(() => {
    startRef.current = Date.now();
    return () => {
      if (przejscieRef.current !== null) {
        window.clearTimeout(przejscieRef.current);
        // Zerujemy, bo ponowny montaż z tym samym ref (StrictMode, Fast Refresh) blokowałby kolejne wybory.
        przejscieRef.current = null;
      }
    };
  }, []);

  const kluczEkranu = ekran.rodzaj === "pytanie" ? `pytanie-${ekran.indeks}` : ekran.rodzaj;
  // Stały identyfikator kroku dla testów i pomiaru: id pytania albo nazwa ekranu (kontakt, droga, nie_teraz...).
  const idKroku = ekran.rodzaj === "pytanie" ? (PYTANIA[ekran.indeks]?.id ?? kluczEkranu) : ekran.rodzaj;

  // Po zmianie ekranu fokus trafia na nagłówek, żeby czytnik ekranu i klawiatura zaczęły od nowego kroku.
  // Porównanie z poprzednim kluczem, nie flaga „pierwszy render”: od 01.12 pierwszy ekran ma nagłówek, a podwójny
  // efekt w trybie StrictMode ustawiał na nim fokus przy montażu i przewijał stronę z hero do formularza.
  useEffect(() => {
    const poprzedni = poprzedniKluczRef.current;
    poprzedniKluczRef.current = kluczEkranu;
    // null = montaż: nie zabieramy fokusu stronie, która dopiero się wczytała.
    if (poprzedni === null || poprzedni === kluczEkranu) {
      return;
    }
    // Sam fokus przewijał tylko do nagłówka pytania, więc na telefonie „Pytanie 5 z 7” i podpowiedź z ceną zostawały nad
    // ekranem (przegląd 30.12). Pokazujemy kartę od góry, gdy jej początek jest nad ekranem albo pytanie pod nim.
    const naglowek = naglowekRef.current;
    naglowek?.focus({ preventScroll: true });
    const karta = document.getElementById("formularz-karta");
    if (!naglowek || !karta) return;
    const pasek = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (karta.getBoundingClientRect().top < pasek || naglowek.getBoundingClientRect().bottom > window.innerHeight) {
      karta.scrollIntoView({ block: "start" });
    }
  }, [kluczEkranu]);

  // Wstępne zaznaczenie pytania o decyzję z `?droga=A|B|C` oraz bezpieczny prefill z kalkulatora
  // (`?system=<dzial>&kalkulator=<podsumowanie>`), raz po zamontowaniu (bez useSearchParams, żeby
  // strona nie traciła statycznego renderu). Tylko raz: nasłuch hashchange nadpisywał własny wybór
  // użytkownika po kliknięciu dowolnej kotwicy (QA 11.11).
  useEffect(() => {
    const parametry = new URLSearchParams(window.location.search);
    const droga = parametry.get("droga");
    // Tylko włącza: klik w link sprzed zamontowania formularza (kolejka prefill) też mógł już pokazać zdanie o Mapie.
    if (droga === "B") setZMapa(true);
    const idOdpowiedzi = odpowiedzDlaDrogi(droga);
    const wynikKalkulatora = oczyscParametrKalkulatora(parametry.get("kalkulator"));
    const bolZSystemu = bolDlaParametruSystem(parametry.get("system"), wynikKalkulatora);
    if (wynikKalkulatora !== null) {
      setNotatkaKalkulatora(wynikKalkulatora);
    }
    if (idOdpowiedzi === null && wynikKalkulatora === null && bolZSystemu.length === 0) {
      return;
    }
    setOdpowiedzi((poprzednie) => {
      let wynik = poprzednie;
      if (idOdpowiedzi !== null) {
        wynik = { ...wynik, [PYTANIE_DROGA]: { ids: [idOdpowiedzi], teksty: {} } };
      }
      if (bolZSystemu.length > 0) {
        wynik = zastosujPrefill(wynik, { rodzaj: "bol", ids: bolZSystemu, inne: null });
      }
      if (wynikKalkulatora !== null && (wynik[ID_OPISU]?.teksty[ID_OPISU] ?? "").trim() === "") {
        wynik = { ...wynik, [ID_OPISU]: { ids: [ID_OPISU], teksty: { [ID_OPISU]: wynikKalkulatora } } };
      }
      return wynik;
    });
  }, []);

  useEffect(() => {
    // Źródło z pierwszego wejścia w tej karcie (zapisuje je `ZapamietajZrodlo`), a gdy go brak, z bieżącego adresu.
    // Bez zgody analitycznej karty nawet nie czytamy (art. 399 PKE obejmuje też dostęp); źródło z bieżącego adresu.
    let magazyn: Storage | null = null;
    try {
      magazyn = czytajZgodeCookies().analityczne ? window.sessionStorage : null;
    } catch {
      magazyn = null;
    }
    zrodloRef.current = zrodloDoFormularza(
      magazyn,
      zrodloZAdresu(window.location.search, document.referrer, window.location.host, window.location.pathname),
    );
  }, []);

  // Prefill z kart działów („Tak, to u nas”): najpierw to, co kliknięto przed montażem formularza, potem nasłuch.
  useEffect(() => {
    const zastosuj = (p: PrefillFormularza) => {
      // Droga z linku „Zacznij od Mapy AI” (klik bez przeładowania) pokazuje też opis Mapy nad pierwszym pytaniem.
      if (p.rodzaj === "droga") setZMapa(p.droga === "B");
      setOdpowiedzi((poprzednie) => zastosujPrefill(poprzednie, p));
    };
    odbierzOczekujace().forEach(zastosuj);
    return nasluchujPrefill(zastosuj);
  }, []);

  // Ramka Cal.com ładuje się tylko za zgodą (audyt P1): zapisana zgoda na kategorię „kalendarz”
  // odsłania ją od razu, a zmiana zgody w banerze w trakcie wizyty działa bez przeładowania.
  const naEkranieDrogi = ekran.rodzaj === "droga";
  useEffect(() => {
    if (!naEkranieDrogi) {
      return;
    }
    const odczytaj = () => setPokazKalendarz(czytajZgodeCookies().kalendarz);
    odczytaj();
    window.addEventListener(ZDARZENIE_ZGODY_COOKIES, odczytaj);
    return () => window.removeEventListener(ZDARZENIE_ZGODY_COOKIES, odczytaj);
  }, [naEkranieDrogi]);

  // Po rezerwacji w ramce Cal.com przysyła `postMessage` z datą startu; przekazujemy ją do CRM.
  // Tylko wiadomości z okna tej ramki i z domeny Cal.com; jeden zapis na wizytę na ekranie.
  const trasaDrogi = ekran.rodzaj === "droga" ? ekran.trasa : null;
  useEffect(() => {
    if (!naEkranieDrogi || !pokazKalendarz || rezerwacja === null) {
      return;
    }
    const naWiadomosc = (zdarzenie: MessageEvent) => {
      if (terminWyslanyRef.current || zdarzenie.source !== ramkaRef.current?.contentWindow) {
        return;
      }
      const termin = terminZKomunikatu(zdarzenie.origin, zdarzenie.data);
      if (termin === null) {
        return;
      }
      terminWyslanyRef.current = true;
      if (trasaDrogi !== null) {
        trackEvent("calendar_booked", { route: trasaDrogi });
      }
      void wyslijTermin(rezerwacja, termin);
    };
    window.addEventListener("message", naWiadomosc);
    return () => window.removeEventListener("message", naWiadomosc);
  }, [naEkranieDrogi, pokazKalendarz, rezerwacja, trasaDrogi]);

  function pokazKalendarzPoKliknieciu() {
    // Kliknięcie to świadomy wybór: zapisujemy zgodę na „kalendarz”, zachowując wybór analityki.
    zapiszZgodeCookies({ analityczne: czytajZgodeCookies().analityczne, kalendarz: true });
    if (trasaDrogi !== null) {
      trackEvent(ZDARZENIE_KALENDARZA, { route: trasaDrogi, cel: "embed" });
    }
    setPokazKalendarz(true);
  }

  // Walidacja przy zmianie tylko dla pola, które już ma błąd: błąd gaśnie po poprawie, a nowe
  // błędy nie pojawiają się w trakcie pisania (QA 11.11).
  function zmienPoleKontaktu(pole: PoleKontaktu, wartosc: string) {
    const nowy = { ...kontakt, [pole]: wartosc };
    setKontakt(nowy);
    if (bledyKontaktu[pole] !== undefined) {
      const aktualny = sprawdzKontakt(nowy)[pole];
      setBledyKontaktu((poprzednie) => {
        const reszta = { ...poprzednie };
        if (aktualny === undefined) {
          delete reszta[pole];
        } else {
          reszta[pole] = aktualny;
        }
        return reszta;
      });
    }
  }

  function zmienEmailOdsiewu(wartosc: string) {
    setEmailOdsiewu(wartosc);
    if (bladEmailaOdsiewu !== null && jestPoprawnymEmailem(wartosc.trim())) {
      setBladEmailaOdsiewu(null);
    }
  }

  function przejdzDo(nowy: Ekran) {
    // Każda zmiana ekranu (też „Wstecz” w trakcie pauzy po wyborze) kasuje zaplanowane samodzielne przejście.
    if (przejscieRef.current !== null) {
      window.clearTimeout(przejscieRef.current);
      przejscieRef.current = null;
    }
    setBladPytania(null);
    setBladSerwera(null);
    setEkran(nowy);
  }

  // Bez przycisku „Zaczynamy” start formularza to pierwsza odpowiedź (zdarzenie form_start zostaje dla GA4).
  function oznaczStart() {
    if (rozpoczetoRef.current) {
      return;
    }
    rozpoczetoRef.current = true;
    startRef.current = Date.now();
    trackEvent("form_start");
  }

  function wybierz(pytanie: PytanieKonfig, idOdpowiedzi: string) {
    oznaczStart();
    setBladPytania(null);
    setOdpowiedzi((poprzednie) => {
      const biezace = poprzednie[pytanie.id];
      if (pytanie.typ === "single") {
        return { ...poprzednie, [pytanie.id]: { ids: [idOdpowiedzi], teksty: {} } };
      }
      const ids = biezace?.ids ?? [];
      const juzJest = ids.includes(idOdpowiedzi);
      const noweIds = juzJest ? ids.filter((id) => id !== idOdpowiedzi) : [...ids, idOdpowiedzi];
      const teksty = { ...(biezace?.teksty ?? {}) };
      if (juzJest) {
        delete teksty[idOdpowiedzi];
      }
      return { ...poprzednie, [pytanie.id]: { ids: noweIds, teksty } };
    });
  }

  function ustawTekst(pytanie: PytanieKonfig, idOdpowiedzi: string, wartosc: string) {
    oznaczStart();
    setBladPytania(null);
    setOdpowiedzi((poprzednie) => ({
      ...poprzednie,
      [pytanie.id]: dopiszTekst(poprzednie[pytanie.id], idOdpowiedzi, wartosc),
    }));
  }

  function ustawOpis(pytanie: PytanieKonfig, wartosc: string) {
    oznaczStart();
    setBladPytania(null);
    setOdpowiedzi((poprzednie) => ({
      ...poprzednie,
      [pytanie.id]: { ids: [ID_OPISU], teksty: { [ID_OPISU]: wartosc } },
    }));
  }

  function pokazBladPytania(komunikat: string) {
    setBladPytania(komunikat);
    naglowekRef.current?.focus();
  }

  function dalej(indeks: number, zdarzenie: FormEvent) {
    zdarzenie.preventDefault();
    przejdzPoPytaniu(indeks, odpowiedzi);
  }

  /**
   * Klik (mysz, dotyk), Spacja albo Enter na odpowiedzi jednokrotnej: zaznacza i po krótkiej pauzie przechodzi dalej,
   * jak klawisze działów w hero (uwaga Bartka 01.12). Strzałki tylko przesuwają zaznaczenie, żeby klawiaturą
   * dało się przejrzeć odpowiedzi przed wyborem.
   */
  function wybierzIPrzejdz(indeks: number, pytanie: PytanieKonfig, odpowiedz: OdpowiedzKonfig) {
    if (przejscieRef.current !== null) {
      return;
    }
    wybierz(pytanie, odpowiedz.id);
    if (!przechodziSama(pytanie, odpowiedz)) {
      return;
    }
    // Stan odpowiedzi jeszcze się nie odświeżył, więc walidacja i decyzja dostają nowy komplet wprost.
    const nowe: Odpowiedzi = { ...odpowiedzi, [pytanie.id]: { ids: [odpowiedz.id], teksty: {} } };
    if (reduce) {
      przejdzPoPytaniu(indeks, nowe);
      return;
    }
    przejscieRef.current = window.setTimeout(() => {
      przejscieRef.current = null;
      przejdzPoPytaniu(indeks, nowe);
    }, PAUZA_PO_WYBORZE_MS);
  }

  function przejdzPoPytaniu(indeks: number, komplet: Odpowiedzi) {
    const pytanie = PYTANIA[indeks];
    if (!pytanie) {
      return;
    }
    const wybrane = komplet[pytanie.id];
    if (pytanie.typ === "tekst" && pytanie.opis !== undefined) {
      const blad = sprawdzOpis(wybrane?.teksty[ID_OPISU] ?? "", pytanie.opis);
      if (blad !== null) {
        pokazBladPytania(blad === "za_krotki" ? KOMUNIKATY.opisZaKrotki : KOMUNIKATY.opisZaDlugi);
        return;
      }
    } else if (!wybrane || wybrane.ids.length === 0) {
      pokazBladPytania(
        pytanie.typ === "single" ? KOMUNIKATY.brakOdpowiedziSingle : KOMUNIKATY.brakOdpowiedziMulti,
      );
      return;
    }
    const brakPola = pytanie.odpowiedzi.some(
      (odpowiedz) =>
        wybrane.ids.includes(odpowiedz.id) &&
        odpowiedz.pole?.wymagane === true &&
        (wybrane.teksty[odpowiedz.id] ?? "").trim().length === 0,
    );
    if (brakPola) {
      pokazBladPytania(KOMUNIKATY.brakPola);
      return;
    }
    if (indeks + 1 < LICZBA_PYTAN) {
      trackEvent("form_step", { step: indeks + 2 });
      przejdzDo({ rodzaj: "pytanie", indeks: indeks + 1 });
      return;
    }
    // Decyzja po ostatnim pytaniu (R1): SZUM kończy się przykładami, WCZEŚNIE daje wybór, reszta przechodzi do danych.
    const trasa = zdecyduj(komplet).trasa;
    przejdzDo(
      trasa === "odsiew" ? { rodzaj: "nie_teraz" } : trasa === "wczesnie" ? { rodzaj: "wczesnie" } : { rodzaj: "kontakt" },
    );
  }

  function wstecz() {
    if (ekran.rodzaj === "pytanie" && ekran.indeks > 0) {
      przejdzDo({ rodzaj: "pytanie", indeks: ekran.indeks - 1 });
    } else if (ekran.rodzaj === "kontakt" || ekran.rodzaj === "nie_teraz") {
      // Na ścieżce WCZEŚNIE te ekrany otwiera przycisk z ekranu wyboru, więc „Wstecz” wraca tam.
      przejdzDo(
        zdecyduj(odpowiedzi).trasa === "wczesnie" ? { rodzaj: "wczesnie" } : { rodzaj: "pytanie", indeks: LICZBA_PYTAN - 1 },
      );
    } else if (ekran.rodzaj === "wczesnie") {
      przejdzDo({ rodzaj: "pytanie", indeks: LICZBA_PYTAN - 1 });
    }
  }

  async function wyslijKontakt(zdarzenie: FormEvent) {
    zdarzenie.preventDefault();
    if (wysylanie) {
      return;
    }
    const bledy = sprawdzKontakt(kontakt);
    setBledyKontaktu(bledy);
    setBladZgody(zgoda ? null : KOMUNIKATY.brakZgodyKontakt);
    if (Object.keys(bledy).length > 0 || !zgoda) {
      naglowekRef.current?.focus();
      return;
    }
    setWysylanie(true);
    setBladSerwera(null);
    const wynik = await wyslijZgloszenie({
      rodzaj: "zgloszenie",
      wersja: WERSJA_FORMULARZA,
      wypelnianieMs: Date.now() - startRef.current,
      pole_kontrolne: pulapka,
      zgoda,
      zgodaMarketing,
      odpowiedzi,
      kontakt,
      zrodlo: zrodloRef.current,
    });
    setWysylanie(false);
    if (wynik.ok) {
      setAutoodpowiedz(wynik.autoodpowiedz);
    }
    if (wynik.ok && jestTrasaZKalendarzem(wynik.trasa)) {
      trackEvent("form_submit", { route: wynik.trasa });
      setRezerwacja(wynik.rezerwacja);
      terminWyslanyRef.current = false;
      przejdzDo({ rodzaj: "droga", trasa: wynik.trasa });
      return;
    }
    if (wynik.ok && wynik.trasa === "duza_firma") {
      trackEvent("form_submit", { route: "duza_firma" });
      przejdzDo({ rodzaj: "duza_firma_gotowe" });
      return;
    }
    setBladSerwera(wynik.ok ? KOMUNIKATY.bladWysylki : wynik.komunikat);
  }

  async function wyslijOdsiew(zdarzenie: FormEvent) {
    zdarzenie.preventDefault();
    if (wysylanie) {
      return;
    }
    const email = emailOdsiewu.trim();
    const bladEmaila = jestPoprawnymEmailem(email) ? null : KOMUNIKATY.bladEmaila;
    setBladEmailaOdsiewu(bladEmaila);
    setBladZgody(zgoda ? null : KOMUNIKATY.brakZgodyOdsiew);
    if (bladEmaila !== null || !zgoda) {
      // Ekran „Nie teraz” nie ma nagłówka z komunikatem błędu jak ekran danych. Fokus na pierwsze pole z błędem idzie
      // dopiero po renderze (efekt na liczniku prób), bo wcześniej pole nie ma jeszcze aria-invalid ani aria-describedby;
      // a gdy fokus już stoi w tym polu (Enter z e-maila), ogłasza błąd region role="alert" z nowym kluczem.
      celFokusuOdsiewuRef.current = bladEmaila !== null ? idEmailaOdsiewu : idZgody;
      setProbyOdsiewu((poprzednie) => poprzednie + 1);
      return;
    }
    setWysylanie(true);
    setBladSerwera(null);
    const wynik = await wyslijZgloszenie({
      rodzaj: "odsiew",
      wersja: WERSJA_FORMULARZA,
      wypelnianieMs: Date.now() - startRef.current,
      pole_kontrolne: pulapka,
      zgoda,
      zgodaMarketing,
      odpowiedzi,
      email,
      zrodlo: zrodloRef.current,
    });
    setWysylanie(false);
    if (wynik.ok) {
      setAutoodpowiedz(wynik.autoodpowiedz);
      // Odsiew to nie lead: osobna nazwa, żeby zdarzenie kluczowe GA4 `form_submit` nie liczyło odmów (R6 P7).
      trackEvent(ZDARZENIE_ODSIEWU, { route: "odsiew" });
      przejdzDo({ rodzaj: "odsiew_gotowe" });
      return;
    }
    setBladSerwera(wynik.komunikat);
  }

  // Ekran „sam e-mail” ma dwa warianty: SZUM („Nie teraz”) i WCZEŚNIE po wyborze przykładów zamiast Mapy.
  function tekstyOdsiewu() {
    if (zdecyduj(odpowiedzi).trasa === "wczesnie") {
      return { ...PRZYKLADY_WCZESNIE, pomylka: null };
    }
    return NIE_TERAZ;
  }

  // Po nieudanej próbie wysyłki na „Nie teraz”: fokus na pole z błędem dopiero po zatwierdzeniu renderu, gdy pole ma już
  // aria-invalid i aria-describedby (w handlerze ich jeszcze nie było).
  useEffect(() => {
    if (probyOdsiewu === 0) {
      return;
    }
    const cel = celFokusuOdsiewuRef.current;
    if (cel !== null) {
      document.getElementById(cel)?.focus();
    }
  }, [probyOdsiewu]);

  // Region alertu z nowym kluczem przy każdej próbie: ogłasza błąd także wtedy, gdy fokus już stał w polu e-mail
  // (wysyłka Enterem) i `focus()` niczego nie zmienia, oraz przy powtórzeniu tego samego błędu.
  const trescOgloszeniaOdsiewu = [bladEmailaOdsiewu, bladZgody].filter((blad) => blad !== null).join(" ");
  const ogloszenieOdsiewu =
    probyOdsiewu > 0 && trescOgloszeniaOdsiewu !== "" ? (
      <p key={probyOdsiewu} role="alert" className={styles.ogloszenie}>
        {trescOgloszeniaOdsiewu}
      </p>
    ) : null;

  // --- podpowiedź nad pytaniem (jedyny region aria-live; zmienia się razem z ekranem) ---
  // Duża firma nie dostaje kalendarza: dymek i przycisk nie mogą zapowiadać terminu (GHOST 08.12).
  const dlaDuzejFirmy = ekran.rodzaj === "kontakt" && zdecyduj(odpowiedzi).trasa === "duza_firma";

  function kwestiaEkranu(): string {
    if (wysylanie) {
      return KOMUNIKATY.wysylanie;
    }
    if (bladSerwera) {
      return bladSerwera;
    }
    switch (ekran.rodzaj) {
      case "pytanie": {
        const pytanie = PYTANIA[ekran.indeks];
        // Wskazówka pierwszego kroku (START) stoi w drobnym tekście pod pytaniem, razem z „Możesz zaznaczyć kilka”.
        return bladPytania ?? pytanie?.podpowiedz ?? "";
      }
      case "kontakt":
        if (Object.keys(bledyKontaktu).length > 0 || bladZgody) {
          return KONTAKT.podpowiedzBlad;
        }
        return dlaDuzejFirmy ? KONTAKT_DUZA_FIRMA.podpowiedz : KONTAKT.podpowiedz;
      case "nie_teraz":
        return tekstyOdsiewu().podpowiedz;
      case "wczesnie":
        return EKRAN_WCZESNIE.podpowiedz;
      case "odsiew_gotowe":
        return tekstyOdsiewu().potwierdzeniePodpowiedz[autoodpowiedz];
      case "duza_firma_gotowe":
        return EKRAN_DUZA_FIRMA.podpowiedz;
      case "droga":
        return ekranWynikuDrogi(ekran.trasa, zdecyduj(odpowiedzi).znaczniki).podpowiedz;
    }
  }

  const postep = ekran.rodzaj === "pytanie" ? ekran.indeks + 1 : null;
  const kwestia = kwestiaEkranu();
  const jestBlad = bladPytania !== null || bladSerwera !== null;

  // Serwer nie zna ustawienia „ogranicz ruch”, więc stan początkowy jest zawsze ten sam (inaczej hydratacja zostawiała
  // pierwszy krok przesunięty o 14 px). Przy ograniczonym ruchu krok pojawia się od razu.
  const przejscie = {
    initial: { opacity: 0, x: 14 },
    animate: { opacity: 1, x: 0 },
    transition: reduce ? { duration: 0 } : { duration: 0.22, ease: [0.2, 0, 0, 1] as const },
  };

  const przyciskWstecz = (
    <button type="button" className={`lm-btn lm-btn--secondary ${styles.wstecz}`} onClick={wstecz}>
      <span aria-hidden="true">←</span> Wstecz
    </button>
  );

  const pulapkaPole = (
    <div className={styles.pulapka} aria-hidden="true">
      <label>
        Nie wypełniaj tego pola
        <input
          type="text"
          name="pole_kontrolne"
          tabIndex={-1}
          autoComplete="off"
          value={pulapka}
          onChange={(zdarzenie) => setPulapka(zdarzenie.target.value)}
        />
      </label>
    </div>
  );

  function renderPytanie(indeks: number) {
    const pytanie = PYTANIA[indeks];
    if (!pytanie) {
      return null;
    }
    const wybrane = odpowiedzi[pytanie.id];
    const jednokrotne = pytanie.typ === "single";
    // „Dalej” tylko tam, gdzie trzeba coś wpisać albo zaznaczyć kilka odpowiedzi; resztę przechodzi klik w odpowiedź.
    const zDalej =
      !jednokrotne ||
      pytanie.odpowiedzi.some((odpowiedz) => wybrane?.ids.includes(odpowiedz.id) === true && odpowiedz.pole !== undefined);
    return (
      <form onSubmit={(zdarzenie) => dalej(indeks, zdarzenie)} noValidate>
        {indeks === 0 && zMapa ? (
          <p className={styles.opisMapy} data-qa="formularz-opis-mapy">
            {twardeSpacje(OPIS_MAPY)}
          </p>
        ) : null}
        {indeks === 0 && notatkaKalkulatora !== null ? (
          <p className={styles.opisMapy} data-qa="formularz-notatka-kalkulatora">
            {twardeSpacje(
              `Dołączono wynik z kalkulatora (${notatkaKalkulatora}). Znajdziesz go w polu opisu na końcu formularza.`,
            )}
          </p>
        ) : null}
        {/* Błąd pytania stoi w regionie aria-live nad kartą; aria-describedby wiąże go z grupą, żeby czytnik ekranu
            czytał go razem z pytaniem, a nie tylko jako luźną zapowiedź. */}
        <fieldset
          className={styles.zestaw}
          data-blad={bladPytania !== null ? "tak" : undefined}
          aria-describedby={bladPytania !== null ? idKwestii : undefined}
        >
          <legend className={styles.legenda}>
            <h2 ref={naglowekRef} tabIndex={-1} className={styles.naglowek}>
              {twardeSpacje(pytanie.tekst)}
            </h2>
            {pytanie.typ === "multi" ? (
              <span className={styles.podpowiedz}>
                {twardeSpacje(indeks === 0 ? `Możesz zaznaczyć kilka. ${START.podpowiedz}` : "Możesz zaznaczyć kilka.")}
              </span>
            ) : null}
          </legend>
          {pytanie.typ === "tekst" && pytanie.opis !== undefined ? (
            <div className={styles.pole}>
              <label htmlFor={`${identyfikator}-${pytanie.id}-opis`} className={styles.etykieta}>
                {twardeSpacje(pytanie.opis.etykieta)}
              </label>
              <textarea
                id={`${identyfikator}-${pytanie.id}-opis`}
                rows={4}
                maxLength={pytanie.opis.maks}
                placeholder={pytanie.opis.przyklad}
                value={wybrane?.teksty[ID_OPISU] ?? ""}
                aria-invalid={bladPytania !== null ? true : undefined}
                aria-describedby={bladPytania !== null ? idKwestii : undefined}
                className={styles.wejscie}
                onChange={(zdarzenie) => ustawOpis(pytanie, zdarzenie.target.value)}
              />
            </div>
          ) : null}
          <div className={styles.opcje}>
            {(pytanie.typ === "tekst" ? [] : pytanie.odpowiedzi).map((odpowiedz) => {
              const zaznaczona = wybrane?.ids.includes(odpowiedz.id) === true;
              const poleId = `${identyfikator}-${pytanie.id}-${odpowiedz.id}`;
              const zPolem = zaznaczona && odpowiedz.pole !== undefined;
              return (
                <div key={odpowiedz.id} className={styles.opcjaWrap}>
                  <label className={styles.opcja} data-qa="odpowiedz">
                    {/* Natywne radio i checkbox zostają dla czytników ekranu i klawiatury; na ekranie widać cały przycisk. */}
                    <input
                      type={jednokrotne ? "radio" : "checkbox"}
                      name={`${identyfikator}-${pytanie.id}`}
                      checked={zaznaczona}
                      onChange={() => wybierz(pytanie, odpowiedz.id)}
                      onKeyDown={
                        jednokrotne
                          ? (zdarzenie) => {
                              if (KLAWISZE_STRZALEK.has(zdarzenie.key)) {
                                // Strzałka zaznacza sąsiednią odpowiedź i wywołuje na niej click: ten click nie przechodzi dalej.
                                strzalkaRef.current = true;
                                window.setTimeout(() => {
                                  strzalkaRef.current = false;
                                }, 0);
                              } else if (zdarzenie.key === "Enter" || zdarzenie.key === " ") {
                                // Spacja obsłużona tutaj, bo na już zaznaczonym radiu Chromium nie wywołuje click.
                                zdarzenie.preventDefault();
                                wybierzIPrzejdz(indeks, pytanie, odpowiedz);
                              }
                            }
                          : undefined
                      }
                      onClick={
                        jednokrotne
                          ? () => {
                              if (strzalkaRef.current) {
                                return;
                              }
                              wybierzIPrzejdz(indeks, pytanie, odpowiedz);
                            }
                          : undefined
                      }
                      className={jednokrotne ? styles.ukryte : styles.checkbox}
                    />
                    <span>{twardeSpacje(odpowiedz.etykieta)}</span>
                  </label>
                  {zPolem && odpowiedz.pole ? (
                    <div className={styles.poleOpcji}>
                      <label htmlFor={poleId} className={styles.etykieta}>
                        {twardeSpacje(odpowiedz.pole.etykieta)}
                        {odpowiedz.pole.wymagane ? "" : " (opcjonalnie)"}
                      </label>
                      <input
                        id={poleId}
                        type="text"
                        maxLength={200}
                        value={wybrane?.teksty[odpowiedz.id] ?? ""}
                        className={styles.wejscie}
                        onChange={(zdarzenie) => ustawTekst(pytanie, odpowiedz.id, zdarzenie.target.value)}
                      />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </fieldset>
        {indeks > 0 || zDalej ? (
          <div className={styles.akcje}>
            {indeks > 0 ? przyciskWstecz : null}
            {zDalej ? (
              <button type="submit" className={`lm-btn lm-btn--primary ${styles.naprzod}`}>
                Dalej <ArrowRight className="lm-btn__arrow" />
              </button>
            ) : null}
          </div>
        ) : null}
      </form>
    );
  }

  function renderKontakt() {
    return (
      <form onSubmit={wyslijKontakt} noValidate>
        <h2 ref={naglowekRef} tabIndex={-1} className={styles.naglowek}>
          {KONTAKT.naglowek}
        </h2>
        <div className={styles.siatkaPol}>
          <PoleTekstowe
            id={`${identyfikator}-imie`}
            etykieta={KONTAKT.pola.imie}
            wartosc={kontakt.imie}
            blad={bledyKontaktu.imie}
            autoComplete="name"
            onZmiana={(wartosc) => zmienPoleKontaktu("imie", wartosc)}
          />
          <PoleTekstowe
            id={`${identyfikator}-firma`}
            etykieta={KONTAKT.pola.firma}
            wartosc={kontakt.firma}
            blad={bledyKontaktu.firma}
            autoComplete="organization"
            onZmiana={(wartosc) => zmienPoleKontaktu("firma", wartosc)}
          />
          <PoleTekstowe
            id={`${identyfikator}-strona`}
            etykieta={KONTAKT.pola.strona}
            wartosc={kontakt.strona}
            blad={bledyKontaktu.strona}
            autoComplete="url"
            onZmiana={(wartosc) => zmienPoleKontaktu("strona", wartosc)}
          />
          <PoleTekstowe
            id={`${identyfikator}-email`}
            etykieta={KONTAKT.pola.email}
            wartosc={kontakt.email}
            blad={bledyKontaktu.email}
            typ="email"
            autoComplete="email"
            onZmiana={(wartosc) => zmienPoleKontaktu("email", wartosc)}
          />
          <PoleTekstowe
            id={`${identyfikator}-telefon`}
            etykieta={KONTAKT.pola.telefon}
            wartosc={kontakt.telefon}
            blad={bledyKontaktu.telefon}
            typ="tel"
            autoComplete="tel"
            onZmiana={(wartosc) => zmienPoleKontaktu("telefon", wartosc)}
          />
          <PoleTekstowe
            id={`${identyfikator}-skad`}
            etykieta={KONTAKT.pola.skad}
            wartosc={kontakt.skad ?? ""}
            blad={bledyKontaktu.skad}
            placeholder="Np. z polecenia, z rolki, z Google, z ChatGPT"
            onZmiana={(wartosc) => zmienPoleKontaktu("skad", wartosc)}
          />
        </div>
        {renderZgoda(KONTAKT.zgoda)}
        {renderMarketing()}
        {pulapkaPole}
        <div className={styles.akcje}>
          {przyciskWstecz}
          <button type="submit" className={`lm-btn lm-btn--primary ${styles.naprzod}`} aria-disabled={wysylanie}>
            {wysylanie ? "Zapisuję…" : dlaDuzejFirmy ? KONTAKT_DUZA_FIRMA.przycisk : KONTAKT.przycisk} <ArrowRight className="lm-btn__arrow" />
          </button>
        </div>
        {renderKlauzula(KONTAKT.klauzula)}
      </form>
    );
  }

  // Klauzula informacyjna stoi bezpośrednio pod przyciskiem wysyłki (treść-zgód.md, zasada 4).
  function renderKlauzula(poczatek: string) {
    return (
      <p className={styles.klauzula}>
        {poczatek}{" "}
        <a href={LINKS.privacy} className="lm-link" target="_blank" rel="noopener noreferrer">
          Polityce prywatności
        </a>
        .
      </p>
    );
  }

  // Zgoda marketingowa: osobne pole, niezaznaczone, nie blokuje wysłania.
  function renderMarketing() {
    return (
      <div className={styles.zgoda}>
        <label className={styles.zgodaEtykieta}>
          <input
            type="checkbox"
            checked={zgodaMarketing}
            className={styles.checkbox}
            onChange={(zdarzenie) => setZgodaMarketing(zdarzenie.target.checked)}
          />
          <span>{ZGODA_MARKETING}</span>
        </label>
      </div>
    );
  }

  function renderZgoda(tekstZgody: string) {
    const opisId = `${identyfikator}-zgoda-blad`;
    return (
      <div className={styles.zgoda}>
        <label className={styles.zgodaEtykieta}>
          <input
            type="checkbox"
            id={idZgody}
            checked={zgoda}
            aria-invalid={bladZgody ? true : undefined}
            aria-describedby={bladZgody ? opisId : undefined}
            className={styles.checkbox}
            onChange={(zdarzenie) => {
              setZgoda(zdarzenie.target.checked);
              setBladZgody(null);
            }}
          />
          <span>{tekstZgody}</span>
        </label>
        {bladZgody ? (
          <p id={opisId} className={styles.blad}>
            {bladZgody}
          </p>
        ) : null}
      </div>
    );
  }

  function renderNieTeraz() {
    return (
      <form onSubmit={wyslijOdsiew} noValidate>
        <h2 ref={naglowekRef} tabIndex={-1} className={styles.naglowek}>
          {tekstyOdsiewu().naglowek}
        </h2>
        <p className={styles.tekst}>{tekstyOdsiewu().tekst}</p>
        {tekstyOdsiewu().pomylka === null ? null : <p className={styles.tekst}>{tekstyOdsiewu().pomylka}</p>}
        <PoleTekstowe
          id={idEmailaOdsiewu}
          etykieta={NIE_TERAZ.poleEmail}
          wartosc={emailOdsiewu}
          blad={bladEmailaOdsiewu ?? undefined}
          typ="email"
          autoComplete="email"
          onZmiana={zmienEmailOdsiewu}
        />
        {renderZgoda(NIE_TERAZ.zgoda)}
        {renderMarketing()}
        {pulapkaPole}
        {ogloszenieOdsiewu}
        <div className={styles.akcje}>
          {przyciskWstecz}
          <button type="submit" className={`lm-btn lm-btn--primary ${styles.naprzod}`} aria-disabled={wysylanie}>
            {wysylanie ? "Zapisuję…" : NIE_TERAZ.przycisk} <ArrowRight className="lm-btn__arrow" />
          </button>
        </div>
        {renderKlauzula(NIE_TERAZ.klauzula)}
      </form>
    );
  }

  function renderWczesnie() {
    return (
      <div>
        <h2 ref={naglowekRef} tabIndex={-1} className={styles.naglowek}>
          {EKRAN_WCZESNIE.naglowek}
        </h2>
        <p className={styles.tekst}>{EKRAN_WCZESNIE.tekst}</p>
        <div className={styles.akcje}>
          {przyciskWstecz}
          <button type="button" className="lm-btn lm-btn--primary" onClick={() => przejdzDo({ rodzaj: "kontakt" })}>
            {EKRAN_WCZESNIE.przyciskMapa} <ArrowRight className="lm-btn__arrow" />
          </button>
          <button type="button" className="lm-btn lm-btn--secondary" onClick={() => przejdzDo({ rodzaj: "nie_teraz" })}>
            {EKRAN_WCZESNIE.przyciskPrzyklady}
          </button>
        </div>
        <p className={styles.linkOceny}>
          <a href={EKRAN_WCZESNIE.linkOceny.href} className="lm-link" data-qa="wczesnie-ocena">
            {EKRAN_WCZESNIE.linkOceny.tekst}
          </a>
        </p>
      </div>
    );
  }

  function renderDroga(trasa: TrasaZKalendarzem) {
    const znaczniki = zdecyduj(odpowiedzi).znaczniki;
    const droga = ekranWynikuDrogi(trasa, znaczniki);
    // Dane osoby w adresie tylko po kliknięciu albo przy zapisanej zgodzie (P1); link „nowa karta”
    // to też kliknięcie, więc zawsze ma prefill.
    const osoba = { imie: kontakt.imie.trim(), email: kontakt.email.trim().toLowerCase(), firma: kontakt.firma.trim() };
    const adresRamki = adresKalendarza(trasa, znaczniki, pokazKalendarz ? osoba : null);
    const adresLinku = adresKalendarza(trasa, znaczniki, osoba);
    return (
      <div>
        <h2 ref={naglowekRef} tabIndex={-1} className={styles.naglowek}>
          {droga.tytul}
        </h2>
        <p className={styles.tekst}>{droga.tekst}</p>
        <p className={styles.tekst}>{PO_WYSLANIU[autoodpowiedz]}</p>
        {pokazKalendarz ? (
          <iframe
            ref={ramkaRef}
            src={adresRamki}
            title={KOMUNIKATY.kalendarzTytul}
            loading="lazy"
            className={styles.kalendarz}
          />
        ) : (
          <div>
            <p className={styles.tekst}>{KALENDARZ_ZGODA.informacja}</p>
            <div className={styles.akcje}>
              <button type="button" className="lm-btn lm-btn--primary" onClick={pokazKalendarzPoKliknieciu}>
                {KALENDARZ_ZGODA.przycisk} <ArrowRight className="lm-btn__arrow" />
              </button>
            </div>
          </div>
        )}
        <p className={styles.tekst}>
          <a
            href={adresLinku}
            className={`lm-link ${styles.linkSamodzielny}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent(ZDARZENIE_KALENDARZA, { route: trasa, cel: "nowa_karta" })}
          >
            {KOMUNIKATY.kalendarzLink}
          </a>
        </p>
        {pokazKalendarz ? null : <p className={styles.tekst}>{KALENDARZ_ZGODA.bezKalendarza}</p>}
      </div>
    );
  }

  function renderEkran() {
    switch (ekran.rodzaj) {
      case "pytanie":
        return renderPytanie(ekran.indeks);
      case "kontakt":
        return renderKontakt();
      case "nie_teraz":
        return renderNieTeraz();
      case "wczesnie":
        return renderWczesnie();
      case "odsiew_gotowe":
        return (
          <h2 ref={naglowekRef} tabIndex={-1} className={styles.naglowek}>
            {tekstyOdsiewu().naglowek}
          </h2>
        );
      case "duza_firma_gotowe":
        return (
          <div>
            <h2 ref={naglowekRef} tabIndex={-1} className={styles.naglowek}>
              {EKRAN_DUZA_FIRMA.naglowek}
            </h2>
            <p className={styles.tekst}>{EKRAN_DUZA_FIRMA.tekst[autoodpowiedz]}</p>
            {trwaPrzerwa() ? <p className={styles.tekst}>{PRZERWA.zdanie}</p> : null}
          </div>
        );
      case "droga":
        return renderDroga(ekran.trasa);
    }
  }

  return (
    <LazyMotion features={domAnimation} strict>
      <section id="formularz-karta" className={styles.karta} aria-label="Formularz kwalifikujący">
        {postep !== null ? (
          <div className={styles.postep}>
            <p className={styles.postepOpis}>
              Pytanie {postep} z {LICZBA_PYTAN}
            </p>
            <div
              className={styles.pasek}
              role="progressbar"
              aria-label="Postęp formularza"
              aria-valuemin={1}
              aria-valuemax={LICZBA_PYTAN}
              aria-valuenow={postep}
            >
              <div className={styles.pasekWypelnienie} style={{ transform: `scaleX(${postep / LICZBA_PYTAN})` }} />
            </div>
          </div>
        ) : null}

        {/* Podpowiedź to zwykły drobny tekst (decyzja Bartka 09.12: w formularzu nie ma postaci Bzyka). Pytanie bez
            podpowiedzi nic nie pokazuje, ale region aria-live zostaje w DOM, żeby czytnik ogłosił błąd. */}
        <p
          id={idKwestii}
          className={`${styles.kwestia} ${jestBlad ? styles.kwestiaBlad : ""} ${kwestia === "" ? "lm-sr" : ""}`}
          aria-live="polite"
        >
          {twardeSpacje(kwestia)}
        </p>

        <m.div
          key={kluczEkranu}
          className={styles.ekran}
          data-qa="krok-formularza"
          data-krok={idKroku}
          {...przejscie}
        >
          {renderEkran()}
        </m.div>
      </section>
    </LazyMotion>
  );
}
