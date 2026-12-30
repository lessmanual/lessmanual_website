"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { DzialId } from "@/content/home-v4";
import { NAPISY_NOC } from "@/content/strona-noc";
import { nazwaPliku, useWideoPomiar } from "@/lib/use-wideo-pomiar";
import styles from "./FirmaNoca.module.css";
import wspolne from "./strona.module.css";

type Props = {
  dzial: DzialId;
  tytul: string;
  src: string;
  plakat: string;
  napisy: string | null;
  /** Pokój jest wybrany: film rusza od razu, bez dźwięku. Po zmianie pokoju staje. */
  aktywny: boolean;
  /** Dalsze kroki (rozmowa, następny pokój) w jednym rzędzie z dźwiękiem. */
  children: ReactNode;
};

function oszczedza(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const lacze: unknown = Reflect.get(navigator, "connection");
  return typeof lacze === "object" && lacze !== null && Reflect.get(lacze, "saveData") === true;
}

// Film systemu w opisie pokoju (uwaga Bartka 30.12: w oknie za małą miniaturą był za słabo pokazany). Napisy są wypalone
// w obrazie, więc film bez dźwięku jest zrozumiały. Plakat i plik wczytują się dopiero po wybraniu pokoju.
export function FilmPokoju({ dzial, tytul, src, plakat, napisy, aktywny, children }: Props) {
  const wideo = useRef<HTMLVideoElement>(null);
  const [cichy, setCichy] = useState(true);
  useWideoPomiar(wideo, { film: `system_${dzial}`, wersja: nazwaPliku(src) });

  useEffect(() => {
    const el = wideo.current;
    if (!el) return;
    if (!aktywny) {
      el.pause();
      // Powrót do pokoju zawsze zaczyna się bez dźwięku.
      el.muted = true;
      return;
    }
    if (!oszczedza()) void el.play().catch(() => undefined);
  }, [aktywny]);

  const przelaczDzwiek = () => {
    const el = wideo.current;
    if (!el) return;
    if (!el.muted) {
      el.muted = true;
      return;
    }
    // Lektor mówi od pierwszej sekundy, więc z dźwiękiem film zaczyna się od początku.
    el.muted = false;
    el.currentTime = 0;
    // Gdy przeglądarka odmówi odtwarzania, przycisk ma dalej mówić „Włącz dźwięk”, bo nic nie gra.
    void el.play().catch(() => {
      el.muted = true;
    });
  };

  return (
    <div className={styles.film} data-qa="film-pokoju">
      <video
        ref={wideo}
        src={src}
        poster={aktywny ? plakat : undefined}
        preload="none"
        muted
        playsInline
        controls
        aria-label={tytul}
        onVolumeChange={(zdarzenie) => setCichy(zdarzenie.currentTarget.muted)}
      >
        {napisy ? <track kind="captions" src={napisy} srcLang="pl" label="Polski" /> : null}
      </video>
      <div className={styles.dalej}>
        <button type="button" className={wspolne.btn} data-qa="film-systemu" onClick={przelaczDzwiek}>
          {cichy ? NAPISY_NOC.wlaczDzwiek : NAPISY_NOC.wycisz}
        </button>
        {children}
      </div>
    </div>
  );
}
