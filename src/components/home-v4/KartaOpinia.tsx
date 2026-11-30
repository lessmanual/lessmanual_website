"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Star } from "@/components/site/Icons";
import { HOME_V4, inicjal, type DzialId, type Opinia } from "@/content/home-v4";
import { LINKS } from "@/content/site";
import { trackEvent } from "@/lib/analytics";
import styles from "./Karty.module.css";

type Miejsce = DzialId | "opinie";

// Napisy interfejsu karty (nie twierdzenia o firmie): podpis źródła i przycisk skrótu.
const NAPISY = {
  opiniaGoogle: "Opinia Google",
  czytajDalej: "Czytaj dalej",
  zwin: "Zwiń",
} as const;

export type PodpisOpinii = {
  autor: string;
  rola: string | null;
  szczegoly: readonly string[];
  zrodlo: string | null;
};

// Podpis z tekstów ma postać „Imię Nazwisko[, rola] · szczegół · … · [źródło]”, u Google z „★★★★★” na końcu.
// Gwiazdki rysujemy ikonami, więc z napisu wypadają. U referencji i LinkedIna ostatni człon to źródło
// („referencja”, „rekomendacja na LinkedIn”), u Google źródła w podpisie nie ma (podpis karty mówi „Opinia Google”).
export function rozbierzPodpis(podpis: string, zZrodlem: boolean): PodpisOpinii {
  const czlony = podpis
    .split("·")
    .map((c) => c.trim())
    .filter((c) => c !== "" && !/^★+$/.test(c));
  const [pierwszy = "", ...reszta] = czlony;
  const przecinek = pierwszy.indexOf(", ");
  const autor = przecinek === -1 ? pierwszy : pierwszy.slice(0, przecinek);
  const rola = przecinek === -1 ? null : pierwszy.slice(przecinek + 2);
  if (!zZrodlem || reszta.length === 0) return { autor, rola, szczegoly: reszta, zrodlo: null };
  const ostatni = reszta[reszta.length - 1] ?? "";
  const zrodlo = ostatni.charAt(0).toLocaleUpperCase("pl-PL") + ostatni.slice(1);
  return { autor, rola, szczegoly: reszta.slice(0, -1), zrodlo };
}

export function LinkOpinii({
  href,
  tekst,
  dzial,
  qa = "link-opinii",
  className,
}: {
  href: string;
  tekst: string;
  dzial: Miejsce;
  qa?: string;
  className?: string;
}) {
  return (
    <a
      className={className ?? styles.linkOpinii}
      href={href}
      target="_blank"
      rel="noopener"
      data-qa={qa}
      onClick={() => trackEvent("review_click", { dzial })}
    >
      {tekst}
    </a>
  );
}

export function Gwiazdki({ rozmiar = 18 }: { rozmiar?: number }) {
  return (
    <span className={styles.gwiazdki} role="img" aria-label={HOME_V4.hero.cytat.etykietaOceny}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={rozmiar} />
      ))}
    </span>
  );
}

// Tekst skrócony w CSS do 5 linii; przycisk pojawia się tylko, gdy tekst naprawdę się nie mieści,
// i rozwija go w miejscu (karta rośnie, układ obok się nie przestawia). Pomiar powtarzamy przy zmianie szerokości.
function TekstOpinii({ children, lang }: { children: ReactNode; lang?: string }) {
  const id = useId();
  const ref = useRef<HTMLQuoteElement>(null);
  const [rozwiniety, setRozwiniety] = useState(false);
  const [dlugi, setDlugi] = useState(false);

  useEffect(() => {
    const tekst = ref.current;
    if (!tekst || rozwiniety) return;
    const zmierz = () => setDlugi(tekst.scrollHeight > tekst.clientHeight + 1);
    zmierz();
    const obserwator = new ResizeObserver(zmierz);
    obserwator.observe(tekst);
    return () => obserwator.disconnect();
  }, [rozwiniety]);

  return (
    <>
      <blockquote
        ref={ref}
        id={id}
        lang={lang}
        className={styles.tekstOpinii}
        data-qa="opinia-tekst"
        data-rozwiniety={rozwiniety ? "tak" : "nie"}
      >
        {children}
      </blockquote>
      {dlugi || rozwiniety ? (
        <button
          type="button"
          className={styles.czytajDalej}
          data-qa="opinia-czytaj-dalej"
          aria-expanded={rozwiniety}
          aria-controls={id}
          onClick={() => setRozwiniety((r) => !r)}
        >
          {rozwiniety ? NAPISY.zwin : NAPISY.czytajDalej}
        </button>
      ) : null}
    </>
  );
}

