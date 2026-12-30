"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import type { DzialId } from "@/content/home-v4";
import { trackEvent } from "@/lib/analytics";
import {
  dzialZHasha,
  stanPoczatkowy,
  zdarzenieRoomOpen,
  zmienStan,
  type SposobZmiany,
  type StanDzialu,
} from "@/lib/home/dzial-stan";

type Wartosc = {
  stan: StanDzialu;
  wybierz(dzial: DzialId, z: SposobZmiany): void;
  /** „Inny dział”: zamyka panel działu i wraca do rzutu. */
  zamknij(): void;
};

const Kontekst = createContext<Wartosc | null>(null);

// Od tej szerokości w dół opis systemu stoi pod planem firmy, więc link ze stopki przewija do planu: pokój i początek
// opisu mieszczą się wtedy na jednym ekranie. Szerzej cała sekcja jest jednym ekranem (próg z FirmaNoca.module.css).
const OPIS_POD_PLANEM = "(max-width: 900px)";

// Dwie klatki później, bo opis pokoju pojawia się dopiero po aktualizacji stanu i zmienia wysokość strony.
function przewinDoDzialow() {
  const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cel = window.matchMedia(OPIS_POD_PLANEM).matches ? "plan-firmy" : "systemy";
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.getElementById(cel)?.scrollIntoView({ block: "start", behavior: bezRuchu ? "auto" : "smooth" });
    });
  });
}

export function DzialProvider({ children }: { children: ReactNode }) {
  // Serwer i pierwszy render klienta: stan bez hasha, hash czyta dopiero efekt (brak niezgodności hydratacji).
  const [stan, dispatch] = useReducer(zmienStan, "", stanPoczatkowy);
  const poprzedni = useRef(stan);
  const ostatnieZ = useRef<SposobZmiany>("kotwica");

  // room_open wysyłamy po faktycznej zmianie stanu, nie w handlerze: zdarzenie nie zależy od tego, kto wywołał wybierz.
  useEffect(() => {
    const zdarzenie = zdarzenieRoomOpen(poprzedni.current, stan, ostatnieZ.current);
    poprzedni.current = stan;
    if (zdarzenie) trackEvent(zdarzenie.nazwa, zdarzenie.params);
  }, [stan]);

  const wybierz = useCallback((dzial: DzialId, z: SposobZmiany) => {
    ostatnieZ.current = z;
    dispatch({ typ: "wybierz", dzial, z });
  }, []);

  const zamknij = useCallback(() => dispatch({ typ: "zamknij" }), []);

  useEffect(() => {
    const naKotwice = () => {
      const dzial = dzialZHasha(window.location.hash);
      if (!dzial) return;
      wybierz(dzial, "kotwica");
      przewinDoDzialow();
    };
    // Stary link `/#dzialy` (sama sekcja) trafia w alias w HTML; hash przepisujemy na nowy, żeby adres w pasku był aktualny.
    if (window.location.hash === "#dzialy") window.history.replaceState(null, "", "/#systemy");
    // Linki `/#system-<id>` (i stare `/#dzial-<id>`) spoza modułu (stopka) są poza providerem. Gdy hash już jest ten sam (np. po zmianie
    // działu w rzucie), przeglądarka nie wywoła hashchange, więc klik obsługujemy sami. Z innych stron zostaje zwykły link.
    const naKliku = (zdarzenie: MouseEvent) => {
      if (zdarzenie.defaultPrevented || zdarzenie.button !== 0) return;
      if (zdarzenie.metaKey || zdarzenie.ctrlKey || zdarzenie.shiftKey || zdarzenie.altKey) return;
      if (window.location.pathname !== "/" || !(zdarzenie.target instanceof Element)) return;
      const link = zdarzenie.target.closest('a[href^="/#system-"], a[href^="/#dzial-"]');
      if (!link || (link instanceof HTMLAnchorElement && link.target === "_blank")) return;
      const dzial = dzialZHasha(new URL(link.getAttribute("href") ?? "", window.location.origin).hash);
      if (!dzial) return;
      zdarzenie.preventDefault();
      wybierz(dzial, "kotwica");
      przewinDoDzialow();
      window.history.replaceState(null, "", `/#system-${dzial}`);
    };
    naKotwice();
    window.addEventListener("hashchange", naKotwice);
    document.addEventListener("click", naKliku);
    return () => {
      window.removeEventListener("hashchange", naKotwice);
      document.removeEventListener("click", naKliku);
    };
  }, [wybierz]);

  const wartosc = useMemo(
    () => ({ stan, wybierz, zamknij }),
    [stan, wybierz, zamknij],
  );
  return <Kontekst.Provider value={wartosc}>{children}</Kontekst.Provider>;
}

export function useDzial(): Wartosc {
  const wartosc = useContext(Kontekst);
  if (!wartosc) throw new Error("useDzial wymaga DzialProvider");
  return wartosc;
}
