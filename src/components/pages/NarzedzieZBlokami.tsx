import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import naStronieZarzad from "@/app/zarzad/zarzad.module.css";
import naStronie from "@/app/narzedzia/prompty/prompty.module.css";
import sekcje from "@/app/narzedzia/narzedzia.module.css";
import { KopiujPolecenie } from "@/app/zarzad/KopiujPolecenie";
import type { NarzedzieZBlokami as Tresc, SekcjaTekstu } from "@/content/narzedzie-z-blokami";

function wierszePola(tresc: string, maks: number, znakowWLinii: number): number {
  const linie = tresc
    .split("\n")
    .reduce((suma, linia) => suma + Math.max(1, Math.ceil(linia.length / znakowWLinii)), 0);
  return Math.max(11, Math.min(maks, linie + 1));
}

function Sekcja({ sekcja }: { sekcja: SekcjaTekstu }) {
  return (
    <section className={`${naStronieZarzad.tekst} ${sekcje.sekcja}`}>
      <h2 className={sekcje.naglowekSekcji}>{sekcja.tytul}</h2>
      {sekcja.numerowana && (
        <ol className={naStronieZarzad.kroki}>
          {sekcja.numerowana.map((punkt) => (
            <li key={punkt}>{punkt}</li>
          ))}
        </ol>
      )}
      {sekcja.punkty && (
        <ul className={sekcje.punkty}>
          {sekcja.punkty.map((punkt) => (
            <li key={punkt}>{punkt}</li>
          ))}
        </ul>
      )}
      {sekcja.akapity?.map((akapit) => (
        <p key={akapit}>{akapit}</p>
      ))}
    </section>
  );
}

/** Układ strony narzędzia z blokami i przyciskiem Kopiuj przy każdym (ten sam co /narzedzia/prompty). */
export function NarzedzieZBlokami({ tresc: T }: { tresc: Tresc }) {
  const zSpisem = T.lista.length > 1;
  // Jeden blok może być dłuższy, bo nie ma obok innych: pole rośnie do 36 wierszy zamiast 20. Wiersze liczymy
  // dla pełnej szerokości pola na komputerze (ok. 120 znaków), bo przy 76 znakach zostawało tam puste miejsce
  // (zrzut 29.12); na telefonie długi blok i tak przewija się w polu, jak na /narzedzia/prompty.
  const maksWierszy = zSpisem ? 20 : 36;
  const znakowWLinii = zSpisem ? 76 : 120;
  return (
    <>
      <SiteHeader />
      <main className={pages.main}>
        <section className={`lm-container ${styles.gora}`}>
          <h1 className={styles.h1}>{T.h1}</h1>
          <div className={naStronieZarzad.tekst}>
            <p className={styles.lead}>{T.lead}</p>
          </div>

          {T.przed.map((sekcja) => (
            <Sekcja key={sekcja.tytul} sekcja={sekcja} />
          ))}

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
                  rows={wierszePola(blok.tresc, maksWierszy, znakowWLinii)}
                  value={blok.tresc}
                  data-qa={blok.id}
                />
              </article>
            ))}
          </div>

          {T.po.map((sekcja) => (
            <Sekcja key={sekcja.tytul} sekcja={sekcja} />
          ))}

          <p className={sekcje.podpis}>{T.podpis}</p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
