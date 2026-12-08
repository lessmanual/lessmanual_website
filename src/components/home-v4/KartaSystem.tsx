"use client";

import { Phone, Play } from "lucide-react";
import { useRef, useState } from "react";
import { HOME_V4, type Film, type KartaFilm } from "@/content/home-v4";
import styles from "./Karty.module.css";

// Jawny typ zwrotny: bez niego TS zawęża `film` do `null` (dziś żaden dział nie ma filmu) i gałąź z filmem staje się `never`.
function filmKarty(karta: KartaFilm): Film | null {
  return karta.film;
}

// Film: preload="none", start dopiero kliknięciem. Komponent dostaje film już sprawdzony (nie null).
function Wideo({ film, tytul }: { film: Film; tytul: string }) {
  const wideoRef = useRef<HTMLVideoElement>(null);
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
        {film.napisy ? <track kind="captions" src={film.napisy} srcLang="pl" default /> : null}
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

// Zakładka Film panelu działu: ramka 16:9 jak w szkicu S4 i obok (na telefonie pod spodem) rozwiązanie z karty systemu,
// żeby bez filmu też było wiadomo, co ten system robi.
export function FilmDzialu({ karta, nazwaDzialu }: { karta: KartaFilm; nazwaDzialu: string }) {
  const { dzialy } = HOME_V4;
  const film = filmKarty(karta);
  return (
    <div className={styles.filmUklad}>
      <div className={styles.ramka} data-qa="film-ramka">
        <span className={styles.poswiata} aria-hidden="true" />
        {film === null ? (
          // Filmu jeszcze nie ma: miedziany play jest nieaktywny (aria-disabled zostawia go w kolejności Tab,
          // a czytnik mówi, że jest wyłączony), podpis mówi, czego film dotyczy.
          <>
            <button
              type="button"
              className={styles.play}
              data-qa="film-play"
              aria-disabled="true"
              aria-label={`${dzialy.dostepnosc.odtworzFilm}: ${karta.tytul}`}
            >
              <Play size={26} aria-hidden="true" />
            </button>
            <p className={styles.podpisRamki}>{`${dzialy.rzut.filmPodpis}: ${nazwaDzialu}`}</p>
          </>
        ) : (
          <Wideo film={film} tytul={karta.tytul} />
        )}
      </div>
      <div className={styles.skrot}>
        <p className={styles.skrotEtykieta}>{dzialy.panel.zakladki.jak}</p>
        <p className={styles.skrotTekst}>{karta.rozwiazanie}</p>
      </div>
    </div>
  );
}

// Zakładka Jak działa: Problem, Rozwiązanie i Efekt z jedną dużą liczbą (miedź). Telefony zamiast liczby mają
// słuchawkę i krótki opis (decyzja Bartka 12.11).
export function JakDziala({ karta }: { karta: KartaFilm }) {
  const [problem, rozwiazanie, efekt] = HOME_V4.dzialy.etykiety;
  const { wyroznienie } = karta;
  return (
    // Kolejność czytania: problem, rozwiązanie, efekt. Od 768 px efekt z liczbą stoi w prawej kolumnie (siatka w CSS).
    <dl className={styles.jak}>
      <div className={`${styles.wiersz} ${styles.problem}`}>
        <dt>{problem}</dt>
        <dd>{karta.problem}</dd>
      </div>
      <div className={`${styles.wiersz} ${styles.rozwiazanie}`}>
        <dt>{rozwiazanie}</dt>
        <dd>{karta.rozwiazanie}</dd>
      </div>
      <div className={styles.efektBlok}>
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
