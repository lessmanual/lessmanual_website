import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DZIALY, HOME_V4 } from "./home-v4";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";

// Wersja md dla botów (public/md/index.txt, generowana przez `npm run md:gen`) nie może zawierać tekstu, którego
// człowiek nie widzi: zasady Google o ukrytej treści, decyzja Bartka 09.12. QA 09.12 znalazło w md zdanie
// „Te systemy już pracują w firmach naszych klientów”, którego w HTML już nie było, bo zmieniono tekst i nie
// uruchomiono md:gen. Ten test pada, gdy ktoś zmieni tekst w home-v4.ts i nie odświeży md.
const MD_STRONY_GLOWNEJ = readFileSync(resolve(process.cwd(), "public/md/index.txt"), "utf8");

describe("public/md/index.txt jest zgodne z tym, co widzi człowiek", () => {
  it("zawiera aktualne zdanie o poufności z sekcji systemów i nie ma starego", () => {
    expect(MD_STRONY_GLOWNEJ).toContain(bezTwardychSpacji(HOME_V4.dzialy.potwierdzenie));
    expect(MD_STRONY_GLOWNEJ).not.toContain("Te systemy już pracują w firmach naszych klientów");
  });

  // Przegląd CSO 30.12: sekcja zamówień zniknęła ze strony, a md dla botów dalej ją miał, bo nikt nie odświeżył plików.
  it("ma liczby z wdrożeń zamiast przykładu zamówień i pierwszy ekran z darmową rozmową", () => {
    expect(MD_STRONY_GLOWNEJ).toContain(bezTwardychSpacji(HOME_V4.efekty.h2));
    for (const kafel of HOME_V4.efekty.kafle) expect(MD_STRONY_GLOWNEJ).toContain(bezTwardychSpacji(kafel.tekst));
    expect(MD_STRONY_GLOWNEJ).toContain(bezTwardychSpacji(HOME_V4.hero.liniaPodPrzyciskiem));
    expect(MD_STRONY_GLOWNEJ).not.toContain("Wiadomość klienta staje się zamówieniem");
  });

  it("ma opis każdego systemu ze strony, bez napisów przycisków", () => {
    for (const id of DZIALY) expect(MD_STRONY_GLOWNEJ).toContain(bezTwardychSpacji(HOME_V4.dzialy.lista[id].karty[0].rozwiazanie));
    for (const przycisk of ["Zamknij film", "Następny pokój", "Kliknij pokój"]) expect(MD_STRONY_GLOWNEJ).not.toContain(przycisk);
  });

  // Uwaga Bartka 09.12: podpisy pokoi to same nazwy działów (jedno słowo), podpis filmu hero dostał „Obejrzyj:”, a animację 3D
  // zastąpiło zwykłe zdanie przejścia. Teksty ze źródła (home-v4.ts), żeby test nie rozjechał się z treścią.
  it("zawiera aktualne podpisy pokoi i zdanie przejścia (podpis filmu hero zniknął 09.12)", () => {
    for (const id of DZIALY) expect(MD_STRONY_GLOWNEJ).toContain(bezTwardychSpacji(HOME_V4.dzialy.lista[id].nazwa));
    expect(MD_STRONY_GLOWNEJ).toContain(bezTwardychSpacji(HOME_V4.przejscie.zdanie));
  });

  it("nie ma podpisów pokoi sprzed powrotu do starych nazw", () => {
    for (const stary of [
      "Marketing: treści z pytań klientów",
      "Sprzedaż: klienci z powodem do rozmowy",
      "Zamówienia: z SMS-a i maila do programu",
      "Dokumenty i maile: bez przepisywania",
      "Recepcja: agent głosowy",
      "Marketing: treści pod Google",
      "Sprzedaż: sygnały zakupu",
      "Operacje: zamówienia z SMS-a",
      "Logistyka: dokumenty z maila",
      "Recepcja i telefony",
      "Zamówienia i obsługa klienta",
    ]) {
      expect(MD_STRONY_GLOWNEJ).not.toContain(stary);
    }
  });
  // Zlepki typu „DDawid Karopinia w Google” czy „AgentDzień dobry” powstają, gdy turndown skleja sąsiednie <span>
  // bez tekstu między nimi (uwaga QA 10.12). Mała litera tuż przed wielką to ich ślad; wyjątki to nazwy własne
  // pisane CamelCase, wymienione jawnie, żeby nowy zlepek nie przeszedł niezauważony.
  it("nie ma zlepków słów (mała litera tuż przed wielką poza znanymi nazwami własnymi)", () => {
    const NAZWY_WLASNE = ["LessManual", "LinkedIn", "SharePoint", "SharePointa", "WordPress", "OpenAI", "ChatGPT", "YouTube", "CreativeDanceRumia"];
    const zlepek = /[a-ząćęłńóśźż][A-ZĄĆĘŁŃÓŚŹŻ]/;
    const podejrzane = MD_STRONY_GLOWNEJ.split("\n")
      .filter((linia) => !linia.includes("http") && !linia.startsWith("> Generated"))
      .map((linia) => NAZWY_WLASNE.reduce((reszta, nazwa) => reszta.replaceAll(nazwa, ""), linia))
      .filter((linia) => zlepek.test(linia));
    expect(podejrzane).toEqual([]);
  });

  it("podpis opinii stoi w jednej linii z jej źródłem", () => {
    expect(MD_STRONY_GLOWNEJ).toContain("Dawid Kar, opinia w Google");
  });
});
