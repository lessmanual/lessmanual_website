// Most z wpisów kosztowych bloga do oferty (PLAN-X10, punkt 7; teksty CMO 12.12). Wpis o cenach czytają osoby, które
// pytają „ile to kosztuje”, więc na końcu pokazujemy system pracujący u klienta i prowadzimy do formularza.
// Zdania nie są tu kopiowane, tylko brane ze stron: opis systemu z `systemy.ts`, cena z `home-v4.ts`, plakietka i film
// z działu Logistyka. Zmiana na stronie zmienia most.
import { CENA_PIERWSZEGO_SYSTEMU, HOME_V4 } from "@/content/home-v4";
import { LINKS } from "@/content/site";
import { getSystemPage } from "@/content/systemy";
import { twardeSpacje } from "@/lib/twarde-spacje";

const SLUG_SYSTEMU = "odczyt-dokumentow";

const karta = HOME_V4.dzialy.lista.logistyka.karty.find((kandydat) => kandydat.rodzaj === "film");
const opisSystemu = getSystemPage(SLUG_SYSTEMU)?.lead;

if (karta === undefined || karta.rodzaj !== "film" || opisSystemu === undefined) {
  // Błąd w treści wychodzi przy budowaniu, a nie jako pusty blok na produkcji.
  throw new Error("Most z bloga: brak filmu Logistyki albo opisu systemu odczyt-dokumentow");
}

export const BLOG_MOST = {
  h2: "Zobacz system, który już pracuje u klienta",
  plakietka: HOME_V4.dzialy.plakietkaPokazu,
  tytulFilmu: karta.tytul,
  film: karta.film,
  akapity: [
    opisSystemu,
    twardeSpacje(`${CENA_PIERWSZEGO_SYSTEMU} Cenę dla Twojej firmy dostajesz na piśmie po rozmowie.`),
  ],
  przyciski: {
    formularz: { etykieta: "Umów rozmowę z Bartkiem", href: LINKS.form },
    systemy: { etykieta: "Zobacz wszystkie systemy", href: "/systemy" },
  },
} as const;
