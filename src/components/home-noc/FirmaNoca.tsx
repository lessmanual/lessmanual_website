"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Transkrypcja } from "@/components/home-v4/Transkrypcja";
import { useDzial } from "@/components/home-v4/DzialProvider";
import { przejdzDoFormularza } from "@/components/home-v4/przejdzDoFormularza";
import { filmSeo } from "@/content/filmy-seo";
import { DZIALY, HOME_V4, PODSTRONA_SYSTEMU, type DzialId } from "@/content/home-v4";
import { bezLamania, efektPokoju, NAPISY_NOC, POKOJE } from "@/content/strona-noc";
import { prefillDlaDzialu, zglosPrefill } from "@/lib/home/prefill";
import { FilmPokoju } from "./FilmPokoju";
import styles from "./FirmaNoca.module.css";
import wspolne from "./strona.module.css";

// Kolejne pokoje zapalają się co 300 ms, cała firma świeci po niecałych dwóch sekundach.
const START_MS = 250;
const KROK_MS = 300;
// Od tej szerokości w dół opis stoi pod planem (ten sam próg w FirmaNoca.module.css i DzialProvider).
const OPIS_POD_PLANEM = "(max-width: 900px)";

const obraz = (nazwa: string) => ({
  src: `/strona/firma-${nazwa}-1800.webp`,
  srcSet: `/strona/firma-${nazwa}-900.webp 900w, /strona/firma-${nazwa}-1800.webp 1800w`,
  sizes: "(max-width: 600px) 70vw, (max-width: 900px) 100vw, 62vw",
  width: 1800,
  height: 1180,
  loading: "lazy" as const,
  fetchPriority: "low" as const,
  decoding: "async" as const,
});

const PUSTY = { width: 1800, height: 1180 };

