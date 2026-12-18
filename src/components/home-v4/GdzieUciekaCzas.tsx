"use client";

import { useDzial } from "@/components/home-v4/DzialProvider";
import { DZIALY, HOME_V4 } from "@/content/home-v4";
import { IKONY_SYSTEMOW } from "./ikony-systemow";
import styles from "./GdzieUciekaCzas.module.css";

function przewinDoZakladek() {
  const cel = document.getElementById("dzialy-zakladki");
  if (!cel) return;
  const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  cel.scrollIntoView({ block: "start", behavior: bezRuchu ? "auto" : "smooth" });
}

// Trzecia sekcja po hero (uwaga Bartka 09.12: hero dzielimy na sekcje jedna po drugiej): pytanie jako H2, zdanie przejścia
// jako lead i pięć kafli działów. Jeden klik: kafel wybiera dział i od razu przewija do panelu systemu (uwaga Bartka 30.11,
// wcześniej drugi klik „Pokaż”). Wybór pojedynczy: ponowny klik nie odznacza, tylko przewija. Bez Bzyka i dymka: jedyny
// Bzyk w tej części strony stoi przy rzucie firmy (RzutFirmy).
export function GdzieUciekaCzas() {
  const { stan, wybierz } = useDzial();
  const { hero, przejscie } = HOME_V4;
  const wybrany = stan.wybranyWHero;

  return (
    <section className={styles.sekcja} aria-labelledby="gdzie-ucieka-title" data-qa="gdzie-ucieka">
      <div className="lm-container">
        <h2 id="gdzie-ucieka-title" className={styles.h2}>
          {hero.pytanie}
        </h2>
        <p className={`lm-lead ${styles.lead}`}>{przejscie.zdanie}</p>
        <div className={styles.kafle} role="group" aria-labelledby="gdzie-ucieka-title">
          {DZIALY.map((id, i) => (
            <button
              key={id}
              type="button"
              className={styles.kafel}
              data-qa="hero-klawisz"
              data-dzial={id}
              aria-pressed={wybrany === id}
              onClick={() => {
                // Dwie klatki: React wpisuje nowy układ (panel działu), dopiero potem liczymy cel przewijania.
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
        {/* Karta drugiego wejścia (lejek wariant B, 18.12): pod kaflami, bo tu klient myśli o swojej pracy. Przycisk
            obrysowany, nie miedziany: miedź zostaje dla „Umów rozmowę”, jedynej głównej akcji strony. */}
        <aside className={styles.kartaOceny} aria-labelledby="karta-oceny-title" data-qa="karta-oceny">
          <div className={styles.kartaTekst}>
            <h3 id="karta-oceny-title" className={styles.kartaNaglowek}>
              {przejscie.kartaOceny.naglowek}
            </h3>
            <p className={styles.kartaOpis}>{przejscie.kartaOceny.tekst}</p>
          </div>
          <a href={przejscie.kartaOceny.href} className={`lm-btn lm-btn--secondary ${styles.kartaPrzycisk}`} data-qa="karta-oceny-przycisk">
            {przejscie.kartaOceny.przycisk}
          </a>
        </aside>
      </div>
    </section>
  );
}
