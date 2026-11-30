"use client";

import { Bzyk } from "@/components/site/Bzyk";
import { Check } from "@/components/site/Icons";
import { useDzial } from "@/components/home-v4/DzialProvider";
import { bzykPoWyborze, DZIALY, HOME_V4 } from "@/content/home-v4";
import styles from "./HeroV4.module.css";

function przewinDoZakladek() {
  const cel = document.getElementById("dzialy-zakladki");
  if (!cel) return;
  const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  cel.scrollIntoView({ block: "start", behavior: bezRuchu ? "auto" : "smooth" });
}

// Pytanie Bzyka w dymku i pięć klawiszy działów. Jeden klik: klawisz wybiera dział i od razu przewija do jego kart
// (uwaga Bartka 30.11, wcześniej drugi klik „Pokaż”). Wybór pojedynczy: ponowny klik nie odznacza, tylko przewija.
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
            <span className={styles.kolo} aria-hidden="true">
              <Check className={styles.ptaszek} size={16} />
            </span>
            <span className={styles.etykieta}>{hero.klawisze[i]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
