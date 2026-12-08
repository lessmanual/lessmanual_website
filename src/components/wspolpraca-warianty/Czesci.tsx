import Link from "next/link";
import { HOME_V4 } from "@/content/home-v4";
import { PODPIS_FILM_WKROTCE } from "@/content/wspolpraca-warianty";
import { PlakatFilmu } from "./Ilustracje";
import styles from "./Czesci.module.css";

// Części wspólne trzech podglądów Współpracy: nagłówek, plakat filmu, dowód 7/2/8 w wersji statycznej i dół z obietnicami.
// Teksty zawsze z HOME_V4.wspolpraca, żeby wybrany wariant nie rozjechał się z treścią strony.

export function NaglowekSekcji({ id }: { id: string }) {
  const w = HOME_V4.wspolpraca;
  return (
    <>
      <h2 id={id} className={styles.h2}>
        {w.h2}
      </h2>
      <p className={`lm-lead ${styles.lead}`}>{w.lead}</p>
    </>
  );
}

export function FilmWkrotce({ className }: { className?: string }) {
  return <PlakatFilmu podpis={HOME_V4.wspolpraca.film.podpis} wkrotce={PODPIS_FILM_WKROTCE} className={className} />;
}

// Podgląd działa poza stroną główną, więc linki prowadzą na `/#...` (formularz i FAQ są tylko tam).
export function LinkMapy() {
  return (
    <Link className={styles.link} href="/?droga=B#formularz" data-qa="link-mapa-ai">
      {HOME_V4.wspolpraca.mapaLink}
    </Link>
  );
}

export function DrobnyDruk() {
  const c = HOME_V4.wspolpraca.ceny;
  return (
    <p className={styles.drobnyDruk} data-qa="drobny-druk-kosztow">
      {c.drobnyDruk}{" "}
      <Link className={styles.linkWTekscie} href="/#pytanie-platnosc">
        {c.drobnyDrukLink}
      </Link>
    </p>
  );
}

export function Obietnice() {
  const w = HOME_V4.wspolpraca;
  return (
    <div className={styles.obietnice}>
      <article className={styles.obietnica} data-qa="karta-gwarancja">
        <span className={styles.obietnicaIkona} aria-hidden="true">
          <svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" />
            <path d="M11 16l4 4 7-8" />
          </svg>
        </span>
        <h3 className={styles.obietnicaH3}>{w.gwarancja.naglowek}</h3>
        <p className={styles.obietnicaTekst}>{w.gwarancja.tekst}</p>
        <Link className={styles.link} href="/#pytanie-obietnica">
          {w.gwarancja.link}
        </Link>
      </article>
      <article className={styles.obietnica} data-qa="karta-dane-kod">
        <span className={styles.obietnicaIkona} aria-hidden="true">
          <svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="16" cy="8" rx="10" ry="4" />
            <path d="M6 8v8c0 2.2 4.5 4 10 4s10-1.8 10-4V8M6 16v8c0 2.2 4.5 4 10 4s10-1.8 10-4v-8" />
          </svg>
        </span>
        <h3 className={styles.obietnicaH3}>{w.daneKod.naglowek}</h3>
        <p className={styles.obietnicaTekst}>{w.daneKod.tekst}</p>
      </article>
    </div>
  );
}

// Dół sekcji wspólny dla wszystkich wariantów: Mapa AI, drobny druk i obietnice.
export function DolSekcji() {
  return (
    <>
      <DrobnyDruk />
      <Obietnice />
      <p className={styles.mapa}>
        <LinkMapy />
      </p>
    </>
  );
}
