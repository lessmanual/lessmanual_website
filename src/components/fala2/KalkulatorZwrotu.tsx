"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/site/Icons";
import {
  DOMYSLNE_WEJSCIE_KALKULATORA,
  LIMITY_KALKULATORA,
  PROG_CENOWY_ZASADA,
  TYPY_PROCESOW,
  budujLinkDoFormularza,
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
  const linkDoFormularza = budujLinkDoFormularza(wynik);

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
      ? styles.werdyktCiemnyMaSens
      : wynik.werdykt.kod === "na_granicy"
        ? styles.werdyktCiemnyNaGranicy
        : styles.werdyktCiemnyNieTeraz;

  return (
    <div className={styles.kalkulatorUklad} data-qa="kalkulator-zwrotu">
      <section className={styles.panel} aria-labelledby="kalkulator-dane-h2">
        <h2 id="kalkulator-dane-h2" className={styles.panelTytul}>
          1. Wybierz proces i wpisz swoje liczby
        </h2>
        <p className={styles.panelOpis}>
          Każdy z pięciu procesów ma realistyczne liczby startowe dla firmy B2B.
          Przesuń suwaki albo wpisz dokładne wartości z Twojego zespołu.
        </p>

        <div
          className={styles.procesySiatka}
          role="radiogroup"
          aria-label="Typ procesu do policzenia"
        >
          {TYPY_PROCESOW.map((proces, indeks) => {
            const wybrany = wynik.proces.id === proces.id;
            return (
              <button
                key={proces.id}
                type="button"
                role="radio"
                aria-checked={wybrany}
                className={`${styles.procesPrzycisk} ${indeks === 0 ? styles.procesGlowny : ""}`}
                onClick={() => wybierzProces(proces.id)}
              >
                <span className={styles.procesMeta}>
                  <span className={styles.procesTag}>{proces.dzialEtykieta}</span>
                  {indeks === 0 ? (
                    <span className={styles.procesNajczestszy}>
                      Najczęstszy start
                    </span>
                  ) : null}
                </span>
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
              Policz każdą osobę, która regularnie szuka danych, przepisuje
              dokumenty, składa raporty albo odbiera te zapytania.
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
              Wartość startowa to orientacyjny koszt pracodawcy (wynagrodzenie z
              narzutami i stanowiskiem). Edytuj ją pod realia swojej firmy.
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
              Dodatkowy czas na poprawianie błędów, duplikatów i ręcznych braków
              (ok. {Math.round(wynik.godzinyPoprawekTygodniowo * 10) / 10} godz.
              tygodniowo).
            </p>
          </div>
        </div>
      </section>

      <section
        className={styles.panelWynikCiemny}
        aria-labelledby="kalkulator-wynik-h2"
        aria-live="polite"
      >
        <div className={styles.wynikNaglowek}>
          <span className={styles.etykietaSzacunkuCiemna}>
            Szacunek na żywo (orientacyjny, założenie 70-80% odciążenia)
          </span>
          <h2 id="kalkulator-wynik-h2" className={styles.panelTytulCiemny}>
            2. Ile kosztuje Cię dziś: {wynik.proces.skrot}
          </h2>
        </div>

        <div className={styles.glownaMetryka}>
          <div className={styles.glownaMetrykaLewa}>
            <span className={styles.metrykaNazwaCiemna}>
              Roczny koszt ręcznej pracy
            </span>
            <span className={styles.glownaLiczba}>
              {formatujPln(wynik.kosztRocznyPln)}
            </span>
            <span className={styles.metrykaDopisekCiemny}>
              Miesięcznie: {formatujPln(wynik.kosztMiesiecznyPln)} (ok.{" "}
              {wynik.godzinyMiesiecznie} godz./mies. z poprawkami)
            </span>
          </div>
          <div className={styles.dniRoboczeBox}>
            <span className={styles.dniRoboczeLiczba}>
              {formatujLiczbe(wynik.dniRoboczeRocznie)}
            </span>
            <span className={styles.dniRoboczeOpis}>
              pełnych dni roboczych zespołu rocznie (
              {formatujLiczbe(wynik.godzinyRocznie)} godz.)
            </span>
          </div>
        </div>

        <div className={styles.metrykiSiatkaCiemna}>
          <div className={`${styles.metrykaCiemna} ${styles.metrykaZwloka}`}>
            <span className={styles.metrykaNazwaCiemna}>
              Koszt każdego tygodnia zwłoki
            </span>
            <span className={`${styles.metrykaLiczbaCiemna} ${styles.liczbaMiedzJasna}`}>
              {formatujPln(wynik.kosztTygodniaZwlokiPln)}
            </span>
            <span className={styles.metrykaDopisekCiemny}>
              Tyle firma traci w każdym kolejnym tygodniu robienia tego ręcznie.
            </span>
          </div>

          <div className={styles.metrykaCiemna}>
            <span className={styles.metrykaNazwaCiemna}>
              Odzyskany czas rocznie (70-80%)
            </span>
            <span className={styles.metrykaLiczbaCiemna}>
              {formatujLiczbe(wynik.godzinyDoOdzyskaniaRocznieOd)}-
              {formatujLiczbe(wynik.godzinyDoOdzyskaniaRocznieDo)} godz.
            </span>
            <span className={styles.metrykaDopisekCiemny}>
              To {formatujLiczbe(wynik.dniRoboczeDoOdzyskaniaOd)}-
              {formatujLiczbe(wynik.dniRoboczeDoOdzyskaniaDo)} dni roboczych do
              przesunięcia na rozwój firmy.
            </span>
          </div>

          <div className={`${styles.metrykaCiemna} ${styles.metrykaPelna}`}>
            <div className={styles.zwrotWiersz}>
              <div>
                <span className={styles.metrykaNazwaCiemna}>
                  Wartość odzyskanego czasu rocznie (70-80%)
                </span>
                <span className={styles.metrykaLiczbaCiemna}>
                  {formatujPln(wynik.oszczednoscRocznaPlnOd)} -{" "}
                  {formatujPln(wynik.oszczednoscRocznaPlnDo)}
                </span>
              </div>
              <div className={styles.zwrotBadge}>
                <span className={styles.zwrotBadgeEtykieta}>
                  Szacunkowy zwrot
                </span>
                <strong className={styles.zwrotBadgeWartosc}>
                  {wynik.werdykt.szacowanyZwrotMiesiace}
                </strong>
              </div>
            </div>
            <span className={styles.metrykaDopisekCiemny}>
              Miesięcznie: {formatujPln(wynik.oszczednoscMiesiecznaPlnOd)} -{" "}
              {formatujPln(wynik.oszczednoscMiesiecznaPlnDo)} przy progu wejścia
              od kilkunastu tysięcy złotych netto.
            </span>
          </div>
        </div>

        <div
          className={styles.podzialPracy}
          data-qa="kalkulator-podzial-pracy"
        >
          <h3 className={styles.podzialTytul}>
            Co dokładnie przejmuje system AI vs co zostaje u człowieka
          </h3>
          <ol className={styles.krokiAutomatuLista}>
            {wynik.proces.krokiAutomatu.map((krok, idx) => (
              <li key={krok} className={styles.krokAutomatuItem}>
                <span className={styles.krokNumer} aria-hidden="true">
                  0{idx + 1}
                </span>
                <span>{krok}</span>
              </li>
            ))}
          </ol>
          <div className={styles.granicaCzlowiekaBox}>
            <span className={styles.granicaEtykieta}>
              Granica decyzji człowieka
            </span>
            <p className={styles.granicaTekst}>
              {wynik.proces.gdzieZostajeCzlowiek}
            </p>
          </div>
          <Link
            href={wynik.proces.linkModulu.href}
            className={styles.linkModulu}
          >
            {wynik.proces.linkModulu.etykieta}
            <ArrowRight className="lm-btn__arrow" />
          </Link>
        </div>

        <div className={`${styles.werdyktBoxCiemny} ${klasaWerdyktu}`}>
          <h3 className={styles.werdyktTytulCiemny}>{wynik.werdykt.tytul}</h3>
          <p className={styles.werdyktTekstCiemny}>{wynik.werdykt.opis}</p>
          <p className={styles.werdyktZwrotCiemny}>
            {wynik.werdykt.orientacyjnyZwrot}
          </p>
        </div>

        <p className={styles.polePomocCiemna}>
          {PROG_CENOWY_ZASADA} Dokładną wycenę i zakres ustalamy dopiero po
          sprawdzeniu Twoich danych i programów na rozmowie.
        </p>

        <div className={styles.ctaBlok}>
          <div className={styles.ctaKolumna}>
            <Link
              href={linkDoFormularza}
              className="lm-btn lm-btn--primary"
              data-qa="kalkulator-cta-rozmowa"
            >
              Omów ten wynik na rozmowie
              <ArrowRight className="lm-btn__arrow" />
            </Link>
            <Link
              href="/demo"
              className={`lm-btn lm-btn--secondary ${styles.przyciskNaCiemnym}`}
            >
              Zobacz klikalne demo
            </Link>
          </div>
          <p className={styles.ctaDopisek}>
            Twój wynik ({wynik.proces.skrot},{" "}
            {formatujPln(wynik.kosztRocznyPln)}/rok) dopisze się automatycznie w
            formularzu, żebyśmy od razu rozmawiali na konkretnych liczbach.
          </p>
        </div>
      </section>
    </div>
  );
}