// Gwiazdki tylko przy opinii Google: referencja i rekomendacja nie mają oceny w gwiazdkach.
function Glowa({ podpis, zrodlo, gwiazdki }: { podpis: PodpisOpinii; zrodlo: string; gwiazdki: boolean }) {
  const meta = [podpis.rola, ...podpis.szczegoly].filter((c): c is string => c !== null).join(" · ");
  return (
    <>
      <figcaption className={styles.opiniaGlowa}>
        <span className={styles.inicjal} aria-hidden="true">
          {inicjal(podpis.autor)}
        </span>
        <span className={styles.kto}>
          <span className={styles.autor}>{podpis.autor}</span>
          {meta ? <span className={styles.meta}>{meta}</span> : null}
        </span>
      </figcaption>
      <p className={styles.ocenaRzad}>
        {gwiazdki ? <Gwiazdki /> : null}
        <span className={styles.zrodloOpinii}>{zrodlo}</span>
      </p>
    </>
  );
}

// Karta opinii w wyglądzie opinii Google (uwaga Bartka 30.11: szeryfowa „kursywa” czytała się jak ściana tekstu):
// inicjał w kółku, imię, szczegóły, 5 gwiazdek, podpis źródła, zwykły bezszeryfowy tekst skrócony do 5 linii.
// Referencja i rekomendacja z LinkedIna mają ten sam układ i krój, różnią się podpisem źródła.
// Używana w karuzeli działu (karta 3) i w rzędzie Opinie; `dzial` trafia do zdarzenia review_click.
// Tło i ramkę karty daje kontener (karuzela albo rząd), więc karta jest tylko treścią.
export function KartaOpinia({ opinia, dzial }: { opinia: Opinia; dzial: Miejsce }) {
  const { opinie } = HOME_V4;
  switch (opinia.zrodlo) {
    case "google": {
      const podpis = rozbierzPodpis(opinia.podpis, false);
      return (
        <figure className={styles.opinia} data-qa="opinia" data-zrodlo="google">
          <Glowa podpis={podpis} zrodlo={NAPISY.opiniaGoogle} gwiazdki />
          <TekstOpinii>{opinia.tekst}</TekstOpinii>
          <LinkOpinii href={LINKS.googleProfile} tekst={opinie.linkGoogle} dzial={dzial} />
        </figure>
      );
    }
    case "referencja": {
      const podpis = rozbierzPodpis(opinia.podpis, true);
      return (
        <figure className={styles.opinia} data-qa="opinia" data-zrodlo="referencja">
          <Glowa podpis={podpis} zrodlo={podpis.zrodlo ?? ""} gwiazdki={false} />
          <TekstOpinii>{opinia.tekst}</TekstOpinii>
        </figure>
      );
    }
    case "linkedin": {
      const podpis = rozbierzPodpis(opinia.podpis, true);
      return (
        <figure className={styles.opinia} data-qa="opinia" data-zrodlo="linkedin">
          <Glowa podpis={podpis} zrodlo={podpis.zrodlo ?? ""} gwiazdki={false} />
          <TekstOpinii lang="en">{opinia.oryginal}</TekstOpinii>
          <p className={styles.tlumaczenie}>
            <span className={styles.tlumaczenieEtykieta}>{opinie.etykietaTlumaczenia}</span> {opinia.tlumaczenie}
          </p>
          <LinkOpinii href={LINKS.linkedinRecommendations} tekst={opinie.linkLinkedin} dzial={dzial} />
        </figure>
      );
    }
    default: {
      const nieznane: never = opinia;
      return nieznane;
    }
  }
}
