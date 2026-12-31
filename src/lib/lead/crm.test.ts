import { describe, expect, it } from "vitest";
import { WERSJA_FORMULARZA, WERSJA_PROGOW, WERSJA_ZGOD, slugKalendarza, zdecyduj } from "@/content/formularz";
import {
  tytulSzansy,
  wybierzOtwartaSprawe,
  zbudujFirme,
  zbudujMetadata,
  zbudujInterakcje,
  zbudujKontakt,
  zbudujSzanse,
  zbudujZgody,
  zrodloZgloszenia,
} from "./crm";
import { adresKalendarza, terminZKomunikatu } from "./kalendarz";
import { zajmijMiejsce, type StanLimitu } from "./limit";
import { KONTAKT_PRZYKLADOWY, odpowiedz, odpowiedziPodstawowe, opis, OPIS_PELNY } from "./przyklady";
import { parsujZgloszenie } from "./parsuj";
import { zbudujMail, zbudujPodsumowanie } from "./podsumowanie";
import type { Zgloszenie, ZgloszeniePelne } from "./typy";

const TERAZ = "2026-11-11T10:15:00.000Z";
const BEZ_CRM = { kontaktJuzWCrm: false, otwartaSprawa: null } as const;
const IDENTYFIKATORY = { companyId: "f1", contactId: "k1", dealId: "d1", interactionId: "i1" } as const;

function zgloszenie(
  zmiany: Parameters<typeof odpowiedziPodstawowe>[0] = {},
  zrodlo?: { utm_source?: string; referrer?: string; strona_wejscia?: string },
): ZgloszeniePelne {
  const wynik = parsujZgloszenie({
    rodzaj: "zgloszenie",
    wersja: WERSJA_FORMULARZA,
    zgoda: true,
    odpowiedzi: odpowiedziPodstawowe(zmiany),
    kontakt: { ...KONTAKT_PRZYKLADOWY },
    ...(zrodlo === undefined ? {} : { zrodlo }),
  });
  if (!wynik.ok || wynik.wartosc.rodzaj !== "zgloszenie") {
    throw new Error("Przykładowe zgłoszenie powinno być poprawne");
  }
  return wynik.wartosc;
}

function odsiew(zmiany: Parameters<typeof odpowiedziPodstawowe>[0] = {}, zgodaMarketing = false): Zgloszenie {
  return {
    rodzaj: "odsiew",
    wersja: WERSJA_FORMULARZA,
    email: "ola@firma.pl",
    zgodaMarketing,
    kanal: null,
    stronaWejscia: null,
    odpowiedzi: odpowiedziPodstawowe(zmiany),
  };
}

const ODPOWIEDZI_SZUMU = { wielkosc: odpowiedz("os_1_9"), budzet: odpowiedz("do_7k") } as const;

describe("summary", () => {
  it("składa jedno zdanie: rola, wielkość, ból, budżet, termin, droga i opis klienta z pytania 7", () => {
    const z = zgloszenie();
    expect(zbudujPodsumowanie(z, zdecyduj(z.odpowiedzi))).toBe(
      `Właściciel, 31-100 osób, dokumenty i zamówienia, 15-30 tys. zł, start w 3 mies., droga A. Opis klienta: „${OPIS_PELNY}”`,
    );
  });

  it("ucina opis klienta do 200 znaków, bo summary ma być jednym zdaniem", () => {
    const z = zgloszenie({ opis: opis(`Zamówienia ${"x".repeat(300)}`) });
    const summary = zbudujPodsumowanie(z, zdecyduj(z.odpowiedzi));
    expect(summary).not.toContain("x".repeat(201));
    expect(summary).toContain("Opis klienta: „Zamówienia xxx");
  });

  it("dla dużej firmy nazywa drogę wprost, żeby Bartek widział, że nie ma kalendarza", () => {
    const z = zgloszenie({ wielkosc: odpowiedz("os_250_plus") });
    expect(zbudujPodsumowanie(z, zdecyduj(z.odpowiedzi))).toMatch(/duża firma, bez kalendarza\./);
  });
});

