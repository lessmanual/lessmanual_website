import Image from "next/image";
import { FILM_HERO, HOME_V4 } from "@/content/home-v4";
import { NAZWA_FILMU_HERO } from "@/content/filmy-seo";
import { LINKS } from "@/content/site";
import { HeroFilm } from "./HeroFilm";
import { Transkrypcja } from "./Transkrypcja";
import { ZachetaFilmu } from "./ZachetaFilmu";
import styles from "./HeroV4.module.css";

// H1 z akcentem koloru jak w szkicu S4 („więcej kontroli” w miedzi). Gdy akcentu nie ma w H1, zostaje zwykły H1.
function H1ZAkcentem({ tekst, akcent }: { tekst: string; akcent: string }) {
  const start = tekst.indexOf(akcent);
  if (start === -1) return <>{tekst}</>;
  return (
    <>
      {tekst.slice(0, start)}
      <em className={styles.akcent}>{akcent}</em>
      {tekst.slice(start + akcent.length)}
    </>
  );
}

// Ramka filmu hero (wzór S4, bez osobnego podpisu nad filmem: uwaga Bartka 09.12, hero miało „za dużo tego”).
// Z plikiem: film z lektorem, plakat i play, start po kliknięciu; pod nim zwinięta transkrypcja „Co mówi lektor”.
// Bez pliku (`FILM_HERO` = null): samo zdjęcie z podpisem „imię, rola”, bez martwego play, który wyglądałby jak zepsuta strona.
function FilmHero() {
  const { hero } = HOME_V4;
  const film = FILM_HERO;
  return (
    <figure className={styles.film} data-qa="hero-film" data-film={film === null ? "brak" : "jest"}>
      {film === null ? (
        <>
          <div className={styles.ekran}>
            {/* Plakat nie jest elementem LCP (H1 jest), więc ładuje się leniwie i nie wypiera tekstu. */}
            <Image src={hero.plakatFilmu.src} alt={hero.plakatFilmu.alt} fill sizes="(min-width: 1024px) 560px, 96px" className={styles.plakat} />
          </div>
          <figcaption className={styles.podpisFilmu}>{hero.plakatFilmu.alt}</figcaption>
        </>
      ) : (
        <>
          <HeroFilm film={film} tytul={NAZWA_FILMU_HERO} etykietaPrzycisku={hero.odtworzFilm} />
          {/* Rząd pod ramką: transkrypcja po lewej, zachęta ze strzałką do filmu po prawej (uwaga Bartka 10.12). Zachęta
              jest przyciskiem, który uruchamia film, ale dla czytnika ekranu to szum (aria-hidden, poza tabulatorem):
              ma on przycisk „Odtwórz film” w ramce. */}
          <div className={styles.podFilmem}>
            <Transkrypcja film="hero" />
            <ZachetaFilmu>
              <svg className={styles.strzalka} width="28" height="22" viewBox="0 0 28 22" fill="none">
                <path d="M26 19c-9 1-17-3-21-13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M2 9l3-6 6 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {hero.zachetaFilmu}
            </ZachetaFilmu>
          </div>
        </>
      )}
    </figure>
  );
}

// Pierwszy ekran v4: tylko nadtytuł, H1, jedno zdanie i przycisk; film obok (od 1024) albo pod nimi (telefon, tablet).
// Dowód (liczby) i pytanie o czas to osobne sekcje pod spodem (DowodLiczby, GdzieUciekaCzas). H1 jest elementem LCP:
// nic nad nim nie ładuje obrazów ani nie jest lazy.
export function HeroV4() {
  const { hero } = HOME_V4;

  return (
    <section className={styles.hero} aria-labelledby="hero-title" data-qa="hero" data-film-hero={FILM_HERO === null ? "brak" : "jest"}>
      <div className={`lm-container ${styles.grid}`}>
        <div className={styles.tekst}>
          <p className={styles.nadtytul}>{hero.nadtytul}</p>
          <h1 id="hero-title" className={styles.h1}>
            <H1ZAkcentem tekst={hero.h1} akcent={hero.h1Akcent} />
          </h1>
          <p className={`lm-lead ${styles.podtytul}`}>{hero.podtytul}</p>
          <div className={styles.cta}>
            <a href={LINKS.form} className="lm-btn lm-btn--primary" data-qa="hero-umow">
              {hero.przyciskGlowny}
            </a>
            {/* Drugie wejście lejka (wariant B, 18.12): link, nie przycisk, żeby rozmowa została główną akcją hero. */}
            <a href={hero.linkOceny.href} className={`lm-link ${styles.linkOceny}`} data-qa="hero-ocena">
              {hero.linkOceny.tekst}
              <span aria-hidden="true">&nbsp;→</span>
            </a>
            <p className={styles.linia}>{hero.liniaPodPrzyciskiem}</p>
            <p className={styles.linia} data-qa="hero-obietnica">
              {hero.obietnicaEfektu}
            </p>
          </div>
        </div>
        <div className={styles.filmObszar}>
          <FilmHero />
        </div>
      </div>
    </section>
  );
}
