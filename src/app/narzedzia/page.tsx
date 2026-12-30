import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { twardeSpacje } from "@/lib/twarde-spacje";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowRight } from "@/components/site/Icons";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import naStronieZarzad from "@/app/zarzad/zarzad.module.css";
import { NARZEDZIA as T, SCIEZKA_NARZEDZIA } from "@/content/narzedzia";
import naStronie from "./narzedzia.module.css";

export const metadata: Metadata = pageMetadata({
  title: T.metaTitle,
  description: T.metaDescription,
  path: SCIEZKA_NARZEDZIA,
  // Bez indeksu (index: false, follow: true): każda strona narzędzia startuje noindex (magnesy/README.md, zasada 2),
  // a sama lista linków do ukrytych stron to cienka treść. Hub wejdzie do indeksu razem z pierwszym narzędziem
  // z wynikiem testu, przykładem i autorem. follow: true, żeby boty mogły przejść do kart.
  noindex: true,
});

export default function NarzedziaPage() {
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
          <ul className={naStronie.lista}>
            {T.lista.map((narzedzie) => (
              <li key={narzedzie.href}>
                <Link href={narzedzie.href} className={naStronie.karta} data-qa="karta-narzedzia">
                  <h2 className={naStronie.tytul}>{narzedzie.tytul}</h2>
                  <p className={naStronie.opis}>{twardeSpacje(narzedzie.opis)}</p>
                  <span className={naStronie.otworz}>
                    {T.otworz}
                    <ArrowRight />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
