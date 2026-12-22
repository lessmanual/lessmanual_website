import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WERSJA_FORMULARZA } from "@/content/formularz";
import { KONTAKT_PRZYKLADOWY, odpowiedz, odpowiedziPodstawowe } from "@/lib/lead/przyklady";

vi.mock("server-only", () => ({}));
vi.mock("./botid", () => ({ sprawdzBotId: async () => "czlowiek" }));

const { POST } = await import("./route");
const { POST: POST_TERMIN } = await import("./termin/route");

// Klient z wyceną wypełnia formularz (przypadek z 22.12.2026): żadnej drugiej szansy, zgłoszenie przy istniejącej.
const KONTAKT = "11111111-1111-4111-8111-111111111111";
const FIRMA = "22222222-2222-4222-8222-222222222222";
const SZANSA = "33333333-3333-4333-8333-333333333333";
const NOWA_SZANSA = "44444444-4444-4444-8444-444444444444";
const ZGLOSZENIE = "55555555-5555-4555-8555-555555555555";

type Wywolanie = { metoda: string; url: URL; cialo: Record<string, unknown> };
type Awaria = "agent" | "poczta" | "kontakt" | "zgloszenie" | "termin" | "termin_bez_wiersza";
type Crm = { kontakt: boolean; szanse: readonly object[] | "blad"; awaria?: Awaria; telefon?: string | null };

let wywolania: Wywolanie[];
let nrKlienta = 0;

function przekroczonyCzas(): never {
  throw new DOMException("limit czasu", "TimeoutError");
}

function podstawSiec(crm: Crm): void {
  vi.stubGlobal("fetch", async (adres: string, opcje: RequestInit = {}) => {
    const url = new URL(adres);
    const metoda = opcje.method ?? "GET";
    const cialo: unknown = typeof opcje.body === "string" ? JSON.parse(opcje.body) : {};
    wywolania.push({ metoda, url, cialo: Object.fromEntries(Object.entries(Object(cialo))) });
    if (url.host === "agent.test") return crm.awaria === "agent" ? przekroczonyCzas() : Response.json({ ok: true }, { status: 202 });
    if (url.host === "api.resend.com") return crm.awaria === "poczta" ? przekroczonyCzas() : Response.json({ id: "mail-1" });
    const tabela = url.pathname.split("/").at(-1);
    if (metoda === "PATCH") {
      if (crm.awaria === "termin") return new Response("", { status: 500 });
      return Response.json(crm.awaria === "termin_bez_wiersza" ? [] : [{ id: "x" }]);
    }
    if (metoda === "POST") {
      if (crm.awaria === "zgloszenie" && tabela === "crm_interactions") return new Response("", { status: 500 });
      const id = tabela === "crm_deals" ? NOWA_SZANSA : tabela === "crm_interactions" ? ZGLOSZENIE : KONTAKT;
      return Response.json([{ id }], { status: 201 });
    }
    if (tabela === "crm_contacts") {
      if (crm.awaria === "kontakt") return przekroczonyCzas();
      const telefon = crm.telefon === undefined ? "+48 600 000 000" : crm.telefon;
      const wiersz = { id: KONTAKT, company_id: FIRMA, email: KONTAKT_PRZYKLADOWY.email.toLowerCase(), phone: telefon };
      return Response.json(crm.kontakt ? [wiersz] : []);
    }
    return crm.szanse === "blad" ? new Response("", { status: 500 }) : Response.json(crm.szanse);
  });
}

function zadanie(sciezka: string, cialo: object): Request {
  nrKlienta += 1;
  return new Request(`https://lessmanual.test${sciezka}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${nrKlienta}` },
    body: JSON.stringify(cialo),
  });
}

async function wyslijFormularz(telefon = "", status = 200): Promise<Record<string, unknown>> {
  const odpowiedzApi = await POST(
    zadanie("/api/formularz", {
      rodzaj: "zgloszenie",
      wersja: WERSJA_FORMULARZA,
      odpowiedzi: odpowiedziPodstawowe({ rola: odpowiedz("zbieram_oferty"), etap: odpowiedz("porownuje_oferty") }),
      kontakt: { ...KONTAKT_PRZYKLADOWY, telefon },
      zgoda: true,
      wypelnianieMs: 60_000,
    }),
  );
  expect(odpowiedzApi.status).toBe(status);
  return odpowiedzApi.json();
}

