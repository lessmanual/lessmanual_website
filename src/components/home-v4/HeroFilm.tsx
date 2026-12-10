"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import type { FilmHero } from "@/content/home-v4";
import { nazwaPliku, useWideoPomiar } from "@/lib/use-wideo-pomiar";
import styles from "./HeroV4.module.css";

// Telefon dostaje kadr 9:16, reszta 16:9. Ten sam próg jest w HeroV4.module.css (ramka zmienia proporcje).
const TELEFON = "(max-width: 600px)";

function subskrybuj(wywolaj: () => void): () => void {
  const zapytanie = window.matchMedia(TELEFON);
  zapytanie.addEventListener("change", wywolaj);
  return () => zapytanie.removeEventListener("change", wywolaj);
}

type Props = {
  film: FilmHero;
  tytul: string;
  etykietaPrzycisku: string;
};

// Film hero z lektorem: plakat i przycisk, start dopiero po kliknięciu i z dźwiękiem (preload="none").
// Źródło wybiera szerokość ekranu; po starcie je zamrażamy, żeby obrót telefonu nie przeładował grającego filmu.
// Wideo nie ma `<source media>`, bo przeglądarki ignorują media poza <picture>; wybór robi więc skrypt.
export function HeroFilm({ film, tytul, etykietaPrzycisku }: Props) {
  const wideoRef = useRef<HTMLVideoElement>(null);
  const [gra, setGra] = useState(false);
  const [zamrozony, setZamrozony] = useState<boolean | null>(null);
  const pionowoTeraz = useSyncExternalStore(
    subskrybuj,
    () => window.matchMedia(TELEFON).matches,
    () => false,
  );
  const pionowo = zamrozony ?? pionowoTeraz;
  const zrodlo = pionowo ? film.pionowy : film.szeroki;
  useWideoPomiar(wideoRef, { film: "hero", wersja: nazwaPliku(zrodlo.src) });

  return (
    // data-gra: CSS chowa zachętę „Obejrzyj film” pod ramką, gdy film już ruszył (HeroV4.module.css, .zacheta).
    <div className={styles.ekranFilmu} data-qa="hero-film-ekran" data-gra={gra ? "tak" : "nie"}>
      <video
        ref={wideoRef}
        className={styles.wideo}
        src={zrodlo.src}
        preload="none"
        playsInline
        // tabIndex -1: bez kontrolek film nie przyjmuje fokusu; fokus przechodzi na niego po kliknięciu w play.
        tabIndex={-1}
        controls={gra}
        aria-label={tytul}
      >
        {film.napisy ? <track kind="captions" src={film.napisy} srcLang="pl" label="Polski" /> : null}
      </video>
      {gra ? null : (
        <>
          {/* Dwa plakaty, a nie jeden z <picture>: Next optymalizuje oba, a ukryty (display: none) leniwy obraz się nie pobiera. */}
          <Image
            src={film.szeroki.plakat}
            alt=""
            fill
            sizes="(min-width: 1366px) 572px, (min-width: 1024px) 45vw, (min-width: 601px) 640px, 1px"
            loading="eager"
            className={`${styles.plakat} ${styles.plakatSzeroki}`}
          />
          <Image
            src={film.pionowy.plakat}
            alt=""
            fill
            sizes="(max-width: 600px) 260px, 1px"
            className={`${styles.plakat} ${styles.plakatPionowy}`}
          />
          <button
            type="button"
            className={styles.play}
            data-qa="hero-odtworz"
            aria-label={`${etykietaPrzycisku}: ${tytul}`}
            onClick={() => {
              setZamrozony(pionowoTeraz);
              setGra(true);
              const wideo = wideoRef.current;
              wideo?.focus();
              void wideo?.play();
            }}
          >
            <Play size={28} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
