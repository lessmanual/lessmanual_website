import { HOME_V4, type Film } from "@/content/home-v4";
import { LinkMapyAI } from "./LinkMapyAI";
import styles from "./Wspolpraca.module.css";

// Jawny typ zwrotny: bez niego TS zawęża plik do `null` (filmu jeszcze nie ma) i gałąź z filmem staje się `never`.
function plikFilmu(): Film | null {
  return HOME_V4.wspolpraca.film.plik;
}

// Ramka filmu 16:9 jak w oknie pokoju działu. Rysujemy ją tylko z plikiem: odtwarzacz startuje dopiero kliknięciem.
// Bez pliku (filmy od 14.12, decyzja CTO 08.12) ramki nie ma wcale, bo martwy play wyglądałby jak zepsuta strona.
function RamkaFilmu({ plik }: { plik: Film }) {
  const f = HOME_V4.wspolpraca.film;
  return (
    <div className={styles.ramka} data-qa="ramka-filmu-wspolpracy">
      <span className={styles.poswiata} aria-hidden="true" />
      <video
        className={styles.wideo}
        data-qa="film-wspolpracy"
        src={plik.src}
        poster={plik.poster}
        preload="none"
        controls
        playsInline
        aria-label={f.podpis}
      >
        {plik.napisy ? <track kind="captions" src={plik.napisy} srcLang="pl" default /> : null}
      </video>
    </div>
  );
}

// Sekcja Współpraca po uwagach Bartka 01.12: film i trzy duże kroki zamiast osi 0-5, trzy liczby zamiast akapitu
// dowodu, cztery równe kafle kosztu i dwa kafle obietnic. Szczegóły płatności są w FAQ (pytanie „platnosc”).
export function Wspolpraca() {
  const w = HOME_V4.wspolpraca;
  const film = plikFilmu();
  return (
    <section id="wspolpraca" className={styles.sekcja} aria-labelledby="wspolpraca-title">
      <div className="lm-container">
        <h2 id="wspolpraca-title" className={styles.h2}>
          {w.h2}
        </h2>
        <p className={`lm-lead ${styles.lead}`}>{w.lead}</p>

        {/* Bez filmu kroki zajmują jedną kolumnę o czytelnej szerokości (data-bez-filmu), a nie pustą połowę po lewej. */}
        <div className={styles.filmIKroki} data-bez-filmu={film === null ? "tak" : "nie"}>
          {film !== null ? <RamkaFilmu plik={film} /> : null}
          <div>
            <ol className={styles.kroki} data-qa="kroki-wspolpracy">
              {w.kroki.map((krok) => (
                <li key={krok.nr} className={styles.krok} data-qa="krok-wspolpracy" data-nr={krok.nr}>
                  <span className={styles.numer} aria-hidden="true">
                    {krok.nr}
                  </span>
                  <div>
                    <h3 className={styles.krokTytul}>{krok.naglowek}</h3>
                    <p className={styles.krokMy}>{krok.my}</p>
                    <p className={styles.krokTy}>
                      <strong>{w.etykietaTy}:</strong> {krok.ty}
                    </p>
                    {krok.dopisek !== null ? <p className={styles.dopisek}>{krok.dopisek}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
            <LinkMapyAI />
          </div>
        </div>

        <ul className={styles.liczby} data-qa="dowod" role="list">
          {w.dowod.map((d) => (
            <li key={d.liczba} className={styles.liczbaKafel} data-qa="liczba-dowodu">
              <span className={styles.liczba}>{d.liczba}</span>
              <span className={styles.liczbaPodpis}>{d.podpis}</span>
            </li>
          ))}
        </ul>

        <h3 className={styles.kosztyH3}>{w.ceny.naglowek}</h3>
        <ul className={styles.koszty} data-qa="koszty" role="list">
          {w.ceny.kafle.map((k) => (
            <li key={k.nazwa} className={styles.kafel} data-qa="kafel-kosztu">
              <span className={styles.kafelNazwa}>{k.nazwa}</span>
              <strong className={styles.kafelKwota}>{k.kwota}</strong>
              <span className={styles.kafelOpis}>{k.opis}</span>
            </li>
          ))}
        </ul>
        {/* Id `wejscie-pilot`: cel linku „Szybki pilot” w stopce; pilot jest opisany w pytaniu o płatność. */}
        <p className={styles.drobnyDruk} id="wejscie-pilot" data-qa="drobny-druk-kosztow">
          {w.ceny.drobnyDruk}{" "}
          <a className={styles.linkWTekscie} href="#pytanie-platnosc">
            {w.ceny.drobnyDrukLink}
          </a>
        </p>

        <div className={styles.obietnice}>
          <article className={styles.kafel} data-qa="karta-gwarancja">
            <h3 className={styles.obietnicaH3}>{w.gwarancja.naglowek}</h3>
            <p className={styles.obietnicaTekst}>{w.gwarancja.tekst}</p>
            <a className={styles.link} href="#pytanie-obietnica">
              {w.gwarancja.link}
            </a>
          </article>
          <article className={styles.kafel} data-qa="karta-dane-kod">
            <h3 className={styles.obietnicaH3}>{w.daneKod.naglowek}</h3>
            <p className={styles.obietnicaTekst}>{w.daneKod.tekst}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
