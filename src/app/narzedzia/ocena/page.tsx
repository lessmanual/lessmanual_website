import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowRight, Plus } from "@/components/site/Icons";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { FormCta } from "@/components/pages/FormCta";
import { JsonLd } from "@/components/pages/JsonLd";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import narzedziaStyles from "@/components/fala2/narzedzia-fala2.module.css";
import { adresOceny } from "@/content/wejscia-oceny";
import { LINKS, SITE_URL } from "@/content/site";
import { PROG_CENOWY_ZASADA } from "@/content/fala2/kalkulator-logika";
import {
  generateArticleSchema,
  generateBreadcrumbSchema,
  generateFaqPageSchema,
} from "@/lib/schema";

const SCIEZKA = "/narzedzia/ocena";
const URL_STRONY = `${SITE_URL}${SCIEZKA}`;
const DATA_PUBLIKACJI = "2027-01-01";

const H1 = "Sprawdź bez maila, czy Twój proces nadaje się do automatyzacji AI";
const PIERWSZE_50_SLOW =
  "Opisz w czterech krótkich polach powtarzalną pracę w swojej firmie, a narzędzie sprawdzi, czy warto ją automatyzować za pomocą AI, klasycznych reguł, czy lepiej zostawić ją ludziom. Wynik dostajesz od razu na ekranie, bez podawania adresu e-mail. Jeśli temat ma sens, od razu umówisz 45-minutową rozmowę.";

const CZTERY_POLA = [
  {
    id: "opis",
    tytul: "1. Co dokładnie robi zespół?",
    opis: "Krótki opis jednego powtarzalnego procesu, na przykład przepisywanie zamówień z maili, sprawdzanie dokumentów przyjęcia albo przygotowanie wycen.",
  },
  {
    id: "osoby",
    tytul: "2. Ile osób się tym zajmuje?",
    opis: "Każdy, kto regularnie dokłada do tego rękę. Nawet jedna osoba jest ważna, jeśli podczas jej urlopu proces w firmie staje.",
  },
  {
    id: "godziny",
    tytul: "3. Ile godzin tygodniowo to zajmuje?",
    opis: "Wystarczy uczciwy szacunek. Odzyskany czas liczy stały wzór (godziny tygodniowo x 4,33 x udział systemu), a nie domysł modelu AI.",
  },
  {
    id: "programy",
    tytul: "4. W jakich programach to się dzieje?",
    opis: "Mail, PDF, arkusz kalkulacyjny, CRM albo program magazynowy. Od tego zależy, gdzie system może działać sam, a gdzie musi zostać człowiek.",
  },
] as const;

const WERDYKTY = [
  "AI przejmie tę pracę: system wykonuje powtarzalne kroki od początku do końca, a pracownik zatwierdza wyjątki i gotowy wynik.",
  "AI przejmie część tej pracy: system zdejmuje przygotowanie danych, odczyt albo sprawdzanie, a decyzję i kontakt z klientem prowadzi człowiek.",
  "Tego nie warto oddawać AI: praca zdarza się rzadko, zależy od relacji albo jest fizyczna. Mówimy to wprost przed wydaniem złotówki.",
] as const;

const NIE_WARTO = [
  "Sprawa zdarza się kilka razy w miesiącu i zajmuje mniej niż godzinę tygodniowo.",
  "Najważniejsza jest osobista relacja z klientem, negocjacje albo decyzja zarządcza.",
  "Dane istnieją wyłącznie w rozmowach telefonicznych i nie ma żadnych spisanych reguł.",
] as const;

const PRZYKLADY = [
  {
    nazwa: "Dokumenty przyjęcia z maila do arkusza",
    branza: "Zakład recyklingu",
    programy: "Skrzynka mailowa, pliki PDF i arkusz przyjęć.",
    czlowiek:
      "Przy nieczytelnych polach lub brakach system nie zgaduje, tylko wysyła pytanie do pracownika.",
    efekt:
      "330 dokumentów przyjęcia (1 019 pozycji) wpisanych od kwietnia do grudnia 2026.",
  },
  {
    nazwa: "Okazje sprzedażowe i przetargi dla handlowców",
    branza: "Branża przemysłowa",
    programy: "Publiczne platformy przetargowe, rejestry oraz wiadomości firmowe.",
    czlowiek:
      "Handlowiec wybiera tematy do kontaktu, a odrzucone z powodem zawężają kolejne wyszukiwania.",
    efekt:
      "96 przetargów i 182 sygnały z firm przekazane zespołowi od września do grudnia 2026.",
  },
  {
    nazwa: "Poradniki i rankingi produktów ze sklepu",
    branza: "Sklep z oświetleniem LED",
    programy: "Aktualne dane produktów, parametry i ceny z katalogu sklepu.",
    czlowiek: "Właściciel zatwierdza plan wpisów przed publikacją na stronie.",
    efekt:
      "9 843 kliknięcia z Google z nowych wpisów opublikowanych w 2026 roku.",
  },
] as const;

