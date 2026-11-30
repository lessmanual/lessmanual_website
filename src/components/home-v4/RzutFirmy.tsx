"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Bzyk } from "@/components/site/Bzyk";
import { useDzial } from "@/components/home-v4/DzialProvider";
import { HOME_V4, type DzialId } from "@/content/home-v4";
import {
  BZYK_WYSOKOSC,
  bzykPrzyPokoju,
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
import { OknoPokoju } from "./OknoPokoju";
import styles from "./RzutFirmy.module.css";

const px = (v: number) => `${v}px`;
const rad = (st: number) => (st * Math.PI) / 180;
// Rozmiar sceny na 1440 przed pierwszym pomiarem: kamera z SSR zgadza się z kamerą po hydratacji.
const SCENA_STARTOWA = { szer: 1440, wys: 740 };
const SCENA_3D = "(min-width: 768px)";
// Okno pokoju na scenie: szerokość i prawy margines jak w OknoPokoju.module.css
// (do 1099 px: min(460px, 44%); od 1100 px: min(680px, 50%); prawy margines max(16px, 50% − 660px)).
function szerokoscOkna(szer: number): number {
  return szer >= 1100 ? Math.min(680, szer * 0.5) : Math.min(460, szer * 0.44);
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

/** Środek wolnego miejsca na lewo od okna pokoju, liczony od środka sceny (ujemny = w lewo). */
function przesuniecieObokOkna(szer: number): number {
  const prawy = Math.max(16, szer / 2 - 660);
  const okno = szerokoscOkna(szer);
  return (szer - okno - prawy) / 2 - szer / 2;
}

function widocznyPokoj(dzial: DzialId): HTMLElement | null {
  const pokoje = document.querySelectorAll<HTMLElement>(`[data-qa="pokoj"][data-dzial="${dzial}"]`);
  return [...pokoje].find((el) => el.getClientRects().length > 0) ?? null;
}

// Rzut firmy jak w szkicu S4: od 768 px scena CSS 3D na pełną szerokość, na telefonie płaski plan z tymi samymi pokojami.
// Klik w pokój (albo Enter/Spacja na pokoju) wybiera dział i otwiera okno pokoju z wyjaśnieniem (uwaga Bartka 30.11).
// Zakładki pod rzutem zostają drugą drogą do tych samych kart.
export function RzutFirmy() {
  const { stan, wybierz } = useDzial();
  const { dzialy } = HOME_V4;
  const scenaRef = useRef<HTMLDivElement>(null);
  const [scena, setScena] = useState(SCENA_STARTOWA);
  const [otwarty, setOtwarty] = useState<DzialId | null>(null);
  const [scena3d, setScena3d] = useState(true);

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

  const otworz = (id: DzialId) => {
    wybierz(id, "rzut");
    setOtwarty(id);
  };

  // Okno stoi na środku sceny (1440): gdy scena wystaje poza ekran, dosuwamy ją pod nagłówek, żeby okno było całe
  // widoczne (szkic S4 robił to samo przy wyborze z listy). Na telefonie arkusz jest przypięty do ekranu.
  // Po renderze i klatkę później: przewijanie wołane w samym kliknięciu myszą Chromium przerywał (fokus na X w oknie).
  const otwartyPoprzednio = useRef<DzialId | null>(null);
  useEffect(() => {
    const byl = otwartyPoprzednio.current;
    otwartyPoprzednio.current = otwarty;
    const el = scenaRef.current;
    if (!otwarty || byl || !el || !window.matchMedia(SCENA_3D).matches) return;
    const klatka = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const naglowek = 72;
      if (r.top >= naglowek - 8 && r.bottom <= window.innerHeight + 8) return;
      const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const srodekWolnego = naglowek + (window.innerHeight - naglowek) / 2;
      window.scrollBy({ top: r.top + r.height / 2 - srodekWolnego, behavior: bezRuchu ? "instant" : "smooth" });
    });
    return () => cancelAnimationFrame(klatka);
  }, [otwarty]);

  // Fokus wraca na pokój działu, który był w oknie (WCAG 2.4.3), bez przewijania strony.
  const otwartyRef = useRef<DzialId | null>(null);
  useEffect(() => {
    otwartyRef.current = otwarty;
  }, [otwarty]);
  const zamknij = useCallback(() => {
    const byl = otwartyRef.current;
    setOtwarty(null);
    if (byl) requestAnimationFrame(() => widocznyPokoj(byl)?.focus({ preventScroll: true }));
  }, []);

  const doKart = () => {
    const id = otwarty;
    setOtwarty(null);
    const cel = document.getElementById("dzialy-zakladki");
    if (!cel || !id) return;
    const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cel.scrollIntoView({ block: "start", behavior: bezRuchu ? "auto" : "smooth" });
    document.getElementById(`zakladka-${id}`)?.focus({ preventScroll: true });
  };

  // Otwarte okno: Esc i klik poza oknem zamykają. Klik w inny pokój przełącza okno (obsługuje go sam pokój).
  // Na telefonie arkusz zasłania stronę, więc blokujemy jej przewijanie pod spodem.
  useEffect(() => {
    if (!otwarty) return;
    const naKlawisz = (zdarzenie: globalThis.KeyboardEvent) => {
      if (zdarzenie.key !== "Escape") return;
      zdarzenie.preventDefault();
      zamknij();
    };
    const naWskaznik = (zdarzenie: PointerEvent) => {
      if (!(zdarzenie.target instanceof Element)) return;
      if (zdarzenie.target.closest('[data-qa="okno-pokoju"], [data-qa="pokoj"]')) return;
      zamknij();
    };
    document.addEventListener("keydown", naKlawisz);
    document.addEventListener("pointerdown", naWskaznik);
    const html = document.documentElement;
    const blokada = !window.matchMedia(SCENA_3D).matches;
    if (blokada) html.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", naKlawisz);
      document.removeEventListener("pointerdown", naWskaznik);
      if (blokada) html.style.overflow = "";
    };
  }, [otwarty, zamknij]);

  const naKlawiszPokoju = (id: DzialId) => (zdarzenie: KeyboardEvent<HTMLElement>) => {
    if (zdarzenie.key !== "Enter" && zdarzenie.key !== " ") return;
    zdarzenie.preventDefault();
    otworz(id);
  };

  const pokojKamery = scena3d ? PLAN.find((p) => p.id === otwarty) : undefined;
  const kamera = pokojKamery
    ? kameraPokoju(scena.szer, scena.wys, pokojKamery, przesuniecieObokOkna(scena.szer))
    : kameraSpoczynku(scena.szer, scena.wys);
  const swiat: CSSProperties = {
    width: px(SZEROKOSC_PLANU),
    height: px(GLEBOKOSC_PLANU),
    margin: `${-GLEBOKOSC_PLANU / 2}px 0 0 ${-SZEROKOSC_PLANU / 2}px`,
    transform: transformKamery(kamera),
  };
  // Bzyk w locie (1440): w spoczynku stoi tam, gdzie Bzyk przewodnika (lewy dolny róg sceny, przy dymku), po kliknięciu
  // podlatuje do etykiety wybranego pokoju w tym samym czasie co kamera (szkic S4, uwaga 30.11).
  const lot = pokojKamery
    ? bzykPrzyPokoju(kamera, pokojKamery, scena.szer, scena.wys)
    : { x: Math.max(24, scena.szer / 2 - 640), y: scena.wys - 28 - BZYK_WYSOKOSC };
  const etykietaPokoju = (id: DzialId) => `${dzialy.dostepnosc.otworzPokoj}: ${dzialy.lista[id].nazwa}`;

  return (
    <div className={styles.rzut} data-qa="rzut" data-otwarty={otwarty ?? undefined}>
      <div className={styles.przewodnik} data-qa="rzut-bzyk">
        <Bzyk width={84} className={styles.bzyk} mood={otwarty ? "happy" : "neutral"} />
        <p className={styles.dymek}>{dzialy.rzut.bzyk}</p>
      </div>
      <div
        className={styles.bzykLot}
        data-qa="rzut-bzyk-lot"
        data-przy-pokoju={pokojKamery ? pokojKamery.id : undefined}
        style={{ transform: `translate(${lot.x}px, ${lot.y}px)` }}
        aria-hidden="true"
      >
        <Bzyk width={84} className={styles.bzyk} mood={otwarty ? "happy" : "neutral"} />
      </div>
      <div className={styles.scena} ref={scenaRef} data-przyblizony={pokojKamery ? "true" : undefined}>
        <div className={styles.swiat} style={swiat}>
          <div className={styles.grunt} />
          <Bryla b={COKOL} bezGory />
          {PLAN.map((p) => {
            const lampa = Math.min(p.w, p.d) * 1.05;
            return (
              <div
                key={p.id}
                className={styles.pokoj}
                role="button"
                tabIndex={0}
                aria-label={etykietaPokoju(p.id)}
                aria-haspopup="dialog"
                data-qa="pokoj"
                data-dzial={p.id}
                data-aktywny={stan.aktywny === p.id ? "true" : undefined}
                style={{ left: px(p.x), top: px(p.y), width: px(p.w), height: px(p.d) }}
                onClick={() => otworz(p.id)}
                onKeyDown={naKlawiszPokoju(p.id)}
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
                {/* Odwrotność skali kamery: scena zmniejsza świat, a napis ma zostać 17 px. */}
                <div
                  className={styles.etykieta}
                  style={{
                    left: px(p.w / 2),
                    top: px(p.d / 2),
                    transform: `rotateZ(${-KAT_Z}deg) rotateX(${-KAT_X}deg) scale(${(1 / kamera.s).toFixed(3)})`,
                  }}
                >
                  <div className={styles.etykietaIn}>
                    <span className={styles.pigulka}>
                      <i />
                      {dzialy.lista[p.id].zakladka}
                    </span>
                    {/* Trzon do podłogi: lz × sin(56°) jak calc() w s4.css, razy skala, bo etykieta jest powiększona. */}
                    <span className={styles.trzon} style={{ height: px(Math.round(p.lz * Math.sin(rad(KAT_X)) * kamera.s)) }} />
                  </div>
                </div>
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
      </div>
      <div className={styles.mapka} data-qa="mapka">
        {PLAN.map((p) => (
          <button
            key={p.id}
            type="button"
            className={styles.mapkaPokoj}
            aria-label={etykietaPokoju(p.id)}
            aria-haspopup="dialog"
            data-qa="pokoj"
            data-dzial={p.id}
            data-aktywny={stan.aktywny === p.id ? "true" : undefined}
            style={{
              left: `${(p.x / SZEROKOSC_PLANU) * 100}%`,
              top: `${(p.y / GLEBOKOSC_PLANU) * 100}%`,
              width: `${(p.w / SZEROKOSC_PLANU) * 100}%`,
              height: `${(p.d / GLEBOKOSC_PLANU) * 100}%`,
            }}
            onClick={() => otworz(p.id)}
          >
            <span className={styles.mapkaNazwa}>{dzialy.lista[p.id].zakladka}</span>
          </button>
        ))}
      </div>
      {otwarty ? (
        <OknoPokoju
          dzial={otwarty}
          zamknij={zamknij}
          zmienDzial={otworz}
          doKart={doKart}
          zamknijBezPowrotu={() => setOtwarty(null)}
        />
      ) : null}
    </div>
  );
}