// Druga sekcja strony: jeden ekran z firmą po zmroku. Po wjechaniu na ekran pokoje zapalają się po kolei. Klik w pokój
// zostawia światło tylko w nim i pokazuje obok jego system; kto nie klika, przewija dalej. Obraz to zgaszona firma i pięć
// warstw po jednym zapalonym pokoju, które przeglądarka sumuje (mix-blend-mode: lighten).
export function FirmaNoca() {
  const { stan, wybierz, zamknij } = useDzial();
  const { dzialy, przejscie } = HOME_V4;
  const planRef = useRef<HTMLDivElement>(null);
  const [zapalone, setZapalone] = useState(0);
  // Obrazy firmy (ok. 290 kB na telefonie) czekają, aż wczyta się pierwszy ekran: `loading="lazy"` pobierał je razem ze
  // zdjęciem, bo sekcja jest tuż pod zgięciem.
  const [obrazy, setObrazy] = useState(false);
  const wybrany: DzialId | null = stan.panelOtwarty ? stan.aktywny : null;
  const ruszone = stan.byloPierwszeWybranie;

  useEffect(() => {
    const plan = planRef.current;
    if (!plan) return;
    // Klik przed hydratacją przepada; testy w przeglądarce czekają na ten znacznik.
    plan.dataset.gotowe = "true";
    const zegary: number[] = [];
    const obserwator = new IntersectionObserver(
      ([wpis]) => {
        if (!wpis?.isIntersecting) return;
        obserwator.disconnect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setZapalone(DZIALY.length);
          return;
        }
        DZIALY.forEach((_, i) => zegary.push(window.setTimeout(() => setZapalone(i + 1), START_MS + i * KROK_MS)));
      },
      { threshold: 0.55 },
    );
    obserwator.observe(plan);
    return () => {
      obserwator.disconnect();
      zegary.forEach((z) => window.clearTimeout(z));
    };
  }, []);

  useEffect(() => {
    const wczytaj = () => setObrazy(true);
    if (document.readyState === "complete") {
      const zegar = window.setTimeout(wczytaj, 0);
      return () => window.clearTimeout(zegar);
    }
    window.addEventListener("load", wczytaj, { once: true });
    return () => window.removeEventListener("load", wczytaj);
  }, []);

  const swieci = (id: DzialId, i: number) => (wybrany ? wybrany === id : ruszone || i < zapalone);
  const etykieta = (id: DzialId) => planRef.current?.querySelector<HTMLElement>(`[data-qa="pokoj"][data-dzial="${id}"]`);

  const wejdz = (id: DzialId) => {
    if (wybrany === id) {
      zamknij();
      return;
    }
    wybierz(id, "rzut");
    if (window.matchMedia(OPIS_POD_PLANEM).matches) planRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <section
      id="systemy"
      className={styles.noc}
      aria-labelledby="systemy-title"
      data-qa="systemy"
      data-ruszone={ruszone ? "tak" : "nie"}
      data-wybrany={wybrany ?? "brak"}
    >
      {/* Alias starej kotwicy `#dzialy`. */}
      <span id="dzialy" className={styles.alias} aria-hidden="true" />
      <div className={wspolne.ramka}>
        <div className={styles.glowka}>
          <h2 id="systemy-title">{dzialy.h2}</h2>
          <p data-qa="systemy-potwierdzenie">
            {dzialy.potwierdzenie}{" "}
            <Link href={dzialy.linkWszystkie.href} data-qa="wszystkie-systemy">
              {dzialy.linkWszystkie.label}
            </Link>
          </p>
        </div>
        <div className={styles.tor}>
          <div className={styles.plan} id="plan-firmy" ref={planRef}>
            {/* eslint-disable-next-line @next/next/no-img-element -- lekki webp z własnym srcset, bez /_next/image (limit Vercela) */}
            <img {...obraz("ciemno")} alt={NAPISY_NOC.altFirmy} data-swieci="tak" />
            {DZIALY.map((id, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- jak wyżej
              <img key={id} {...(obrazy ? obraz(id) : PUSTY)} alt="" data-lampa={id} data-swieci={swieci(id, i) ? "tak" : "nie"} />
            ))}
            {/* Klik w podłogę pokoju to udogodnienie dla myszy; klawiatura i czytnik mają przyciski z nazwami. */}
            <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
              {DZIALY.map((id) => (
                <polygon key={id} points={POKOJE[id].podloga} data-podloga={id} onClick={() => wejdz(id)} />
              ))}
            </svg>
            {DZIALY.map((id, i) => (
              <button
                key={id}
                type="button"
                className={styles.etykieta}
                data-qa="pokoj"
                data-dzial={id}
                data-swieci={swieci(id, i) ? "tak" : "nie"}
                aria-pressed={wybrany === id}
                aria-controls={`panel-dzialu-${id}`}
                style={{ left: `${POKOJE[id].etykieta[0]}%`, top: `${POKOJE[id].etykieta[1]}%` }}
                onClick={() => wejdz(id)}
              >
                {dzialy.lista[id].nazwa}
              </button>
            ))}
            <p className={styles.zacheta} data-qa="zacheta">
              <b>{NAPISY_NOC.kliknijPokoj}</b> <span>{NAPISY_NOC.kliknijPokojDalej}</span>
              <svg viewBox="0 0 60 74" aria-hidden="true">
                <path d="M8 3C6 34 18 52 47 63M34 66l14-3-8-12" />
              </svg>
            </p>
          </div>
          <div className={styles.panel} aria-live="polite">
            <article className={styles.start} data-pokaz={wybrany ? "nie" : "tak"} data-qa="cala-firma">
              <p className={styles.podPlanem}>{przejscie.zdanie}</p>
              <ul className={`${styles.obok} ${styles.filmy}`} aria-label={NAPISY_NOC.listaFilmow} data-qa="lista-filmow">
                {DZIALY.map((id) => {
                  const karta = dzialy.lista[id].karty[0];
                  const film = filmSeo(id);
                  return (
                    <li key={id}>
                      <button type="button" data-qa="film-z-listy"
                        data-dzial={id}
                        onClick={() => {
                          // Lista znika po wyborze, więc fokus przechodzi na etykietę pokoju na planie.
                          wejdz(id);
                          etykieta(id)?.focus({ preventScroll: true });
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- lekki webp */}
                        <img src={karta.film.poster} alt="" width={1280} height={720} loading="lazy" decoding="async" />
                        <span>
                          <b>{dzialy.lista[id].nazwa}</b>
                          {film ? <i>{`${Math.round(film.czasTrwaniaS)}\u00a0s`}</i> : null}
                          <span>{bezLamania(karta.tytul)}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </article>
            {DZIALY.map((id, i) => {
              const karta = dzialy.lista[id].karty[0];
              const nastepny = DZIALY[i + 1];
              const opisSystemu = PODSTRONA_SYSTEMU[id];
              return (
                <article
                  key={id}
                  id={`panel-dzialu-${id}`}
                  data-qa="panel-dzialu"
                  data-dzial={id}
                  data-pokaz={wybrany === id ? "tak" : "nie"}
                  aria-labelledby={`dzial-${id}-tytul`}
                >
                  <div className={styles.obok}>
                  <p className={styles.dzial}>{dzialy.lista[id].nazwa}</p>
                  <h3 id={`dzial-${id}-tytul`}>{bezLamania(karta.tytul)}</h3>
                  <FilmPokoju
                    dzial={id}
                    tytul={karta.tytul}
                    src={karta.film.src}
                    plakat={karta.film.poster}
                    napisy={karta.film.napisy}
                    aktywny={wybrany === id}
                  >
                    <button
                      type="button"
                      className={wspolne.cichy}
                      data-qa="chce-taki-system"
                      data-dzial={id}
                      onClick={() => {
                        // Zaznacza odpowiedzi tego działu w formularzu i przenosi do niego (prefill.ts).
                        zglosPrefill(prefillDlaDzialu(id));
                        przejdzDoFormularza();
                      }}
                    >
                      {dzialy.panel.chceTakiSystem}
                    </button>
                    <button
                      type="button"
                      className={wspolne.cichy}
                      data-qa="nastepny-pokoj"
                      onClick={() => {
                        // Przycisk znika razem z opisem, więc fokus przechodzi na etykietę pokoju na planie.
                        if (nastepny) wejdz(nastepny);
                        else zamknij();
                        etykieta(nastepny ?? DZIALY[0])?.focus({ preventScroll: true });
                      }}
                    >
                      {nastepny ? `${NAPISY_NOC.nastepnyPokoj} ${dzialy.lista[nastepny].nazwa}` : NAPISY_NOC.calaFirma}
                    </button>
                  </FilmPokoju>
                  <p className={styles.efekt} data-qa="efekt-systemu">
                    <b>{dzialy.etykiety[2]}:</b> {bezLamania(efektPokoju(id))}{" "}
                    {opisSystemu ? (
                      <Link href={opisSystemu} data-qa="opis-systemu">
                        {dzialy.panel.opisSystemu}
                      </Link>
                    ) : null}
                  </p>
                  </div>
                  <div className={styles.podPlanem}>
                  <div className={styles.opis}>
                    <div>
                      <p>{bezLamania(karta.rozwiazanie)}</p>
                      <p className={styles.stan}>{karta.plakietka}</p>
                    </div>
                    <div className={styles.granica}>
                      <h4>{dzialy.etykiety[3]}</h4>
                      <ul>
                        {karta.czegoNieZrobi.map((zakaz) => (
                          <li key={zakaz}>{zakaz}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <ul className={styles.warunki} data-qa="warunki-systemu">
                    {karta.warunki.map((zdanie) => (
                      <li key={zdanie}>{zdanie}</li>
                    ))}
                  </ul>
                  <Transkrypcja film={id} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
