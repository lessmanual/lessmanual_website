import { describe, expect, it } from "vitest";
import { KALENDARZ_BAZA, PYTANIA, WERSJA_FORMULARZA, zdecyduj, type Decyzja } from "@/content/formularz";
import { NIEZNANY_KONTAKT, podpisz, wstrzymanieAutoodpowiedzi, zbudujZdarzenie, MAKS_ROZMIAR_CIALA_B, type ZdarzenieLeada } from "./autoodpowiedz";
import { KONTAKT_PRZYKLADOWY, odpowiedz, odpowiedziPodstawowe } from "./przyklady";
import { LIMITY, parsujZgloszenie } from "./parsuj";
import type { IdentyfikatoryCrm } from "./podsumowanie";
import type { OdpowiedziZgloszenia, Zgloszenie, ZgloszeniePelne } from "./typy";

const TERAZ = "2026-12-10T10:00:00.000Z";
const CRM = { companyId: "f1", contactId: "k1", dealId: "d1", interactionId: "i1" } as const;

function pelne(odpowiedzi: OdpowiedziZgloszenia, zmiany: Partial<ZgloszeniePelne> = {}): ZgloszeniePelne {
  const wynik = parsujZgloszenie({
    rodzaj: "zgloszenie",
    wersja: WERSJA_FORMULARZA,
    zgoda: true,
    odpowiedzi,
    kontakt: { ...KONTAKT_PRZYKLADOWY },
  });
  if (!wynik.ok || wynik.wartosc.rodzaj !== "zgloszenie") {
    throw new Error("Przykładowe zgłoszenie powinno być poprawne");
  }
  return { ...wynik.wartosc, ...zmiany };
}

function odsiewZ(odpowiedzi: OdpowiedziZgloszenia): Zgloszenie {
  return { rodzaj: "odsiew", wersja: WERSJA_FORMULARZA, email: "ola@firma.pl", zgodaMarketing: false, kanal: null, stronaWejscia: null, odpowiedzi };
}

function zdarzenie(
  zgloszenie: Zgloszenie,
  decyzja: Decyzja = zdecyduj(zgloszenie.odpowiedzi),
  crm: IdentyfikatoryCrm | null = CRM,
): ZdarzenieLeada {
  return zbudujZdarzenie(zgloszenie, decyzja, crm, NIEZNANY_KONTAKT, "d1", TERAZ, "preview");
}

describe("podpis HMAC", () => {
  it("zgadza się z wektorem wspólnym z Pythonem (AWS)", () => {
    expect(podpisz("test-sekret", "1700000000", '{"a":1}')).toBe(
      "v1=41f48a13ba0d904c5989a65cd20d8ce72dcef3da0dd4b077d6f5133a279f5dc9",
    );
  });
});