const FAQ = [
  {
    q: "Czy muszę podawać adres e-mail, żeby zobaczyć wynik oceny?",
    a: "Nie. Werdykt, kroki systemu, miejsce człowieka, ryzyka i widełki odzyskanego czasu dostajesz od razu na ekranie bez podawania maila.",
  },
  {
    q: "Czy obok wyniku mogę od razu umówić rozmowę?",
    a: "Tak. Jeśli ocena pokaże sens automatyzacji, możesz od razu przejść do formularza rozmowy z Bartkiem (45 minut, bez opłat) albo wcześniej policzyć zwrot w kalkulatorze.",
  },
  {
    q: "Ile kosztuje pierwszy system po ocenie?",
    a: `${PROG_CENOWY_ZASADA} Dokładną wycenę i zakres spisujemy dopiero po rozmowie i obejrzeniu próbki Twoich danych.`,
  },
  {
    q: "Jak chronione są dane wpisane do oceny?",
    a: "Nie wpisuj danych osobowych ani poufnych danych klientów. Narzędzie usuwa adresy e-mail i numery telefonów przed analizą opisu procesu. Szczegóły znajdziesz w polityce prywatności.",
  },
] as const;

export const metadata: Metadata = pageMetadata({
  title: "Ocena procesu pod automatyzację AI bez maila | LessManual",
  description:
    "Opisz proces w czterech krótkich polach i sprawdź od razu bez podawania maila, czy nadaje się do AI, klasycznych reguł czy pracy ludzi.",
  path: SCIEZKA,
});