describe("rekordy CRM", () => {
  const z = zgloszenie();
  const decyzja = zdecyduj(z.odpowiedzi);

  it("firma dostaje przedział wielkości i źródło formularz_www, gdy nie znamy kanału", () => {
    expect(zbudujFirme(z)).toMatchObject({
      tenant_id: "lessmanual",
      name: "Kowalski Logistyka",
      size: "31-100",
      source: "formularz_www",
    });
  });

  it("kontakt ma e-mail małymi literami i flagę decydenta z reguły z pliku konfiguracji", () => {
    expect(zbudujKontakt(z, decyzja, "firma-1")).toMatchObject({
      company_id: "firma-1",
      email: "jan@kowalski-logistyka.pl",
      role: "Właściciel albo prezes",
      is_decision_maker: true,
      source: "formularz_www",
      confidence: 1,
      is_primary: true,
    });
  });

  it("szansa ma tytuł z punktami i poziomem, stage formularz, produkt z drogi i metadata z oceną, bez IP", () => {
    const szansa = zbudujSzanse(z, decyzja, "firma-1", "kontakt-1", "Mozilla/5.0", TERAZ);
    expect(szansa).toMatchObject({
      title: "Kowalski Logistyka: 97/100, zdecydowany, droga A",
      stage: "formularz",
      product: "droga_A",
      source: "formularz_www",
    });
    expect(szansa.metadata.odpowiedzi.budzet?.ids).toEqual(["15_30k"]);
    expect(szansa.metadata.odpowiedzi.bol?.ids).toEqual(["dokumenty", "zamowienia"]);
    expect(szansa.metadata.ocena).toEqual({
      punkty: 97,
      skladowe: { bol: 5, rola: 20, wielkosc: 15, etap: 15, budzet: 20, termin: 12, opis: 10 },
      poziom: "zdecydowany",
      reguly: [],
      wersja_progow: WERSJA_PROGOW,
    });
    expect(JSON.stringify(szansa.metadata)).not.toMatch(/\bip\b/i);
  });

  it("duża firma: tytuł bez punktów, produkt droga_A i notatka o odpowiedzi mailem zamiast kalendarza", () => {
    const duza = zgloszenie({ wielkosc: odpowiedz("os_250_plus") });
    const szansa = zbudujSzanse(duza, zdecyduj(duza.odpowiedzi), null, "k", "ua", TERAZ);
    expect(szansa.title).toBe("Kowalski Logistyka: duża firma, bez kalendarza");
    expect(szansa.product).toBe("droga_A");
    expect(szansa.notes).toBe("duża firma, odpowiedź Bartka mailem bez kalendarza");
    expect(szansa.next_step).toBe("Odpisać mailem w ciągu 1 dnia roboczego (bez kalendarza)");
    expect(szansa.metadata.ocena.punkty).toBeNull();
    expect(szansa.stage).toBe("formularz");
  });

  it("WCZEŚNIE dostaje stage formularz i produkt mapa_ai, bo Mapa to jego pierwszy krok", () => {
    const wczesnie = zgloszenie({ budzet: odpowiedz("do_7k") });
    const szansa = zbudujSzanse(wczesnie, zdecyduj(wczesnie.odpowiedzi), null, "k", "ua", TERAZ);
    expect(szansa.product).toBe("mapa_ai");
    expect(szansa.stage).toBe("formularz");
    expect(szansa.title).toBe("Kowalski Logistyka: 77/100, wcześnie, Mapa AI firmy");
    expect(szansa.metadata.ocena.reguly).toEqual(["sufit:budzet_do_7k"]);
  });

  it("droga B i C mapują się na produkty mapa_ai i pilot", () => {
    const b = zgloszenie({ etap: odpowiedz("nie_wiem_od_czego") });
    const c = zgloszenie({ etap: odpowiedz("najpierw_zobaczyc") });
    expect(zbudujSzanse(b, zdecyduj(b.odpowiedzi), null, "k", "ua", TERAZ).product).toBe("mapa_ai");
    expect(zbudujSzanse(c, zdecyduj(c.odpowiedzi), null, "k", "ua", TERAZ).product).toBe("pilot");
  });

  it("interakcja jest przychodząca, z kanału strona, z podsumowaniem i znacznikiem czasu", () => {
    const interakcja = zbudujInterakcje(
      z,
      decyzja,
      { companyId: "f", contactId: "k", dealId: "d" },
      "podsumowanie",
      "2026-11-11T10:00:00.000Z",
      "ua",
    );
    expect(interakcja).toMatchObject({
      type: "formularz",
      channel: "strona",
      direction: "inbound",
      link_status: "linked",
      title: "Formularz www",
      summary: "podsumowanie",
      occurred_at: "2026-11-11T10:00:00.000Z",
    });
    expect(interakcja.metadata.ocena.punkty).toBe(97);
  });

  it("zgłoszenie „Nie teraz” zapisuje adres e-mail jako nazwę kontaktu i etap formularz_odsiew", () => {
    const z2 = odsiew(ODPOWIEDZI_SZUMU);
    const d = zdecyduj(z2.odpowiedzi);
    expect(d.trasa).toBe("odsiew");
    expect(zbudujKontakt(z2, d, null).full_name).toBe("ola@firma.pl");
    const szansa = zbudujSzanse(z2, d, null, "k", "ua", TERAZ);
    expect(szansa.stage).toBe("formularz_odsiew");
    expect(szansa.title).toBe("ola@firma.pl: odsiew, prośba o przykłady");
    expect(zrodloZgloszenia(z2)).toBe("formularz_www");
  });

  it("WCZEŚNIE, które wybrało przykłady, ląduje w etapie formularz (R1) z punktami w tytule", () => {
    const z2 = odsiew({ budzet: odpowiedz("do_7k") });
    const d = zdecyduj(z2.odpowiedzi);
    expect(d.trasa).toBe("wczesnie");
    const szansa = zbudujSzanse(z2, d, null, "k", "ua", TERAZ);
    expect(szansa.stage).toBe("formularz");
    expect(szansa.title).toBe("ola@firma.pl: 77/100, wcześnie, prośba o przykłady");
  });
});

