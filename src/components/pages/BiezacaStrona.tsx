"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Link w nagłówku i stopce do strony, na której stoimy, nic nie robił (QA 10.12, wada 20). Oznaczamy go aria-current="page"
// i zamiast martwego kliknięcia przewijamy na górę. Nagłówek i stopka są poza tym zakresem prac (wspólne komponenty
// witryny), więc robimy to z podstrony; docelowo wystarczy aria-current w SiteFooter i SiteHeader, wtedy ten komponent odpada.
export function BiezacaStrona() {
  const sciezka = usePathname();

  useEffect(() => {
    const oznaczone: HTMLAnchorElement[] = [];
    const naKlik = (zdarzenie: MouseEvent) => {
      zdarzenie.preventDefault();
      const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: bezRuchu ? "instant" : "smooth" });
    };
    document.querySelectorAll<HTMLAnchorElement>("header a[href], footer a[href]").forEach((link) => {
      const adres = new URL(link.href, window.location.origin);
      if (adres.origin !== window.location.origin || adres.hash !== "" || adres.pathname !== sciezka) return;
      link.setAttribute("aria-current", "page");
      link.addEventListener("click", naKlik);
      oznaczone.push(link);
    });
    return () => {
      for (const link of oznaczone) {
        link.removeAttribute("aria-current");
        link.removeEventListener("click", naKlik);
      }
    };
  }, [sciezka]);

  return null;
}
