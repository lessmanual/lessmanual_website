"use client";

import { useEffect, useRef, useState } from "react";

// Zwraca true, gdy element wszedł w widok (raz). Bez IntersectionObserver albo przy prefers-reduced-motion
// od razu true, żeby animacje pokazywały stan końcowy zamiast pustego miejsca.
export function useWidoczny<T extends HTMLElement>(prog = 0.35) {
  const ref = useRef<T | null>(null);
  const [widoczny, ustawWidoczny] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (bezRuchu || typeof IntersectionObserver === "undefined") {
      const ramka = requestAnimationFrame(() => ustawWidoczny(true));
      return () => cancelAnimationFrame(ramka);
    }
    const obserwator = new IntersectionObserver(
      (wpisy) => {
        if (wpisy.some((w) => w.isIntersecting)) {
          ustawWidoczny(true);
          obserwator.disconnect();
        }
      },
      { threshold: prog },
    );
    obserwator.observe(el);
    return () => obserwator.disconnect();
  }, [prog]);

  return { ref, widoczny };
}