describe("tytuł szansy", () => {
  it("ma postać „[firma]: 77/100, zdecydowany, droga A” z R1", () => {
    const z = zgloszenie({ termin: odpowiedz("w_tym_miesiacu") });
    expect(tytulSzansy("Firma X", zdecyduj(z.odpowiedzi))).toBe("Firma X: 100/100, zdecydowany, droga A");
  });
});

describe("źródło zgłoszenia", () => {
  // R1: kanał z utm_source albo strony odsyłającej, bez nowego pytania. CEO liczy udział kanałów po 20 zgłoszeniach.
  it.each([
    [{ utm_source: "newsletter" }, "formularz_www:newsletter"],
    [{ referrer: "https://chatgpt.com/" }, "formularz_www:chatgpt.com"],
    [{ referrer: "https://www.google.com/" }, "formularz_www:google"],
    [{ utm_source: "linkedin", referrer: "https://www.google.com/" }, "formularz_www:linkedin"],
    [{}, "formularz_www"],
  ])("wejście %j zapisuje source %s w firmie i w szansie", (zrodlo, oczekiwane) => {
    const z = zgloszenie({}, zrodlo);
    expect(zrodloZgloszenia(z)).toBe(oczekiwane);
    expect(zbudujFirme(z).source).toBe(oczekiwane);
    expect(zbudujSzanse(z, zdecyduj(z.odpowiedzi), null, "k", "ua", TERAZ).source).toBe(oczekiwane);
  });

  it("surowe wartości z przeglądarki nie trafiają do CRM: serwer zapisuje tylko znormalizowany kanał", () => {
    const z = zgloszenie({}, { utm_source: "Moj Kanał;DROP" });
    expect(z.kanal).toBe("moj-kana-drop");
  });
});