describe("zdarzenie lead-responder/1", () => {
  it("trasa A z priorytetem: etykiety odpowiedzi, decyzja, kalendarz priorytetowy bez parametrów, CRM", () => {
    const z = pelne(odpowiedziPodstawowe({ termin: odpowiedz("w_tym_miesiacu") }), { kanal: "linkedin", zgodaMarketing: true });
    const d = zdecyduj(z.odpowiedzi);
    expect(d.trasa).toBe("A");
    const zd = zdarzenie(z, d);
    expect(zd.wersja_zdarzenia).toBe("lead-responder/1");
    expect(zd.id_zdarzenia).toBe("d1");
    expect(zd.srodowisko).toBe("preview");
    expect(zd.formularz).toEqual({ wersja: WERSJA_FORMULARZA, rodzaj: "zgloszenie" });
    expect(zd.kontakt).toEqual({
      imie: "Jan Kowalski",
      firma: "Kowalski Logistyka",
      strona: "https://kowalski-logistyka.pl",
      email: "jan@kowalski-logistyka.pl",
      telefon: null,
    });
    expect(zd.decyzja).toEqual({ trasa: "A", znaczniki: ["priorytet"], decydent: true, poziom: "zdecydowany", punkty: 100, reguly: [] });
    expect(zd.kalendarz).toEqual({ url: `${KALENDARZ_BAZA}/45min-priorytet`, opis: "Rozmowa z Bartkiem, 45 minut" });
    expect(zd.crm).toEqual({ company_id: "f1", contact_id: "k1", deal_id: "d1", interaction_id: "i1", kontakt_juz_w_crm: false, otwarta_sprawa: false, telefon_w_crm: false });
    expect(zd.kanal).toBe("linkedin");
    expect(zd.zgoda_marketing).toBe(true);
    const bol = zd.odpowiedzi.find((p) => p.pytanie_id === "bol");
    expect(bol?.pytanie).toBe(PYTANIA.find((p) => p.id === "bol")?.tekst);
    expect(bol?.odpowiedzi.map((o) => o.id)).toEqual(["dokumenty", "zamowienia"]);
    expect(bol?.odpowiedzi[0]).toEqual({ id: "dokumenty", etykieta: "Przepisywanie dokumentów i faktur", tekst_wlasny: null });
    const opisKlienta = zd.odpowiedzi.find((p) => p.pytanie_id === "opis");
    expect(opisKlienta?.odpowiedzi[0]?.tekst_wlasny).toContain("Subiektu");
  });

  it("tekst własny z pola „inne” trafia do odpowiedzi", () => {
    const z = pelne(odpowiedziPodstawowe({ bol: { ids: ["inne"], teksty: { inne: "Obsługa reklamacji" } } }));
    const bol = zdarzenie(z).odpowiedzi.find((p) => p.pytanie_id === "bol");
    expect(bol?.odpowiedzi[0]?.tekst_wlasny).toBe("Obsługa reklamacji");
  });

  it("duża firma: bez kalendarza", () => {
    const z = pelne(odpowiedziPodstawowe({ wielkosc: odpowiedz("os_250_plus") }));
    const zd = zdarzenie(z);
    expect(zd.decyzja.trasa).toBe("duza_firma");
    expect(zd.decyzja.punkty).toBeNull();
    expect(zd.kalendarz).toBeNull();
  });

  it("odsiew: tylko e-mail w kontakcie i brak kalendarza", () => {
    const z = odsiewZ(odpowiedziPodstawowe({ wielkosc: odpowiedz("os_1_9"), budzet: odpowiedz("do_7k") }));
    const zd = zdarzenie(z);
    expect(zd.decyzja.trasa).toBe("odsiew");
    expect(zd.formularz.rodzaj).toBe("odsiew");
    expect(zd.kontakt).toEqual({ imie: null, firma: null, strona: null, email: "ola@firma.pl", telefon: null });
    expect(zd.kalendarz).toBeNull();
  });

  it("wczesnie przy rodzaju odsiew (przykłady zamiast Mapy): bez kalendarza", () => {
    const z = odsiewZ(odpowiedziPodstawowe({ budzet: odpowiedz("do_7k") }));
    const d = zdecyduj(z.odpowiedzi);
    expect(d.trasa).toBe("wczesnie");
    expect(zdarzenie(z, d).kalendarz).toBeNull();
  });

  it("wczesnie przy pełnym zgłoszeniu: kalendarz Mapy AI firmy", () => {
    const z = pelne(odpowiedziPodstawowe({ budzet: odpowiedz("do_7k") }));
    const d = zdecyduj(z.odpowiedzi);
    expect(d.trasa).toBe("wczesnie");
    expect(zdarzenie(z, d).kalendarz).toEqual({ url: `${KALENDARZ_BAZA}/mapa-ai-30min`, opis: "Rozmowa o Mapie AI firmy, 30 minut" });
  });

  it("zapis CRM nie powiódł się: crm = null", () => {
    expect(zdarzenie(pelne(odppodst()), undefined, null).crm).toBeNull();
  });

  it("adres kalendarza nie zawiera danych osobowych ani parametrów", () => {
    const z = pelne(odppodst());
    const url = zdarzenie(z).kalendarz?.url ?? "";
    expect(url).not.toContain("?");
    expect(url).not.toContain("@");
    expect(url.toLowerCase()).not.toContain("kowalski");
    expect(url.startsWith(KALENDARZ_BAZA)).toBe(true);
  });

  it("ciało przy maksymalnych polach mieści się w 16 KB", () => {
    const dlugi = (n: number): string => "ł".repeat(n);
    const odpowiedzi: Record<string, { ids: string[]; teksty: Record<string, string> }> = {};
    for (const pytanie of PYTANIA) {
      if (pytanie.typ === "tekst") {
        odpowiedzi[pytanie.id] = { ids: ["opis"], teksty: { opis: dlugi(pytanie.opis?.maks ?? 600) } };
      } else {
        const ids = pytanie.typ === "multi" ? pytanie.odpowiedzi.map((o) => o.id) : pytanie.odpowiedzi.slice(0, 1).map((o) => o.id);
        odpowiedzi[pytanie.id] = {
          ids,
          teksty: Object.fromEntries(pytanie.odpowiedzi.filter((o) => o.pole !== undefined && ids.includes(o.id)).map((o) => [o.id, dlugi(LIMITY.tekstPola)])),
        };
      }
    }
    const z = pelne(odppodst(), {
      odpowiedzi,
      kontakt: { imie: dlugi(LIMITY.imie), firma: dlugi(LIMITY.firma), strona: `https://${"a".repeat(180)}.pl`, email: `${"a".repeat(240)}@b.pl`, telefon: "+48123456789", skad: "" },
      kanal: dlugi(LIMITY.zrodlo),
    });
    const cialo = JSON.stringify(zdarzenie(z));
    expect(Buffer.byteLength(cialo, "utf8")).toBeLessThan(MAKS_ROZMIAR_CIALA_B);
  });
});

function odppodst(): OdpowiedziZgloszenia {
  return odpowiedziPodstawowe();
}

// Ochrona przed botami (root 10.12): formularz pozwala wpisać cudzy adres, a agent wysyła na niego mail z kontakt@.
// Zgłoszenie zawsze trafia do CRM i do Bartka; BotID decyduje tylko o tym, czy agent może napisać do wpisanego adresu.
// Bot i błąd ochrony dają różne stany, bo w mailu do Bartka znaczą co innego: bot = nic do zrobienia,
// błąd = ochrona nie działa (np. brak OIDC na Vercelu) i autoodpowiedź po cichu przestała wychodzić wszystkim.
describe("autoodpowiedź tylko po potwierdzeniu człowieka", () => {
  it.each([
    ["czlowiek", null],
    ["bot", "wstrzymana_bot"],
    ["blad", "wstrzymana_blad_ochrony"],
    ["bez_ochrony", "wstrzymana_bez_ochrony"],
  ] as const)("BotID %s -> wstrzymanie %s", (wynik, wstrzymanie) => {
    expect(wstrzymanieAutoodpowiedzi(wynik)).toBe(wstrzymanie);
  });
});
