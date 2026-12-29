import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import naStronieZarzad from "@/app/zarzad/zarzad.module.css";
import naStronie from "@/app/narzedzia/prompty/prompty.module.css";
import { KopiujPolecenie } from "@/app/zarzad/KopiujPolecenie";
import type { NarzedzieZBlokami as Tresc } from "@/content/narzedzie-z-blokami";

function wierszePola(tresc: string): number {
  const linie = tresc.split("\n").reduce((suma, linia) => suma + Math.max(1, Math.ceil(linia.length / 76)), 0);
  return Math.max(11, Math.min(20, linie + 1));
}

/** Układ strony narzędzia z kilkoma blokami i przyciskiem Kopiuj przy każdym (ten sam co /narzedzia/prompty). */
export function NarzedzieZBlokami({ tresc: T }: { tresc: Tresc }) {
  const zSpisem = T.lista.length > 1;
  return (
    <>
      <SiteHeader />
      <main className={pages.main}>
        <section className={`lm-container ${styles.gora}`}>
          <h1 className={styles.h1}>{T.h1}</h1>
          <div className={naStronieZarzad.tekst}>
            <p className={styles.lead}>{T.lead}</p>
          </div>

          {T.kroki.length > 0 && (
            <div className={naStronieZarzad.tekst}>
              <ol className={naStronieZarzad.kroki}>
                {T.kroki.map((krok) => (
                  <li key={krok}>{krok}</li>
                ))}
              </ol>
            </div>
          )}

          {zSpisem && (
            <nav aria-label="Spis treści">
              <ul className={naStronie.spis}>
                {T.lista.map((blok) => (
                  <li key={blok.id}>
                    <a href={`#sekcja-${blok.id}`} className={naStronie.spisLink}>
                      {blok.numer}. {blok.tytul.split(" (")[0]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className={naStronie.lista}>
            {T.lista.map((blok) => (
              <article key={blok.id} id={`sekcja-${blok.id}`} className={naStronie.karta}>
                <div className={naStronie.naglowekKarty}>
                  <h2 className={naStronie.tytulKarty}>
                    {zSpisem && <span className={naStronie.numer}>{blok.numer}.</span>}
                    {blok.tytul}
                  </h2>
                  <KopiujPolecenie tekst={blok.tresc} poleId={blok.id} etykieta="Kopiuj" />
                </div>
                <label htmlFor={blok.id} className="lm-sr">
                  {blok.tytul}
                </label>
                <textarea
                  id={blok.id}
                  className={naStronie.pole}
                  readOnly
                  rows={wierszePola(blok.tresc)}
                  value={blok.tresc}
                  data-qa={blok.id}
                />
              </article>
            ))}
          </div>

          <p className={naStronieZarzad.dopisek}>{T.dopisek}</p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
