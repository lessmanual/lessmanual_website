import Link from "next/link";
import { ArrowRight } from "@/components/site/Icons";
import { Gwiazdki, LinkOpinii } from "@/components/home-v4/KartaOpinia";
import { LinkMapyAI } from "@/components/home-v4/LinkMapyAI";
import { LeadFormLazy } from "@/components/home/LeadFormLazy";
import { OpenDetailsOnHash } from "@/components/home/OpenDetailsOnHash";
import { HOME_V4, LICZBY_HERO, type Opinia } from "@/content/home-v4";
import { NARZEDZIA, SCIEZKA_NARZEDZIA } from "@/content/narzedzia";
import { LINKS } from "@/content/site";
import { bezLamania, NAPISY_NOC } from "@/content/strona-noc";
import { twardeSpacje } from "@/lib/twarde-spacje";
import { FilmWOknie } from "./FilmWOknie";
import styles from "./strona.module.css";

/* eslint-disable @next/next/no-img-element -- lekkie webp i miniatury 120 px idą wprost, bez /_next/image (limit Vercela) */

export function Glos() {
  const { opinia } = HOME_V4.hero;
  return (
    <section className={`${styles.sekcja} ${styles.glos}`} aria-label={HOME_V4.hero.paskLiczb} data-qa="dowod-liczby">
      <div className={styles.ramka}>
        <figure>
          <blockquote>{opinia.tekst}</blockquote>
          <figcaption>
            <img src={opinia.zdjecie.src} alt="" width={52} height={52} loading="lazy" />
            <span className={styles.podpis}>
              <span>
                {opinia.autor}, {opinia.zrodlo} {opinia.oCzym}
              </span>
              <Gwiazdki />
            </span>
          </figcaption>
        </figure>
        <dl className={styles.liczby} data-qa="hero-liczby">
          {LICZBY_HERO.map((l) => (
            <div key={l.podpis}>
              <dt>{bezLamania(l.podpis)}</dt>
              <dd>{l.wartosc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Ocena() {
  const { kartaOceny } = HOME_V4.przejscie;
  return (
    <section className={styles.ocena} aria-labelledby="karta-oceny-title" data-qa="karta-oceny">
      <picture>
        <source media="(max-width: 760px)" srcSet="/strona/sortownia-900.webp" width={900} height={1500} />
        <img src="/strona/sortownia-1920.webp" alt={NAPISY_NOC.altSortowni} width={1920} height={1080} loading="lazy" decoding="async" />
      </picture>
      <div className={styles.slowa}>
        <h2 id="karta-oceny-title">{kartaOceny.naglowek}</h2>
        <p>{kartaOceny.tekst}</p>
        <a href={kartaOceny.href} className={styles.btn} data-qa="karta-oceny-przycisk">
          {kartaOceny.przycisk}
        </a>
      </div>
    </section>
  );
}

export function Wspolpraca() {
  const w = HOME_V4.wspolpraca;
  return (
    <section id="wspolpraca" className={styles.sekcja} aria-labelledby="wspolpraca-title" data-qa="wspolpraca">
      <div className={styles.ramka}>
        <div className={styles.glowka}>
          <h2 id="wspolpraca-title">{w.h2}</h2>
          <p>{w.lead}</p>
        </div>
        <div className={styles.uklad}>
          {w.film.plik ? (
            <div>
              <FilmWOknie
                pomiar="wspolpraca"
                film="wspolpraca"
                tytul={w.film.podpis}
                src={w.film.plik.src}
                napisy={w.film.plik.napisy}
                className={styles.film}
                qa="film-wspolpracy"
              >
                <img src={w.film.plik.poster} alt="" width={1280} height={720} loading="lazy" decoding="async" />
                <span>{w.film.podpis}</span>
              </FilmWOknie>
              <p className={styles.stan} data-qa="plakietka-filmu-wspolpracy">
                {w.film.plakietka}
              </p>
            </div>
          ) : null}
          <ol>
            {w.kroki.map((krok) => (
              <li key={krok.nr} data-qa="krok-wspolpracy">
                <h3>{krok.naglowek}</h3>
                <p>{krok.my}</p>
                <p className={styles.ty}>
                  <b>{w.etykietaTy}:</b> {krok.ty.charAt(0).toLocaleLowerCase("pl-PL") + krok.ty.slice(1)}.
                </p>
              </li>
            ))}
          </ol>
        </div>
        <div className={styles.przejsciaPasek} data-qa="wspolpraca-przejscia">
          {w.przejscia.map((link) => (
            <Link key={link.href} href={link.href} className={styles.przejsciePrzycisk}>
              <span>{link.label}</span>
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
        <p className={styles.odnosniki}>
          <Link href={w.linkJakPracujemy.href} data-qa="link-jak-pracujemy">
            {w.linkJakPracujemy.tekst}
          </Link>
          <LinkMapyAI />
        </p>
      </div>
    </section>
  );
}

export function Umowa() {
  const { gwarancja, daneKod } = HOME_V4.wspolpraca;
  const { zakres } = NAPISY_NOC;
  const [nazwa, od, doo, jednostka] = zakres.efekt;
  return (
    <section className={`${styles.sekcja} ${styles.umowa}`} aria-labelledby="umowa-title" data-qa="umowa">
      <div className={styles.ramka}>
        <div className={styles.tekst}>
          <h2 id="umowa-title">{gwarancja.naglowek}</h2>
          <p>{gwarancja.tekst}</p>
          <a href="#pytanie-obietnica">{gwarancja.link}</a>
          <h3>{daneKod.naglowek}</h3>
          <p>{daneKod.tekst}</p>
        </div>
        <div className={styles.kartka} role="img" aria-label={zakres.opis}>
          <p className={styles.tyt}>{zakres.tytul}</p>
          <dl>
            <div>
              <dt>{nazwa}</dt>
              <dd>
                {od} <i /> {doo} <i /> {jednostka}
              </dd>
            </div>
            {zakres.wiersze.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.wzor}>{zakres.podpis}</p>
        </div>
      </div>
    </section>
  );
}

export function Serwery() {
  const b = HOME_V4.bezpieczenstwo;
  return (
    <section id="bezpieczenstwo" className={`${styles.sekcja} ${styles.serwery}`} aria-labelledby="bezpieczenstwo-title" data-qa="bezpieczenstwo">
      <div className={styles.ramka}>
        <h2 id="bezpieczenstwo-title">{b.h2}</h2>
        <div>
          <dl>
            {b.kafle.map((k) => (
              <div key={k.tytul}>
                <dt>{k.tytul}</dt>
                <dd>{k.tekst}</dd>
              </div>
            ))}
          </dl>
          <p>{b.chmura}</p>
        </div>
      </div>
    </section>
  );
}

// „★★★★★” z podpisu rysują żółte ikony (decyzja 30.11: jak w Google); liczba opinii autora nic nie mówi o firmie, więc wypada.
function podpisOpinii(opinia: Opinia): string {
  if (opinia.zrodlo !== "google") return opinia.podpis;
  return `${(opinia.podpis.split("·")[0] ?? "").trim()}, opinia w\u00a0Google`;
}

function Cytat({ opinia, duza = false }: { opinia: Opinia; duza?: boolean }) {
  const { opinie } = HOME_V4;
  return (
    <figure className={duza ? styles.wielka : undefined} data-qa="opinia" data-zrodlo={opinia.zrodlo}>
      <blockquote>{opinia.zrodlo === "linkedin" ? opinia.tlumaczenie : opinia.tekst}</blockquote>
      <figcaption>
        {opinia.zdjecie ? <img src={opinia.zdjecie.src} alt="" width={44} height={44} loading="lazy" /> : null}
        <span className={styles.podpis}>
          <span>{podpisOpinii(opinia)}</span>
          {opinia.zrodlo === "google" ? <Gwiazdki /> : null}
        </span>
      </figcaption>
      {opinia.zrodlo === "linkedin" ? (
        <details className={styles.oryginal}>
          <summary data-qa="opinia-oryginal-przelacznik">{opinie.przelacznikOryginalu}</summary>
          <p lang="en" data-qa="opinia-oryginal">
            {opinia.oryginal}
          </p>
          <LinkOpinii href={LINKS.linkedinRecommendations} tekst={opinie.linkLinkedin} dzial="opinie" className={styles.linkJasny} />
        </details>
      ) : null}
    </figure>
  );
}

// Opinie o systemach stoją raz, zaraz pod pierwszym ekranem (Fala 1, Master Plan CEO 31.12.2026).
// Marcin Pietrasik otwiera sekcję dużym cytatem (gdy włączona jest referencja, otwiera ją referencja).
export function Opinie() {
  const { opinie } = HOME_V4;
  const karty = opinie.karty;
  const pierwsza = karty.find((o) => o.zrodlo === "referencja") ?? karty[0];
  return (
    <section id="opinie" className={`${styles.sekcja} ${styles.opinie}`} aria-labelledby="opinie-title" data-qa="opinie">
      <div className={styles.ramka}>
        <h2 id="opinie-title">{opinie.h2}</h2>
        <p className={styles.tabliczka} data-qa="opinie-tabliczka">
          <Gwiazdki rozmiar={22} />
          <span>{opinie.tabliczka}</span>{" "}
          <LinkOpinii href={LINKS.googleProfile} tekst={opinie.linkGoogle} dzial="opinie" qa="opinie-wizytowka" className={styles.linkJasny} />
        </p>
        <div className={styles.kolumny}>
          {pierwsza ? <Cytat opinia={pierwsza} duza /> : null}
          {karty
            .filter((o) => o !== pierwsza)
            .map((o) => (
              <Cytat key={o.podpis} opinia={o} />
            ))}
        </div>
      </div>
    </section>
  );
}

// Polecenia i prompty obiecane pod rolkami i karuzelami (Bartek 30.12: na stronie głównej ma być do nich przycisk).
export function Narzedzia() {
  return (
    <section className={`${styles.sekcja} ${styles.narzedzia}`} aria-labelledby="narzedzia-title" data-qa="narzedzia">
      <div className={styles.ramka}>
        <div className={styles.glowka}>
          <h2 id="narzedzia-title">{NARZEDZIA.h1}</h2>
          <p>{twardeSpacje(NARZEDZIA.lead)}</p>
          <Link href={SCIEZKA_NARZEDZIA} className={styles.btn} data-qa="narzedzia-wszystkie">
            {NAPISY_NOC.wszystkieNarzedzia}
          </Link>
        </div>
        <ul>
          {NARZEDZIA.lista.map((n) => (
            <li key={n.href}>
              <Link href={n.href} data-qa="narzedzie">
                {twardeSpacje(n.tytul)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// Id `pytanie-<id>` to kotwice z innych sekcji i ze stopki; OpenDetailsOnHash rozwija wskazane pytanie.
export function Pytania() {
  const { faq } = HOME_V4;
  return (
    <section id="pytania" className={`${styles.sekcja} ${styles.pytania}`} aria-labelledby="pytania-title" data-qa="faq">
      <OpenDetailsOnHash />
      <div className={styles.ramka}>
        <h2 id="pytania-title">{faq.h2}</h2>
        <div>
          {faq.pytania.map((p, i) => (
            <details key={p.id} id={`pytanie-${p.id}`} name="pytania" open={i === 0}>
              <summary>{p.q}</summary>
              <p>
                {p.a}
                {"link" in p ? (
                  <>
                    {" "}
                    <Link href={p.link.href} data-qa={`faq-link-${p.id}`}>
                      {p.link.tekst}
                    </Link>
                  </>
                ) : null}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Formularz() {
  const { h2, linia, odpowiedz, opis } = HOME_V4.formularz;
  return (
    <section id="formularz" className={`${styles.sekcja} ${styles.formularz}`} aria-labelledby="formularz-title">
      <div className={styles.ramka}>
        <div className={styles.ktoPisze}>
          {/* tabIndex -1: cel fokusu przycisków prowadzących do formularza (przejdzDoFormularza). */}
          <h2 id="formularz-title" tabIndex={-1}>
            {h2}
          </h2>
          <p>{linia}</p>
          <p className={styles.stan}>{odpowiedz}</p>
          {/* Zdjęcie przy słowach Bartka (Bartek 30.12): małe, bo duże jest na pierwszym ekranie. Ten sam plik co tam na telefonie. */}
          <div className={styles.odemnie} data-qa="formularz-osoba">
            <img src="/strona/bartek-640.webp" alt={HOME_V4.hero.plakatFilmu.alt} width={640} height={800} loading="lazy" />
            <p>{opis}</p>
          </div>
        </div>
        <LeadFormLazy />
      </div>
    </section>
  );
}