describe("strona wejścia (most z bloga)", () => {
  // Znacznik UTM na linku wewnętrznym nic nie zapisze, więc karta leada ma pokazać wpis, z którego ktoś przyszedł.
  // Pole idzie do istniejącego JSON `metadata` (bez nowej kolumny w Supabase).
  it("trafia do metadata szansy i interakcji oraz do maila do Bartka", () => {
    const z = zgloszenie({}, { referrer: "https://www.google.com/", strona_wejscia: "/blog/ile-kosztuje-wdrozenie-ai-2026" });
    const d = zdecyduj(z.odpowiedzi);
    expect(z.stronaWejscia).toBe("/blog/ile-kosztuje-wdrozenie-ai-2026");
    expect(zbudujSzanse(z, d, null, "k", "ua", TERAZ).metadata.strona_wejscia).toBe("/blog/ile-kosztuje-wdrozenie-ai-2026");
    expect(zbudujMetadata(z, d, "ua", TERAZ).strona_wejscia).toBe("/blog/ile-kosztuje-wdrozenie-ai-2026");
    const mail = zbudujMail(z, d, "s", IDENTYFIKATORY, BEZ_CRM);
    expect(mail.tekst).toContain("kanał: google · strona wejścia: /blog/ile-kosztuje-wdrozenie-ai-2026");
  });

  it("serwer tnie wartość z przeglądarki: bez query, fragmentu i adresów spoza serwisu", () => {
    expect(zgloszenie({}, { strona_wejscia: "/blog/x?token=abc#sekcja" }).stronaWejscia).toBe("/blog/x");
    expect(zgloszenie({}, { strona_wejscia: "https://obca.pl/blog" }).stronaWejscia).toBeNull();
    expect(zgloszenie({}, { strona_wejscia: "//obca.pl/blog" }).stronaWejscia).toBeNull();
    expect(zgloszenie({}, { strona_wejscia: `/${"a".repeat(500)}` }).stronaWejscia).toHaveLength(200);
  });

  it("brak pola daje null, a mail mówi „brak danych”", () => {
    const z = zgloszenie();
    expect(z.stronaWejscia).toBeNull();
    expect(zbudujMetadata(z, zdecyduj(z.odpowiedzi), "ua", TERAZ).strona_wejscia).toBeNull();
    expect(zbudujMail(z, zdecyduj(z.odpowiedzi), "s", IDENTYFIKATORY, BEZ_CRM).tekst).toContain("strona wejścia: brak danych");
  });

  it("opcjonalne pole „Skąd o nas wiesz?” trafia do metadata, notatki szansy i maila do Bartka", () => {
    const wynik = parsujZgloszenie({
      rodzaj: "zgloszenie",
      wersja: WERSJA_FORMULARZA,
      zgoda: true,
      odpowiedzi: odpowiedziPodstawowe(),
      kontakt: { ...KONTAKT_PRZYKLADOWY, skad: "Z rolki na Instagramie" },
    });
    if (!wynik.ok || wynik.wartosc.rodzaj !== "zgloszenie") throw new Error("Zgłoszenie powinno być poprawne");
    const d = zdecyduj(wynik.wartosc.odpowiedzi);
    const szansa = zbudujSzanse(wynik.wartosc, d, null, "k", "ua", TERAZ);
    expect(szansa.metadata.skad_wiedza).toBe("Z rolki na Instagramie");
    expect(szansa.notes).toBe("Skąd o nas wie: Z rolki na Instagramie");
    const mail = zbudujMail(wynik.wartosc, d, "s", IDENTYFIKATORY, BEZ_CRM);
    expect(mail.tekst).toContain("Skąd o nas wie: Z rolki na Instagramie");
  });
});

