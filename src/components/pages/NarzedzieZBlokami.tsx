import { Fragment, type ReactNode } from "react";
import { twardeSpacje } from "@/lib/twarde-spacje";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import naStronieZarzad from "@/app/zarzad/zarzad.module.css";
import naStronie from "@/app/narzedzia/narzedzia.module.css";
import { KopiujPolecenie } from "@/app/zarzad/KopiujPolecenie";
import type { ElementTresci, NarzedzieZBlokami as Tresc } from "@/content/narzedzie-z-blokami";

// `nazwa pliku` z STRONA.md jako kod, adres https:// jako link (bez kropki albo przecinka z końca zdania).
const WSTAWKA = /(`[^`]+`|https:\/\/[^\s)]+[^\s).,])/g;

function TekstZWstawkami({ tekst }: { tekst: string }): ReactNode {
  return tekst.split(WSTAWKA).map((kawalek, i) => {
    if (kawalek.startsWith("`") && kawalek.endsWith("`") && kawalek.length > 2) {
      return <code key={i} className={naStronie.kod}>{kawalek.slice(1, -1)}</code>;
    }
    if (kawalek.startsWith("https://")) {
      return (
        <a key={i} href={kawalek} rel="noopener noreferrer" target="_blank" className={naStronie.link}>
          {kawalek}
        </a>
      );
    }
    return <Fragment key={i}>{kawalek}</Fragment>;
  });
}

// Zapas dla przeglądarek bez `field-sizing: content` (pole rośnie z treścią, patrz .pole w narzedzia.module.css).
function wierszePola(tresc: string): number {
  const linie = tresc.split("\n").reduce((suma, linia) => suma + Math.max(1, Math.ceil(linia.length / 60)), 0);
  return Math.max(2, Math.min(24, linie));
}

function Element({ element, etykieta }: { element: ElementTresci; etykieta: string }) {
  switch (element.typ) {
    case "akapit":
      return (
        <p>
          <TekstZWstawkami tekst={element.tekst} />
        </p>
      );
    case "numerowana":
      return (
        <ol className={naStronieZarzad.kroki}>
          {element.punkty.map((punkt) => (
            <li key={punkt}>
              <TekstZWstawkami tekst={punkt} />
            </li>
          ))}
        </ol>
      );
    case "punkty":
      return (
        <ul className={naStronie.punkty}>
          {element.punkty.map((punkt) => (
            <li key={punkt}>
              <TekstZWstawkami tekst={punkt} />
            </li>
          ))}
        </ul>
      );
    case "blok":
      return (
        <div className={naStronie.blok}>
          <div className={naStronie.akcjaBloku}>
            <KopiujPolecenie tekst={element.tresc} poleId={element.id} etykieta="Kopiuj" />
          </div>
          <label htmlFor={element.id} className="lm-sr">
            {etykieta}
          </label>
          <textarea
            id={element.id}
            className={naStronie.pole}
            readOnly
            rows={wierszePola(element.tresc)}
            value={element.tresc}
            data-qa={element.id}
          />
        </div>
      );
  }
}

function Elementy({ elementy, tytul }: { elementy: readonly ElementTresci[]; tytul: string }) {
  const bloki = elementy.filter((e) => e.typ === "blok");
  return elementy.map((element, i) => {
    const numer = element.typ === "blok" && bloki.length > 1 ? `, blok ${bloki.indexOf(element) + 1}` : "";
    return <Element key={i} element={element} etykieta={`${tytul}${numer}: tekst do skopiowania`} />;
  });
}

/** Układ strony narzędzia: sekcje z tekstem i blokami z przyciskiem Kopiuj, jak /narzedzia/prompty. */
export function NarzedzieZBlokami({ tresc: T }: { tresc: Tresc }) {
  return (
    <>
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <div className={`lm-container ${pages.glowaRamka}`}>
            <h1 className={styles.h1}>{T.h1}</h1>
            <div className={naStronieZarzad.tekst}>
              <p className={styles.lead}>{twardeSpacje(T.lead)}</p>
            </div>
          </div>
        </div>
        <section className={`lm-container ${pages.tresc}`}>
          <div className={`${naStronieZarzad.tekst} ${naStronie.tresc}`}>
            <Elementy elementy={T.wstep} tytul={T.h1} />
          </div>

          {T.sekcje.map((sekcja) => (
            <section key={sekcja.tytul} className={`${naStronie.tresc} ${naStronie.sekcja}`}>
              <h2 className={naStronie.naglowekSekcji}>{sekcja.tytul}</h2>
              <Elementy elementy={sekcja.elementy} tytul={sekcja.tytul} />
            </section>
          ))}

          <p className={naStronie.podpis}>{T.podpis}</p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
