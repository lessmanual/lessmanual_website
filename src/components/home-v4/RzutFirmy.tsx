"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { Bzyk } from "@/components/site/Bzyk";
import { useDzial } from "@/components/home-v4/DzialProvider";
import { DZIALY, HOME_V4, type DzialId } from "@/content/home-v4";
import {
  BZYK_WYSOKOSC,
  COKOL,
  GLEBOKOSC_PLANU,
  KAT_X,
  KAT_Z,
  kameraPokoju,
  kameraSpoczynku,
  PLAN,
  SCIANY,
  SZEROKOSC_PLANU,
  transformKamery,
  type Bryla as DaneBryly,
  type Okno,
} from "@/lib/home/rzut";
import { PanelDzialu } from "./PanelDzialu";
import styles from "./RzutFirmy.module.css";

const px = (v: number) => `${v}px`;
const rad = (st: number) => (st * Math.PI) / 180;
// Rozmiar sceny na 1440 przed pierwszym pomiarem: kamera z SSR zgadza się z kamerą po hydratacji.
const SCENA_STARTOWA = { szer: 1440, wys: 740 };
const SCENA_3D = "(min-width: 768px)";
const PANEL_OBOK = 1100;
// Siatka treści strony od 768 px (globals.css: --container 1200 px, --gutter 40 px). Bzyk i panel trzymają się jej krawędzi,
// żeby nie wystawały poza nagłówek i lead (audyt 09.12: panel wychodził o 20-60 px). Te same liczby są w RzutFirmy.module.css.
const POLOWA_TRESCI = 600;
const MARGINES_TRESCI = 40;
// Wysokość przyklejonego nagłówka strony; przewijanie zostawia pod nim 16 px odstępu.
const NAGLOWEK = 72;
// Panel działu na scenie (od 1100 px): szerokość i prawy margines jak w RzutFirmy.module.css (.uklad > section):
// min(720px, 52%), prawy margines max(MARGINES_TRESCI, 50% − POLOWA_TRESCI), czyli prawa krawędź panelu = prawa krawędź
// treści strony (.lm-container: 1200 px treści, boczny odstęp 40 px od 768). Węższa scena ma panel pod sobą, więc kamera nie robi miejsca.
function szerokoscOkna(szer: number): number {
  return szer >= PANEL_OBOK ? Math.min(720, szer * 0.52) : 0;
}

const bezSubskrypcji = () => () => {};

/** false w SSR i w czasie hydratacji, true po niej. Testy i skrypt QA czekają na data-gotowe, bo klik przed
 *  hydratacją przepada (React nie ma jeszcze podpiętych zdarzeń). */
function useZhydratowane(): boolean {
  return useSyncExternalStore(bezSubskrypcji, () => true, () => false);
}

