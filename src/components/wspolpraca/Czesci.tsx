import { HOME_V4 } from "@/content/home-v4";
import { LinkMapyAI } from "@/components/home-v4/LinkMapyAI";
import { RamkaFilmu } from "@/components/home-v4/KartaSystem";
import { Transkrypcja } from "@/components/home-v4/Transkrypcja";
import styles from "./Czesci.module.css";
// Ten sam wygląd plakietki co nad przykładami systemów, żeby informacja o danych wyglądała wszędzie tak samo.
import kartyStyles from "@/components/home-v4/Karty.module.css";

// Części sekcji Współpraca: nagłówek, film i dół z obietnicami.
// Teksty zawsze z HOME_V4.wspolpraca, żeby sekcja nie rozjechała się z treścią strony.

export function NaglowekSekcji({ id }: { id: string }) {
  const w = HOME_V4.wspolpraca;
  return (
    <>
      <h2 id={id} className="lm-h2">
        {w.h2}
      </h2>
      <p className="lm-lead lm-lead--srodek">{w.lead}</p>
    </>
  );
}

// Film o współpracy. Bez pliku nie rysujemy nic: ramka „Film wkrótce” wyglądała jak niedokończona strona, a Bartek
// (09.12) chce, żeby strona pokazywała się poważnie. Gdy CTO wpisze `film.plik` w treści, pojawia się odtwarzacz
// jak przy systemach (ten sam komponent, własny identyfikator w pomiarze GA4).
export function FilmWspolpracy({ className }: { className?: string }) {
  const { film } = HOME_V4.wspolpraca;
  if (film.plik === null) return null;
  return (
    <div className={className}>
      <p className={kartyStyles.plakietkaWspolna} data-qa="plakietka-filmu-wspolpracy">
        {film.plakietka}
      </p>
      <RamkaFilmu film={film.plik} tytul={film.odtworz} pomiar="wspolpraca" />
      <Transkrypcja film="wspolpraca" />
    </div>
  );
}

// Jeden styl ikon kafli w całej stronie: jasny kwadrat z ikoną w kolorze marki (globals.css, .lm-ikona-kafla).
export function Obietnice() {
  const w = HOME_V4.wspolpraca;
  return (
    <div className={styles.obietnice}>
      <article className={styles.obietnica} data-qa="karta-gwarancja">
        <span className="lm-ikona-kafla" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" />
            <path d="M11 16l4 4 7-8" />
          </svg>
        </span>
        <h3 className={styles.obietnicaH3}>{w.gwarancja.naglowek}</h3>
        <p className={styles.obietnicaTekst}>{w.gwarancja.tekst}</p>
        <a className={styles.link} href="#pytanie-obietnica">
          {w.gwarancja.link}
        </a>
      </article>
      <article className={styles.obietnica} data-qa="karta-dane-kod">
        <span className="lm-ikona-kafla" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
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

// Dół sekcji: obietnice i link do Mapy AI (id `wejscie-mapa` w LinkMapyAI to cel linku w stopce).
export function DolSekcji() {
  return (
    <>
      <Obietnice />
      <p className={styles.mapa}>
        <LinkMapyAI />
      </p>
    </>
  );
}
