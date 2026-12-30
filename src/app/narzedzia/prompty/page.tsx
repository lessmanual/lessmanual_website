import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { twardeSpacje } from "@/lib/twarde-spacje";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import naStronieZarzad from "@/app/zarzad/zarzad.module.css";
import { KopiujPolecenie } from "@/app/zarzad/KopiujPolecenie";
import { PROMPTY_PRO as T, SCIEZKA_PROMPTY } from "@/content/prompty-pro";
import naStronie from "./prompty.module.css";

export const metadata: Metadata = {
  ...pageMetadata({
    title: T.metaTitle,
    description: T.metaDescription,
    path: SCIEZKA_PROMPTY,
    // Strona dla osób spod karuzeli o słowie PROMPTY, link idzie w wiadomości.
    // Bez indeksu i bez mapy witryny.
    noindex: true,
  }),
  robots: { index: false, follow: false },
};

function wierszePola(tresc: string): number {
  const linie = tresc.split("\n").reduce((suma, linia) => suma + Math.max(1, Math.ceil(linia.length / 76)), 0);
  return Math.max(11, Math.min(20, linie + 1));
}

export default function NarzedziePromptyPage() {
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

          <nav aria-label="Spis promptów">
            <ul className={naStronie.spis}>
              {T.lista.map((prompt) => (
                <li key={prompt.id}>
                  <a href={`#sekcja-${prompt.id}`} className={naStronie.spisLink}>
                    {prompt.numer}. {prompt.tytul.split(" (")[0]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={naStronie.lista}>
            {T.lista.map((prompt) => (
              <article key={prompt.id} id={`sekcja-${prompt.id}`} className={naStronie.karta}>
                <div className={naStronie.naglowekKarty}>
                  <h2 className={naStronie.tytulKarty}>
                    <span className={naStronie.numer}>{prompt.numer}.</span>
                    {prompt.tytul}
                  </h2>
                  <KopiujPolecenie tekst={prompt.tresc} poleId={prompt.id} etykieta="Kopiuj" />
                </div>
                <label htmlFor={prompt.id} className="lm-sr">
                  Prompt {prompt.numer}: {prompt.tytul}
                </label>
                <textarea
                  id={prompt.id}
                  className={naStronie.pole}
                  readOnly
                  rows={wierszePola(prompt.tresc)}
                  value={prompt.tresc}
                  data-qa={prompt.id}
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
