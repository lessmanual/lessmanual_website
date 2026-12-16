"use client";

import Link from "next/link";
import { RamkaFilmu } from "@/components/home-v4/KartaSystem";
import kartyStyles from "@/components/home-v4/Karty.module.css";
import { ArrowRight } from "@/components/site/Icons";
import { BLOG_MOST } from "@/content/blog-most";
import { trackEvent } from "@/lib/analytics";
import { zdarzenieMostu, type CelMostu } from "@/lib/blog-most";
import styles from "./BlogMost.module.css";

// Most na końcu wpisu o kosztach: system u klienta (film, dwa zdania) i droga do formularza. Klient, bo kliknięcie
// przycisku wysyła zdarzenie GA4 `blog_most_klik` (po zgodzie na statystyki); link działa też bez skryptu.
export function BlogMost({ slug }: { slug: string }) {
  const zglos = (cel: CelMostu) => () => {
    const { nazwa, parametry } = zdarzenieMostu(slug, cel);
    trackEvent(nazwa, parametry);
  };
  const { przyciski } = BLOG_MOST;

  return (
    <aside className={styles.most} aria-labelledby="blog-most" data-qa="blog-most">
      <h2 id="blog-most">{BLOG_MOST.h2}</h2>
      <p className={`${styles.plakietka} ${kartyStyles.plakietkaWspolna}`} data-qa="blog-most-plakietka">
        {BLOG_MOST.plakietka}
      </p>
      <RamkaFilmu film={BLOG_MOST.film} tytul={BLOG_MOST.tytulFilmu} pomiar="blog_most" />
      {BLOG_MOST.akapity.map((akapit) => (
        <p key={akapit} className={styles.akapit}>
          {akapit}
        </p>
      ))}
      <div className={styles.przyciski}>
        <a
          href={przyciski.formularz.href}
          className="lm-btn lm-btn--primary"
          data-qa="blog-most-formularz"
          onClick={zglos("formularz")}
        >
          {przyciski.formularz.etykieta}
          <ArrowRight className="lm-btn__arrow" />
        </a>
        <Link
          href={przyciski.systemy.href}
          className="lm-btn lm-btn--secondary"
          data-qa="blog-most-systemy"
          onClick={zglos("systemy")}
        >
          {przyciski.systemy.etykieta}
        </Link>
      </div>
    </aside>
  );
}