function doTabeli(metoda: string, tabela: string): Wywolanie[] {
  return wywolania.filter((w) => w.metoda === metoda && w.url.pathname.endsWith(`/${tabela}`));
}

function zdarzenieAgenta(): Record<string, unknown> | undefined {
  return wywolania.find((w) => w.url.host === "agent.test")?.cialo;
}

beforeEach(() => {
  wywolania = [];
  vi.stubEnv("SUPABASE_URL", "https://crm.test");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "klucz-testowy");
  vi.stubEnv("LEAD_RESPONDER_URL", "https://agent.test/lead");
  vi.stubEnv("LEAD_RESPONDER_SECRET", "s".repeat(40));
  vi.stubEnv("RESEND_API_KEY", "klucz-testowy");
  vi.stubEnv("FORMULARZ_TOKEN_SECRET", "t".repeat(40));
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const OTWARTA = [{ id: SZANSA, contact_id: KONTAKT, title: "Chatbot, przychodnia" }];

function mailDoBartka(): Record<string, unknown> | undefined {
  return wywolania.find((w) => w.url.host === "api.resend.com")?.cialo;
}

async function zapiszTermin(rezerwacja: unknown): Promise<number> {
  const termin = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
  return (await POST_TERMIN(zadanie("/api/formularz/termin", { rezerwacja, termin }))).status;
}

describe("klient z otwartą sprawą", () => {


  it("dopisuje zgłoszenie do istniejącej szansy, bez drugiej szansy, firmy i kontaktu", async () => {
    podstawSiec({ kontakt: true, szanse: OTWARTA });
    await wyslijFormularz();
    expect(doTabeli("POST", "crm_deals")).toHaveLength(0);
    expect(doTabeli("POST", "crm_companies")).toHaveLength(0);
    expect(doTabeli("POST", "crm_interactions")[0]?.cialo.deal_id).toBe(SZANSA);
  });

  it("agent dostaje unikalne id zgłoszenia i znacznik otwartej sprawy, a Bartek pilny mail", async () => {
    podstawSiec({ kontakt: true, szanse: OTWARTA });
    await wyslijFormularz();
    // Id szansy powtarzałoby się przy każdym zgłoszeniu tego klienta, a agent odrzuciłby je jako duplikat.
    expect(zdarzenieAgenta()?.id_zdarzenia).toBe(ZGLOSZENIE);
    expect(zdarzenieAgenta()?.crm).toMatchObject({ deal_id: SZANSA, otwarta_sprawa: true, telefon_w_crm: true });
    const mail = mailDoBartka();
    expect(mail?.subject).toBe("[PILNE, KLIENT] Kowalski Logistyka, otwarta sprawa: Chatbot, przychodnia");
  });

  it("termin z kalendarza trafia do zgłoszenia, nie do prowadzonej szansy", async () => {
    podstawSiec({ kontakt: true, szanse: OTWARTA });
    const { rezerwacja } = await wyslijFormularz();
    const termin = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const wynik = await POST_TERMIN(zadanie("/api/formularz/termin", { rezerwacja, termin }));
    expect(await wynik.json()).toEqual({ ok: true });
    expect(doTabeli("PATCH", "crm_deals")).toHaveLength(0);
    const zmiana = doTabeli("PATCH", "crm_interactions").at(-1);
    expect(zmiana?.url.searchParams.get("id")).toBe(`eq.${ZGLOSZENIE}`);
    expect(zmiana?.cialo.follow_up_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("odpowiedź strony ma ten sam kształt co dla nowej osoby, więc nie zdradza, kto jest klientem", async () => {
    podstawSiec({ kontakt: true, szanse: OTWARTA });
    const klient = await wyslijFormularz();
    podstawSiec({ kontakt: false, szanse: [] });
    const nowy = await wyslijFormularz();
    expect({ ...klient, rezerwacja: String(klient.rezerwacja).length }).toEqual({
      ...nowy,
      rezerwacja: String(nowy.rezerwacja).length,
    });
  });
});

describe("zwykłe zgłoszenie", () => {
  it.each([
    ["nowa osoba", { kontakt: false, szanse: [] }],
    ["znana osoba bez otwartej sprawy", { kontakt: true, szanse: [] }],
    // Awaria odczytu szans nie może zgubić zgłoszenia.
    ["awaria odczytu szans", { kontakt: true, szanse: "blad" }],
  ] satisfies [string, Crm][])("%s: nowa szansa i zwykłe zdarzenie", async (_nazwa, crm) => {
    podstawSiec(crm);
    await wyslijFormularz();
    expect(doTabeli("POST", "crm_deals")).toHaveLength(1);
    expect(zdarzenieAgenta()?.id_zdarzenia).toBe(NOWA_SZANSA);
    expect(zdarzenieAgenta()?.crm).toMatchObject({ otwarta_sprawa: false });
  });
});

describe("numer telefonu klienta z otwartą sprawą", () => {
  // Obcy może wpisać adres klienta i własny numer; Bartek nie może wziąć go za numer klienta.
  it.each([
    ["inny niż w CRM", "700 700 700", undefined, "Dzwoń na numer z CRM: +48 600 000 000. UWAGA: numer z formularza (700 700 700) jest niepotwierdzony"],
    ["brak numeru w CRM", "700 700 700", null, "Numeru nie ma w CRM. UWAGA: numer z formularza (700 700 700) jest niepotwierdzony"],
  ])("%s: mail do Bartka ostrzega", async (_nazwa, podany, telefon, oczekiwane) => {
    podstawSiec({ kontakt: true, szanse: OTWARTA, telefon });
    await wyslijFormularz(podany);
    expect(mailDoBartka()?.text).toContain(oczekiwane);
  });

  it("ten sam numer w innym zapisie nie wywołuje ostrzeżenia", async () => {
    podstawSiec({ kontakt: true, szanse: OTWARTA });
    await wyslijFormularz("600-000-000");
    expect(mailDoBartka()?.text).toContain("Dzwoń na numer z CRM: +48 600 000 000.");
    expect(mailDoBartka()?.text).not.toContain("UWAGA");
  });
});

describe("awaria nie gubi zgłoszenia klienta", () => {
  it("agent nie odpowiada: wpis przy szansie zostaje, a mail każe odpisać ręcznie", async () => {
    podstawSiec({ kontakt: true, szanse: OTWARTA, awaria: "agent" });
    await wyslijFormularz();
    expect(doTabeli("POST", "crm_interactions")[0]?.cialo.deal_id).toBe(SZANSA);
    expect(mailDoBartka()?.text).toContain("NIE WYSZŁA, odpisz ręcznie");
  });

  it("poczta nie działa: wpis w CRM i zdarzenie dla agenta zostają", async () => {
    podstawSiec({ kontakt: true, szanse: OTWARTA, awaria: "poczta" });
    await wyslijFormularz();
    expect(doTabeli("POST", "crm_interactions")).toHaveLength(1);
    expect(zdarzenieAgenta()?.crm).toMatchObject({ otwarta_sprawa: true });
  });

  it.each(["kontakt", "zgloszenie"] as const)("CRM pada (%s): mail do Bartka idzie mimo braku zapisu", async (awaria) => {
    podstawSiec({ kontakt: true, szanse: OTWARTA, awaria });
    await wyslijFormularz("", 502);
    expect(mailDoBartka()?.subject).toMatch(/^\[BRAK ZAPISU W CRM\]/);
  });

  it.each([
    ["termin", 502],
    ["termin_bez_wiersza", 404],
  ] as const)("nieudany zapis terminu (%s) nie udaje sukcesu", async (awaria, status) => {
    podstawSiec({ kontakt: true, szanse: OTWARTA, awaria });
    const { rezerwacja } = await wyslijFormularz();
    expect(await zapiszTermin(rezerwacja)).toBe(status);
  });
});
