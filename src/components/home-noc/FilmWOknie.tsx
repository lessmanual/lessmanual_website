"use client";

import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Transkrypcja } from "@/components/home-v4/Transkrypcja";
import type { FilmSeoId } from "@/content/filmy-seo";
import { NAPISY_NOC } from "@/content/strona-noc";
import { nazwaPliku, useWideoPomiar } from "@/lib/use-wideo-pomiar";
import styles from "./strona.module.css";

const TELEFON = "(max-width: 600px)";

type Props = {
  /** Identyfikator filmu w GA4: `hero`, `system_<dział>`, `wspolpraca` (te same co na poprzedniej stronie). */
  pomiar: string;
  film: FilmSeoId;
  tytul: string;
  src: string;
  /** Kadr 9:16 na telefon; bez niego telefon dostaje 16:9. */
  srcPionowy?: string;
  napisy: string | null;
  /** Warunki z filmu stoją pod nim, żeby czytał je ten, kto właśnie ogląda. */
  warunki?: readonly string[];
  className?: string;
  qa: string;
  children: ReactNode;
};

// Przycisk i film w oknie nad stroną. Film rusza dopiero po kliknięciu i z dźwiękiem (preload="none"). Napisy są wypalone
// w obrazie, więc ścieżka WebVTT (dla czytników ekranu) nie ma `default`. Transkrypcja jest w HTML od razu, bo tę samą
// treść niesie VideoObject w JSON-LD.
export function FilmWOknie({ pomiar, film, tytul, src, srcPionowy, napisy, warunki = [], className, qa, children }: Props) {
  const okno = useRef<HTMLDialogElement>(null);
  const wideo = useRef<HTMLVideoElement>(null);
  const [pionowo, setPionowo] = useState(false);
  const zrodlo = pionowo && srcPionowy ? srcPionowy : src;
  useWideoPomiar(wideo, { film: pomiar, wersja: nazwaPliku(zrodlo) });

  const otworz = () => {
    // flushSync: Safari pozwala na dźwięk tylko, gdy play() rusza w tym samym kliknięciu, już na właściwym pliku.
    flushSync(() => setPionowo(window.matchMedia(TELEFON).matches));
    okno.current?.showModal();
    wideo.current?.focus({ preventScroll: true });
    void wideo.current?.play().catch(() => undefined);
  };

  return (
    <>
      <button type="button" className={className} data-qa={qa} aria-haspopup="dialog" onClick={otworz}>
        {children}
      </button>
      <dialog
        ref={okno}
        className={styles.kino}
        aria-label={tytul}
        data-qa="kino"
        data-kadr={pionowo && srcPionowy ? "pionowy" : "szeroki"}
        onClose={() => wideo.current?.pause()}
        onClick={(zdarzenie) => {
          if (zdarzenie.target === zdarzenie.currentTarget) okno.current?.close();
        }}
      >
        <button type="button" className={styles.zamknij} data-qa="zamknij-film" onClick={() => okno.current?.close()}>
          {NAPISY_NOC.zamknijFilm}
        </button>
        <video ref={wideo} src={zrodlo} preload="none" playsInline controls aria-label={tytul}>
          {napisy ? <track kind="captions" src={napisy} srcLang="pl" label="Polski" /> : null}
        </video>
        {warunki.length > 0 ? (
          <ul className={styles.warunki} data-qa="warunki-systemu">
            {warunki.map((zdanie) => (
              <li key={zdanie}>{zdanie}</li>
            ))}
          </ul>
        ) : null}
        <div className={styles.transkrypcja}>
          <Transkrypcja film={film} />
        </div>
      </dialog>
    </>
  );
}
