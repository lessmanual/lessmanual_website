// Komponenty serwerowe Fali 2 dla widoków dowodowych:
// indeks i szczegóły Case Studies (/wdrozenia), strona AI-OS (/ai-os-jak-pracujemy-codziennie)
// oraz indeks i szczegóły porównań „X vs Y” (/porownanie).

import Link from "next/link";
import { AlertTriangle, Check, Scale, ShieldAlert, XCircle } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowRight } from "@/components/site/Icons";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { FormCta } from "@/components/pages/FormCta";
import { PrzyciskRozmowy } from "@/components/pages/PrzyciskRozmowy";
import pages from "@/components/pages/pages.module.css";
import styles from "./dowody.module.css";
import {
  AI_OS_PAGE,
  CASE_STUDIES,
  POROWNANIA,
  POROWNANIE_INDEX,
  WDROZENIA_INDEX,
  type AiOsPageData,
  type CaseStudyItem,
  type LinkPowiazany,
  type PorownanieItem,
} from "@/content/fala2/wdrozenia-i-porownania";

function PowiazaneSekcja({ tytul, linki, wszystkieHref, wszystkieTekst }: {
  tytul: string;
  linki: readonly LinkPowiazany[];
  wszystkieHref: string;
  wszystkieTekst: string;
}) {
  return (
    <section className={styles.sekcja} aria-labelledby="powiazane">
      <div className="lm-container">
        <h2 id="powiazane" className={styles.h2}>
          {tytul}
        </h2>
        <ul className={styles.powiazaneLista}>
          {linki.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={styles.powiazaneLink}>
                <span>{item.etykieta}</span>
                <strong>
                  {item.tytul}
                  <ArrowRight />
                </strong>
              </Link>
            </li>
          ))}
        </ul>
        <p style={{ marginTop: 22 }}>
          <Link href={wszystkieHref} className="lm-link">
            {wszystkieTekst}
          </Link>
        </p>
      </div>
    </section>
  );
}