describe("karta leada w mailu do Bartka (R1)", () => {
  it("temat ma punkty, poziom, firmę, wielkość, budżet i termin, a treść wniosek, opis, rozbicie punktów i pytanie na otwarcie", () => {
    const z = zgloszenie({ termin: odpowiedz("w_tym_miesiacu") });
    const d = zdecyduj(z.odpowiedzi);
    const mail = zbudujMail(z, d, "podsumowanie", IDENTYFIKATORY, BEZ_CRM);
    expect(mail.temat).toBe("[100 ZDECYDOWANY] Kowalski Logistyka, 31-100 osób, 15-30 tys. zł, start w tym miesiącu");
    expect(mail.tekst).toContain("Wniosek: rozmowa 45 min, droga A, priorytet.");
    expect(mail.tekst).toContain(`Co napisał: „${OPIS_PELNY}”`);
    expect(mail.tekst).toContain("Punkty (100/100): rola 20 · wielkość 15 · decyzja 15 · budżet 20 · termin 15 · opis 10 · ból 5");
    expect(mail.tekst).toContain("Pytanie na otwarcie: „Napisałeś, że Zamówienia przychodzą mailem i SMS-em");
    expect(mail.tekst).toContain("Przed rozmową: strona firmy, CRM, wcześniejsze maile (HR18).");
    expect(mail.tekst).toContain("deal_id: d1");
    expect(mail.tekst).toContain("Przepisywanie dokumentów i faktur");
  });

  it("sygnały: domena firmy, obecność w CRM i kanał wejścia", () => {
    const z = zgloszenie({}, { referrer: "https://www.perplexity.ai/" });
    const mail = zbudujMail(z, zdecyduj(z.odpowiedzi), "s", IDENTYFIKATORY, { kontaktJuzWCrm: true, otwartaSprawa: null });
    expect(mail.tekst).toContain("Sygnały: e-mail w domenie firmy: tak · w CRM: tak · polecenie: brak danych · kanał: perplexity.ai");
  });

  it("adres z gmail.com to słabszy sygnał niż domena firmy", () => {
    const wynik = parsujZgloszenie({
      rodzaj: "zgloszenie",
      wersja: WERSJA_FORMULARZA,
      zgoda: true,
      odpowiedzi: odpowiedziPodstawowe(),
      kontakt: { ...KONTAKT_PRZYKLADOWY, email: "jan@gmail.com" },
    });
    if (!wynik.ok || wynik.wartosc.rodzaj !== "zgloszenie") throw new Error("Zgłoszenie powinno być poprawne");
    const mail = zbudujMail(wynik.wartosc, zdecyduj(wynik.wartosc.odpowiedzi), "s", IDENTYFIKATORY, BEZ_CRM);
    expect(mail.tekst).toContain("e-mail w domenie firmy: nie");
  });

  it("WCZEŚNIE: dopisek, żeby sprawdzić za 3 dni robocze, czy umówił Mapę", () => {
    const z = zgloszenie({ budzet: odpowiedz("do_7k") });
    const mail = zbudujMail(z, zdecyduj(z.odpowiedzi), "s", IDENTYFIKATORY, BEZ_CRM);
    expect(mail.temat).toBe("[77 WCZEŚNIE] Kowalski Logistyka, 31-100 osób, do 7 tys. zł, start w 3 mies.");
    expect(mail.tekst).toContain("Sprawdź za 3 dni robocze, czy umówił Mapę.");
    expect(mail.tekst).toContain("Reguły: sufit:budzet_do_7k");
  });

  it("DUŻA FIRMA: bez punktów i z poleceniem odpisania mailem w 1 dzień roboczy", () => {
    const z = zgloszenie({ wielkosc: odpowiedz("os_250_plus") });
    const mail = zbudujMail(z, zdecyduj(z.odpowiedzi), "s", IDENTYFIKATORY, BEZ_CRM);
    expect(mail.temat.startsWith("[DUŻA FIRMA] Kowalski Logistyka")).toBe(true);
    expect(mail.tekst).toContain("Wniosek: DUŻA FIRMA: bez kalendarza. Odpisz mailem w ciągu 1 dnia roboczego.");
    expect(mail.tekst).toContain("Punkty: nie liczone (zadziałała reguła twarda)");
  });

  // Gdy CRM nie przyjmie zapisu, mail jest jedynym śladem zgłoszenia: Bartek musi to zobaczyć w temacie.
  it("bez zapisu w CRM temat i treść mówią, że zgłoszenie trzeba dopisać ręcznie", () => {
    const z = zgloszenie();
    const mail = zbudujMail(z, zdecyduj(z.odpowiedzi), "podsumowanie", null, BEZ_CRM);
    expect(mail.temat.startsWith("[BRAK ZAPISU W CRM] [97 ZDECYDOWANY] Kowalski Logistyka")).toBe(true);
    expect(mail.tekst).toContain("ZAPIS DO CRM NIE POWIÓDŁ SIĘ");
    expect(mail.tekst).not.toContain("deal_id");
    expect(mail.tekst).toContain("Przepisywanie dokumentów i faktur");
  });

  it("mail „Nie teraz” ma temat z poziomem SZUM i prośbą o przykłady, bez pytania na otwarcie", () => {
    const z = odsiew(ODPOWIEDZI_SZUMU);
    const mail = zbudujMail(z, zdecyduj(z.odpowiedzi), "s", IDENTYFIKATORY, BEZ_CRM);
    expect(mail.temat).toBe("[SZUM] Formularz www: prośba o przykłady");
    expect(mail.tekst).toContain("Wniosek: SZUM");
    expect(mail.tekst).not.toContain("Pytanie na otwarcie");
  });
});