export default function NarzedziaOcenaPage() {
  const articleSchema = generateArticleSchema({
    headline: H1,
    description: PIERWSZE_50_SLOW,
    url: URL_STRONY,
    datePublished: DATA_PUBLIKACJI,
    dateModified: DATA_PUBLIKACJI,
  });
  const faqSchema = generateFaqPageSchema(FAQ);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: "Narzędzia", url: `${SITE_URL}/narzedzia` },
    { name: "Ocena procesu", url: URL_STRONY },
  ]);

  return (
    <>
      <JsonLd data={articleSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbSchema} />
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs
              items={[
                { label: "Strona główna", href: "/" },
                { label: "Narzędzia", href: "/narzedzia" },
                { label: "Ocena procesu" },
              ]}
            />
            <p className={narzedziaStyles.heroEtykieta}>
              Pracuje u nas codziennie
            </p>
            <h1 className={styles.h1}>{H1}</h1>
            <p className={narzedziaStyles.heroLead}>{PIERWSZE_50_SLOW}</p>
            <div className={narzedziaStyles.heroAkcje}>
              <a
                href={adresOceny("geo")}
                className="lm-btn lm-btn--primary"
                data-qa="ocena-narzedzie-gora"
              >
                Uruchom ocenę procesu (bez maila)
                <ArrowRight className="lm-btn__arrow" />
              </a>
              <a
                href={LINKS.form}
                className={`lm-btn lm-btn--secondary ${narzedziaStyles.przyciskNaCiemnym}`}
                data-qa="ocena-rozmowa-gora"
              >
                Umów 45-minutową rozmowę
              </a>
            </div>
          </section>
        </div>

        <section className={styles.sekcja} aria-labelledby="ocena-dwie-drogi">
          <div className="lm-container">
            <div className={narzedziaStyles.ocenaKartaGlowna}>
              <div>
                <h2 id="ocena-dwie-drogi" className={styles.h2} style={{ marginBottom: 12 }}>
                  Interaktywna ocena procesu i szybka ścieżka do rozmowy
                </h2>
                <p className={styles.akapit}>
                  Narzędzie oceny działa w dedykowanym, odizolowanym środowisku
                  bez skryptów śledzących, dzięki czemu ładuje się lekko i bez
                  problemów z blokadami przeglądarki. Po otrzymaniu wyniku
                  możesz od razu umówić rozmowę z Bartkiem albo policzyć zwrot w
                  kalkulatorze.
                </p>
              </div>

              <div className={narzedziaStyles.ocenaDwieDrogi}>
                <article className={narzedziaStyles.drogaBox}>
                  <h3>Krok 1: Sprawdź proces w narzędziu oceny</h3>
                  <p>
                    Wypełniasz 4 krótkie pola i od razu widzisz werdykt, kroki
                    systemu, rolę człowieka, główne ryzyka oraz widełki
                    odzyskanego czasu w godzinach miesięcznie.
                  </p>
                  <div>
                    <a
                      href={adresOceny("geo")}
                      className="lm-btn lm-btn--primary"
                      data-qa="ocena-narzedzie-srodek"
                    >
                      Otwórz narzędzie oceny
                      <ArrowRight className="lm-btn__arrow" />
                    </a>
                  </div>
                </article>

                <article className={narzedziaStyles.drogaBox}>
                  <h3>Krok 2: Umów rozmowę obok wyniku</h3>
                  <p>
                    Jeśli wynik potwierdza, że proces ma sens, przejdź od razu
                    do kalendarza rozmowy z Bartkiem (45 minut, bez opłat).
                    Sprawdzimy programy i próbkę danych przed wyceną.
                  </p>
                  <div className={narzedziaStyles.ctaKolumna}>
                    <a
                      href={LINKS.form}
                      className="lm-btn lm-btn--solid"
                      data-qa="ocena-kalendarz-obok-wyniku"
                    >
                      Umów rozmowę z Bartkiem
                      <ArrowRight className="lm-btn__arrow" />
                    </a>
                    <Link
                      href="/narzedzia/kalkulator-zwrotu"
                      className="lm-btn lm-btn--secondary"
                    >
                      Policz zwrot w PLN
                    </Link>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section
          className={`${styles.sekcja} ${styles.sekcjaBiala}`}
          aria-labelledby="cztery-pola-h2"
        >
          <div className="lm-container">
            <h2 id="cztery-pola-h2" className={styles.h2}>
              Cztery pola, które decydują o werdykcie
            </h2>
            <div className={narzedziaStyles.ocenaDwieDrogi}>
              {CZTERY_POLA.map((pole) => (
                <article key={pole.id} className={styles.karta}>
                  <h3 className={styles.h3}>{pole.tytul}</h3>
                  <p className={styles.akapit}>{pole.opis}</p>
                </article>
              ))}
            </div>
            <div
              className={narzedziaStyles.czlowiekRamka}
              style={{ marginTop: 24, maxWidth: "68ch" }}
            >
              <strong>Trzy możliwe werdykty:</strong>
              <ul className={narzedziaStyles.granicaLista} style={{ marginTop: 8 }}>
                {WERDYKTY.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="nie-warto-h2">
          <div className="lm-container">
            <h2 id="nie-warto-h2" className={styles.h2}>
              Kiedy wprost mówimy: nie warto automatyzować
            </h2>
            <div style={{ maxWidth: "68ch" }}>
              <ul className={narzedziaStyles.granicaLista}>
                {NIE_WARTO.map((punkt) => (
                  <li key={punkt}>{punkt}</li>
                ))}
              </ul>
              <p className={styles.poLiscie}>
                Lepiej usłyszeć to po dwóch minutach w narzędziu niż po dwóch
                miesiącach kosztownego projektu.
              </p>
            </div>
          </div>
        </section>

        <section
          className={`${styles.sekcja} ${styles.sekcjaBiala}`}
          aria-labelledby="przyklady-oceny-h2"
        >
          <div className="lm-container">
            <h2 id="przyklady-oceny-h2" className={styles.h2}>
              Przykłady procesów, które przeszły taką ocenę
            </h2>
            <div className={narzedziaStyles.demoObszar}>
              {PRZYKLADY.map((p) => (
                <article key={p.nazwa} className={styles.karta}>
                  <div>
                    <p className={styles.stan}>{p.branza}</p>
                    <h3 className={styles.h3}>{p.nazwa}</h3>
                  </div>
                  <dl className={styles.trzy}>
                    <div>
                      <dt>Programy</dt>
                      <dd>{p.programy}</dd>
                    </div>
                    <div>
                      <dt>Gdzie zostaje człowiek</dt>
                      <dd>{p.czlowiek}</dd>
                    </div>
                    <div>
                      <dt>Efekt</dt>
                      <dd className={styles.efektDd}>{p.efekt}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
            <div style={{ marginTop: 28 }}>
              <p className={styles.akapit}>
                {PROG_CENOWY_ZASADA} Możesz też przetestować działanie trzech
                systemów na fikcyjnych danych w naszym klikalnym demo.
              </p>
              <FormCta note="Formularz przed 45-minutową rozmową z Bartkiem zajmuje około 2 minut." />
            </div>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="ocena-faq-h2">
          <div className="lm-container">
            <h2 id="ocena-faq-h2" className={styles.h2}>
              Pytania o ocenę procesu
            </h2>
            <div className={pages.faq}>
              {FAQ.map((item) => (
                <details key={item.q} className={pages.faqItem}>
                  <summary>
                    <span>{item.q}</span>
                    <Plus className={pages.faqIcon} />
                  </summary>
                  <p className={pages.faqAnswer}>{item.a}</p>
                </details>
              ))}
            </div>
            <p className={styles.wszystkie}>
              <Link href="/narzedzia/kalkulator-zwrotu" className="lm-link">
                Kalkulator zwrotu
              </Link>
              {" · "}
              <Link href="/demo" className="lm-link">
                Klikalne demo
              </Link>
              {" · "}
              <Link href={LINKS.privacy} className="lm-link">
                Polityka prywatności
              </Link>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
