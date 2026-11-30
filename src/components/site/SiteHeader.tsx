import Link from "next/link";
import { Logo } from "./Logo";
import { Menu } from "./Icons";
import { SiteHeaderMenu } from "./SiteHeaderMenu";
import { SiteHeaderLinki } from "./SiteHeaderLinki";
import { LINKS } from "@/content/site";
import { HOME_V4 } from "@/content/home-v4";
import styles from "./SiteHeader.module.css";

// Nagłówek jako pływająca pigułka ze szkicu S4 (uwaga Bartka 30.11: pasek w kolorze tła „się nie wyróżnia
// i nie jest nawigacją”). Pigułka ma własne tło i cień, odsunięta od krawędzi; pasek pod nią jest przezroczysty,
// więc strona przewija się za nią. Bieżąca sekcja jest podświetlona (SiteHeaderLinki).
// Menu mobilne na <details> (działa przed hydratacją); na telefonie przycisk rozmowy stoi obok Menu,
// bo to główna akcja strony (nie chowamy jej w liście).
export function SiteHeader() {
  const przycisk = HOME_V4.nav.przycisk;
  return (
    <header className={styles.header}>
      <div className={styles.pigulka}>
        <Link href="/" className={styles.logo} aria-label="LessManual.ai, strona główna">
          <Logo height={30} />
        </Link>
        <nav aria-label="Główna nawigacja" className={styles.nav}>
          <SiteHeaderLinki className={styles.navLink} />
          <a href={LINKS.form} className={`lm-btn ${styles.cta}`}>
            {przycisk}
          </a>
        </nav>
        <div className={styles.mobileGroup}>
          <a href={LINKS.form} className={`lm-btn ${styles.cta} ${styles.mobileCta}`} data-qa="naglowek-umow">
            {przycisk}
          </a>
          <SiteHeaderMenu
            burger={
              <summary className={styles.burger} aria-label="Menu" data-qa="menu">
                <Menu />
              </summary>
            }
          >
            <nav aria-label="Menu na telefonie" className={styles.sheet} data-qa="menu-lista">
              <SiteHeaderLinki className={styles.sheetLink} />
            </nav>
          </SiteHeaderMenu>
        </div>
      </div>
    </header>
  );
}
