"use client";

import { ArrowLeft } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Bzyk } from "@/components/site/Bzyk";
import { HOME_V4, type DzialId, type KartaFilm, type Opinia, type ZakladkaPanelu } from "@/content/home-v4";
import { trackEvent } from "@/lib/analytics";
import { prefillDlaDzialu, zglosPrefill } from "@/lib/home/prefill";
import { KartaOpinia } from "./KartaOpinia";
import { KartaPomysly } from "./KartaPomysly";
import { KartaPrzyklad } from "./KartaPrzyklad";
import { FilmDzialu, JakDziala } from "./KartaSystem";
import { przejdzDoFormularza } from "./przejdzDoFormularza";
import styles from "./PanelDzialu.module.css";

type Zakladka = { id: ZakladkaPanelu; tresc: ReactNode };

// Jawny typ zwrotny: bez niego TS zawęża `film` do `null` (dziś żaden dział nie ma filmu) i dymek „Obejrzyj film” znika z typów.
function maFilm(karta: KartaFilm): boolean {
  const film: KartaFilm["film"] = karta.film;
  return film !== null;
}

// Opinia działu albo null, gdy dział jej nie ma (Telefony przy wyłączonej referencji, opinia ukryta flagą).
// Tymczasowo z kart działu; przy scaleniu z częścią hero zastępuje ją wspólna funkcja opiniaDzialu z tekstów (flagi opinii).
function opiniaDzialu(dzial: DzialId): Opinia | null {
  const karta = HOME_V4.dzialy.lista[dzial].karty.find((k) => k.rodzaj === "opinia");
  return karta?.rodzaj === "opinia" ? karta.opinia : null;
}

// Zakładki z danych działu: karta systemu daje Film i Jak działa, potem Przykład, Opinia i Pomysły.
// Dział bez opinii nie ma zakładki Opinia (4 zakładki zamiast pustej karty).
function zakladkiDzialu(dzial: DzialId): readonly Zakladka[] {
  const d = HOME_V4.dzialy.lista[dzial];
  const opinia = opiniaDzialu(dzial);
  return d.karty.flatMap((k): Zakladka[] => {
    switch (k.rodzaj) {
      case "film":
        // Filmy od 14.12 (decyzja CTO 08.12): bez pliku nie ma zakładki Film, bo martwy play wyglądałby jak błąd.
        // Gdy dział dostanie film (ścieżka zamiast null), zakładka wraca na pierwsze miejsce.
        const zakladkaFilmu: Zakladka[] = maFilm(k)
          ? [{ id: "film", tresc: <FilmDzialu karta={k} nazwaDzialu={d.nazwa} /> }]
          : [];
        return [...zakladkaFilmu, { id: "jak", tresc: <JakDziala karta={k} /> }];
      case "przyklad":
        return [{ id: "przyklad", tresc: <KartaPrzyklad karta={k} dzial={dzial} /> }];
      // Opinię wstawia gałąź „pomysly” z opiniaDzialu, żeby o jej obecności decydowało jedno źródło.
      case "opinia":
        return [];
      case "pomysly": {
        const zakladkaOpinii: Zakladka[] =
          opinia === null ? [] : [{ id: "opinia", tresc: <KartaOpinia opinia={opinia} dzial={dzial} /> }];
        return [...zakladkaOpinii, { id: "pomysly", tresc: <KartaPomysly karta={k} /> }];
      }
    }
  });
}

function sasiedniaZakladka(lista: readonly Zakladka[], obecna: ZakladkaPanelu, klawisz: string): ZakladkaPanelu | null {
  const i = lista.findIndex((z) => z.id === obecna);
  const n = lista.length;
  const cel =
    klawisz === "ArrowRight" ? lista[(i + 1) % n]
    : klawisz === "ArrowLeft" ? lista[(i - 1 + n) % n]
    : klawisz === "Home" ? lista[0]
    : klawisz === "End" ? lista[n - 1]
    : undefined;
  return cel?.id ?? null;
}

type Props = {
  dzial: DzialId;
  widoczny: boolean;
  innyDzial(): void;
};

