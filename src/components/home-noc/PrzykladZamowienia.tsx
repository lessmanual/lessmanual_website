"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { HOME_V4 } from "@/content/home-v4";
import { bezLamania, NAPISY_NOC } from "@/content/strona-noc";
import styles from "./strona.module.css";

const [, PRZYKLAD] = HOME_V4.dzialy.lista.zamowienia.karty;

// Fragment wiadomości i wiersz zamówienia mają ten sam numer, więc najechanie na jedno podświetla drugie.
function zZaznaczeniami(tekst: string, zaznaczenia: readonly string[], wskazany: number | null): ReactNode[] {
  const wynik: ReactNode[] = [];
  let reszta = tekst;
  while (reszta.length > 0) {
    const trafienie = zaznaczenia
      .map((z, nr) => ({ z, nr, gdzie: reszta.indexOf(z) }))
      .filter((t) => t.z.length > 0 && t.gdzie >= 0)
      .sort((a, b) => a.gdzie - b.gdzie)[0];
    if (!trafienie) break;
    if (trafienie.gdzie > 0) wynik.push(reszta.slice(0, trafienie.gdzie));
    wynik.push(
      <mark key={trafienie.nr} data-nr={trafienie.nr} data-ten={wskazany === trafienie.nr ? "tak" : undefined}>
        {trafienie.z}
      </mark>,
    );
    reszta = reszta.slice(trafienie.gdzie + trafienie.z.length);
  }
  if (reszta.length > 0) wynik.push(reszta);
  return wynik;
}

// Trzecia sekcja: wiadomość klienta po lewej, gotowe zamówienie po prawej, w trzech zakładkach.
export function PrzykladZamowienia() {
  const [wybrana, setWybrana] = useState(0);
  const [wskazany, setWskazany] = useState<number | null>(null);
  const lista = useRef<HTMLDivElement>(null);
  const ile = PRZYKLAD.zakladki.length;

  const naKlawisz = (zdarzenie: KeyboardEvent<HTMLButtonElement>) => {
    if (zdarzenie.altKey || zdarzenie.metaKey || zdarzenie.ctrlKey) return;
    const cele: Record<string, number> = { ArrowRight: wybrana + 1, ArrowLeft: wybrana - 1 + ile, Home: 0, End: ile - 1 };
    const cel = cele[zdarzenie.key];
    if (cel === undefined) return;
    zdarzenie.preventDefault();
    setWybrana(cel % ile);
    lista.current?.querySelectorAll<HTMLElement>('[role="tab"]')[cel % ile]?.focus();
  };

  return (
    <section id="przyklad" className={`${styles.sekcja} ${styles.demo}`} aria-labelledby="przyklad-title" data-qa="przyklad">
      <div className={styles.ramka}>
        <div className={styles.glowka}>
          <h2 id="przyklad-title">{PRZYKLAD.tytul}</h2>
          <p>{bezLamania(PRZYKLAD.opis)}</p>
        </div>
        <div className={styles.zakladki} role="tablist" aria-label={NAPISY_NOC.rodzajWiadomosci} ref={lista}>
          {PRZYKLAD.zakladki.map((z, i) => (
            <button
              key={z.etykieta}
              type="button"
              role="tab"
              id={`przyklad-${i}`}
              aria-controls={`przyklad-${i}-panel`}
              aria-selected={i === wybrana}
              tabIndex={i === wybrana ? 0 : -1}
              data-qa="zakladka-przykladu"
              onClick={() => setWybrana(i)}
              onKeyDown={naKlawisz}
            >
              {z.etykieta}
            </button>
          ))}
        </div>
        {PRZYKLAD.zakladki.map((z, i) => (
          <div
            key={z.etykieta}
            className={styles.para}
            role="tabpanel"
            id={`przyklad-${i}-panel`}
            aria-labelledby={`przyklad-${i}`}
            hidden={i !== wybrana}
            onPointerOver={(zdarzenie) => {
              const nr = zdarzenie.target instanceof Element ? zdarzenie.target.closest("[data-nr]")?.getAttribute("data-nr") : null;
              setWskazany(nr ? Number(nr) : null);
            }}
            onPointerLeave={() => setWskazany(null)}
          >
            <div className={styles.zrodlo} data-wyglad={z.dane.wyglad}>
              {z.dane.zrodlo.naglowek ? <h3>{z.dane.zrodlo.naglowek}</h3> : null}
              {z.dane.zrodlo.linie.map((linia) => (
                <p key={linia}>{zZaznaczeniami(linia, z.dane.zrodlo.zaznaczenia, wskazany)}</p>
              ))}
            </div>
            <div className={styles.wynik}>
              <h3>{z.dane.wynik.podpis}</h3>
              <dl>
                {z.dane.wynik.wiersze.map(([nazwa, wartosc], nr) => (
                  <div key={nazwa} data-nr={nr} data-ten={wskazany === nr ? "tak" : undefined}>
                    <dt>{nazwa}</dt>
                    <dd>{bezLamania(wartosc)}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className={styles.stan}>
              {PRZYKLAD.plakietkaWspolna}. {z.plakietka}.
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
