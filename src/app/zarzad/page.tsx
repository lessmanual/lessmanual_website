import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { twardeSpacje } from "@/lib/twarde-spacje";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import naStronie from "./zarzad.module.css";
import { KopiujPolecenie } from "./KopiujPolecenie";
import { DYREKTOR_OPERACYJNY as T, SCIEZKA_ZARZAD } from "@/content/dyrektor-operacyjny";

export const metadata: Metadata = pageMetadata({
  title: T.metaTitle,
  description: T.metaDescription,
  path: SCIEZKA_ZARZAD,
  // Strona dla osób z komentarza „ZARZĄD” pod karuzelą na Instagramie (20.12.2026), link idzie w wiadomości.
  // Bez indeksu i bez mapy witryny, jak /informacja-kontakt-b2b; decyzję o indeksowaniu podejmie CMO osobno.
  noindex: true,
});

const POLE_ID = "polecenie-dyrektor";

export default function ZarzadPage() {
  return (
    <>
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <div className={`lm-container ${pages.glowaRamka}`}>
            <h1 className={styles.h1}>{T.h1}</h1>
            <div className={naStronie.tekst}>
              <p className={styles.lead}>{twardeSpacje(T.lead)}</p>
            </div>
          </div>
        </div>
        <section className={`lm-container ${pages.tresc}`}>
          <div className={naStronie.akcje}>
            <KopiujPolecenie tekst={T.polecenie} poleId={POLE_ID} />
          </div>
          <div className={naStronie.tekst}>
            <ol className={naStronie.kroki}>
              {T.kroki.map((krok) => (
                <li key={krok}>{krok}</li>
              ))}
            </ol>
          </div>
          <label htmlFor={POLE_ID} className="lm-sr">
            {T.etykietaPola}
          </label>
          <textarea
            id={POLE_ID}
            className={naStronie.polecenie}
            readOnly
            value={T.polecenie}
            data-qa="polecenie"
          />
          <p className={naStronie.dopisek}>{T.dopisek}</p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
