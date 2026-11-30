"use client";

import { ChevronLeft, ChevronRight, Phone, Play, X } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { Bzyk } from "@/components/site/Bzyk";
import { DZIALY, etykietaKarty, HOME_V4, type DzialId, type Film, type KartaFilm } from "@/content/home-v4";
import { TakToUNas } from "./TakToUNas";
import styles from "./OknoPokoju.module.css";

// Jawny typ zwrotny: bez niego TS zawęża `film` do `null` (dziś wszystkie karty są bez filmu) i gałąź z filmem staje się `never`.
function filmKarty(karta: KartaFilm): Film | null {
  return karta.film;
}

const FOKUSOWALNE = 'button:not([disabled]), a[href], video[controls], [tabindex]:not([tabindex="-1"])';

type Props = {
  dzial: DzialId;
  zamknij(): void;
  zmienDzial(dzial: DzialId): void;
  doKart(): void;
  /** Zamknięcie bez oddawania fokusu pokojowi: strona i tak przenosi się do formularza. */
  zamknijBezPowrotu(): void;
};

// Okno pokoju z szkicu S4 (s4.js selectRoom, panel .room-panel): po kliknięciu pokoju na rzucie wyjaśnia system działu
// danymi z karty 1 (tytuł, plakietka, Problem / Rozwiązanie / Efekt; liczba tylko gdy jest w treści). Dialog modalny:
// Esc, klik poza oknem i X zamykają, Tab krąży w oknie. Na 1440 stoi po prawej stronie rzutu, na telefonie wysuwa się od dołu.
export function OknoPokoju({ dzial, zamknij, zmienDzial, doKart, zamknijBezPowrotu }: Props) {
  const oknoRef = useRef<HTMLDivElement>(null);
  const { dzialy } = HOME_V4;
  const d = dzialy.lista[dzial];
  const karta = d.karty[0];
  const film = filmKarty(karta);
  const [problem, rozwiazanie, efekt] = dzialy.etykiety;
  const nr = DZIALY.indexOf(dzial);
  const sasiad = (krok: number): DzialId => DZIALY[(nr + krok + DZIALY.length) % DZIALY.length] ?? dzial;

  // Fokus na X przy otwarciu (bez przewijania strony: okno jest już na ekranie).
  useEffect(() => {
    oknoRef.current?.querySelector<HTMLElement>("[data-okno-zamknij]")?.focus({ preventScroll: true });
  }, []);

  // Esc obsługuje RzutFirmy na całym dokumencie (działa też, gdy fokus wyszedł z okna, np. po kliknięciu w tło).
  const naKlawisz = (zdarzenie: KeyboardEvent<HTMLDivElement>) => {
    if (zdarzenie.key !== "Tab") return;
    const okno = oknoRef.current;
    if (!okno) return;
    const elementy = [...okno.querySelectorAll<HTMLElement>(FOKUSOWALNE)];
    const pierwszy = elementy[0];
    const ostatni = elementy[elementy.length - 1];
    if (!pierwszy || !ostatni) return;
    // Pułapka fokusu: z ostatniego Tab wraca na pierwszy, z pierwszego Shift+Tab na ostatni.
    if (zdarzenie.shiftKey && document.activeElement === pierwszy) {
      zdarzenie.preventDefault();
      ostatni.focus();
    } else if (!zdarzenie.shiftKey && document.activeElement === ostatni) {
      zdarzenie.preventDefault();
      pierwszy.focus();
    }
  };

  return (
    <>
      <div className={styles.tlo} data-qa="okno-tlo" aria-hidden="true" />
      <div
        ref={oknoRef}
        className={styles.okno}
        role="dialog"
        aria-modal="true"
        aria-labelledby="okno-pokoju-tytul"
        data-qa="okno-pokoju"
        data-dzial={dzial}
        onKeyDown={naKlawisz}
      >
        <div className={styles.gora}>
          <button
            type="button"
            className={styles.ikona}
            data-okno-zamknij
            data-qa="okno-zamknij"
            aria-label={dzialy.dostepnosc.zamknijOkno}
            onClick={zamknij}
          >
            <X size={20} aria-hidden="true" />
          </button>
          <span className={styles.krok}>{etykietaKarty(nr + 1, DZIALY.length)}</span>
          <button
            type="button"
            className={styles.ikona}
            data-qa="okno-poprzedni"
            aria-label={dzialy.dostepnosc.poprzedniDzial}
            onClick={() => zmienDzial(sasiad(-1))}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={styles.ikona}
            data-qa="okno-nastepny"
            aria-label={dzialy.dostepnosc.nastepnyDzial}
            onClick={() => zmienDzial(sasiad(1))}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>

        {/* key: przy zmianie działu treść wchodzi od nowa z animacją, jak body w szkicu. */}
        <div key={dzial} className={styles.tresc}>
          <h3 id="okno-pokoju-tytul" className={styles.tytul}>
            {d.nazwa}
          </h3>
          <p className={styles.system}>{karta.tytul}</p>
          <p className={styles.plakietka}>{karta.plakietka}</p>

          {/* Na 1440 dwie kolumny (ramka z efektem obok opisu), żeby okno mieściło się na ekranie bez przewijania. */}
          <div className={styles.uklad}>
            <div className={styles.media}>
              <div className={styles.ramka} data-qa="okno-film">
                <span className={styles.poswiata} aria-hidden="true" />
                {film === null ? (
                  // Pusta ramka jak w S4: miedziany play i podpis. Filmu jeszcze nie ma, więc przycisk jest
                  // nieaktywny (aria-disabled zostawia go w kolejności Tab, a czytnik mówi, że jest wyłączony).
                  <>
                    <button
                      type="button"
                      className={styles.play}
                      data-qa="okno-play"
                      aria-disabled="true"
                      aria-label={`${dzialy.dostepnosc.odtworzFilm}: ${karta.tytul}`}
                    >
                      <Play size={26} aria-hidden="true" />
                    </button>
                    <p className={styles.podpisRamki}>{`${dzialy.rzut.filmPodpis}: ${d.nazwa}`}</p>
                  </>
                ) : (
                  <video
                    className={styles.wideo}
                    src={film.src}
                    poster={film.poster}
                    preload="none"
                    controls
                    playsInline
                    aria-label={karta.tytul}
                  >
                    {film.napisy ? <track kind="captions" src={film.napisy} srcLang="pl" default /> : null}
                  </video>
                )}
              </div>
              <dl className={styles.efektBlok}>
                <div>
                  <dt>{efekt}</dt>
                  <dd>
                    {karta.wyroznienie.rodzaj === "liczba" ? (
                      // Liczba jest też w zdaniu obok, więc czytnik ekranu czyta ją raz.
                      <span className={styles.liczba} data-qa="okno-liczba" aria-hidden="true">
                        {karta.wyroznienie.tekst}
                      </span>
                    ) : (
                      <span className={styles.wiersz}>
                        <Phone size={20} aria-hidden="true" />
                        {karta.wyroznienie.tekst}
                      </span>
                    )}
                    <span className={styles.efekt}>{karta.efekt}</span>
                  </dd>
                </div>
              </dl>
            </div>
            <dl className={styles.wiersze}>
              <div>
                <dt>{problem}</dt>
                <dd>{karta.problem}</dd>
              </div>
              <div>
                <dt>{rozwiazanie}</dt>
                <dd>{karta.rozwiazanie}</dd>
              </div>
            </dl>
          </div>

          <div className={styles.bzykRzad}>
            <Bzyk width={56} className={styles.bzyk} mood="happy" />
            <p className={styles.dymek}>{dzialy.rzut.bzykOkna}</p>
          </div>

          <div className={styles.akcje}>
            <button type="button" className="lm-btn lm-btn--primary" data-qa="okno-do-kart" onClick={doKart}>
              {dzialy.rzut.przyciskKarty}
            </button>
            <TakToUNas dzial={dzial} przedPrzejsciem={zamknijBezPowrotu} />
          </div>
        </div>
      </div>
    </>
  );
}
