"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { NAV } from "@/content/site";
import { czyZModyfikatorem, przewinNaGore } from "./przewinNaGore";

// Kotwice sekcji strony głównej z menu („/#dzialy” -> „dzialy”). Blog to osobna strona, nie sekcja.
const SEKCJE: readonly string[] = NAV.flatMap((item) => (item.href.startsWith("/#") ? [item.href.slice(2)] : []));

// Pas obserwacji w środku ekranu (od 40% do 45% wysokości): sekcja, która go przecina, jest „tą, w której jest
// użytkownik”. Sekcje bez pozycji w menu (hero, Bezpieczeństwo, formularz) nie zapalają niczego, bo menu ich nie ma.
const PAS_OBSERWACJI = "-40% 0px -55% 0px";

function useAktywnaSekcja(naGlownej: boolean): string | null {
  const [aktywna, setAktywna] = useState<string | null>(null);

  useEffect(() => {
    if (!naGlownej) return;
    const widoczne = new Set<string>();
    const obserwator = new IntersectionObserver(
      (wpisy) => {
        for (const wpis of wpisy) {
          if (wpis.isIntersecting) widoczne.add(wpis.target.id);
          else widoczne.delete(wpis.target.id);
        }
        // Przy dwóch sekcjach w pasie wygrywa późniejsza w kolejności menu (ta, do której użytkownik wjeżdża).
        const ostatnia = SEKCJE.filter((id) => widoczne.has(id)).at(-1) ?? null;
        setAktywna(ostatnia);
      },
      { rootMargin: PAS_OBSERWACJI },
    );
    for (const id of SEKCJE) {
      const sekcja = document.getElementById(id);
      if (sekcja) obserwator.observe(sekcja);
    }
    return () => obserwator.disconnect();
  }, [naGlownej]);

  return naGlownej ? aktywna : null;
}

// Pozycje menu z podświetleniem miejsca: na głównej sekcja w środku ekranu dostaje aria-current="location",
// na podstronie jej pozycja dostaje aria-current="page" i przewija na górę zamiast nic nie robić (QA 10.12, wada 20).
// Ten sam komponent rysuje menu w pigułce i w liście na telefonie.
export function SiteHeaderLinki({ className }: { className: string }) {
  const sciezka = usePathname();
  const aktywna = useAktywnaSekcja(sciezka === "/");
  return NAV.map((item) => {
    const sekcja = item.href.startsWith("/#") ? item.href.slice(2) : null;
    // Poza stroną główną „Systemy” prowadzi do indeksu /systemy, bo kotwica #systemy istnieje tylko na głównej
    // (QA 10.12 runda 2, N10: jedna etykieta, jeden cel na danej stronie).
    const href = sciezka !== "/" && sekcja === "systemy" ? "/systemy" : item.href;
    const celSciezka = href.startsWith("/#") ? null : href;
    let biezaca: "page" | "location" | undefined;
    if (celSciezka === null) {
      biezaca = sekcja === aktywna ? "location" : undefined;
    } else if (sciezka === celSciezka || sciezka.startsWith(`${celSciezka}/`) || (celSciezka === "/narzedzia" && sciezka === "/zarzad")) {
      biezaca = "page";
    }
    const naKlik = (zdarzenie: MouseEvent<HTMLAnchorElement>) => {
      if (celSciezka === null || sciezka !== celSciezka || czyZModyfikatorem(zdarzenie)) return;
      zdarzenie.preventDefault();
      przewinNaGore();
    };
    return (
      <a key={item.href} href={href} className={className} aria-current={biezaca} onClick={naKlik}>
        {item.label}
      </a>
    );
  });
}
