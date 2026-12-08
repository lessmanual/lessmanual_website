"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDzial } from "@/components/home-v4/DzialProvider";
import { HOME_V4 } from "@/content/home-v4";
import { parametryObiektu, zapaloneSlowa } from "@/lib/home/ruch";
import styles from "./PrzejscieObiekt.module.css";

// Warunek z szkicu s4.js (DM): ruch zależny od przewijania (skala obiektu, światło, słowa) tylko na dużym ekranie
// z myszą i bez ograniczonego ruchu. Nazwa „obrót” zostaje w data-tryb i w testach, mimo że obiekt już się nie obraca.
const OBROT =
  "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const OGRANICZONY_RUCH = "(prefers-reduced-motion: reduce)";

const przytnij01 = (v: number) => Math.max(0, Math.min(1, v));

export function PrzejscieObiekt() {
  const { stan, zaliczPrzejscie } = useDzial();
  const slowa = HOME_V4.przejscie.zdanie.split(/ +/);
  // Serwer i brak JS: wszystkie słowa zapalone (tekst czytelny bez ruchu); efekt gasi je tylko tam, gdzie ruch działa.
  const [zapalone, setZapalone] = useState(slowa.length);
  const sekcjaRef = useRef<HTMLElement>(null);
  const obiektRef = useRef<HTMLDivElement>(null);
  const wideoRef = useRef<HTMLVideoElement>(null);
  const zdaniRef = useRef<HTMLParagraphElement>(null);
  const wysokoscPrzedPasem = useRef(0);
  const zaliczone = stan.przejscieZaliczone;

  // Po przejściu w pas sekcja skraca się z ok. 230 do 100 svh nad ekranem czytelnika: kompensujemy przewinięcie,
  // żeby treść nie skoczyła. Kotwiczenie przewijania wyłączamy na chwilę, bo przeglądarka korygowałaby drugi raz.
  useLayoutEffect(() => {
    const sekcja = sekcjaRef.current;
    if (!zaliczone || !sekcja || wysokoscPrzedPasem.current === 0) return;
    const roznica = wysokoscPrzedPasem.current - sekcja.offsetHeight;
    wysokoscPrzedPasem.current = 0;
    if (roznica > 0 && sekcja.getBoundingClientRect().bottom <= 0) {
      // „instant”: html ma scroll-behavior: smooth, a kompensacja ma być niewidoczna.
      window.scrollBy({ top: -roznica, behavior: "instant" });
    }
    requestAnimationFrame(() => {
      document.documentElement.style.overflowAnchor = "";
    });
  }, [zaliczone]);

  // Ograniczony ruch: wideo się nie odtwarza, widać tylko plakat. Sam autoPlay tego nie wie, więc zatrzymujemy je
  // po stronie klienta i reagujemy na zmianę ustawienia systemu w trakcie wizyty.
  useEffect(() => {
    const wideo = wideoRef.current;
    if (!wideo) return;
    const ograniczony = window.matchMedia(OGRANICZONY_RUCH);
    const ustaw = () => {
      if (ograniczony.matches) {
        wideo.pause();
        wideo.currentTime = 0;
        return;
      }
      wideo.play().catch(() => {
        // Przeglądarka może odmówić odtwarzania (np. oszczędzanie energii); zostaje wtedy plakat, bez błędu dla czytelnika.
      });
    };
    ustaw();
    ograniczony.addEventListener("change", ustaw);
    return () => ograniczony.removeEventListener("change", ustaw);
  }, []);

  useEffect(() => {
    const sekcja = sekcjaRef.current;
    const obiekt = obiektRef.current;
    const zdanie = zdaniRef.current;
    if (!sekcja || !obiekt || !zdanie) return;
    const liczba = slowa.length;
    const obrot = window.matchMedia(OBROT);
    const ograniczony = window.matchMedia(OGRANICZONY_RUCH);

    const ustawObiekt = (p: number) => {
      const o = parametryObiektu(p);
      obiekt.style.setProperty("--obj-s", String(o.skala));
      obiekt.style.setProperty("--glow-o", String(o.poswiataKrycie));
      obiekt.style.setProperty("--glow-s", String(o.poswiataSkala));
    };

    let aktywny = false;
    let raf = 0;
    let cur = 0;
    let cel = 0;
    let tick = false;

    const celObrotu = () => {
      const r = sekcja.getBoundingClientRect();
      const zakres = r.height - window.innerHeight;
      return zakres > 0 ? przytnij01(-r.top / zakres) : 0;
    };
    const zastosuj = (p: number) => {
      ustawObiekt(p);
      setZapalone(zapaloneSlowa((p - 0.04) / 0.52, liczba));
    };
    const petla = () => {
      raf = 0;
      cur += (cel - cur) * 0.12;
      if (Math.abs(cel - cur) < 0.0008) cur = cel;
      zastosuj(cur);
      if (cur !== cel) raf = requestAnimationFrame(petla);
    };
    // Sekcja zalicza się, gdy jest już nad ekranem. Samo IntersectionObserver nie wystarcza: skok (kotwica, klawisz End,
    // klik w hero) potrafi ominąć ją w jednej klatce, bez zmiany „widoczna / niewidoczna”, i obserwator nic nie zgłasza.
    // Wtedy 230 svh pustej wysokości zostawało nad czytelnikiem; zdarzenie scroll łapie ten przypadek.
    //
    // Skrócenie sekcji (230 svh -> pas) robimy dopiero, gdy przewijanie ustanie (150 ms bez zdarzenia scroll), nigdy w
    // trakcie ruchu. Błąd z fresh QA 08.12: płynne przewijanie do kotwicy za przejściem (klik „Umów rozmowę”, menu,
    // wejście na /#formularz) przelatywało przez sekcję, ta kurczyła się o ok. 1170 px, a kompensacja
    // scrollBy({ behavior: "instant" }) przerywała animację w połowie drogi: cel zostawał kilka tysięcy pikseli niżej.
    // Animacja liczy cel z układu z początku ruchu, więc układ nie może się w jej trakcie zmienić. Po zatrzymaniu
    // kompensacja nikogo nie przerywa i cel (który razem z całą treścią przesunął się o tyle samo) zostaje na ekranie.
    let zgloszone = false;
    let czekaNaSpokoj = 0;
    const zaliczJesliMinelo = (margines: number) => {
      if (zgloszone || sekcja.getBoundingClientRect().bottom >= -margines) return;
      zgloszone = true;
      wysokoscPrzedPasem.current = sekcja.offsetHeight;
      // Kotwiczenie wyłączone PRZED zmianą układu, inaczej przeglądarka skoryguje przewinięcie drugi raz.
      document.documentElement.style.overflowAnchor = "none";
      zaliczPrzejscie();
    };
    const zaliczPoSpokoju = (margines: number) => {
      window.clearTimeout(czekaNaSpokoj);
      czekaNaSpokoj = window.setTimeout(() => zaliczJesliMinelo(margines), 150);
    };
    const naPrzewijaniu = () => {
      // Margines jak w obserwatorze (200 px): sekcja tuż nad krawędzią jeszcze nie jest miniona.
      if (!zaliczone && sekcja.getBoundingClientRect().bottom < -200) zaliczPoSpokoju(200);
      poPrzewinieciu();
    };
    const poPrzewinieciu = () => {
      if (!aktywny || zaliczone || ograniczony.matches) return;
      if (obrot.matches) {
        cel = celObrotu();
        if (!raf) raf = requestAnimationFrame(petla);
      } else if (!tick) {
        tick = true;
        requestAnimationFrame(() => {
          tick = false;
          // Płasko (telefon): słowa zapalają się wraz z przejściem zdania przez ekran.
          const r = zdanie.getBoundingClientRect();
          const vh = window.innerHeight;
          setZapalone(
            zapaloneSlowa((vh * 0.88 - r.top) / (r.height + vh * 0.38), liczba),
          );
        });
      }
    };

    let obserwator: IntersectionObserver | null = null;
    const start = () => {
      obiekt.style.cssText = "";
      if (ograniczony.matches) {
        setZapalone(liczba);
        return;
      }
      if (zaliczone) {
        // Po pierwszym przejściu: zwykły pas, zdanie w całości i obiekt w pozycji końcowej.
        if (obrot.matches) ustawObiekt(1);
        setZapalone(liczba);
        return;
      }
      if (obrot.matches) {
        cur = cel = celObrotu();
        zastosuj(cur);
      } else {
        setZapalone(0);
        poPrzewinieciu();
      }
    };

    if (!zaliczone) {
      obserwator = new IntersectionObserver(
        (wpisy) => {
          // Przy kilku wpisach naraz liczy się ostatni, czyli aktualny.
          const wpis = wpisy.at(-1);
          if (!wpis) return;
          aktywny = wpis.isIntersecting;
          if (aktywny) poPrzewinieciu();
          else zaliczPoSpokoju(0);
        },
        { rootMargin: "200px 0px" },
      );
      obserwator.observe(sekcja);
    }
    window.addEventListener("scroll", naPrzewijaniu, { passive: true });
    obrot.addEventListener("change", start);
    ograniczony.addEventListener("change", start);
    start();

    return () => {
      obserwator?.disconnect();
      window.clearTimeout(czekaNaSpokoj);
      window.removeEventListener("scroll", naPrzewijaniu);
      obrot.removeEventListener("change", start);
      ograniczony.removeEventListener("change", start);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [zaliczone, zaliczPrzejscie, slowa.length]);

  return (
    <section
      ref={sekcjaRef}
      className={styles.sys}
      data-qa="przejscie"
      data-tryb={zaliczone ? "pas" : "obrot"}
    >
      <div className={styles.sticky}>
        <div className={styles.swiatlo} aria-hidden="true" />
        <div className={`lm-container ${styles.siatka}`}>
          <p className={styles.zdanie} ref={zdaniRef}>
            {slowa.map((slowo, i) => (
              <span key={`${i}-${slowo}`}>
                <span
                  className={styles.slowo}
                  data-zapalone={i < zapalone ? "true" : "false"}
                  data-goracy={
                    i === zapalone - 1 && zapalone < slowa.length
                      ? "true"
                      : undefined
                  }
                >
                  {slowo}
                </span>
                {i < slowa.length - 1 ? " " : null}
              </span>
            ))}
          </p>
          <div className={styles.scena} aria-hidden="true">
            <div className={styles.obiekt} ref={obiektRef}>
              <div className={styles.poswiata} />
              {/* Render 3D w pętli; webm (VP9) jest mniejszy, mp4 (H.264) to zapas dla Safari. Plakat to pierwsza
                  klatka: widać go przed wczytaniem i przy ograniczonym ruchu, gdy wideo się nie odtwarza. */}
              <video
                ref={wideoRef}
                className={styles.render}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/wideo/obiekt-system-plakat.jpg"
              >
                <source src="/wideo/obiekt-system.webm" type="video/webm" />
                <source src="/wideo/obiekt-system.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
