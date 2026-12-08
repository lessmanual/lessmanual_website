"use client";

import type { ReactNode } from "react";
import { Bzyk } from "@/components/site/Bzyk";
import { useDzial } from "@/components/home-v4/DzialProvider";
import { bzykPoWyborze, DZIALY, HOME_V4, type DzialId } from "@/content/home-v4";
import styles from "./HeroV4.module.css";

// Ikony klawiszy 1:1 z szkicu S4 (symbole i-phone, i-film, i-target, i-box, i-doc; kreska 1,6 na siatce 32).
// Trzymane tutaj, a nie w Icons.tsx, bo zestaw strony ma kreskę 1,75 na siatce 24, a klawisze mają wyglądać jak w S4.
const IKONY: Record<DzialId, ReactNode> = {
  telefony: (
    <>
      <path d="M6.5 17v-2a9.5 9.5 0 0 1 19 0v2" />
      <rect x="4.5" y="17" width="5" height="8" rx="2" />
      <rect x="22.5" y="17" width="5" height="8" rx="2" />
      <path d="M25 25c0 2.2-2.6 3.5-6 3.5h-2" />
    </>
  ),
  marketing: (
    <>
      <rect x="4" y="7" width="24" height="18" rx="3" />
      <path d="m13.5 12.5 6 3.5-6 3.5Z" />
      <path d="M4 11.5h3M4 20.5h3M25 11.5h3M25 20.5h3" />
    </>
  ),
  sprzedaz: (
    <>
      <circle cx="14" cy="18" r="9.5" />
      <circle cx="14" cy="18" r="5" />
      <circle cx="14" cy="18" r="1" fill="currentColor" />
      <path d="M14 18 26 6M21.5 6H26v4.5" />
    </>
  ),
  zamowienia: (
    <>
      <path d="M16 4.5 27 10v12L16 27.5 5 22V10Z" />
      <path d="M5 10l11 5.5L27 10M16 15.5v12" />
      <path d="m10.5 7.2 11 5.6" />
    </>
  ),
  logistyka: (
    <>
      <path d="M8 4.5h11l6 6v17H8Z" />
      <path d="M19 4.5v6h6" />
      <path d="M12 16h9M12 20h9M12 24h5" />
    </>
  ),
};

function przewinDoZakladek() {
  const cel = document.getElementById("dzialy-zakladki");
  if (!cel) return;
  const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  cel.scrollIntoView({ block: "start", behavior: bezRuchu ? "auto" : "smooth" });
}

// Pytanie Bzyka w dymku i pięć klawiszy działów. Jeden klik: klawisz wybiera dział i od razu przewija do jego kart
// (uwaga Bartka 30.11, wcześniej drugi klik „Pokaż”). Wybór pojedynczy: ponowny klik nie odznacza, tylko przewija.
// Klawisz ma ikonę działu jak w S4; kółko do zaznaczania usunięte 01.12 (wyglądało jak pole formularza).
export function HeroKlawisze() {
  const { stan, wybierz } = useDzial();
  const { hero } = HOME_V4;
  const wybrany = stan.wybranyWHero;
  const indeksWybranego = wybrany === null ? -1 : DZIALY.indexOf(wybrany);
  const nazwaWybranego = indeksWybranego >= 0 ? hero.klawisze[indeksWybranego] : undefined;

  return (
    <div className={styles.pytanie}>
      <div className={styles.przewodnik}>
        <Bzyk width={84} className={styles.bzyk} mood={nazwaWybranego ? "happy" : "neutral"} />
        <div className={styles.dymekDuzy}>
          <p className={styles.pytanieTekst} id="hero-pytanie">
            {hero.pytanieBzyka}
          </p>
          <p className={styles.dymek} data-qa="hero-dymek" aria-live="polite">
            {nazwaWybranego ? bzykPoWyborze(nazwaWybranego) : hero.bzykPrzedWyborem}
          </p>
        </div>
      </div>
      <div className={styles.klawisze} role="group" aria-labelledby="hero-pytanie">
        {DZIALY.map((id, i) => (
          <button
            key={id}
            type="button"
            className={styles.klawisz}
            data-qa="hero-klawisz"
            data-dzial={id}
            aria-pressed={wybrany === id}
            onClick={() => {
              // Wybór z hero zalicza przejście (dzial-stan.ts), więc sekcja nad działami kurczy się do pasa jeszcze
              // przed przewinięciem. Dwie klatki: React wpisuje nowy układ, dopiero potem liczymy cel przewijania.
              wybierz(id, "hero");
              requestAnimationFrame(() => requestAnimationFrame(przewinDoZakladek));
            }}
          >
            <span className={styles.ikona} aria-hidden="true">
              <svg
                viewBox="0 0 32 32"
                data-qa="hero-klawisz-ikona"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {IKONY[id]}
              </svg>
            </span>
            <span className={styles.etykieta}>{hero.klawisze[i]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