function bezRuchu(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Dosuwa element pod nagłówek, gdy jego góra jest nad ekranem albo w dolnej części ekranu. */
function dosunPodNaglowek(el: HTMLElement | null): void {
  if (!el) return;
  const gora = el.getBoundingClientRect().top;
  if (gora >= NAGLOWEK && gora <= window.innerHeight * 0.55) return;
  window.scrollBy({ top: gora - NAGLOWEK - 16, behavior: bezRuchu() ? "instant" : "smooth" });
}

/** Położenie elementu względem przodka liczone z offsetów: animacja wejścia panelu (transform) nie psuje pomiaru. */
function polozenieWzgledem(el: HTMLElement, przodek: HTMLElement): { x: number; y: number } {
  let x = 0;
  let y = 0;
  let biezacy: Element | null = el;
  while (biezacy instanceof HTMLElement && biezacy !== przodek) {
    x += biezacy.offsetLeft;
    y += biezacy.offsetTop;
    biezacy = biezacy.offsetParent;
  }
  return { x, y };
}

function Okna({ okna }: { okna: readonly Okno[] }) {
  return okna.map((o) => (
    <div key={`${o.x}-${o.y}`} className={styles.okno} style={{ left: px(o.x), top: px(o.y), width: px(o.w), height: px(o.h) }} />
  ));
}

// Bryła z szkicu (box w s4.js): góra, ściana południowa i zachodnia; tylko te widać pod kątem kamery.
function Bryla({ b, bezGory, oknaPoludnie, oknaZachod }: {
  b: DaneBryly;
  bezGory?: boolean;
  oknaPoludnie?: readonly Okno[];
  oknaZachod?: readonly Okno[];
}) {
  return (
    <div
      className={`${styles.bryla} ${styles[`m_${b.m}`]} ${b.duzy ? styles.duzy : ""}`}
      style={{ left: px(b.x), top: px(b.y), width: px(b.w), height: px(b.d), transform: b.z ? `translateZ(${b.z}px)` : undefined }}
    >
      {bezGory ? null : <div className={`${styles.f} ${styles.gora}`} style={{ transform: `translateZ(${b.h}px)` }} />}
      <div className={`${styles.f} ${styles.poludnie}`} style={{ height: px(b.h), top: px(b.d - b.h) }}>
        {oknaPoludnie ? <Okna okna={oknaPoludnie} /> : null}
      </div>
      <div className={`${styles.f} ${styles.zachod}`} style={{ width: px(b.h) }}>
        {oknaZachod ? <Okna okna={oknaZachod} /> : null}
      </div>
    </div>
  );
}

/** Środek wolnego miejsca na lewo od panelu działu, liczony od środka sceny (ujemny = w lewo); bez panelu obok 0. */
function przesuniecieObokOkna(szer: number): number {
  const okno = szerokoscOkna(szer);
  if (okno === 0) return 0;
  const prawy = Math.max(MARGINES_TRESCI, szer / 2 - POLOWA_TRESCI);
  return (szer - okno - prawy) / 2 - szer / 2;
}

function widocznyPokoj(dzial: DzialId): HTMLElement | null {
  const pokoje = document.querySelectorAll<HTMLElement>(`[data-qa="pokoj"][data-dzial="${dzial}"]`);
  return [...pokoje].find((el) => el.getClientRects().length > 0) ?? null;
}

// Kolejność pokoi w DOM = kolejność Tab: jak klawisze w hero (Recepcja pierwsza), a nie jak w tablicy planu
// (QA 08.12: w rzucie fokus zaczynał od Marketingu). Pokoje leżą na jednej podłodze obok siebie, więc kolejność w DOM
// nie zmienia ich widoku.
const POKOJE = [...PLAN].sort((a, b) => DZIALY.indexOf(a.id) - DZIALY.indexOf(b.id));

// Rzut firmy jak w szkicu S4: od 768 px scena CSS 3D na pełną szerokość, na telefonie płaski plan z tymi samymi pokojami.
// Klik w pokój (albo Enter/Spacja na pokoju) wybiera dział i otwiera w tym samym miejscu panel działu (uwaga Bartka 01.12:
// jedno miejsce i jeden sposób nawigacji, wcześniej okno pokoju plus pigułki i karuzela pod rzutem). Na telefonie panel
// zastępuje plan, od 768 stoi pod sceną, od 1100 po prawej stronie sceny. „Inny dział” wraca do rzutu.
export function RzutFirmy() {
  const { stan, wybierz, zamknij } = useDzial();
  const { dzialy } = HOME_V4;
  const rzutRef = useRef<HTMLDivElement>(null);
  const scenaRef = useRef<HTMLDivElement>(null);
  const [scena, setScena] = useState(SCENA_STARTOWA);
  const [scena3d, setScena3d] = useState(true);
  // Miejsce Bzyka przy dymku panelu, zmierzone w układzie rzutu; tam ląduje Bzyk w locie.
  const [celBzyka, setCelBzyka] = useState<{ dzial: DzialId; x: number; y: number } | null>(null);
  const gotowe = useZhydratowane();
  const otwarty = stan.panelOtwarty ? stan.aktywny : null;
  // Podświetlony pokój to ostatnio wybrany dział. Przed pierwszym wyborem żaden: domyślne Telefony wyglądały
  // jak już wybrane, a nikt ich nie kliknął.
  const podswietlony = stan.byloPierwszeWybranie || stan.panelOtwarty ? stan.aktywny : null;
  // Najechanie myszą (pokój albo jego podpis) i fokus klawiatury to dwa osobne stany: blur po kliknięciu nie może gasić
  // podświetlenia, gdy kursor dalej stoi nad pokojem.
  const [najechany, setNajechany] = useState<DzialId | null>(null);
  const [zFokusem, setZFokusem] = useState<DzialId | null>(null);
  const wejscie = (id: DzialId) => setNajechany(id);
  const wyjscie = (id: DzialId) => setNajechany((teraz) => (teraz === id ? null : teraz));

  useEffect(() => {
    const el = scenaRef.current;
    if (!el) return;
    const obserwator = new ResizeObserver(([wpis]) => {
      const { width, height } = wpis.contentRect;
      if (width > 0 && height > 0) setScena({ szer: Math.round(width), wys: Math.round(height) });
    });
    obserwator.observe(el);
    return () => obserwator.disconnect();
  }, []);

  useEffect(() => {
    const zapytanie = window.matchMedia(SCENA_3D);
    const ustaw = () => setScena3d(zapytanie.matches);
    ustaw();
    zapytanie.addEventListener("change", ustaw);
    return () => zapytanie.removeEventListener("change", ustaw);
  }, []);

  // Pomiar po renderze panelu (klatkę później, gdy układ jest gotowy); powtarzany przy zmianie rozmiaru sceny.
  useLayoutEffect(() => {
    const rzut = rzutRef.current;
    if (!otwarty || !scena3d || !rzut) return;
    const klatka = requestAnimationFrame(() => {
      const miejsce = rzut.querySelector<HTMLElement>(`[data-qa="panel-dzialu"][data-dzial="${otwarty}"] [data-bzyk-cel]`);
      if (!miejsce) return;
      const { x, y } = polozenieWzgledem(miejsce, rzut);
      setCelBzyka({ dzial: otwarty, x, y: y + miejsce.offsetHeight - BZYK_WYSOKOSC });
    });
    return () => cancelAnimationFrame(klatka);
  }, [otwarty, scena3d, scena]);

  const otworz = (id: DzialId) => {
    wybierz(id, "rzut");
    // Klatkę później, gdy panel jest już w układzie: fokus na nazwę działu (na telefonie kliknięty pokój znika razem
    // z planem) i dosunięcie. Od 1100 dosuwamy scenę, bo panel stoi na niej; węższy ekran: panel pod nagłówek.
    requestAnimationFrame(() => {
      const panel = document.getElementById(`panel-dzialu-${id}`);
      panel?.querySelector<HTMLElement>('[data-qa="panel-tytul"]')?.focus({ preventScroll: true });
      const scenaEl = scenaRef.current;
      if (!window.matchMedia(`(min-width: ${PANEL_OBOK}px)`).matches || !scenaEl) {
        dosunPodNaglowek(panel);
        return;
      }
      const r = scenaEl.getBoundingClientRect();
      if (r.top >= NAGLOWEK - 8 && r.bottom <= window.innerHeight + 8) return;
      const srodekWolnego = NAGLOWEK + (window.innerHeight - NAGLOWEK) / 2;
      window.scrollBy({ top: r.top + r.height / 2 - srodekWolnego, behavior: bezRuchu() ? "instant" : "smooth" });
    });
  };

  // „Inny dział”: powrót do rzutu. Fokus wraca na pokój działu (WCAG 2.4.3), a rzut wraca na ekran, jeśli panel
  // był przewinięty (na telefonie plan wraca w miejsce panelu).
  const innyDzial = () => {
    const byl = otwarty;
    zamknij();
    requestAnimationFrame(() => {
      if (byl) widocznyPokoj(byl)?.focus({ preventScroll: true });
      dosunPodNaglowek(scena3d ? scenaRef.current : rzutRef.current);
    });
  };

  const naKlawiszPokoju = (id: DzialId) => (zdarzenie: KeyboardEvent<HTMLElement>) => {
    if (zdarzenie.key !== "Enter" && zdarzenie.key !== " ") return;
    zdarzenie.preventDefault();
    otworz(id);
  };

  const pokojKamery = scena3d ? PLAN.find((p) => p.id === otwarty) : undefined;
  const kamera = pokojKamery
    ? kameraPokoju(scena.szer, scena.wys, pokojKamery, przesuniecieObokOkna(scena.szer))
    : kameraSpoczynku(scena.szer, scena.wys);
  // Podpisy mają stałą wielkość, a odległości między pokojami rosną ze skalą kamery spoczynkowej (zależy od szerokości
  // i wysokości sceny). Gdy skala jest mała (wąskie okno albo niski ekran), podpisy nachodziły na siebie (przegląd 09.12),
  // więc kurczą się razem z nią: pełny rozmiar od skali 0,8, do 76% (ok. 12,9 px nominalnie) przy najmniejszej.
  // Dolna granica wynika z perspektywy: dalsze pokoje renderują się mniej niż nominalnie, a najmniejszy podpis
  // (Logistyka) ma przy 768 i 820 px zostać co najmniej 12 px (rzut-podpisy.spec.ts mierzy to i brak nachodzenia).
  const skalaPodpisu = Math.max(0.76, Math.min(1, kameraSpoczynku(scena.szer, scena.wys).s / 0.8));
  const swiat: CSSProperties = {
    width: px(SZEROKOSC_PLANU),
    height: px(GLEBOKOSC_PLANU),
    margin: `${-GLEBOKOSC_PLANU / 2}px 0 0 ${-SZEROKOSC_PLANU / 2}px`,
    transform: transformKamery(kamera),
  };
  // Bzyk w locie (od 768): w spoczynku stoi przy dymku „Kliknij pokój” (lewy dolny róg sceny), po otwarciu działu
  // przelatuje nad przybliżonym pokojem do dymka panelu, w tym samym czasie co kamera. Jeden Bzyk, jeden dymek.
  const ladowanie = pokojKamery && celBzyka?.dzial === pokojKamery.id ? celBzyka : null;
  const lot = ladowanie ?? { x: Math.max(MARGINES_TRESCI, scena.szer / 2 - POLOWA_TRESCI), y: scena.wys - 28 - BZYK_WYSOKOSC };
  const etykietaPokoju = (id: DzialId) => `${dzialy.dostepnosc.otworzPokoj}: ${dzialy.lista[id].nazwa}`;

  return (
    // id dzialy-zakladki: cel przewinięcia z klawiszy działów w hero (HeroKlawisze); data-gotowe mówi testom o hydratacji.
    <div
      ref={rzutRef}
      id="dzialy-zakladki"
      className={styles.rzut}
      data-qa="rzut"
      data-otwarty={otwarty ?? undefined}
      data-gotowe={gotowe ? "true" : undefined}
    >
      <div className={styles.przewodnik} data-qa="rzut-bzyk">
        <Bzyk width={84} className={styles.bzyk} mood="neutral" />
        <p className={styles.dymek} data-qa="dymek-bzyka">
          {dzialy.rzut.bzyk}
        </p>
      </div>
      <div
        className={styles.bzykLot}
        data-qa="rzut-bzyk-lot"
        data-przy-panelu={ladowanie ? ladowanie.dzial : undefined}
        style={{ transform: `translate(${lot.x}px, ${lot.y}px)` }}
        aria-hidden="true"
      >
        <Bzyk width={84} className={styles.bzyk} mood={otwarty ? "happy" : "neutral"} />
      </div>
      <div className={styles.uklad}>
      <div className={styles.scena} ref={scenaRef} data-przyblizony={pokojKamery ? "true" : undefined}>
        <div className={styles.swiat} style={swiat}>
          <div className={styles.grunt} />
          <Bryla b={COKOL} bezGory />
          {POKOJE.map((p) => {
            const lampa = Math.min(p.w, p.d) * 1.05;
            return (
              <div
                key={p.id}
                className={styles.pokoj}
                role="button"
                tabIndex={0}
                aria-label={etykietaPokoju(p.id)}
                aria-controls={`panel-dzialu-${p.id}`}
                aria-expanded={otwarty === p.id}
                data-qa="pokoj"
                data-dzial={p.id}
                data-aktywny={podswietlony === p.id ? "true" : undefined}
                style={{ left: px(p.x), top: px(p.y), width: px(p.w), height: px(p.d) }}
                onClick={() => otworz(p.id)}
                onKeyDown={naKlawiszPokoju(p.id)}
                // Podpis stoi w osobnej warstwie, więc stan najechania i fokusu klawiatury przekazujemy przez React, a nie :hover.
                onPointerEnter={() => wejscie(p.id)}
                onPointerLeave={() => wyjscie(p.id)}
                onFocus={(zdarzenie) => {
                  if (zdarzenie.currentTarget.matches(":focus-visible")) setZFokusem(p.id);
                }}
                onBlur={() => setZFokusem((teraz) => (teraz === p.id ? null : teraz))}
              >
                <div className={`${styles.podloga} ${styles[`podloga_${p.podloga}`]}`} />
                <div
                  className={styles.lampa}
                  style={{ left: px((p.w - lampa) / 2), top: px((p.d - lampa) / 2), width: px(lampa), height: px(lampa) }}
                />
                {(p.slonce ?? []).map((s) => (
                  <div key={s.x} className={styles.slonce} style={{ left: px(s.x), width: px(s.w) }} />
                ))}
                {(p.plaskie ?? []).map((f) => (
                  <div
                    key={`${f.x}-${f.y}`}
                    className={`${styles.plaskie} ${styles[f.rodzaj]}`}
                    style={{ left: px(f.x), top: px(f.y), width: px(f.w), height: px(f.d) }}
                  />
                ))}
                {p.meble.map((b) => (
                  <div key={`${b.x}-${b.y}-${b.z ?? 0}`} className={styles.mebel}>
                    {b.z ? null : (
                      <div className={styles.cien} style={{ left: px(b.x), top: px(b.y), width: px(b.w), height: px(b.d) }} />
                    )}
                    <Bryla b={b} />
                  </div>
                ))}
              </div>
            );
          })}
          {SCIANY.map((s) => (
            <Bryla
              key={`${s.bryla.x}-${s.bryla.y}`}
              b={s.bryla}
              oknaPoludnie={s.oknaPoludnie}
              oknaZachod={s.oknaZachod}
            />
          ))}
        </div>
        {/* Podpisy w osobnej warstwie z tą samą kamerą (ten sam transform i perspektywa), położonej nad światem.
            W jednym kontekście 3D meble bliżej kamery przykrywały podpis („z ma▮a”, monitor na brzegu pigułki);
            osobna warstwa daje ten sam rzut bez sortowania głębi z meblami (uwaga Bartka 09.12). */}
        <div className={`${styles.swiat} ${styles.swiatPodpisow}`} style={swiat} aria-hidden="true" data-qa="podpisy-pokoi">
          {POKOJE.map((p) => (
            <div
              key={p.id}
              className={styles.pokojPodpisu}
              data-aktywny={podswietlony === p.id ? "true" : undefined}
              data-nad={najechany === p.id || zFokusem === p.id ? "true" : undefined}
              style={{ left: px(p.x), top: px(p.y), width: px(p.w), height: px(p.d) }}
            >
              {/* Odwrotność skali kamery: scena zmniejsza świat, a napis ma zostać 17 px. */}
              <div
                className={styles.etykieta}
                style={{
                  left: px(p.w / 2),
                  top: px(p.d / 2),
                  transform: `rotateZ(${-KAT_Z}deg) rotateX(${-KAT_X}deg) scale(${(skalaPodpisu / kamera.s).toFixed(3)})`,
                }}
              >
                <div className={styles.etykietaIn}>
                  {/* Podpis przyjmuje klik i najechanie sam: warstwa leży nad pokojami, więc bez tego zdarzenie trafiałoby
                      w pokój pod napisem. Dostęp z klawiatury i czytnika mają pokoje (warstwa jest aria-hidden). */}
                  <span
                    className={styles.pigulka}
                    onClick={() => otworz(p.id)}
                    onPointerEnter={() => wejscie(p.id)}
                    onPointerLeave={() => wyjscie(p.id)}
                  >
                    <i />
                    {dzialy.lista[p.id].nazwa}
                  </span>
                  {/* Trzon do podłogi: lz × sin(56°) jak calc() w s4.css, razy skala, bo etykieta jest powiększona. */}
                  <span className={styles.trzon} style={{ height: px(Math.round(p.lz * Math.sin(rad(KAT_X)) * kamera.s)) }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.mapka} data-qa="mapka">
        {POKOJE.map((p) => (
          <button
            key={p.id}
            type="button"
            className={styles.mapkaPokoj}
            aria-label={etykietaPokoju(p.id)}
            aria-controls={`panel-dzialu-${p.id}`}
            aria-expanded={otwarty === p.id}
            data-qa="pokoj"
            data-dzial={p.id}
            data-aktywny={podswietlony === p.id ? "true" : undefined}
            style={{
              left: `${(p.x / SZEROKOSC_PLANU) * 100}%`,
              top: `${(p.y / GLEBOKOSC_PLANU) * 100}%`,
              width: `${(p.w / SZEROKOSC_PLANU) * 100}%`,
              height: `${(p.d / GLEBOKOSC_PLANU) * 100}%`,
            }}
            onClick={() => otworz(p.id)}
          >
            <span className={styles.mapkaNazwa}>{dzialy.lista[p.id].nazwa}</span>
          </button>
        ))}
      </div>
        {DZIALY.map((id) => (
          <PanelDzialu key={id} dzial={id} widoczny={otwarty === id} innyDzial={innyDzial} />
        ))}
      </div>
    </div>
  );
}
