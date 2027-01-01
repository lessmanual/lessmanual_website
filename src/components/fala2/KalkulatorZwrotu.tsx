"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/site/Icons";
import {
  DOMYSLNE_WEJSCIE_KALKULATORA,
  LIMITY_KALKULATORA,
  PROG_CENOWY_ZASADA,
  TYPY_PROCESOW,
  formatujLiczbe,
  formatujPln,
  obliczZwrot,
  znajdzTypProcesu,
  type TypProcesuId,
  type WejscieKalkulatora,
} from "@/content/fala2/kalkulator-logika";
import styles from "./narzedzia-fala2.module.css";

function parsujLiczbe(surowa: string, fallback: number): number {
  if (surowa.trim() === "") return 0;
  const parsed = Number(surowa);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function KalkulatorZwrotu() {
  const [wejscie, setWejscie] = useState<WejscieKalkulatora>(
    DOMYSLNE_WEJSCIE_KALKULATORA,
  );

  const wynik = obliczZwrot(wejscie);

  function wybierzProces(procesId: TypProcesuId) {
    const proces = znajdzTypProcesu(procesId);
    setWejscie({
      procesId,
      ...proces.domyslne,
    });
  }

  function ustawPole<K extends Exclude<keyof WejscieKalkulatora, "procesId">>(
    pole: K,
    wartosc: number,
  ) {
    setWejscie((poprzednie) => ({
      ...poprzednie,
      [pole]: wartosc,
    }));
  }

  const klasaWerdyktu =
    wynik.werdykt.kod === "ma_sens"
      ? styles.werdyktMaSens
      : wynik.werdykt.kod === "na_granicy"
        ? styles.werdyktNaGranicy
        : styles.werdyktNieTeraz;

  return (
    <div className={styles.kalkulatorUklad} data-qa="kalkulator-zwrotu">
      <section className={styles.panel} aria-labelledby="kalkulator-dane-h2">
        <h2 id="kalkulator-dane-h2" className={styles.panelTytul}>
          1. Wybierz proces i wpisz swoje liczby
        </h2>
        <p className={styles.panelOpis}>
          Wybór procesu ustawia orientacyjne liczby startowe. Zmień je na
          realne dane swojej firmy.
        </p>

        <div
          className={styles.procesySiatka}
          role="radiogroup"
          aria-label="Typ procesu do policzenia"
        >
          {TYPY_PROCESOW.map((proces) => {
            const wybrany = wynik.proces.id === proces.id;
            return (
              <button
                key={proces.id}
                type="button"
                role="radio"
                aria-checked={wybrany}
                className={styles.procesPrzycisk}
                onClick={() => wybierzProces(proces.id)}
              >
                <span className={styles.procesNazwa}>{proces.nazwa}</span>
                <span className={styles.procesPodpis}>{proces.opis}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.polaLista}>
          <div className={styles.pole}>
            <div className={styles.poleGora}>
              <label htmlFor="kalk-godziny" className={styles.poleEtykieta}>
                Godziny ręcznej pracy tygodniowo (na 1 osobę)
              </label>
              <div className={styles.poleWartoscKontener}>
                <input
                  id="kalk-godziny"
                  type="number"
                  min={LIMITY_KALKULATORA.godzinyTygodniowo.min}
                  max={LIMITY_KALKULATORA.godzinyTygodniowo.max}
                  step={LIMITY_KALKULATORA.godzinyTygodniowo.krok}
                  value={wejscie.godzinyTygodniowo}
                  onChange={(e) =>
                    ustawPole(
                      "godzinyTygodniowo",
                      parsujLiczbe(e.target.value, wejscie.godzinyTygodniowo),
                    )
                  }
                  className={styles.poleLiczba}
                />
                <span className={styles.poleJednostka}>godz.</span>
              </div>
            </div>
            <input
              type="range"
              aria-label="Suwak: godziny ręcznej pracy tygodniowo na jedną osobę"
              min={LIMITY_KALKULATORA.godzinyTygodniowo.min}
              max={LIMITY_KALKULATORA.godzinyTygodniowo.max}
              step={LIMITY_KALKULATORA.godzinyTygodniowo.krok}
              value={wynik.wejsciePoKorekcie.godzinyTygodniowo}
              onChange={(e) =>
                ustawPole("godzinyTygodniowo", Number(e.target.value))
              }
              className={styles.suwak}
            />
            <p className={styles.polePomoc}>
              Łącznie bez poprawek:{" "}
              <strong>{wynik.godzinyBazoweTygodniowo} godz. tygodniowo</strong>{" "}
              dla całego zespołu.
            </p>
          </div>

          <div className={styles.pole}>
            <div className={styles.poleGora}>
              <label htmlFor="kalk-osoby" className={styles.poleEtykieta}>
                Liczba osób w tym procesie
              </label>
              <div className={styles.poleWartoscKontener}>
                <input
                  id="kalk-osoby"
                  type="number"
                  min={LIMITY_KALKULATORA.liczbaOsob.min}
                  max={LIMITY_KALKULATORA.liczbaOsob.max}
                  step={LIMITY_KALKULATORA.liczbaOsob.krok}
                  value={wejscie.liczbaOsob}
                  onChange={(e) =>
                    ustawPole(
                      "liczbaOsob",
                      parsujLiczbe(e.target.value, wejscie.liczbaOsob),
                    )
                  }
                  className={styles.poleLiczba}
                />
                <span className={styles.poleJednostka}>os.</span>
              </div>
            </div>
            <input
              type="range"
              aria-label="Suwak: liczba osób wykonujących proces"
              min={LIMITY_KALKULATORA.liczbaOsob.min}
              max={LIMITY_KALKULATORA.liczbaOsob.max}
              step={LIMITY_KALKULATORA.liczbaOsob.krok}
              value={wynik.wejsciePoKorekcie.liczbaOsob}
              onChange={(e) => ustawPole("liczbaOsob", Number(e.target.value))}
              className={styles.suwak}
            />
            <p className={styles.polePomoc}>
              Policz każdą osobę, która regularnie przepisuje dane, sprawdza
              skrzynkę albo odbiera te sprawy.
            </p>
          </div>

          <div className={styles.pole}>
            <div className={styles.poleGora}>
              <label htmlFor="kalk-stawka" className={styles.poleEtykieta}>
                Koszt godziny pracownika (szacowany koszt pracodawcy)
              </label>
              <div className={styles.poleWartoscKontener}>
                <input
                  id="kalk-stawka"
                  type="number"
                  min={LIMITY_KALKULATORA.kosztGodzinyPln.min}
                  max={LIMITY_KALKULATORA.kosztGodzinyPln.max}
                  step={LIMITY_KALKULATORA.kosztGodzinyPln.krok}
                  value={wejscie.kosztGodzinyPln}
                  onChange={(e) =>
                    ustawPole(
                      "kosztGodzinyPln",
                      parsujLiczbe(e.target.value, wejscie.kosztGodzinyPln),
                    )
                  }
                  className={styles.poleLiczba}
                />
                <span className={styles.poleJednostka}>zł/h</span>
              </div>
            </div>
            <input
              type="range"
              aria-label="Suwak: szacowany koszt godziny pracodawcy w złotych"
              min={LIMITY_KALKULATORA.kosztGodzinyPln.min}
              max={LIMITY_KALKULATORA.kosztGodzinyPln.max}
              step={LIMITY_KALKULATORA.kosztGodzinyPln.krok}
              value={wynik.wejsciePoKorekcie.kosztGodzinyPln}
              onChange={(e) =>
                ustawPole("kosztGodzinyPln", Number(e.target.value))
              }
              className={styles.suwak}
            />
            <p className={styles.polePomoc}>
              Wartość startowa to wyłącznie orientacyjny koszt pracodawcy
              (wynagrodzenie z narzutami i stanowiskiem). Edytuj ją pod realia
              swojej firmy.
            </p>
          </div>

          <div className={styles.pole}>
            <div className={styles.poleGora}>
              <label htmlFor="kalk-poprawki" className={styles.poleEtykieta}>
                Szacowany udział poprawek i błędów
              </label>
              <div className={styles.poleWartoscKontener}>
                <input
                  id="kalk-poprawki"
                  type="number"
                  min={LIMITY_KALKULATORA.udzialPoprawekProcent.min}
                  max={LIMITY_KALKULATORA.udzialPoprawekProcent.max}
                  step={LIMITY_KALKULATORA.udzialPoprawekProcent.krok}
                  value={wejscie.udzialPoprawekProcent}
                  onChange={(e) =>
                    ustawPole(
                      "udzialPoprawekProcent",
                      parsujLiczbe(
                        e.target.value,
                        wejscie.udzialPoprawekProcent,
                      ),
                    )
                  }
                  className={styles.poleLiczba}
                />
                <span className={styles.poleJednostka}>%</span>
              </div>
            </div>
            <input
              type="range"
              aria-label="Suwak: szacowany udział poprawek i błędów w procentach"
              min={LIMITY_KALKULATORA.udzialPoprawekProcent.min}
              max={LIMITY_KALKULATORA.udzialPoprawekProcent.max}
              step={LIMITY_KALKULATORA.udzialPoprawekProcent.krok}
              value={wynik.wejsciePoKorekcie.udzialPoprawekProcent}
              onChange={(e) =>
                ustawPole("udzialPoprawekProcent", Number(e.target.value))
              }
              className={styles.suwak}
            />
            <p className={styles.polePomoc}>
              Dodatkowy czas na wyjaśnianie literówek, braków i pomyłek z
              ręcznego przepisywania (ok.{" "}
              {Math.round(wynik.godzinyPoprawekTygodniowo * 10) / 10} godz.
              tygodniowo).
            </p>
          </div>
        </div>
      </section>

      <section
        className={styles.panelWynik}
        aria-labelledby="kalkulator-wynik-h2"
        aria-live="polite"
      >
        <div>
          <span className={styles.etykietaSzacunku}>
            Szacunek na Twoich danych (orientacyjny)
          </span>
          <h2 id="kalkulator-wynik-h2" className={styles.panelTytul} style={{ marginTop: 12 }}>
            2. Wynik dla procesu: {wynik.proces.skrot}
          </h2>
          <p className={styles.panelOpis} style={{ marginBottom: 0 }}>
            Przyjmujemy uczciwe założenie, że system przejmuje 70-80%
            powtarzalnej pracy, a 20-30% zostaje po stronie człowieka na
            zatwierdzanie wyjątków.
          </p>
        </div>

        <div className={styles.metrykiSiatka}>
          <div className={styles.metryka}>
            <span className={styles.metrykaNazwa}>
              Miesięczny koszt ręcznej pracy
            </span>
            <span className={styles.metrykaLiczba}>
              {formatujPln(wynik.kosztMiesiecznyPln)}
            </span>
            <span className={styles.metrykaDopisek}>
              ok. {wynik.godzinyMiesiecznie} godz. miesięcznie (w tym poprawki)
            </span>
          </div>

          <div className={`${styles.metryka} ${styles.metrykaWyrozniona}`}>
            <span className={styles.metrykaNazwa}>
              Roczny koszt ręcznej pracy
            </span>
            <span className={`${styles.metrykaLiczba} ${styles.metrykaMiedz}`}>
              {formatujPln(wynik.kosztRocznyPln)}
            </span>
            <span className={styles.metrykaDopisek}>
              ok. {formatujLiczbe(wynik.godzinyRocznie)} godz. rocznie
            </span>
          </div>

          <div className={styles.metryka}>
            <span className={styles.metrykaNazwa}>
              Godziny rocznie do odzyskania (70-80%)
            </span>
            <span className={styles.metrykaLiczba}>
              {formatujLiczbe(wynik.godzinyDoOdzyskaniaRocznieOd)}-
              {formatujLiczbe(wynik.godzinyDoOdzyskaniaRocznieDo)} godz.
            </span>
            <span className={styles.metrykaDopisek}>
              Szacunek na Twoich danych, z kontrolą człowieka nad wyjątkami.
            </span>
          </div>

          <div className={styles.metryka}>
            <span className={styles.metrykaNazwa}>
              Wartość odzyskanego czasu rocznie
            </span>
            <span className={styles.metrykaLiczba}>
              {formatujPln(wynik.oszczednoscRocznaPlnOd)} -{" "}
              {formatujPln(wynik.oszczednoscRocznaPlnDo)}
            </span>
            <span className={styles.metrykaDopisek}>
              Miesięcznie: {formatujPln(wynik.oszczednoscMiesiecznaPlnOd)} -{" "}
              {formatujPln(wynik.oszczednoscMiesiecznaPlnDo)}
            </span>
          </div>
        </div>

        <div className={styles.czlowiekRamka}>
          <strong>Gdzie zostaje człowiek:</strong>{" "}
          {wynik.proces.gdzieZostajeCzlowiek}
        </div>

        <div className={`${styles.werdyktBox} ${klasaWerdyktu}`}>
          <h3 className={styles.werdyktTytul}>{wynik.werdykt.tytul}</h3>
          <p className={styles.werdyktTekst}>{wynik.werdykt.opis}</p>
          <p className={styles.werdyktZwrot}>
            {wynik.werdykt.orientacyjnyZwrot}
          </p>
        </div>

        <p className={styles.polePomoc}>
          {PROG_CENOWY_ZASADA} Dokładną wycenę i zakres ustalamy dopiero po
          sprawdzeniu Twoich danych i programów na rozmowie.
        </p>

        <div className={styles.ctaKolumna}>
          <Link href="/#formularz" className="lm-btn lm-btn--primary">
            Umów rozmowę z Bartkiem
            <ArrowRight className="lm-btn__arrow" />
          </Link>
          <Link href="/demo" className="lm-btn lm-btn--secondary">
            Zobacz klikalne demo
          </Link>
        </div>
      </section>
    </div>
  );
}
