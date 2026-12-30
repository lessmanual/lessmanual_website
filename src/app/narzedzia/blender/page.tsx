import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { twardeSpacje } from "@/lib/twarde-spacje";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import naStronie from "@/app/zarzad/zarzad.module.css";
import { KopiujPolecenie } from "@/app/zarzad/KopiujPolecenie";
import { BLENDER_ANIMACJA as T, SCIEZKA_BLENDER } from "@/content/blender-animacja";

export const metadata: Metadata = pageMetadata({
  title: T.metaTitle,
  description: T.metaDescription,
  path: SCIEZKA_BLENDER,
  // Strona dla osób spod karuzeli o reklamie 3D w Blenderze, link idzie w wiadomości.
  // Bez indeksu i bez mapy witryny, zgodnie z magnesy/README.md.
  noindex: true,
});

const POLE_ID = "instrukcja-blender-skill";

export default function NarzedzieBlenderPage() {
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
            <KopiujPolecenie tekst={T.polecenie} poleId={POLE_ID} etykieta="Kopiuj instrukcję" />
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
