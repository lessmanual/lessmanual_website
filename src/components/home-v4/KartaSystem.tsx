"use client";

import { Ban, CircleAlert, FileText, Phone, PenLine, Play, Search, ShoppingCart, type LucideIcon } from "lucide-react";
import { useRef, useState } from "react";
import { HOME_V4, type DzialId, type Film, type IkonaWyroznienia, type KartaFilm } from "@/content/home-v4";
import { nazwaPliku, useWideoPomiar } from "@/lib/use-wideo-pomiar";
import { IkonaSystemu } from "./ikony-systemow";
import { Transkrypcja } from "./Transkrypcja";
import styles from "./Karty.module.css";

const IKONY_WYROZNIENIA: Record<IkonaWyroznienia, LucideIcon> = {
  sluchawka: Phone,
  dokument: FileText,
  koszyk: ShoppingCart,
  lupa: Search,
  pioro: PenLine,
};

// Jawny typ zwrotny: bez niego TS zawęża `film` do `null` (dziś żaden system nie ma filmu) i gałąź z filmem staje się `never`.
function filmKarty(karta: KartaFilm): Film | null {
  return karta.film;
}

// Film 16:9: preload="none", start dopiero kliknięciem. Komponent dostaje film już sprawdzony (nie null).
// `film.poster` to plakat 16:9, `film.napisy` to plik WebVTT bez `default`: napisy są wypalone w obrazie, więc ścieżka służy
// czytnikom ekranu i wyszukiwarkom, a przeglądarka nie rysuje drugich napisów na pierwszych.
function Wideo({ film, tytul, dzial }: { film: Film; tytul: string; dzial: DzialId }) {
  const wideoRef = useRef<HTMLVideoElement>(null);
  useWideoPomiar(wideoRef, { film: `system_${dzial}`, wersja: nazwaPliku(film.src) });
  const [gra, setGra] = useState(false);

  return (
    <>
      <video
        ref={wideoRef}
        className={styles.wideo}
        src={film.src}
        poster={film.poster}
        preload="none"
        playsInline
        // tabIndex -1: film bez kontrolek nie przyjmuje fokusu, a focus() rusza przed nadaniem `controls` w renderze.
        tabIndex={-1}
        controls={gra}
        aria-label={tytul}
      >
        {film.napisy ? <track kind="captions" src={film.napisy} srcLang="pl" label="Polski" /> : null}
      </video>
      {gra ? null : (
        <button
          type="button"
          className={styles.play}
          data-qa="odtworz"
          aria-label={`${HOME_V4.dzialy.dostepnosc.odtworzFilm}: ${tytul}`}
          onClick={() => {
            setGra(true);
            const wideo = wideoRef.current;
            // Przycisk znika po kliknięciu, więc fokus przechodzi na film (z kontrolkami), a nie na body.
            wideo?.focus();
            void wideo?.play();
          }}
        >
          <Play size={26} aria-hidden="true" />
        </button>
      )}
    </>
  );
}

// Duża ramka filmu 16:9 u góry panelu systemu (uwaga Bartka 08.12: „przy każdym systemie miał być film”).
// Z plikiem: odtwarzacz. Bez pliku: animowany plakat z ikoną systemu i podpisem „Film wkrótce”, bez martwego play
// (decyzja CTO 08.12). CTO wpisuje film w treści jako `film: { src, poster, napisy }` (16:9).
export function FilmSystemu({ karta, dzial }: { karta: KartaFilm; dzial: DzialId }) {
  const { dzialy } = HOME_V4;
  const film = filmKarty(karta);
  return (
    <div>
      <div className={styles.ramka} data-qa="film-ramka" data-film={film === null ? "brak" : "jest"}>
        <span className={styles.poswiata} aria-hidden="true" />
        {film === null ? (
          <>
            <IkonaSystemu dzial={dzial} className={styles.plakatIkona} />
            <p className={styles.plakatTytul}>{karta.tytul}</p>
            <p className={styles.podpisRamki} data-qa="film-wkrotce">
              {dzialy.panel.filmWkrotce}
            </p>
          </>
        ) : (
          <Wideo film={film} tytul={karta.tytul} dzial={dzial} />
        )}
      </div>
      {film === null ? null : <Transkrypcja film={dzial} />}
    </div>
  );
}

// Cztery obrazki pod filmem: Przed (ikona i jedno zdanie problemu), System (ikona i jedno zdanie rozwiązania),
// Efekt (jedna duża liczba albo wyróżnienie z ikoną i zdanie efektu), Czego nie zrobi (dwa zakazy, uwaga Bartka 08.12).
export function TrzyObrazki({ karta, dzial }: { karta: KartaFilm; dzial: DzialId }) {
  const [przed, system, efekt, czegoNieZrobi] = HOME_V4.dzialy.etykiety;
  const { wyroznienie } = karta;
  return (
    <dl className={styles.trzy} data-qa="trzy-obrazki">
      <div className={`${styles.obrazek} ${styles.obrazekPrzed}`}>
        <dt>
          <CircleAlert className={styles.obrazekIkona} size={30} strokeWidth={1.7} aria-hidden="true" />
          {przed}
        </dt>
        <dd>{karta.problem}</dd>
      </div>
      <div className={`${styles.obrazek} ${styles.obrazekSystem}`}>
        <dt>
          <IkonaSystemu dzial={dzial} className={styles.obrazekIkona} />
          {system}
        </dt>
        <dd>{karta.rozwiazanie}</dd>
      </div>
      <div className={`${styles.obrazek} ${styles.obrazekEfekt}`}>
        <dt>{efekt}</dt>
        <dd>
          {wyroznienie.rodzaj === "liczba" ? (
            // Liczba jest też w zdaniu niżej, więc czytnik ekranu czyta ją raz.
            <span className={styles.liczba} data-qa="liczba" aria-hidden="true">
              {wyroznienie.tekst}
            </span>
          ) : (
            <WierszWyroznienia ikona={wyroznienie.ikona} tekst={wyroznienie.tekst} />
          )}
          <span className={styles.efekt}>{karta.efekt}</span>
        </dd>
      </div>
      <div className={`${styles.obrazek} ${styles.obrazekNieZrobi}`}>
        <dt>
          <Ban className={styles.obrazekIkona} size={30} strokeWidth={1.7} aria-hidden="true" />
          {czegoNieZrobi}
        </dt>
        <dd>
          <ul className={styles.nieZrobi} data-qa="czego-nie-zrobi">
            {karta.czegoNieZrobi.map((zakaz) => (
              <li key={zakaz}>{zakaz}</li>
            ))}
          </ul>
        </dd>
      </div>
    </dl>
  );
}

function WierszWyroznienia({ ikona, tekst }: { ikona: IkonaWyroznienia; tekst: string }) {
  const Ikona = IKONY_WYROZNIENIA[ikona];
  return (
    <span className={styles.wyrozWiersz}>
      <Ikona className={styles.sluchawka} size={22} aria-hidden="true" />
      {tekst}
    </span>
  );
}

// Warunki oferty z filmu (SCENARIUSZE-V2.md, sekcja 6), zaraz pod czterema obrazkami: czyta je ten, kto właśnie obejrzał film.
export function WarunkiSystemu({ karta }: { karta: KartaFilm }) {
  if (karta.warunki.length === 0) return null;
  return (
    <ul className={styles.warunki} data-qa="warunki-systemu">
      {karta.warunki.map((zdanie) => (
        <li key={zdanie}>{zdanie}</li>
      ))}
    </ul>
  );
}
