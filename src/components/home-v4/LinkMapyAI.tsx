"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { HOME_V4 } from "@/content/home-v4";
import { zglosPrefill } from "@/lib/home/prefill";
import { przejdzDoFormularza } from "./przejdzDoFormularza";
import styles from "./Wspolpraca.module.css";

function naKlik(zdarzenie: MouseEvent<HTMLAnchorElement>) {
  // Kliknięcia z modyfikatorem zostają zwykłym linkiem (nowa karta); reszta zaznacza odpowiedź i idzie do formularza.
  if (zdarzenie.button !== 0 || zdarzenie.metaKey || zdarzenie.ctrlKey || zdarzenie.shiftKey || zdarzenie.altKey) return;
  zdarzenie.preventDefault();
  zglosPrefill({ rodzaj: "droga", droga: "B" });
  przejdzDoFormularza({ naKarte: true });
}

// Jedyne miejsce w sekcji Współpraca z drogą do Mapy AI: po usunięciu kafli wejść (01.12) zaznacza w pytaniu 6
// odpowiedź „Nie wiem, od czego zacząć”. Id `wejscie-mapa` jest celem linku „Mapa AI firmy” w stopce.
export function LinkMapyAI() {
  return (
    <Link href="/?droga=B#formularz" id="wejscie-mapa" className={styles.link} data-qa="link-mapa-ai" onClick={naKlik}>
      {HOME_V4.wspolpraca.mapaLink}
    </Link>
  );
}