export function IndeksWdrozenView() {
  return (
    <>
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs
              items={[
                { label: "Strona główna", href: "/" },
                { label: WDROZENIA_INDEX.okruszek },
              ]}
            />
            <div className={styles.pasekMetadanych}>
              <span className={styles.etykietaPrawdy}>{WDROZENIA_INDEX.etykietaPrawdy}</span>
              <p className={styles.metaTag}>6 zweryfikowanych przykładów produkcyjnych (2026)</p>
            </div>
            <h1 className={styles.h1}>{WDROZENIA_INDEX.h1}</h1>
            <p className={styles.lead}>{WDROZENIA_INDEX.lead}</p>
            <div className={styles.goraCta}>
              <PrzyciskRozmowy />
              <Link href={AI_OS_PAGE.path} className="lm-link">
                Zobacz też nasz własny AI-OS
              </Link>
            </div>
          </section>
        </div>

        <section className={styles.sekcja} aria-labelledby="lista-wdrozen">
          <div className="lm-container">
            <h2 id="lista-wdrozen" className={styles.h2}>
              Sześć wdrożeń z twardymi liczbami
            </h2>
            <p className={styles.akapit} style={{ marginBottom: 28 }}>
              <strong>{WDROZENIA_INDEX.zasadaNaglowek}:</strong> {WDROZENIA_INDEX.zasadaTekst}
            </p>
            <ul className={styles.kartySiatka}>
              {CASE_STUDIES.map((item) => (
                <li key={item.slug} className={styles.kartaIndeks}>
                  <div className={styles.kartaNaglowek}>
                    <p className={styles.kartaBranza}>{item.branza}</p>
                    <p className={styles.kartaOkres}>{item.okres}</p>
                  </div>
                  <h3 className={styles.kartaTytul}>{item.h1}</h3>
                  <p className={styles.kartaOpis}>{item.pierwsze50Slow}</p>
                  <div className={styles.miniKpi}>
                    {item.kluczoweLiczby.slice(0, 2).map((kpi) => (
                      <div key={kpi.wartosc + kpi.etykieta} className={styles.miniKpiItem}>
                        <strong>{kpi.wartosc}</strong>
                        <span>{kpi.etykieta}</span>
                      </div>
                    ))}
                  </div>
                  <Link href={item.path} className={styles.kartaLink}>
                    Przeczytaj wdrożenie
                    <ArrowRight />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="dodatkowe-dowody">
          <div className="lm-container">
            <h2 id="dodatkowe-dowody" className={styles.h2}>
              Sprawdź, jak pracujemy i porównaj opcje
            </h2>
            <div className={styles.banerPrzejscia}>
              <article className={styles.kartaPrzejscia}>
                <span className={`${styles.etykietaPrawdy} ${styles.etykietaJasna}`}>
                  {AI_OS_PAGE.etykietaPrawdy}
                </span>
                <h3 className={styles.h3}>{AI_OS_PAGE.h1}</h3>
                <p>{AI_OS_PAGE.pierwsze50Slow}</p>
                <Link href={AI_OS_PAGE.path} className={styles.kartaLink}>
                  Zobacz nasz AI-OS
                  <ArrowRight />
                </Link>
              </article>
              <article className={styles.kartaPrzejscia}>
                <span className={`${styles.etykietaPrawdy} ${styles.etykietaJasna}`}>
                  Uczciwe porównania X vs Y
                </span>
                <h3 className={styles.h3}>{POROWNANIE_INDEX.h1}</h3>
                <p>{POROWNANIE_INDEX.lead}</p>
                <Link href={POROWNANIE_INDEX.path} className={styles.kartaLink}>
                  Zobacz 4 porównania
                  <ArrowRight />
                </Link>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="cta-wdrozenia">
          <div className="lm-container">
            <h2 id="cta-wdrozenia" className={styles.h2}>
              {WDROZENIA_INDEX.cta.naglowek}
            </h2>
            <p className={styles.akapit}>{WDROZENIA_INDEX.cta.opis}</p>
            <FormCta note={WDROZENIA_INDEX.cta.nota} />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

export function SzczegolWdrozeniaView({ item }: { item: CaseStudyItem }) {
  return (
    <>
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs
              items={[
                { label: "Strona główna", href: "/" },
                { label: WDROZENIA_INDEX.okruszek, href: WDROZENIA_INDEX.path },
                { label: item.krotkiTytul },
              ]}
            />
            <div className={styles.pasekMetadanych}>
              <span className={styles.etykietaPrawdy}>{item.etykietaPrawdy}</span>
              <p className={styles.metaTag}>
                {item.branza} · {item.okres}
              </p>
            </div>
            <h1 className={styles.h1}>{item.h1}</h1>
            <p className={styles.lead}>{item.pierwsze50Slow}</p>
            <div className={styles.goraCta}>
              <PrzyciskRozmowy />
              <Link href={WDROZENIA_INDEX.path} className="lm-link">
                Wszystkie 6 wdrożeń
              </Link>
            </div>
            <ul className={styles.kpiSiatka} aria-label="Kluczowe liczby wdrożenia">
              {item.kluczoweLiczby.map((kpi) => (
                <li key={kpi.wartosc + kpi.etykieta} className={styles.kpiKarta}>
                  <span className={styles.kpiWartosc}>{kpi.wartosc}</span>
                  <p className={styles.kpiEtykieta}>{kpi.etykieta}</p>
                  <p className={styles.kpiOkres}>{kpi.okres}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Blok 1: Co bolało przed */}
        <section className={styles.sekcja} aria-labelledby="co-bolalo">
          <div className="lm-container">
            <div className={styles.problemUklad}>
              <div>
                <h2 id="co-bolalo" className={styles.h2}>
                  {item.coBolaloPrzed.naglowek}
                </h2>
                <p className={styles.akapit}>{item.coBolaloPrzed.wstep}</p>
                {item.coBolaloPrzed.cytat ? (
                  <blockquote className={styles.cytat}>{item.coBolaloPrzed.cytat}</blockquote>
                ) : null}
              </div>
              <ul className={styles.listaPunktow}>
                {item.coBolaloPrzed.punkty.map((punkt) => (
                  <li key={punkt}>
                    <AlertTriangle size={20} className={styles.ikonaPunktu} aria-hidden="true" />
                    <span>{punkt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Blok 2: Jak działa system w środku */}
        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="jak-dziala">
          <div className="lm-container">
            <h2 id="jak-dziala" className={styles.h2}>
              {item.jakDzialaWewnatrz.naglowek}
            </h2>
            <p className={styles.akapit}>{item.jakDzialaWewnatrz.wstep}</p>
            <ol className={styles.krokiSiatka}>
              {item.jakDzialaWewnatrz.kroki.map((krok) => (
                <li key={krok.numer} className={styles.krokKarta}>
                  <span className={styles.krokNumer} aria-hidden="true">
                    {krok.numer}
                  </span>
                  <h3 className={styles.h3}>{krok.tytul}</h3>
                  <p className={styles.krokOpis}>{krok.opis}</p>
                </li>
              ))}
            </ol>
            <p className={styles.uwagaPodKrokami}>{item.jakDzialaWewnatrz.uwaga}</p>
          </div>
        </section>

        {/* Blok 3: Twarde liczby + Czego system nie zrobi */}
        <section className={styles.sekcja} aria-labelledby="twarde-liczby">
          <div className="lm-container">
            <h2 id="twarde-liczby" className={styles.h2}>
              {item.twardeLiczby.naglowek}
            </h2>
            <div className={styles.dowodyUklad}>
              <div className={styles.tabelaWrapper}>
                <table className={styles.tabela}>
                  <thead>
                    <tr>
                      <th scope="col">Fakt</th>
                      <th scope="col">Liczba z produkcji</th>
                      <th scope="col">Okres</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.twardeLiczby.metryki.map((row) => (
                      <tr key={row.fakt}>
                        <td>{row.fakt}</td>
                        <td className={styles.tabelaWartosc}>{row.wartosc}</td>
                        <td>{row.okres}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <aside className={styles.granicaBox} aria-labelledby="czego-nie-zrobi">
                <h3 id="czego-nie-zrobi" className={styles.granicaNaglowek}>
                  <ShieldAlert size={22} aria-hidden="true" />
                  <span>{item.twardeLiczby.czegoNieZrobiNaglowek}</span>
                </h3>
                <ul className={styles.granicaLista}>
                  {item.twardeLiczby.czegoNieZrobi.map((granica) => (
                    <li key={granica}>
                      <XCircle size={18} className={styles.ikonaPunktu} aria-hidden="true" />
                      <span>{granica}</span>
                    </li>
                  ))}
                </ul>
                <p className={styles.granicaPodsumowanie}>{item.twardeLiczby.podsumowanieUczciwe}</p>
              </aside>
            </div>
          </div>
        </section>

        {/* Blok 4: CTA do rozmowy */}
        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="cta-case">
          <div className="lm-container">
            <h2 id="cta-case" className={styles.h2}>
              {item.cta.naglowek}
            </h2>
            <p className={styles.akapit}>{item.cta.opis}</p>
            <FormCta note={item.cta.nota} />
          </div>
        </section>

        <PowiazaneSekcja
          tytul="Zobacz kolejne wdrożenia i porównania"
          linki={item.powiazane}
          wszystkieHref={WDROZENIA_INDEX.path}
          wszystkieTekst="Wróć do wszystkich 6 wdrożeń"
        />
      </main>
      <SiteFooter />
    </>
  );
}

export function AiOsView({ page }: { page: AiOsPageData }) {
  return (
    <>
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs
              items={[
                { label: "Strona główna", href: "/" },
                { label: page.okruszek },
              ]}
            />
            <div className={styles.pasekMetadanych}>
              <span className={styles.etykietaPrawdy}>{page.etykietaPrawdy}</span>
              <p className={styles.metaTag}>Wewnętrzne systemy LessManual · stan grudzień 2026</p>
            </div>
            <h1 className={styles.h1}>{page.h1}</h1>
            <p className={styles.lead}>{page.pierwsze50Slow}</p>
            <div className={styles.goraCta}>
              <PrzyciskRozmowy />
              <Link href={WDROZENIA_INDEX.path} className="lm-link">
                Zobacz wdrożenia u klientów
              </Link>
            </div>
            <ul className={styles.kpiSiatka} aria-label="Kluczowe liczby naszego AI-OS">
              {page.kluczoweLiczby.map((kpi) => (
                <li key={kpi.wartosc + kpi.etykieta} className={styles.kpiKarta}>
                  <span className={styles.kpiWartosc}>{kpi.wartosc}</span>
                  <p className={styles.kpiEtykieta}>{kpi.etykieta}</p>
                  <p className={styles.kpiOkres}>{kpi.okres}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className={styles.sekcja} aria-labelledby="systemy-aios">
          <div className="lm-container">
            <h2 id="systemy-aios" className={styles.h2}>
              {page.systemyNaglowek}
            </h2>
            <p className={styles.akapit}>{page.systemyWstep}</p>
            <ul className={styles.aiosSiatka}>
              {page.systemy.map((sys) => (
                <li key={sys.id} className={styles.aiosKarta}>
                  <p className={styles.aiosRytm}>{sys.rytm}</p>
                  <h3 className={styles.h3}>{sys.nazwa}</h3>
                  <p className={styles.kartaOpis}>{sys.coRobi}</p>
                  <ul className={styles.aiosLiczby}>
                    {sys.liczby.map((liczba) => (
                      <li key={liczba}>{liczba}</li>
                    ))}
                  </ul>
                  <p className={styles.aiosUwaga}>
                    <strong>Uczciwa uwaga:</strong> {sys.uczciwaUwaga}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaCiemna}`} aria-labelledby="bramka-czlowieka">
          <div className="lm-container">
            <h2 id="bramka-czlowieka" className={styles.h2}>
              {page.bramkaNaglowek}
            </h2>
            <p className={styles.akapit}>{page.bramkaWstep}</p>
            <ul className={styles.bramkaSiatka}>
              {page.bramkaZasady.map((zasada) => (
                <li key={zasada.tytul} className={styles.bramkaKarta}>
                  <h3 className={styles.h3}>{zasada.tytul}</h3>
                  <p>{zasada.opis}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="cta-aios">
          <div className="lm-container">
            <h2 id="cta-aios" className={styles.h2}>
              {page.cta.naglowek}
            </h2>
            <p className={styles.akapit}>{page.cta.opis}</p>
            <FormCta note={page.cta.nota} />
          </div>
        </section>

        <PowiazaneSekcja
          tytul="Sprawdź dowody u klientów i nasze zasady"
          linki={page.powiazane}
          wszystkieHref={WDROZENIA_INDEX.path}
          wszystkieTekst="Przejdź do wszystkich 6 wdrożeń"
        />
      </main>
      <SiteFooter />
    </>
  );
}

export function IndeksPorownanView() {
  return (
    <>
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs
              items={[
                { label: "Strona główna", href: "/" },
                { label: POROWNANIE_INDEX.okruszek },
              ]}
            />
            <div className={styles.pasekMetadanych}>
              <span className={styles.etykietaPrawdy}>{POROWNANIE_INDEX.etykietaPrawdy}</span>
              <p className={styles.metaTag}>Jawne kryteria i uczciwe wady obu opcji</p>
            </div>
            <h1 className={styles.h1}>{POROWNANIE_INDEX.h1}</h1>
            <p className={styles.lead}>{POROWNANIE_INDEX.lead}</p>
          </section>
        </div>

        <section className={styles.sekcja} aria-labelledby="lista-porownan">
          <div className="lm-container">
            <h2 id="lista-porownan" className={styles.h2}>
              Cztery kluczowe decyzje przed wdrożeniem AI
            </h2>
            <ul className={styles.kartySiatka}>
              {POROWNANIA.map((item) => (
                <li key={item.slug} className={styles.kartaIndeks}>
                  <span className={styles.vsBadge}>
                    <Scale size={16} aria-hidden="true" />
                    {item.opcjaA.krotkaNazwa} vs {item.opcjaB.krotkaNazwa}
                  </span>
                  <h3 className={styles.kartaTytul}>{item.h1}</h3>
                  <p className={styles.kartaOpis}>{item.pierwsze50Slow}</p>
                  <Link href={item.path} className={styles.kartaLink}>
                    Przeczytaj porównanie
                    <ArrowRight />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="cta-porownania">
          <div className="lm-container">
            <h2 id="cta-porownania" className={styles.h2}>
              {POROWNANIE_INDEX.cta.naglowek}
            </h2>
            <p className={styles.akapit}>{POROWNANIE_INDEX.cta.opis}</p>
            <FormCta note={POROWNANIE_INDEX.cta.nota} />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

export function SzczegolPorownaniaView({ item }: { item: PorownanieItem }) {
  return (
    <>
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs
              items={[
                { label: "Strona główna", href: "/" },
                { label: POROWNANIE_INDEX.okruszek, href: POROWNANIE_INDEX.path },
                { label: item.krotkiTytul },
              ]}
            />
            <div className={styles.pasekMetadanych}>
              <span className={styles.etykietaPrawdy}>{item.etykietaPrawdy}</span>
              <p className={styles.metaTag}>Uczciwe porównanie · jawne kryteria i wady obu stron</p>
            </div>
            <h1 className={styles.h1}>{item.h1}</h1>
            <p className={styles.lead}>{item.pierwsze50Slow}</p>
            <div className={styles.opcjeHero}>
              <div className={styles.opcjaKartaHero}>
                <p className={styles.opcjaEtykieta}>Opcja A</p>
                <h2>{item.opcjaA.nazwa}</h2>
                <p>{item.opcjaA.podsumowanie}</p>
              </div>
              <div className={styles.opcjaKartaHero}>
                <p className={styles.opcjaEtykieta}>Opcja B</p>
                <h2>{item.opcjaB.nazwa}</h2>
                <p>{item.opcjaB.podsumowanie}</p>
              </div>
            </div>
          </section>
        </div>

        {/* Tabela jawnych kryteriów */}
        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="kryteria">
          <div className="lm-container">
            <h2 id="kryteria" className={styles.h2}>
              {item.kryteriaNaglowek}
            </h2>
            <div className={styles.tabelaWrapper}>
              <table className={styles.tabela}>
                <thead>
                  <tr>
                    <th scope="col">Kryterium</th>
                    <th scope="col">{item.opcjaA.krotkaNazwa}</th>
                    <th scope="col">{item.opcjaB.krotkaNazwa}</th>
                  </tr>
                </thead>
                <tbody>
                  {item.kryteria.map((row) => (
                    <tr key={row.kryterium}>
                      <td className={styles.tabelaWartosc}>{row.kryterium}</td>
                      <td>{row.opcjaA}</td>
                      <td>{row.opcjaB}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Uczciwe wady obu opcji */}
        <section className={styles.sekcja} aria-labelledby="wady-obu-opcji">
          <div className="lm-container">
            <h2 id="wady-obu-opcji" className={styles.h2}>
              {item.wadyNaglowek}
            </h2>
            <p className={styles.akapit}>{item.wadyWstep}</p>
            <div className={styles.dwieKolumny}>
              <article className={`${styles.kartaWady} ${styles.kartaWadyNasza}`}>
                <h3 className={styles.h3}>{item.wadyOpcjiA.tytul}</h3>
                <ul className={styles.prostaLista}>
                  {item.wadyOpcjiA.punkty.map((punkt) => (
                    <li key={punkt}>
                      <XCircle size={18} className={styles.ikonaPunktu} aria-hidden="true" />
                      <span>{punkt}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className={`${styles.kartaWady} ${styles.kartaWadyDruga}`}>
                <h3 className={styles.h3}>{item.wadyOpcjiB.tytul}</h3>
                <ul className={styles.prostaLista}>
                  {item.wadyOpcjiB.punkty.map((punkt) => (
                    <li key={punkt}>
                      <XCircle size={18} className={styles.ikonaPunktu} aria-hidden="true" />
                      <span>{punkt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* Kiedy wybrać X, a kiedy Y */}
        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="kiedy-wybrac">
          <div className="lm-container">
            <h2 id="kiedy-wybrac" className={styles.h2}>
              {item.decyzjaNaglowek}
            </h2>
            <div className={styles.dwieKolumny}>
              <article className={styles.kartaDecyzja}>
                <h3 className={styles.h3}>{item.kiedyWybracA.tytul}</h3>
                <ul className={styles.prostaLista}>
                  {item.kiedyWybracA.punkty.map((punkt) => (
                    <li key={punkt}>
                      <Check size={18} className={styles.ikonaPunktu} aria-hidden="true" />
                      <span>{punkt}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className={styles.kartaDecyzja}>
                <h3 className={styles.h3}>{item.kiedyWybracB.tytul}</h3>
                <ul className={styles.prostaLista}>
                  {item.kiedyWybracB.punkty.map((punkt) => (
                    <li key={punkt}>
                      <Check size={18} className={styles.ikonaPunktu} aria-hidden="true" />
                      <span>{punkt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>

            <div className={styles.hybrydaSiatka}>
              <article className={styles.hybrydaKarta}>
                <h3 className={styles.h3}>{item.kiedyPolaczyc.tytul}</h3>
                <p>{item.kiedyPolaczyc.opis}</p>
              </article>
              <article className={styles.hybrydaKarta}>
                <h3 className={styles.h3}>{item.przykladZPraktyki.tytul}</h3>
                <p>{item.przykladZPraktyki.opis}</p>
              </article>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className={styles.sekcja} aria-labelledby="cta-porownanie">
          <div className="lm-container">
            <h2 id="cta-porownanie" className={styles.h2}>
              {item.cta.naglowek}
            </h2>
            <p className={styles.akapit}>{item.cta.opis}</p>
            <FormCta note={item.cta.nota} />
          </div>
        </section>

        <PowiazaneSekcja
          tytul="Kolejne porównania i przykłady z produkcji"
          linki={item.powiazane}
          wszystkieHref={POROWNANIE_INDEX.path}
          wszystkieTekst="Wróć do wszystkich 4 porównań"
        />
      </main>
      <SiteFooter />
    </>
  );
}