// Panel działu (uwaga Bartka 01.12): jedno miejsce i jeden sposób nawigacji. Nagłówek z nazwą działu i przyciskiem
// „Inny dział” (powrót do rzutu), Bzyk z jednym dymkiem, który mówi, co kliknąć dalej, zakładki Film, Jak działa,
// Przykład, Opinia, Pomysły i „Chcę taki system”. Wysokość panelu to wysokość aktywnej zakładki (nieaktywne mają
// `hidden`). Wszystkie panele są w HTML po SSR (indeksowanie), ukryte do czasu wyboru działu.
export function PanelDzialu({ dzial, widoczny, innyDzial }: Props) {
  const { dzialy } = HOME_V4;
  const d = dzialy.lista[dzial];
  const karta = d.karty[0];
  const zakladki = zakladkiDzialu(dzial);
  // Pierwsza zakładka to Film, a gdy działu nie ma filmu, „Jak działa” (filmy od 14.12, decyzja CTO 08.12).
  const pierwsza: ZakladkaPanelu = zakladki[0]?.id ?? "jak";
  const [aktywna, setAktywna] = useState<ZakladkaPanelu>(pierwsza);
  const [byl, setByl] = useState(widoczny);
  const pasekRef = useRef<HTMLDivElement>(null);

  // Każde otwarcie działu zaczyna od pierwszej zakładki (stan poprawiany w renderze, bez efektu z setState).
  if (byl !== widoczny) {
    setByl(widoczny);
    if (widoczny) setAktywna(pierwsza);
  }

  const id = (z: ZakladkaPanelu) => `dzial-${dzial}-${z}`;
  const tytulId = `dzial-${dzial}-tytul`;

  const pokaz = (z: ZakladkaPanelu) => {
    if (z === aktywna) return;
    setAktywna(z);
    // Ten sam styl co room_open: nazwa zdarzenia i parametry bez danych osobowych.
    trackEvent("zakladka_open", { dzial, zakladka: z });
  };

  const naKlawisz = (zdarzenie: KeyboardEvent<HTMLButtonElement>) => {
    // Alt/Cmd/Ctrl + strzałka to skróty przeglądarki (np. wstecz); nie przejmujemy ich.
    if (zdarzenie.altKey || zdarzenie.metaKey || zdarzenie.ctrlKey) return;
    const cel = sasiedniaZakladka(zakladki, aktywna, zdarzenie.key);
    if (!cel) return;
    zdarzenie.preventDefault();
    pokaz(cel);
    const pasek = pasekRef.current;
    const przycisk = pasek?.querySelector<HTMLElement>(`[data-zakladka="${cel}"]`);
    if (!pasek || !przycisk) return;
    // Fokus bez przewijania strony; na 390 pasek przewija się w bok we własnym kontenerze, więc dosuwamy go sami
    // (scrollIntoView ruszyłby całą stronę).
    przycisk.focus({ preventScroll: true });
    const lewa = przycisk.offsetLeft;
    const widac = lewa >= pasek.scrollLeft && lewa + przycisk.offsetWidth <= pasek.scrollLeft + pasek.clientWidth;
    if (widac) return;
    const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pasek.scrollTo({ left: Math.max(0, lewa - 16), behavior: bezRuchu ? "instant" : "smooth" });
  };

  const dymek = aktywna === "film" ? (maFilm(karta) ? dzialy.panel.bzyk.film : dzialy.panel.bzyk.filmBrak) : dzialy.panel.bzyk[aktywna];

  return (
    <section
      className={styles.panel}
      id={`panel-dzialu-${dzial}`}
      data-qa="panel-dzialu"
      data-dzial={dzial}
      aria-labelledby={tytulId}
      hidden={!widoczny}
    >
      <header className={styles.glowa}>
        <div className={styles.naglowek}>
          {/* tabIndex -1: po kliknięciu pokoju fokus trafia na nazwę działu, bo pokój na telefonie znika z ekranu. */}
          <h3 id={tytulId} className={styles.tytul} tabIndex={-1} data-qa="panel-tytul">
            {d.nazwa}
          </h3>
          <p className={styles.system}>{karta.tytul}</p>
          <p className={styles.plakietka}>{karta.plakietka}</p>
        </div>
        <button type="button" className={styles.innyDzial} data-qa="inny-dzial" onClick={innyDzial}>
          <ArrowLeft size={18} aria-hidden="true" />
          {dzialy.panel.innyDzial}
        </button>
      </header>

      <div className={styles.bzykRzad}>
        {/* Od 768 px w tym miejscu ląduje Bzyk z rzutu (RzutFirmy mierzy data-bzyk-cel), tu zostaje puste miejsce. */}
        <span className={styles.bzykMiejsce} data-bzyk-cel="">
          <Bzyk width={56} className={styles.bzyk} mood="happy" />
        </span>
        <p className={styles.dymek} data-qa="dymek-bzyka" aria-live="polite">
          {dymek}
        </p>
      </div>

      <div ref={pasekRef} className={styles.zakladki} role="tablist" aria-labelledby={tytulId} data-qa="pasek-zakladek">
        {zakladki.map((z) => {
          const wybrana = z.id === aktywna;
          return (
            <button
              key={z.id}
              type="button"
              role="tab"
              id={`${id(z.id)}-zakladka`}
              aria-controls={`${id(z.id)}-tresc`}
              aria-selected={wybrana}
              tabIndex={wybrana ? 0 : -1}
              className={styles.zakladka}
              data-qa="zakladka-panelu"
              data-zakladka={z.id}
              onClick={() => pokaz(z.id)}
              onKeyDown={naKlawisz}
            >
              {dzialy.panel.zakladki[z.id]}
            </button>
          );
        })}
      </div>

      {zakladki.map((z) => (
        <div
          key={z.id}
          className={styles.tresc}
          role="tabpanel"
          id={`${id(z.id)}-tresc`}
          aria-labelledby={`${id(z.id)}-zakladka`}
          tabIndex={0}
          data-qa="panel-tresc"
          data-zakladka={z.id}
          hidden={z.id !== aktywna}
        >
          {z.tresc}
        </div>
      ))}

      <div className={styles.stopka}>
        <button
          type="button"
          className="lm-btn lm-btn--primary"
          data-qa="chce-taki-system"
          data-dzial={dzial}
          onClick={() => {
            // Zaznacza odpowiedzi tego działu w pytaniu o ból i przenosi do formularza (mechanizm z prefill.ts).
            zglosPrefill(prefillDlaDzialu(dzial));
            przejdzDoFormularza();
          }}
        >
          {dzialy.panel.chceTakiSystem}
        </button>
      </div>
    </section>
  );
}