describe("zgody w CRM (treść-zgód.md § 5)", () => {
  it("zapisuje zgodę na kontakt i niezaznaczoną marketingową z wersją i czasem, bo to dowód z art. 7 RODO", () => {
    const szansa = zbudujSzanse(zgloszenie(), zdecyduj(zgloszenie().odpowiedzi), null, "k", "ua", TERAZ);
    expect(szansa.metadata.zgody).toEqual([
      { rodzaj: "kontakt_zgloszenie", wersja: WERSJA_ZGOD, udzielona: true, czas: TERAZ },
      { rodzaj: "marketing_email", wersja: WERSJA_ZGOD, udzielona: false, czas: TERAZ },
    ]);
  });

  it("interakcja niesie te same zgody co szansa", () => {
    const z = zgloszenie();
    const interakcja = zbudujInterakcje(z, zdecyduj(z.odpowiedzi), { companyId: null, contactId: "k", dealId: "d" }, "s", TERAZ, "ua");
    expect(interakcja.metadata.zgody).toHaveLength(2);
  });

  it("zaznaczona marketingowa ma udzielona=true, a na ekranie „Nie teraz” pierwsza zgoda to przyklady_jednorazowo", () => {
    const rodzaje = zbudujZgody(odsiew({}, true), TERAZ).map((wpis) => [wpis.rodzaj, wpis.udzielona]);
    expect(rodzaje).toEqual([
      ["przyklady_jednorazowo", true],
      ["marketing_email", true],
    ]);
  });
});

describe("nieudana wcześniejsza próba", () => {
  function zProba() {
    return zgloszenie({ etap: odpowiedz("proba_nieudana") });
  }

  it("metadata zgłoszenia niesie znacznik wczesniejsza_proba_nieudana i nową wersję formularza", () => {
    const z = zProba();
    const m = zbudujMetadata(z, zdecyduj(z.odpowiedzi), "ua", TERAZ);
    expect(m.znaczniki).toContain("wczesniejsza_proba_nieudana");
    // Wersja zmieniona 08.12 przy przejściu na 7 pytań (R1).
    expect(m.wersja_formularza).toBe("2026-12-08-siedem-pytan");
  });

  it("mail do Bartka wypisuje znacznik, żeby zaczął rozmowę od tego, co nie zadziałało", () => {
    const z = zProba();
    const mail = zbudujMail(z, zdecyduj(z.odpowiedzi), "s", IDENTYFIKATORY, BEZ_CRM);
    expect(JSON.stringify(mail)).toContain("wczesniejsza_proba_nieudana");
  });
});

describe("kalendarz", () => {
  // FORMULARZ.md linia 167 (zatwierdzone przez Bartka): priorytet obowiązuje na każdej drodze, także B i C.
  it("wybiera typ spotkania: A 45min, B, WCZEŚNIE i C własne typy 30 min, każdy z wariantem priorytetowym", () => {
    expect(slugKalendarza("A", [])).toBe("45min");
    expect(slugKalendarza("A", ["priorytet"])).toBe("45min-priorytet");
    expect(slugKalendarza("A", ["budzet_ponizej_S"])).toBe("45min");
    expect(slugKalendarza("B", ["priorytet"])).toBe("mapa-ai-30min-priorytet");
    expect(slugKalendarza("B", [])).toBe("mapa-ai-30min");
    expect(slugKalendarza("wczesnie", [])).toBe("mapa-ai-30min");
    expect(slugKalendarza("C", ["priorytet"])).toBe("pilot-30min-priorytet");
    expect(slugKalendarza("C", [])).toBe("pilot-30min");
  });

  it("bez zgody nie dopisuje do adresu żadnych danych osoby (art. 399 PKE, audyt P1)", () => {
    const adres = adresKalendarza("B", [], null);
    expect(adres).toBe("https://cal.com/bart%C5%82omiej-chudzik-2en6pt/mapa-ai-30min?embed=true");
    expect(adres).not.toMatch(/name=|email=|notes=/);
  });

  it("zgłoszenie z „W tym miesiącu” i budżetem od 15 tys. dostaje kalendarz priorytetowy, bo tak działa decyzja", () => {
    const z = zgloszenie({ termin: odpowiedz("w_tym_miesiacu") });
    expect(slugKalendarza("A", zdecyduj(z.odpowiedzi).znaczniki)).toBe("45min-priorytet");
  });

  it("czyta datę z komunikatu Cal.com tylko z jej domeny i tylko dla zdarzenia rezerwacji", () => {
    const komunikat = {
      originator: "CAL",
      type: "bookingSuccessfulV2",
      data: { startTime: "2026-11-16T09:00:00.000Z" },
    };
    expect(terminZKomunikatu("https://cal.com", komunikat)).toBe("2026-11-16T09:00:00.000Z");
    expect(terminZKomunikatu("https://app.cal.com", komunikat)).toBe("2026-11-16T09:00:00.000Z");
    expect(terminZKomunikatu("https://evil.example", komunikat)).toBeNull();
    expect(terminZKomunikatu("https://cal.com", { ...komunikat, type: "linkReady" })).toBeNull();
    expect(terminZKomunikatu("https://cal.com", { ...komunikat, originator: "X" })).toBeNull();
    expect(terminZKomunikatu("https://cal.com", { originator: "CAL", type: "bookingSuccessful", data: { date: "2026-11-16T09:00:00Z" } })).toBe("2026-11-16T09:00:00Z");
    expect(terminZKomunikatu("https://cal.com", "tekst")).toBeNull();
  });

  it("koduje parametry prefill, bo imię i firma mogą zawierać spacje i znaki specjalne", () => {
    const adres = adresKalendarza("A", [], { imie: "Zażółć Gęślą", email: "a+b@firma.pl", firma: "R&D Sp. z o.o." });
    expect(adres).toContain("https://cal.com/bart%C5%82omiej-chudzik-2en6pt/45min?embed=true");
    expect(adres).toContain("name=Za%C5%BC%C3%B3%C5%82%C4%87%20G%C4%99%C5%9Bl%C4%85");
    expect(adres).toContain("email=a%2Bb%40firma.pl");
    expect(adres).toContain("R%26D");
  });
});

