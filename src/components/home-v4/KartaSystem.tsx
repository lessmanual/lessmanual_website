"use client";

import { CircleAlert, Phone, Play } from "lucide-react";
import { useRef, useState } from "react";
import { HOME_V4, type DzialId, type Film, type KartaFilm } from "@/content/home-v4";
import { nazwaPliku, useWideoPomiar } from "@/lib/use-wideo-pomiar";
import { IkonaSystemu } from "./ikony-systemow";
import styles from "./Karty.module.css";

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
  );
}

// Trzy obrazki pod filmem: Przed (ikona i jedno zdanie problemu), System (ikona i jedno zdanie rozwiązania),
// Efekt (jedna duża liczba albo wyróżnienie i zdanie efektu). Telefony zamiast liczby mają słuchawkę (decyzja Bartka 12.11).
export function TrzyObrazki({ karta, dzial }: { karta: KartaFilm; dzial: DzialId }) {
  const [przed, system, efekt] = HOME_V4.dzialy.etykiety;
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
            <span className={styles.wyrozWiersz}>
              <Phone className={styles.sluchawka} size={22} aria-hidden="true" />
              {wyroznienie.tekst}
            </span>
          )}
          <span className={styles.efekt}>{karta.efekt}</span>
        </dd>
      </div>
    </dl>
  );
}
