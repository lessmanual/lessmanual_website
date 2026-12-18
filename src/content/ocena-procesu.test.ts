import { describe, expect, it } from "vitest";
import { CENA_PIERWSZEGO_SYSTEMU, HOME_V4 } from "./home-v4";
import { OCENA_PROCESU, ADRES_OCENY, SCIEZKA_OCENY_PROCESU } from "./ocena-procesu";
import { SYSTEM_PAGES } from "./systemy";

// Strona pod intencję „czy mój proces nadaje się do AI” (plan GEO CMO 18.12, sekcja 4.4). Testy pilnują zasad
// z `LESSMANUAL-TRESCI-WG-INTENCJI.md`, bo to one decydują, czy AI zacytuje stronę: odpowiedź w pierwszych
// 50 słowach, nazwa firmy w pierwszym akapicie, przykłady tylko z /systemy, jedno zdanie o koszcie.
const bezTwardychSpacji = (tekst: string) => tekst.replace(/\u00a0/g, " ");
const slowa = (tekst: string) => bezTwardychSpacji(tekst).split(/\s+/).filter(Boolean);

describe("strona: jak sprawdzić, czy proces da się oddać AI", () => {
  it("odpowiada na pytanie z H1 w pierwszych 50 słowach: cztery pytania i nazwa firmy", () => {
    const pierwsze50 = slowa(OCENA_PROCESU.lead).slice(0, 50).join(" ").toLowerCase();
    for (const pytanie of ["ile osób", "ile godzin", "w jakich programach", "gdzie musi zostać człowiek"]) {
      expect(pierwsze50, pytanie).toContain(pytanie);
    }
    expect(pierwsze50).toContain("lessmanual");
  });

  it("każde z czterech pytań ma osobną sekcję, w tej samej kolejności co lead", () => {
    expect(OCENA_PROCESU.pytania.map((p) => p.id)).toEqual(["osoby", "godziny", "programy", "czlowiek"]);
  });

  it("liczy przykład godzin tym samym wzorem co ocena S01 (h tygodniowo × 52/12 × udział, zaokrąglenie do pełnej godziny)", () => {
    const { godzinyTygodniowo, udzialOd, udzialDo, wynikOd, wynikDo } = OCENA_PROCESU.przykladWyliczenia;
    expect(Math.floor(godzinyTygodniowo * (52 / 12) * (udzialOd / 100) + 0.5)).toBe(wynikOd);
    expect(Math.floor(godzinyTygodniowo * (52 / 12) * (udzialDo / 100) + 0.5)).toBe(wynikDo);
  });

  it("pokazuje tylko systemy, które mają podstronę w /systemy, z liczbą z tej podstrony", () => {
    expect(OCENA_PROCESU.przyklady.length).toBe(3);
    for (const przyklad of OCENA_PROCESU.przyklady) {
      const strona = SYSTEM_PAGES.find((s) => s.path === przyklad.href);
      expect(strona, przyklad.href).toBeDefined();
      const liczba = bezTwardychSpacji(przyklad.efekt).match(/\d[\d ]*\d|\d/)?.[0];
      expect(liczba, przyklad.href).toBeDefined();
      expect(bezTwardychSpacji(strona?.effect ?? ""), przyklad.href).toContain(liczba ?? "brak");
    }
  });

  it("mówi o koszcie tylko zdaniem ze strony głównej i prowadzi do oceny na subdomenie", () => {
    expect(OCENA_PROCESU.koszt).toBe(CENA_PIERWSZEGO_SYSTEMU);
    expect(ADRES_OCENY).toBe("https://ocena.lessmanual.ai");
    const tekst = bezTwardychSpacji(JSON.stringify(OCENA_PROCESU));
    // Kwota pada dwa razy: zdanie o koszcie przy ocenie i ta sama odpowiedź w FAQ („człowiek” też zawiera „zł”).
    expect(tekst.match(/zł netto/g)?.length).toBe(2);
    expect(tekst).not.toMatch(/\d\s*zł/);
  });

  it("nie ma długich myślników ani nazw modeli w tekście strony", () => {
    const tekst = JSON.stringify(OCENA_PROCESU);
    expect(tekst).not.toMatch(/[\u2013\u2014]/);
    expect(tekst).not.toMatch(/claude|anthropic|openai|gpt/i);
  });

  it("ma FAQ z pytaniem z Google „Jak wdrożyć AI do firmy?” i odpowiedziami bez pustych pól", () => {
    expect(OCENA_PROCESU.faq.map((f) => bezTwardychSpacji(f.q))).toContain("Jak wdrożyć AI do firmy?");
    for (const f of OCENA_PROCESU.faq) expect(f.a.length).toBeGreaterThan(40);
  });
});

describe("link do strony oceny procesu", () => {
  // Strona bez linków wewnętrznych nie zbierze intencji: stopka jest na każdej stronie, więc link stoi tam.
  it("stoi w stopce w kolumnie Współpraca i prowadzi pod tę samą ścieżkę", () => {
    expect(HOME_V4.stopka.wspolpraca.map((l) => l.href)).toContain(SCIEZKA_OCENY_PROCESU);
  });
});
