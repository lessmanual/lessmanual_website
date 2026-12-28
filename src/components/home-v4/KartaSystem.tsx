"use client";

import { Ban, CircleAlert, FileText, Phone, PenLine, Play, Search, ShoppingCart, TrendingUp, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { HOME_V4, type DzialId, type Film, type IkonaWyroznienia, type KartaFilm } from "@/content/home-v4";
import { czyLekkiWebp } from "@/lib/lekki-webp";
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

// Ramka filmu ma ok. 700 px w panelu (od 768 px), a na telefonie szerokość ekranu minus marginesy.
const SIZES_PLAKATU = "(min-width: 768px) 700px, calc(100vw - 32px)";

// Film 16:9: preload="none", start dopiero kliknięciem.
// `film.poster` to plakat 16:9, `film.napisy` to plik WebVTT bez `default`: napisy są wypalone w obrazie, więc ścieżka służy
// czytnikom ekranu i wyszukiwarkom, a przeglądarka nie rysuje drugich napisów na pierwszych.
// `naGorze`: film w pierwszym ekranie (podstrona systemu); jego plakat to element LCP, więc ładuje się od razu z wysokim
// priorytetem. Panele na stronie głównej są poniżej zgięcia i zostają leniwe.
// `pomiar` to stały identyfikator filmu w GA4 (`system_<dział>`, `wspolpraca`).
function Wideo({ film, tytul, pomiar, naGorze = false }: { film: Film; tytul: string; pomiar: string; naGorze?: boolean }) {
  const wideoRef = useRef<HTMLVideoElement>(null);
  useWideoPomiar(wideoRef, { film: pomiar, wersja: nazwaPliku(film.src) });
  const [gra, setGra] = useState(false);

  return (
    <>
      <video
        ref={wideoRef}
        className={styles.wideo}
        src={film.src}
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
        <>
          {/* Plakat jako obraz Next, a nie atrybut `poster`: `poster` pobierałby surowy JPG 1920x1080 (ok. 160 kB), a tu
              dostajemy AVIF/WebP w rozmiarze ramki, leniwie. Znika po starcie filmu, żeby nie zasłaniał odtwarzacza. */}
          <Image src={film.poster} alt="" fill unoptimized={czyLekkiWebp(film.poster)} sizes={SIZES_PLAKATU} loading={naGorze ? "eager" : "lazy"} fetchPriority={naGorze ? "high" : "auto"} className={styles.plakat} />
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
        </>
      )}
    </>
  );
}

// Ramka z odtwarzaczem poza panelem systemu (film sekcji Współpraca): ten sam odtwarzacz i ta sama ramka co przy systemach.
export function RamkaFilmu({ film, tytul, pomiar, className }: { film: Film; tytul: string; pomiar: string; className?: string }) {
  return (
    <div className={className ? `${styles.ramka} ${className}` : styles.ramka} data-qa="film-ramka" data-film="jest">
      <span className={styles.poswiata} aria-hidden="true" />
      <Wideo film={film} tytul={tytul} pomiar={pomiar} />
    </div>
  );
}

// Duża ramka filmu 16:9 u góry panelu systemu (uwaga Bartka 08.12: „przy każdym systemie miał być film”).
// Każdy system ma film w treści (`film: { src, poster, napisy }`, 16:9), więc nie ma stanu „bez filmu”.
export function FilmSystemu({ karta, dzial, naGorze = false }: { karta: KartaFilm; dzial: DzialId; naGorze?: boolean }) {
  return (
    <div>
      <div className={styles.ramka} data-qa="film-ramka" data-film="jest">
        <span className={styles.poswiata} aria-hidden="true" />
        <Wideo film={karta.film} tytul={karta.tytul} pomiar={`system_${dzial}`} naGorze={naGorze} />
      </div>
      <Transkrypcja film={dzial} />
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
        {/* Ikona obok etykiety jak w pozostałych trzech obrazkach (audyt 09.12: sam napis Efekt wyglądał na brakujący). */}
        <dt>
          <TrendingUp className={styles.obrazekIkona} size={30} strokeWidth={1.7} aria-hidden="true" />
          {efekt}
        </dt>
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