describe("limit zgłoszeń", () => {
  it("blokuje szóste zgłoszenie z jednego IP w oknie, a po oknie znów przepuszcza", () => {
    const stan: StanLimitu = new Map();
    const start = 1_000_000;
    const wyniki = Array.from({ length: 6 }, (_, i) => zajmijMiejsce(stan, "1.2.3.4", start + i));
    expect(wyniki).toEqual([true, true, true, true, true, false]);
    expect(zajmijMiejsce(stan, "5.6.7.8", start)).toBe(true);
    expect(zajmijMiejsce(stan, "1.2.3.4", start + 10 * 60 * 1000 + 10)).toBe(true);
  });
});

describe("linia o autoodpowiedzi w mailu do Bartka", () => {
  const z = zgloszenie();
  const d = zdecyduj(z.odpowiedzi);
  it.each([
    ["przyjete", "Autoodpowiedź: przyjęta przez agenta (wynik wysyłki w alercie na Telegramie)"],
    ["duplikat", "Autoodpowiedź: agent już miał to zgłoszenie (wynik w alercie na Telegramie)"],
    ["blad", "Autoodpowiedź: NIE WYSZŁA, odpisz ręcznie"],
    ["pominiete", "Autoodpowiedź: wyłączona"],
    ["wstrzymana_bot", "Autoodpowiedź: WSTRZYMANA, ochrona przed botami nie potwierdziła człowieka; jeśli to człowiek, odpisz ręcznie"],
    ["wstrzymana_blad_ochrony", "Autoodpowiedź: WSTRZYMANA, ochrona przed botami nie odpowiedziała (błąd albo limit czasu); odpisz ręcznie, a jeśli to się powtarza, ochrona nie działa"],
    ["wstrzymana_bez_ochrony", "Autoodpowiedź: WSTRZYMANA, przeglądarka nie przeszła ochrony przed botami (adblock, błąd skryptu albo bot); jeśli to człowiek, odpisz ręcznie, a przy serii takich zgłoszeń ochrona nie działa"],
  ] as const)("stan %s", (autoodpowiedz, linia) => {
    expect(zbudujMail(z, d, "s", IDENTYFIKATORY, { ...BEZ_CRM, autoodpowiedz }).tekst).toContain(linia);
  });

  it("bez stanu nie dopisuje żadnej linii", () => {
    expect(zbudujMail(z, d, "s", IDENTYFIKATORY, BEZ_CRM).tekst).not.toContain("Autoodpowiedź");
  });
});

describe("otwarta sprawa klienta", () => {
  const JEGO = { id: "s1", contactId: "k1", tytul: "Chatbot" };
  const KOLEGI = { id: "s2", contactId: "k2", tytul: "Automatyzacja faktur" };

  it("szansa tej samej osoby wygrywa z nowszą szansą kolegi z firmy, a bez własnej liczy się szansa firmy", () => {
    expect(wybierzOtwartaSprawe([KOLEGI, JEGO], "k1")).toBe(JEGO);
    expect(wybierzOtwartaSprawe([KOLEGI], "k1")).toBe(KOLEGI);
    expect(wybierzOtwartaSprawe([], "k1")).toBeNull();
  });
});
