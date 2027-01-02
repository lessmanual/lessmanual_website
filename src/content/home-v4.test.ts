import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { REVIEWS } from "@/lib/constants";
import { DZIALY, FILM_HERO, HOME_V4, inicjal, opiniaDzialu, type DzialId } from "./home-v4";
import { PRZYKLADY } from "./home-v4-przyklady";
import { FLAGI_TRESCI, ukrywaneTeksty } from "./flagi-tresci";
import { EKRAN_DUZA_FIRMA, EKRAN_PROBA_NIEUDANA, NIE_TERAZ, PO_WYSLANIU, PRZYKLADY_WCZESNIE, PYTANIA, START } from "./formularz";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";

const DECK = resolve(process.cwd(), "docs/superpowers/specs/2026-11-12-strona-v4-teksty.md");

// Cudzysłowy zdejmujemy po obu stronach: dane trzymają tekst bez cudzysłowu zewnętrznego, bo dodaje go wygląd karty.
const norm = (s: string): string => s.replace(/[„”“]/g, "").replace(/\s+/g, " ").trim();

const TERMINATORY = ["Miejsce", "Notatka:", "Kolejność", "#", "---"];

function wyciagnijTeksty(deck: string): string[] {
  const linie = deck.split("\n");
  const koniec = linie.findIndex((l) => l.startsWith("## 12."));
  const wynik: string[] = [];
  let zbiera = false;
  for (const linia of linie.slice(0, koniec)) {
    if (linia.startsWith("Miejsce: ")) {
      zbiera = true;
      continue;
    }
    if (TERMINATORY.some((t) => linia.startsWith(t))) {
      zbiera = false;
      continue;
    }
    if (!zbiera || linia.trim() === "") continue;
    if (linia.startsWith("- ")) wynik.push(linia.slice(2).trim());
    else if (linia.startsWith("Podpis: ")) wynik.push(linia.slice(8).trim());
    else wynik.push(linia.trim());
  }
  return wynik;
}

// Flagi z flagi-tresci.ts: przy fladze false plik tekstów może mieć tekst, którego moduł celowo nie pokazuje.
// Cała linia znika, gdy zawiera fragment z `pomijajLinie`; z linii wycinamy zdania z `usunZdania`.
function bezUkrytych(teksty: string[]): string[] {
  const ukryte = ukrywaneTeksty();
  return teksty
    .filter((t) => !ukryte.pomijajLinie.some((f) => t.includes(f)))
    .map((t) => ukryte.usunZdania.reduce((reszta, zdanie) => reszta.replace(zdanie, ""), t).trim())
    .filter((t) => t !== "");
}

function wszystkieNapisy(wartosc: unknown): string[] {
  if (typeof wartosc === "string") return [wartosc];
  if (Array.isArray(wartosc)) return wartosc.flatMap(wszystkieNapisy);
  if (wartosc !== null && typeof wartosc === "object") return Object.values(wartosc).flatMap(wszystkieNapisy);
  return [];
}

function korpus(): Set<string> {
  // Napisy formularza (odpowiedź P6 „Próbowaliśmy…”, ekran wyniku) żyją w formularz.ts, nie w home-v4.ts.
  const napisy = [
    ...wszystkieNapisy(HOME_V4),
    ...wszystkieNapisy(PRZYKLADY),
    ...wszystkieNapisy(PYTANIA),
    ...wszystkieNapisy(EKRAN_PROBA_NIEUDANA),
    // Teksty po wysłaniu w dwóch wariantach (przyjęcie przez agenta albo brak): sekcja 8, „Teksty po wysłaniu”.
    ...wszystkieNapisy(EKRAN_DUZA_FIRMA.tekst),
    ...wszystkieNapisy(PO_WYSLANIU),
    ...wszystkieNapisy(PRZYKLADY_WCZESNIE.potwierdzeniePodpowiedz),
    ...wszystkieNapisy(NIE_TERAZ.potwierdzeniePodpowiedz),
    // Podpowiedź nad pierwszym pytaniem (od 01.12 bez ekranu „Zaczynamy”).
    ...wszystkieNapisy(START),
  ];
  for (const o of HOME_V4.opinie.karty) {
    if (o.zrodlo !== "linkedin") continue;
    const tl = `${HOME_V4.opinie.etykietaTlumaczenia} ${o.tlumaczenie}`;
    napisy.push(tl, `${o.oryginal} ${tl}`);
  }
  return new Set(napisy.map(norm));
}

