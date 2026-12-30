import Link from "next/link";
import { Logo } from "./Logo";
import { NaglowekWraca } from "./NaglowekWraca";
import { SiteHeaderMenu } from "./SiteHeaderMenu";
import { SiteHeaderLinki } from "./SiteHeaderLinki";
import { LINKS } from "@/content/site";
import { HOME_V4 } from "@/content/home-v4";
import styles from "./SiteHeader.module.css";

// Jeden nagłówek całej strony. Na głównej (naZdjeciu) leży na zdjęciu bez własnego tła, na podstronach jest ciemnym
// pasem przyklejonym do góry ekranu. Menu mobilne na <details> działa przed hydratacją, a przycisk rozmowy stoi obok
// Menu, bo to główna akcja strony.
export function SiteHeader({ naZdjeciu = false }: { naZdjeciu?: boolean }) {
  const { nav } = HOME_V4;
  return (
    <header className={naZdjeciu ? `${styles.naglowek} ${styles.naZdjeciu}` : styles.naglowek} data-qa="naglowek">
      {naZdjeciu ? <NaglowekWraca /> : null}
      <div className={styles.gora}>
        <Link href="/" className={styles.logo} aria-label="LessManual.ai, strona główna">
          <Logo height={30} variant="dark" />
        </Link>
        <nav className={styles.linki} aria-label="Główna nawigacja">
          <SiteHeaderLinki className={styles.link} />
        </nav>
        <a href={LINKS.form} className={styles.goraCta} data-qa="naglowek-umow">
          {nav.przycisk}
        </a>
        <div className={styles.mobilne}>
          <SiteHeaderMenu
            burger={
              <summary aria-label="Menu" data-qa="menu">
                <span />
                <span />
              </summary>
            }
          >
            <nav aria-label="Menu na telefonie" data-qa="menu-lista">
              <SiteHeaderLinki className={styles.linkMenu} />
            </nav>
          </SiteHeaderMenu>
        </div>
      </div>
    </header>
  );
}
