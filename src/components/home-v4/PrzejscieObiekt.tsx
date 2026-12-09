"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDzial } from "@/components/home-v4/DzialProvider";
import { HOME_V4 } from "@/content/home-v4";
import { numerKlatki, zapaloneSlowa } from "@/lib/home/ruch";
import styles from "./PrzejscieObiekt.module.css";

// Warunek z szkicu s4.js (DM): ruch zależny od przewijania (klatki renderu, słowa) tylko na dużym ekranie
// z myszą i bez ograniczonego ruchu. Nazwa „obrót” zostaje w data-tryb i w testach, mimo że obiekt już się nie obraca.
const OBROT =
  "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const OGRANICZONY_RUCH = "(prefers-reduced-motion: reduce)";

// Render 3D v4.1 (09.12): 135 klatek WebP 1200x675, co druga klatka filmu 9 s (270 klatek, 30 fps). Pliki f000..f134 w public/wideo/render-v4-1/sekwencja.
const LICZBA_KLATEK = 135;
const KLATKA = (i: number) => `/wideo/render-v4-1/sekwencja/f${String(i).padStart(3, "0")}.webp`;
// Film kończy się, zanim skończy się przewijanie sekcji: ostatnie 20% przewijania trzyma gotową listę.
const KONIEC_RENDERU = 0.8;

const przytnij01 = (v: number) => Math.max(0, Math.min(1, v));

export function PrzejscieObiekt() {
  const { stan, zaliczPrzejscie } = useDzial();
  const slowa = HOME_V4.przejscie.zdanie.split(/ +/);
  // Serwer i brak JS: wszystkie słowa zapalone (tekst czytelny bez ruchu); efekt gasi je tylko tam, gdzie ruch działa.
  const [zapalone, setZapalone] = useState(slowa.length);
  const sekcjaRef = useRef<HTMLElement>(null);
  const scenaRef = useRef<HTMLDivElement>(null);
  const plotnoRef = useRef<HTMLCanvasElement>(null);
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

  // Telefon, dotyk i komputer bez myszy nie mają przewijania klatka po klatce (to tylko OBROT), więc render gra tam
  // jako wideo: raz, po wejściu w kadr, bez pętli (nie jest zapętlony: klatka 0 to sam system, ostatnia to gotowa lista).
  // Ograniczony ruch: wideo stoi na plakacie (ostatnia klatka) i się nie odtwarza.
  useEffect(() => {
    const wideo = wideoRef.current;
    if (!wideo) return;
    const ograniczony = window.matchMedia(OGRANICZONY_RUCH);
    const obrot = window.matchMedia(OBROT);
    let odtworzone = false;
    const obserwator = new IntersectionObserver(
      (wpisy) => {
        const wpis = wpisy.at(-1);
        if (!wpis?.isIntersecting || odtworzone || ograniczony.matches || obrot.matches) return;
        odtworzone = true;
        wideo.play().catch(() => {
          // Przeglądarka może odmówić odtwarzania (np. oszczędzanie energii); zostaje wtedy plakat, bez błędu dla czytelnika.
        });
      },
      { threshold: 0.4 },
    );
    obserwator.observe(wideo);
    return () => obserwator.disconnect();
  }, []);

  useEffect(() => {
    const sekcja = sekcjaRef.current;
    const scena = scenaRef.current;
    const plotno = plotnoRef.current;
    const zdanie = zdaniRef.current;
    if (!sekcja || !scena || !plotno || !zdanie) return;
    const kontekst = plotno.getContext("2d");
    const liczba = slowa.length;
    const obrot = window.matchMedia(OBROT);
    const ograniczony = window.matchMedia(OGRANICZONY_RUCH);

    // Klatki renderu wczytujemy dopiero, gdy sekcja jest blisko ekranu (1,8 MB; nie ścigają się z pierwszym ekranem).
    // Po pierwszym przejściu wystarczy ostatnia klatka. Rysujemy najbliższą już wczytaną, wcześniejszą od żądanej,
    // więc przy wolnym łączu render „zacina się” na klatce, a nie znika.
    const klatki: HTMLImageElement[] = [];
    let ostatniPostep = 0;
    const rysujKlatke = (postep: number) => {
      ostatniPostep = postep;
      if (!kontekst || klatki.length === 0) return;
      for (let i = numerKlatki(postep / KONIEC_RENDERU, LICZBA_KLATEK); i >= 0; i -= 1) {
        const obraz = klatki[i];
        if (obraz && obraz.complete && obraz.naturalWidth > 0) {
          kontekst.drawImage(obraz, 0, 0, plotno.width, plotno.height);
          return;
        }
      }
    };
    const wczytajKlatki = () => {
      if (klatki.length > 0) return;
      const od = zaliczone ? LICZBA_KLATEK - 1 : 0;
      for (let i = 0; i < LICZBA_KLATEK; i += 1) {
        const obraz = new Image();
        if (i >= od) {
          obraz.addEventListener("load", () => rysujKlatke(ostatniPostep));
          obraz.src = KLATKA(i);
        }
        klatki.push(obraz);
      }
    };
    const ustawObiekt = (p: number) => rysujKlatke(p);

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
      scena.dataset.render = obrot.matches ? "sekwencja" : "wideo";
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
    // Render ładujemy z wyprzedzeniem, ale dopiero blisko sekcji.
    const blisko = new IntersectionObserver(
      (wpisy) => {
        if (!wpisy.at(-1)?.isIntersecting || !obrot.matches) return;
        wczytajKlatki();
        rysujKlatke(ostatniPostep);
      },
      { rootMargin: "1500px 0px" },
    );
    blisko.observe(sekcja);
    obrot.addEventListener("change", start);
    ograniczony.addEventListener("change", start);
    start();

    return () => {
      obserwator?.disconnect();
      blisko.disconnect();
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
          {/* Render 3D v4.1 bez tekstu, 16:9, tło dokładnie #FFFAF3 jak sekcja, więc kadr zlewa się z tłem bez ramki.
              Dwa tryby (data-render ustawia efekt): „sekwencja” = płótno z klatkami WebP sterowanymi przewijaniem
              (komputer z myszą), „wideo” = wideo odtwarzane raz po wejściu w kadr (telefon, dotyk, brak JS).
              Webm (VP9) jest mniejszy, mp4 (H.264) to zapas dla Safari. Plakat to ostatnia klatka (270., gotowa lista):
              widać go przed wczytaniem i przy ograniczonym ruchu. */}
          <div className={styles.scena} ref={scenaRef} aria-hidden="true" data-qa="render-scena">
            <canvas ref={plotnoRef} className={styles.sekwencja} width={1200} height={675} data-qa="render-plotno" />
            <video
              ref={wideoRef}
              className={styles.render}
              muted
              playsInline
              preload="metadata"
              poster="/wideo/render-v4-1/plakat.jpg"
            >
              <source src="/wideo/render-v4-1/przejscie.webm" type="video/webm" />
              <source src="/wideo/render-v4-1/przejscie.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      </div>
    </section>
  );
}
