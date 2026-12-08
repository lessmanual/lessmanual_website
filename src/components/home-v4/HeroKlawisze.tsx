"use client";

import { Bzyk } from "@/components/site/Bzyk";
import { useDzial } from "@/components/home-v4/DzialProvider";
import { bzykPoWyborze, DZIALY, HOME_V4 } from "@/content/home-v4";
import { IKONY_SYSTEMOW } from "./ikony-systemow";
import styles from "./HeroV4.module.css";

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
                {IKONY_SYSTEMOW[id]}
              </svg>
            </span>
            <span className={styles.etykieta}>{hero.klawisze[i]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
