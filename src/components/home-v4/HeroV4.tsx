import Image from "next/image";
import { Star } from "@/components/site/Icons";
import { FILM_HERO, HOME_V4, LICZBY_HERO } from "@/content/home-v4";
import { NAZWA_FILMU_HERO } from "@/content/filmy-seo";
import { LINKS } from "@/content/site";
import { HeroFilm } from "./HeroFilm";
import { HeroKlawisze } from "./HeroKlawisze";
import { Transkrypcja } from "./Transkrypcja";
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

// Ramka filmu hero w prawej kolumnie (wzór S4). Z plikiem: film z lektorem (08.12; później nagranie Bartka), plakat i
// play, start po kliknięciu. Bez pliku (`FILM_HERO` = null): samo zdjęcie z podpisem „imię, rola”, bez martwego play,
// który wyglądałby jak zepsuta strona.
function FilmHero() {
  const { hero } = HOME_V4;
  const film = FILM_HERO;
  return (
    <figure className={styles.film} data-qa="hero-film" data-film={film === null ? "brak" : "jest"}>
      {film === null ? (
        <div className={styles.ekran}>
          {/* Plakat nie jest elementem LCP (H1 jest), więc ładuje się leniwie i nie wypiera tekstu. */}
          <Image
            src={hero.plakatFilmu.src}
            alt={hero.plakatFilmu.alt}
            fill
            sizes="(min-width: 1024px) 300px, 96px"
            className={styles.plakat}
          />
        </div>
      ) : (
        <HeroFilm film={film} tytul={NAZWA_FILMU_HERO} etykietaPrzycisku={hero.odtworzFilm} />
      )}
      <figcaption className={styles.podpisFilmu}>{film === null ? hero.plakatFilmu.alt : hero.podpisFilmu}</figcaption>
      {film === null ? null : <Transkrypcja film="hero" />}
    </figure>
  );
}

// Pierwszy ekran v4. H1 jest elementem LCP: nic nad nim nie ładuje obrazów ani nie jest lazy.
// Układ z obszarów siatki: od 1024 górny rząd to tekst i film obok siebie, pod nim na całą szerokość klawisze i przycisk;
// na telefonie film wchodzi pod klawisze działów, przed przyciskiem (jedna ramka w DOM, bez kopii).
export function HeroV4() {
  const { hero } = HOME_V4;
  const { autor, zrodlo, ocena, etykietaOceny } = hero.cytat;

  return (
    <section className={styles.hero} aria-labelledby="hero-title" data-film-hero={FILM_HERO === null ? "brak" : "jest"}>
      <div className={`lm-container ${styles.grid}`}>
        <div className={styles.glowa}>
          <p className={styles.nadtytul}>{hero.nadtytul}</p>
          <h1 id="hero-title" className={styles.h1}>
            <H1ZAkcentem tekst={hero.h1} akcent={hero.h1Akcent} />
          </h1>
          <p className={`lm-lead ${styles.podtytul}`}>{hero.podtytul}</p>
        </div>
        <div className={styles.klawiszeObszar}>
          <HeroKlawisze />
        </div>
        <div className={styles.filmObszar}>
          <FilmHero />
        </div>
        <div className={styles.reszta}>
          <div className={styles.cta}>
            <a href={LINKS.form} className="lm-btn lm-btn--primary" data-qa="hero-umow">
              {hero.przyciskGlowny}
            </a>
            <p className={styles.linia}>{hero.liniaPodPrzyciskiem}</p>
          </div>
          <figure className={styles.cytat} data-qa="hero-cytat">
            <blockquote>
              <p>{hero.cytat.tekst}</p>
            </blockquote>
            <figcaption className={styles.autor}>
              <span className={styles.inicjal} aria-hidden="true">
                {autor.charAt(0)}
              </span>
              <span className={styles.imie}>{autor}</span>
              <span className={styles.gwiazdki} role="img" aria-label={etykietaOceny}>
                {Array.from({ length: ocena }, (_, i) => (
                  <Star key={i} size={14} />
                ))}
              </span>
              <span className={styles.zrodlo}>{zrodlo}</span>
            </figcaption>
          </figure>
          {/* Trzy duże liczby zamiast szarego paska (uwaga Bartka 01.12); czytnik czyta „24+ firm” jako jeden punkt. */}
          <ul className={styles.liczby} data-qa="hero-liczby">
            {LICZBY_HERO.map((l) => (
              <li key={l.podpis} className={styles.liczba}>
                <span className={styles.wartosc}>{l.wartosc}</span> <span className={styles.podpisLiczby}>{l.podpis}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