describe("teksty v4 1:1", () => {
  it("każdy tekst z „Miejsce:” w sekcjach 1-11 jest w module treści, bo tekst zmieniamy tylko przez plik tekstów", () => {
    const k = korpus();
    const brakujace = bezUkrytych(wyciagnijTeksty(readFileSync(DECK, "utf8")))
      .filter((t) => !k.has(norm(t)));
    expect(brakujace).toEqual([]);
  });

  it("strażnik naprawdę czyta teksty, bo pusty wynik przepuściłby każdy brak", () => {
    expect(wyciagnijTeksty(readFileSync(DECK, "utf8")).length).toBeGreaterThan(250);
  });

  it("liczba w efekcie jest fragmentem efektu, bo karta ma jedną liczbę i musi się zgadzać z tekstem", () => {
    for (const id of DZIALY) {
      const k = HOME_V4.dzialy.lista[id].karty[0];
      if (k.wyroznienie.rodzaj === "liczba") expect(k.efekt).toContain(k.wyroznienie.tekst);
    }
  });

  // Decyzja Bartka 08.12: bez cennika jawnego. Kwot nie ma nigdzie w treści strony głównej (zdanie Bzyka przy budżecie
  // w formularzu jest w formularz.ts i ma własny test).
  it("w treści strony głównej nie ma żadnych kwot", () => {
    const kwoty = wszystkieNapisy(HOME_V4).flatMap((s) => s.match(/\d[\d\s]*\s?(zł|PLN)/g) ?? []);
    expect(kwoty).toEqual([]);
  });

  it("opinie w rzędzie dotyczą tylko systemów (bez opinii Macieja o stronie i logo), Marcin pierwszy, Arek drugi", () => {
    expect(HOME_V4.opinie.karty.map((o) => o.podpis.split(/[ ,·]/)[0])).toEqual([
      "Marcin",
      "Arek",
      "Dawid",
      // Paweł za flagą POKAZ_OPINIE_PAWLA (01.12: opinii nie ma na wizytówce Google).
      ...(FLAGI_TRESCI.POKAZ_OPINIE_PAWLA ? ["Paweł"] : []),
      ...(FLAGI_TRESCI.POKAZ_REFERENCJE_BARTOSZA ? ["Bartosz", "CreativeDanceRumia"] : ["CreativeDanceRumia"]),
    ]);
    expect(JSON.stringify(HOME_V4.opinie.karty)).not.toContain("Maciej Osiecki");
  });

  // Uwaga Bartka 09.12 21:39 + Fala 1 (31.12): nazwy działów to jedno słowo w kolejności Logistyka, Operacje, Sprzedaż, Recepcja, Marketing.
  it("nazwy działów to jedno słowo, takie samo na kaflach hero, rzucie i w stopce", () => {
    const nazwy = ["Logistyka", "Operacje", "Sprzedaż", "Recepcja", "Marketing"];
    expect(DZIALY.map((id) => HOME_V4.dzialy.lista[id].nazwa)).toEqual(nazwy);
    expect(HOME_V4.hero.klawisze).toEqual(nazwy);
    expect(HOME_V4.stopka.dzialy.map((d) => d.label)).toEqual(nazwy);
    // Zakaz dotyczy etykiet typu „Pokaż: Recepcja”; dymek Bzyka „Pokażę system…” (10.12) jest zwykłym zdaniem.
    expect(JSON.stringify(HOME_V4)).not.toMatch(/Pokaż(?!ę)/);
  });

  it("opinie Google i LinkedIn są 1:1 z constants.ts, bo to cudze słowa i nie wolno ich poprawiać", () => {
    for (const o of HOME_V4.opinie.karty) {
      const imie = o.podpis.split(" · ")[0].split(",")[0];
      const zrodlo = REVIEWS.find((r) => r.name === imie);
      if (zrodlo === undefined) continue;
      expect(norm(o.zrodlo === "linkedin" ? o.oryginal : o.tekst)).toBe(norm(zrodlo.text));
    }
  });

  it("karty działu mają rodzaje film, przyklad, opinia, pomysly; Telefony bez referencji nie mają opinii, bo opinia CreativeDanceRumia dotyczy innej usługi", () => {
    for (const id of DZIALY) {
      const d = HOME_V4.dzialy.lista[id];
      expect(d.id).toBe(id);
      // Operacje bez opinii Pawła: 01.12 nie ma jej na wizytówce Google (flaga POKAZ_OPINIE_PAWLA).
      const bezOpinii =
        (id === "telefony" && !FLAGI_TRESCI.POKAZ_REFERENCJE_BARTOSZA) ||
        (id === "zamowienia" && !FLAGI_TRESCI.POKAZ_OPINIE_PAWLA);
      expect(d.karty.map((k) => k.rodzaj)).toEqual(
        bezOpinii ? ["film", "przyklad", "pomysly"] : ["film", "przyklad", "opinia", "pomysly"],
      );
      expect(d.karty[0].film?.src).toMatch(/^\/wideo\/systemy\//);
    }
    expect(DZIALY).toEqual(["logistyka", "zamowienia", "sprzedaz", "telefony", "marketing"]);
  });

  it("wyróżnienia kart 1 są z tekstów (TEKSTY-PANELI-V2), bo to jedyne miejsce liczby albo ikony na karcie", () => {
    const l = HOME_V4.dzialy.lista;
    expect(DZIALY.map((id) => bezTwardychSpacji(l[id].karty[0].wyroznienie))).toEqual([
      { rodzaj: "liczba", tekst: "330" },
      { rodzaj: "wiersz", tekst: "Zamówienie dopiero po „tak” klienta", ikona: "koszyk" },
      { rodzaj: "wiersz", tekst: "Powód kontaktu przy każdej firmie", ikona: "lupa" },
      { rodzaj: "wiersz", tekst: "Odbiera i umawia, także wieczorem", ikona: "sluchawka" },
      { rodzaj: "wiersz", tekst: "Nic nie wychodzi bez Twojego „ok”", ikona: "pioro" },
    ]);
  });

  // Bartek 08.12: ludzie boją się tego, co agent może zrobić sam, więc każdy system mówi, czego nie zrobi.
  it("każdy system ma dwa zakazy, a etykieta czwartego obrazka to „Czego nie zrobi”", () => {
    expect(HOME_V4.dzialy.etykiety).toEqual(["Przed", "System", "Efekt", "Czego nie zrobi"]);
    for (const id of DZIALY) expect(HOME_V4.dzialy.lista[id].karty[0].czegoNieZrobi, id).toHaveLength(2);
  });

  // CSO 08.12: filmy pokazują ofertę z rozszerzeniami, więc warunki stoją w panelu systemu, dosłownie z SCENARIUSZE-V2.md (sekcja 6).
  it("osiem warunków z SCENARIUSZE-V2 stoi dosłownie w panelach właściwych systemów", () => {
    const l = bezTwardychSpacji(HOME_V4.dzialy.lista);
    expect(l.logistyka.karty[0].warunki).toEqual([
      "Gdy Twój program nie ma połączenia, dane trafiają do pliku importu albo arkusza.",
      "Odpowiedź przygotowuje jako szkic. Sam wysyła tylko te maile, które wskażesz.",
    ]);
    expect(l.zamowienia.karty[0].warunki).toEqual(["O dostępności mówi, gdy podłączymy Twój stan magazynu."]);
    expect(l.telefony.karty[0].warunki).toEqual([
      "Przełożenie wpisuje sam, gdy program na to pozwala. Jeśli nie, przekazuje je recepcji gotowe do kliknięcia.",
      "Agent mówi na początku, że rozmowa może być nagrywana. Zbiera tylko dane potrzebne do wizyty.",
    ]);
    expect(l.sprzedaz.karty[0].warunki).toEqual([
      "Źródła dobieramy do Twojej branży.",
      "Pokazujemy, co o firmie mówią rejestry: status VAT, ostatnie sprawozdanie, upadłość albo restrukturyzacja. Rejestr dłużników podłączamy na Twoim koncie.",
    ]);
    expect(l.marketing.karty[0].warunki).toEqual([
      "Gotowe filmy i raport ruchu to rozszerzenie. Raport wymaga dostępu do Google Search Console.",
    ]);
  });

  // Decyzja Bartka 09.12: systemy działają u klientów, dane są zmienione dla poufności; nic nie ma brzmieć jak demo.
  it("sekcja systemów mówi wprost, że systemy działają u klientów na zmienionych danych, a plakietka nie mówi „koncepcja”", () => {
    expect(bezTwardychSpacji(HOME_V4.dzialy.potwierdzenie)).toBe(
      "Na filmach i w przykładach pokazujemy systemy na zmienionych danych, bo dane klientów są poufne.",
    );
    expect(norm(HOME_V4.dzialy.plakietkaPokazu)).toBe("Działa u klientów, dane przykładowe");
    const tekst = JSON.stringify([HOME_V4.dzialy, PRZYKLADY]);
    // „demonstracji” z warunków płatności jest poza sekcją systemów, więc tu zakaz jest bezwzględny.
    expect(tekst).not.toMatch(/koncepcj|wymyślon|demo/i);
  });

  // Pomiar GA4 wysyła nazwę pliku jako `wersja`: przyrostek -v2 odróżnia serię od v1 w raporcie.
  it("pliki filmów mają przyrostek -v2, żeby w GA4 odróżnić serię od v1", () => {
    for (const id of DZIALY) expect(HOME_V4.dzialy.lista[id].karty[0].film?.src, id).toMatch(/-v2-169\.mp4$/);
    expect(FILM_HERO?.szeroki.src).toMatch(/hero-v2-1-169\.mp4$/);
    expect(FILM_HERO?.pionowy.src).toMatch(/hero-v2-1-916\.mp4$/);
  });

  // 01.12: doszły pytania o płatność (z karty kosztów Współpracy) i o modele AI (z akapitu Bezpieczeństwa, pod flagą).
  // 10.12: pytanie o Mapę AI firmy, bo link stopki „Mapa AI firmy” prowadził do samego linku bez wyjaśnienia.
  it("FAQ ma pytania o płatność i Mapę AI, o modele AI tylko przy fladze, a ostatnie to obietnica, do której linkuje karta Gwarancja", () => {
    const id = HOME_V4.faq.pytania.map((p) => p.id);
    // 12.12: pytanie „koszt” (jedna cena na stronie i blogu, decyzja Bartka).
    // 18.12: pytanie „ocena-pracy” (lejek wariant B, link do strony pod GEO).
    expect(id).toHaveLength(FLAGI_TRESCI.POKAZ_MODELE_AI_W_UE ? 13 : 12);
    expect(id).toContain("ocena-pracy");
    expect(id).toContain("koszt");
    expect(id).toContain("platnosc");
    expect(id).toContain("mapa-ai");
    expect(id).toContain("agencja-ai");
    expect(HOME_V4.stopka.wspolpraca.find((l) => l.label === "Mapa AI firmy")?.href).toBe("/#pytanie-mapa-ai");
    expect(id.includes("modele-ai")).toBe(FLAGI_TRESCI.POKAZ_MODELE_AI_W_UE);
    expect(id.at(-1)).toBe("obietnica");
  });

  // 01.12: oś 0-5 z trzema wejściami zastąpiły trzy kroki (uwaga Bartka: schemat był nieczytelny).
  it("współpraca ma trzy kroki 1-3, a każdy ma zdanie o nas i krótkie „Ty”", () => {
    expect(HOME_V4.wspolpraca.kroki.map((k) => k.nr)).toEqual([1, 2, 3]);
    for (const k of HOME_V4.wspolpraca.kroki) {
      expect(k.my.length).toBeGreaterThan(0);
      expect(k.ty.length).toBeLessThanOrEqual(60);
    }
  });

  it("bez „stan na” w treści Współpracy, bo data przy dowodzie była zbędna (uwaga Bartka 01.12)", () => {
    expect(JSON.stringify(HOME_V4.wspolpraca)).not.toMatch(/stan na/i);
  });

  it("inicjał to pierwsza wielka litera podpisu", () => {
    expect(inicjal("dawid Kar · 1 opinia")).toBe("D");
  });
});

describe("przykłady działania na kartach 2", () => {
  it("każdy dział ma 3 zakładki przykładu w kolejności z tekstów", () => {
    const etykiety = (id: DzialId) => PRZYKLADY[id].map((z) => z.etykieta);
    expect(etykiety("telefony")).toEqual(["Umówienie wizyty", "Przełożenie wizyty", "Status zamówienia"]);
    expect(etykiety("marketing")).toEqual(["Pytanie klienta", "Nowy produkt", "Stary wpis do odświeżenia"]);
    expect(etykiety("sprzedaz")).toEqual(["Wiadomość z rynku", "Rejestr firm", "Ogłoszenie o pracę"]);
    expect(etykiety("zamowienia")).toEqual(["SMS", "Mail", "PDF"]);
    expect(etykiety("logistyka")).toEqual(["Dokument przyjęcia", "Faktura", "Zlecenie transportowe"]);
  });

  it("każdy przykład ma co najmniej 3 wiersze wyniku i zaznaczenia obecne w źródle, bo animacja zapala zaznaczenie razem z wierszem", () => {
    for (const id of DZIALY) {
      for (const z of PRZYKLADY[id]) {
        const { zrodlo, wynik } = z.dane;
        expect(wynik.wiersze.length, `${id}/${z.etykieta}`).toBeGreaterThanOrEqual(3);
        expect(wynik.podpis, `${id}/${z.etykieta}`).not.toBe("");
        expect(zrodlo.zaznaczenia.length, `${id}/${z.etykieta}`).toBeGreaterThan(0);
        // Zaznaczenie i odpowiada wierszowi i, więc zaznaczeń nie może być więcej niż wierszy.
        expect(zrodlo.zaznaczenia.length).toBeLessThanOrEqual(wynik.wiersze.length);
        for (const zaznaczenie of zrodlo.zaznaczenia) {
          expect(zrodlo.linie.some((l) => l.includes(zaznaczenie)), `${id}/${z.etykieta}: ${zaznaczenie}`).toBe(true);
        }
      }
    }
  });

  it("nowe zestawy Telefonów i Marketingu nie mają kwot", () => {
    expect(JSON.stringify([PRZYKLADY.telefony[0], PRZYKLADY.marketing[2]])).not.toMatch(/\d\s?(zł|PLN|EUR|€)/);
  });

  it("nowe zestawy mają wygląd i podpis wyniku ze specyfikacji", () => {
    expect(PRZYKLADY.telefony[0].dane.wyglad).toBe("rozmowa");
    expect(PRZYKLADY.telefony[0].dane.wynik.podpis).toBe("Zgłoszenie dla zespołu");
    expect(PRZYKLADY.marketing[2].dane.wyglad).toBe("dokument");
    expect(PRZYKLADY.marketing[2].dane.wynik.podpis).toBe("Plan do zatwierdzenia");
  });

  it("firmy w przykładach mają opisowe nazwy, nie marki, bo marka ze szkicu mogła należeć do prawdziwej firmy", () => {
    const tekst = JSON.stringify(PRZYKLADY);
    for (const marka of ["Logipak", "Termo-Bud", "Meblar", "Złomex", "Bruk-Pol", "Bistro Przykład", "delikatesy-przyklad", "sp. z o.o."]) {
      expect(tekst).not.toContain(marka);
    }
    // Wiadomości z rynku są jawnie przykładowe.
    for (const z of PRZYKLADY.sprzedaz) expect(z.dane.zrodlo.naglowek ?? "").toMatch(/^Przykładow/);
  });

  it("PDF w Zamówieniach to przykładowe zamówienie materiałowe", () => {
    expect(PRZYKLADY.zamowienia[2].dane.zrodlo.linie.join(" ")).toMatch(/[Bb]lach/);
  });

  it("żadne zaznaczenie nie jest puste, bo pusty napis zapętliłby podział tekstu na zaznaczenia", () => {
    for (const id of DZIALY) for (const z of PRZYKLADY[id]) for (const s of z.dane.zrodlo.zaznaczenia) expect(s.trim()).not.toBe("");
  });

  it("żaden przykład nie ma kwoty, bo jedyna kwota na stronie to cena Mapy AI firmy", () => {
    expect(JSON.stringify(PRZYKLADY)).not.toMatch(/\d\s?(zł|PLN|EUR|€)/);
  });
});

describe("hero 01.12: akcent H1 i duże liczby", () => {
  it("akcent koloru jest fragmentem H1, bo komponent wycina go z H1 i bez dopasowania akcent by zniknął", () => {
    expect(HOME_V4.hero.h1).toContain(HOME_V4.hero.h1Akcent);
  });

  it("trzy duże liczby to dokładnie liczby z paska, bo liczb dowodu nie wolno zmieniać przy zmianie wyglądu", () => {
    const zLiczb = HOME_V4.hero.liczby.map((l) => `${l.wartosc} ${l.podpis}`).join(" · ");
    expect(zLiczb).toBe(HOME_V4.hero.paskLiczb);
  });
});

describe("opinia Pawła Muchewicza za flagą (01.12: brak na wizytówce Google)", () => {
  it("przy fladze false Paweł nie stoi nigdzie na stronie głównej, bo nie wolno go podpisywać „Opinia Google”", () => {
    if (FLAGI_TRESCI.POKAZ_OPINIE_PAWLA) return;
    expect(JSON.stringify(HOME_V4)).not.toContain("Muchewicz");
    expect(opiniaDzialu("zamowienia")).toBeNull();
  });

  it("opiniaDzialu zwraca opinię działu albo null, zgodnie z kartami działu", () => {
    for (const id of DZIALY) {
      const karta = HOME_V4.dzialy.lista[id].karty.find((k) => k.rodzaj === "opinia");
      expect(opiniaDzialu(id)).toEqual(karta?.rodzaj === "opinia" ? karta.opinia : null);
    }
  });

  it("tabliczka i pasek liczb mówią o tej samej liczbie opinii Google", () => {
    const liczba = /(\d+) opini/.exec(HOME_V4.opinie.tabliczka)?.[1];
    expect(liczba).toBeDefined();
    expect(HOME_V4.hero.paskLiczb).toContain(`(${liczba} opini`);
  });
});

describe("pliki filmów", () => {
  // Pliki filmów leżą w public/. Literówka w ścieżce dałaby panel z plakatem, który po kliknięciu nic nie gra.
  const istnieje = (sciezka: string) => existsSync(join(process.cwd(), "public", sciezka));

  it("każdy system ma film, plakat i napisy, które istnieją w public/", () => {
    for (const id of DZIALY) {
      const film = HOME_V4.dzialy.lista[id].karty[0].film;
      expect(film, id).not.toBeNull();
      if (!film) continue;
      expect(istnieje(film.src), film.src).toBe(true);
      expect(istnieje(film.poster), film.poster).toBe(true);
      expect(film.napisy && istnieje(film.napisy), String(film.napisy)).toBe(true);
    }
  });

  it("film hero ma kadr 16:9 i 9:16 z plakatami oraz napisy, wszystko istnieje w public/", () => {
    expect(FILM_HERO).not.toBeNull();
    if (!FILM_HERO) return;
    for (const sciezka of [FILM_HERO.szeroki.src, FILM_HERO.szeroki.plakat, FILM_HERO.pionowy.src, FILM_HERO.pionowy.plakat]) {
      expect(istnieje(sciezka), sciezka).toBe(true);
    }
    expect(FILM_HERO.napisy && istnieje(FILM_HERO.napisy)).toBe(true);
  });
});

describe("poprawki 02.01.2027: menu 6 pozycji, kafel 967, formularz, bio i przejścia", () => {
  it("górne menu ma 6 pozycji z rozwijanymi listami Systemy, Wdrożenia oraz Demo i narzędzia", () => {
    expect(HOME_V4.nav.pozycje.map((p) => bezTwardychSpacji(p.label))).toEqual([
      "Systemy",
      "Wdrożenia",
      "Demo i narzędzia",
      "Ile kosztuje AI",
      "Porównania",
      "Blog",
    ]);
    const [systemy, wdrozenia, demo] = HOME_V4.nav.pozycje;
    expect("podpozycje" in systemy ? systemy.podpozycje.map((s) => s.href) : []).toEqual([
      "/systemy/logistyka",
      "/systemy/operacje",
      "/systemy/sprzedaz",
      "/systemy/recepcja",
      "/systemy/marketing",
      "/systemy",
    ]);
    expect("podpozycje" in wdrozenia ? wdrozenia.podpozycje.map((s) => s.href) : []).toEqual([
      "/wdrozenia",
      "/ai-os-jak-pracujemy-codziennie",
    ]);
    expect("podpozycje" in demo ? demo.podpozycje.map((s) => s.href) : []).toEqual([
      "/demo",
      "/narzedzia/kalkulator-zwrotu",
      "/narzedzia/ocena",
      "/narzedzia",
    ]);
  });

  it("kafel 967 i zdania zaakceptowane przez Arka stoją bez nazwy klienta i bez branży", () => {
    const kafel967 = HOME_V4.efekty.kafle[1];
    expect(kafel967.liczba).toBe("967");
    expect(bezTwardychSpacji(kafel967.tekst)).toBe(
      "firm z powodem do rozmowy dla handlowców, a ponad 50 osób pracuje na nich w jednym panelu",
    );
    expect(bezTwardychSpacji(kafel967.zrodlo)).toBe("Od 12 października do 11 grudnia 2026");
    expect(bezTwardychSpacji(HOME_V4.dzialy.lista.sprzedaz.karty[0].plakietka)).toBe("Działa codziennie od 12.10.2026");
    expect(bezTwardychSpacji(HOME_V4.dzialy.lista.sprzedaz.karty[1].drugiDowod)).toContain("967 firm");
    expect(bezTwardychSpacji(HOME_V4.dzialy.lista.logistyka.karty[1].drugiDowod)).toBe(
      "U klientów system porządkuje też całe archiwa, w tym liczące tysiące plików: każdy plik dostaje nazwę i swoje miejsce.",
    );
  });

  it("sekcje Efekty i Współpraca mają widoczne przejścia do wdrożeń, demo, kosztów i kalkulatora", () => {
    expect(HOME_V4.efekty.przejscia.map((l) => l.href)).toEqual(["/wdrozenia", "/demo"]);
    expect(HOME_V4.wspolpraca.przejscia.map((l) => l.href)).toEqual([
      "/ile-kosztuje-system-ai",
      "/narzedzia/kalkulator-zwrotu",
    ]);
  });

  it("formularz ma nowy tekst bez 1 dnia roboczego oraz nowy opis Bartka", () => {
    const odp = bezTwardychSpacji(HOME_V4.formularz.odpowiedz);
    expect(odp).not.toContain("1 dnia roboczego");
    expect(odp).toContain("Po 7 pytaniach od razu wybierasz termin rozmowy w kalendarzu");
    expect(odp).toContain("Rozmowę prowadzę osobiście.");
    const bio = bezTwardychSpacji(HOME_V4.formularz.opis);
    expect(bio).not.toContain("organizowałem transport");
    expect(bio).toContain("Przez 8 lat pracowałem od środka w operacjach firm logistycznych i produkcyjnych");
    expect(bio).toContain("ponad 50 handlowców");
  });
});
