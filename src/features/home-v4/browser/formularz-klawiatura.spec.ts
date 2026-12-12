import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  DROGI,
  EKRAN_DUZA_FIRMA,
  KALENDARZ_ZGODA,
  KOMUNIKATY,
  KONTAKT,
  KONTAKT_DUZA_FIRMA,
  NIE_TERAZ,
  PYTANIA,
} from "../../../content/formularz";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";

// Cały formularz przechodzimy WYŁĄCZNIE klawiaturą (page.keyboard, zero click/check/fill) i sprawdzamy to, co
// dostaje czytnik ekranu: nazwy grup i opcji, etykiety pól, błędy powiązane z polem, fokus po zmianie kroku.
// VoiceOver nie jest uruchamiany (dźwięk); drzewo dostępności z Chromium to najbliższy odczyt automatyczny.

const KARTA = "#formularz-karta";
const KROK = '[data-qa="krok-formularza"]';
const KWESTIA = `${KARTA} p[aria-live="polite"]`;

type Profil = Readonly<Record<string, string>>;

const OPIS_PELNY = "Zamówienia przychodzą mailem i SMS-em, dwie osoby przepisują je do Subiektu, około 3 godzin dziennie.";
const ZDECYDOWANY: Profil = {
  bol: "dokumenty",
  rola: "wlasciciel",
  wielkosc: "os_31_100",
  etap: "rozmowa_i_zakres",
  budzet: "15_30k",
  termin: "3_miesiace",
};
const DUZA_FIRMA: Profil = { ...ZDECYDOWANY, wielkosc: "os_250_plus" };
const SZUM: Profil = {
  bol: "dokumenty",
  rola: "zbieram_oferty",
  wielkosc: "os_10_30",
  etap: "porownuje_oferty",
  budzet: "do_7k",
  termin: "rozgladam_sie",
};

function wzorzec(tekst: string): string {
  return tekst.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s");
}

// Na stronie są twarde spacje po spójnikach, w konfiguracji zwykłe; „\s” w JS obejmuje U+00A0.
function dokladnie(tekst: string): RegExp {
  return new RegExp(`^\\s*${wzorzec(tekst)}\\s*$`);
}

function poczatek(tekst: string): RegExp {
  return new RegExp(`^\\s*${wzorzec(tekst)}`);
}

async function zDecyzjaOCookies(page: Page) {
  await page.addInitScript(
    ({ klucz, wersja }) => {
      window.localStorage.setItem(
        klucz,
        JSON.stringify({ wersja, czas: new Date().toISOString(), analityczne: false, kalendarz: false }),
      );
    },
    { klucz: KLUCZ_ZGODY_COOKIES, wersja: WERSJA_ZGODY_COOKIES },
  );
}

type Serwer = { wyslane: unknown[]; bezOdpowiedziStubu: () => number };

// ZAKAZ prawdziwego API: /api/formularz zapisuje do CRM i uruchamia agenta. Każde żądanie dostaje odpowiedź z
// route.fulfill (nigdy continue), z nagłówkiem x-lm-stub; test sprawdza, że żadna odpowiedź bez niego nie wróciła.
async function podstawSerwer(page: Page, trasa: string): Promise<Serwer> {
  const wyslane: unknown[] = [];
  let bezStubu = 0;
  await page.route("**/api/formularz**", async (route) => {
    wyslane.push(route.request().postDataJSON());
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "x-lm-stub": "1" },
      body: JSON.stringify({ ok: true, route: trasa }),
    });
  });
  page.on("response", (odpowiedz) => {
    if (new URL(odpowiedz.url()).pathname.startsWith("/api/formularz") && odpowiedz.headers()["x-lm-stub"] !== "1") {
      bezStubu += 1;
    }
  });
  await page.route("https://cal.com/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "" }));
  return { wyslane, bezOdpowiedziStubu: () => bezStubu };
}

function krok(page: Page, id: string): Locator {
  return page.locator(`${KROK}[data-krok="${id}"]`);
}

type Fokus = { wKarcie: boolean; tag: string; typ: string; tekst: string; widoczny: boolean };

// Fokus jest „widoczny”, gdy element (albo etykieta opakowująca ukryte radio/checkbox) ma obrys lub cień.
async function fokus(page: Page): Promise<Fokus> {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!(el instanceof HTMLElement)) return { wKarcie: false, tag: "brak", typ: "", tekst: "", widoczny: false };
    const maObrys = (e: Element) => {
      const s = getComputedStyle(e);
      return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none";
    };
    const etykieta = el.closest("label");
    return {
      wKarcie: el.closest("#formularz-karta") !== null,
      tag: el.tagName.toLowerCase(),
      typ: el instanceof HTMLInputElement ? el.type : "",
      tekst: (el.textContent ?? "").replace(/\s+/g, " ").trim(),
      widoczny: maObrys(el) || (etykieta !== null && maObrys(etykieta)),
    };
  });
}

// Każdy klawisz: fokus nigdy nie ucieka poza kartę formularza w środku pytania.
async function klawisz(page: Page, k: string) {
  await page.keyboard.press(k);
  expect((await fokus(page)).wKarcie, `po ${k} fokus wyszedł poza formularz`).toBe(true);
}

// Tab do pierwszego elementu spełniającego warunek; po drodze każdy element z fokusem ma widoczny obrys.
async function tabDo(page: Page, warunek: (f: Fokus) => boolean, opis: string) {
  for (let i = 0; i < 25; i += 1) {
    await klawisz(page, "Tab");
    const f = await fokus(page);
    expect(f.widoczny, `fokus niewidoczny na ${f.tag}[${f.typ}] „${f.tekst}”`).toBe(true);
    if (warunek(f)) return;
  }
  throw new Error(`Tab nie doszedł do: ${opis}`);
}

const przyciskDalej = (f: Fokus) => f.tag === "button" && /Dalej/.test(f.tekst);
const przyciskWstecz = (f: Fokus) => f.tag === "button" && /Wstecz/.test(f.tekst);

async function fokusNaNaglowku(page: Page, id: string) {
  const naglowek = krok(page, id).locator("h2");
  await expect(naglowek).toBeFocused();
  // Czytnik zaczyna od pytania: nagłówek ma tekst, a krok jest ogłaszany przez przeniesienie fokusu.
  expect((await naglowek.innerText()).trim().length).toBeGreaterThan(0);
}

// Nazwa grupy = treść pytania (fieldset + legend); każda opcja ma nazwę; pole tekstowe ma etykietę.
async function sprawdzNazwyPytania(page: Page, indeks: number) {
  const pytanie = PYTANIA[indeks];
  if (pytanie === undefined) throw new Error(`Brak pytania ${indeks}`);
  const biezacy = krok(page, pytanie.id);
  // Legenda zawiera też drobną podpowiedź („Możesz zaznaczyć kilka.”), więc nazwa zaczyna się od pytania.
  await expect(biezacy.getByRole("group", { name: poczatek(pytanie.tekst) })).toHaveCount(1);
  if (pytanie.typ === "tekst") {
    await expect(biezacy.getByRole("textbox", { name: poczatek(pytanie.opis?.etykieta ?? "") })).toHaveCount(1);
    return;
  }
  const rola = pytanie.typ === "single" ? "radio" : "checkbox";
  for (const odpowiedz of pytanie.odpowiedzi) {
    await expect(
      biezacy.getByRole("group", { name: poczatek(pytanie.tekst) }).getByRole(rola, { name: dokladnie(odpowiedz.etykieta) }),
      `opcja „${odpowiedz.etykieta}” bez nazwy`,
    ).toHaveCount(1);
  }
  const snapshot = await biezacy.ariaSnapshot();
  expect(snapshot).toContain("group");
  expect(snapshot).not.toMatch(new RegExp(`- ${rola}:?\\s*$`, "m"));
}

async function wejdzKlawiatura(page: Page) {
  await zDecyzjaOCookies(page);
  await page.goto("/");
  // Formularz ładuje się osobnym kawałkiem JS: gdy pierwsze pytanie stoi w DOM, strona jest po hydratacji.
  await expect(krok(page, PYTANIA[0]?.id ?? "")).toBeAttached({ timeout: 30000 });
  // Od wejścia na stronę: Tab do pierwszego linku „do formularza” (hero), Enter, potem Tab do pierwszej odpowiedzi.
  let doFormularza = false;
  for (let i = 0; i < 40 && !doFormularza; i += 1) {
    await page.keyboard.press("Tab");
    doFormularza = await page.evaluate(() => {
      const el = document.activeElement;
      return el instanceof HTMLAnchorElement && el.hash === "#formularz" && el.offsetParent !== null;
    });
  }
  expect(doFormularza, "Tab nie doszedł do linku #formularz").toBe(true);
  expect((await fokus(page)).widoczny, "link do formularza bez widocznego fokusu").toBe(true);
  await page.keyboard.press("Enter");
  await expect(krok(page, PYTANIA[0]?.id ?? "")).toBeVisible({ timeout: 15000 });
  // Po skoku do kotwicy punkt startowy Tab leży przy formularzu: pierwszy Tab ma wejść w kartę.
  await klawisz(page, "Tab");
}

// Pytanie przechodzone samą klawiaturą; zakłada fokus na nagłówku (lub tuż przed pierwszą odpowiedzią dla pytania 1).
async function odpowiedzKlawiatura(page: Page, indeks: number, profil: Profil) {
  const pytanie = PYTANIA[indeks];
  if (pytanie === undefined) throw new Error(`Brak pytania ${indeks}`);
  if (pytanie.typ === "tekst") {
    if (indeks > 0) await klawisz(page, "Tab");
    expect((await fokus(page)).tag).toBe("textarea");
    await page.keyboard.type(OPIS_PELNY);
    await tabDo(page, przyciskDalej, "Dalej");
    await page.keyboard.press("Enter");
    return;
  }
  const cel = pytanie.odpowiedzi.findIndex((o) => o.id === profil[pytanie.id]);
  if (cel < 0) throw new Error(`Brak odpowiedzi ${pytanie.id}/${profil[pytanie.id]}`);
  if (indeks > 0) await klawisz(page, "Tab");
  const f = await fokus(page);
  expect(f.typ).toBe(pytanie.typ === "single" ? "radio" : "checkbox");
  expect(f.widoczny).toBe(true);
  if (pytanie.typ === "multi") {
    // Wybór wielokrotny: Tab przeskakuje po checkboxach, Spacja zaznacza, „Dalej” Enterem.
    for (let i = 0; i < cel; i += 1) await klawisz(page, "Tab");
    await page.keyboard.press("Space");
    await tabDo(page, przyciskDalej, "Dalej");
    await page.keyboard.press("Enter");
    return;
  }
  // Wybór jednokrotny: strzałki tylko przesuwają zaznaczenie (nie przechodzą dalej), Spacja zatwierdza.
  for (let i = 0; i < cel; i += 1) {
    await klawisz(page, "ArrowDown");
    expect((await fokus(page)).widoczny).toBe(true);
  }
  await page.keyboard.press("Space");
}

async function doKonca(page: Page, profil: Profil) {
  for (let i = 0; i < PYTANIA.length; i += 1) {
    const id = PYTANIA[i]?.id ?? "";
    await expect(krok(page, id)).toBeVisible();
    if (i > 0) await fokusNaNaglowku(page, id);
    await sprawdzNazwyPytania(page, i);
    await odpowiedzKlawiatura(page, i, profil);
  }
}

// Ekran danych: pola Tabem, błąd walidacji powiązany z polem, zgoda Spacją, wysyłka Enterem.
async function wypelnijKontaktKlawiatura(page: Page, przycisk: string = KONTAKT.przycisk) {
  await expect(krok(page, "kontakt")).toBeVisible();
  await fokusNaNaglowku(page, "kontakt");
  for (const etykieta of [KONTAKT.pola.imie, KONTAKT.pola.firma, KONTAKT.pola.strona, KONTAKT.pola.email]) {
    await expect(krok(page, "kontakt").getByRole("textbox", { name: etykieta })).toHaveCount(1);
  }
  for (const wartosc of ["Test Testowy", "Testowa Firma", "testowa-firma.example", "test@testowa-firma.example"]) {
    await klawisz(page, "Tab");
    const f = await fokus(page);
    expect(f.widoczny).toBe(true);
    await page.keyboard.type(wartosc);
  }
  await tabDo(page, (f) => f.typ === "checkbox", "zgoda");
  await expect(krok(page, "kontakt").getByRole("checkbox", { name: poczatek(KONTAKT.zgoda) })).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByLabel(KONTAKT.zgoda)).toBeChecked();
  await tabDo(page, (f) => f.tag === "button" && new RegExp(przycisk).test(f.tekst), przycisk);
  await page.keyboard.press("Enter");
}

test.describe("formularz z klawiatury i czytnik ekranu", () => {
  // (a) Od wejścia na stronę do ekranu z rozmową: 7 pytań, dane, kalendarz; żadnego klikania.
  test("a) 7 pytań od hero do ekranu rozmowy samą klawiaturą, z nazwami i fokusem na każdym kroku", async ({ page }) => {
    const serwer = await podstawSerwer(page, "A");
    await wejdzKlawiatura(page);
    await doKonca(page, ZDECYDOWANY);
    await wypelnijKontaktKlawiatura(page);
    await expect(page.locator(KROK)).toContainText(DROGI.A.tekst);
    // Zmiana kroku ogłaszana przeniesieniem fokusu na nagłówek ekranu wyniku.
    await expect(page.locator(`${KROK} h2`).first()).toBeFocused();
    // Region aria-live stoi poza wymienianym krokiem, więc czytnik słyszy kolejne podpowiedzi.
    await expect(page.locator(KWESTIA)).toHaveCount(1);
    await expect(page.locator(KWESTIA)).toContainText(DROGI.A.podpowiedz);
    // Kalendarz za zgodą: przycisk dostępny z klawiatury i ma nazwę.
    await tabDo(page, (f) => f.tag === "button" && new RegExp(KALENDARZ_ZGODA.przycisk).test(f.tekst), KALENDARZ_ZGODA.przycisk);
    await page.keyboard.press("Enter");
    await expect(page.locator(`${KROK} iframe`)).toHaveAttribute("title", KOMUNIKATY.kalendarzTytul);
    expect(serwer.wyslane).toHaveLength(1);
    expect(serwer.bezOdpowiedziStubu()).toBe(0);
  });

  test("a2) ścieżka dużej firmy kończy się ekranem bez kalendarza, z fokusem na nagłówku", async ({ page }) => {
    const serwer = await podstawSerwer(page, "duza_firma");
    await wejdzKlawiatura(page);
    await doKonca(page, DUZA_FIRMA);
    await wypelnijKontaktKlawiatura(page, KONTAKT_DUZA_FIRMA.przycisk);
    await expect(krok(page, "duza_firma_gotowe")).toBeVisible();
    await expect(krok(page, "duza_firma_gotowe").locator("h2")).toBeFocused();
    await expect(page.locator(KROK)).toContainText(EKRAN_DUZA_FIRMA.tekst.brak);
    expect(serwer.wyslane).toHaveLength(1);
    expect(serwer.bezOdpowiedziStubu()).toBe(0);
  });

  // (b) „Nie teraz”: sam e-mail, zgoda, „Wyślij mi przykłady”.
  test("b) ekran „Nie teraz”: e-mail, zgoda i „Wyślij mi przykłady” z klawiatury, błędy powiązane z polami", async ({ page }) => {
    const serwer = await podstawSerwer(page, "odsiew");
    await wejdzKlawiatura(page);
    await doKonca(page, SZUM);
    const ekran = krok(page, "nie_teraz");
    await expect(ekran).toBeVisible();
    await fokusNaNaglowku(page, "nie_teraz");
    await expect(ekran.getByRole("textbox", { name: NIE_TERAZ.poleEmail })).toHaveCount(1);
    await expect(ekran.getByRole("checkbox", { name: poczatek(NIE_TERAZ.zgoda) })).toHaveCount(1);
    await expect(ekran.getByRole("button", { name: new RegExp(NIE_TERAZ.przycisk) })).toHaveCount(1);
    // Honeypot nie jest w drzewie dostępności ani w kolejności Tab.
    await expect(ekran.getByRole("textbox", { name: /Nie wypełniaj/ })).toHaveCount(0);

    // Pusty formularz: Enter na „Wyślij” daje błędy, fokus ląduje na polu z błędem, nic nie wychodzi do API.
    await tabDo(page, (f) => f.tag === "button" && new RegExp(NIE_TERAZ.przycisk).test(f.tekst), NIE_TERAZ.przycisk);
    await page.keyboard.press("Enter");
    const email = ekran.getByRole("textbox", { name: NIE_TERAZ.poleEmail });
    await expect(email).toHaveAttribute("aria-invalid", "true");
    const opisBledu = await email.getAttribute("aria-describedby");
    expect(opisBledu, "e-mail z błędem bez aria-describedby").not.toBeNull();
    await expect(page.locator(`[id="${opisBledu}"]`)).toContainText(KOMUNIKATY.bladEmaila);
    const zgoda = ekran.getByRole("checkbox", { name: poczatek(NIE_TERAZ.zgoda) });
    await expect(zgoda).toHaveAttribute("aria-invalid", "true");
    const opisZgody = await zgoda.getAttribute("aria-describedby");
    expect(opisZgody, "zgoda z błędem bez aria-describedby").not.toBeNull();
    await expect(page.locator(`[id="${opisZgody}"]`)).toContainText(KOMUNIKATY.brakZgodyOdsiew);
    // Czytnik musi usłyszeć, że wysyłka się nie udała: fokus idzie na pierwsze pole z błędem (e-mail).
    await expect(email).toBeFocused();
    expect(serwer.wyslane).toHaveLength(0);

    // Poprawka z klawiatury: e-mail, zgoda Spacją, wysyłka Enterem.
    await page.keyboard.type("test@testowa-firma.example");
    await tabDo(page, (f) => f.typ === "checkbox", "zgoda");
    await page.keyboard.press("Space");
    await expect(zgoda).toBeChecked();
    await tabDo(page, (f) => f.tag === "button" && new RegExp(NIE_TERAZ.przycisk).test(f.tekst), NIE_TERAZ.przycisk);
    await page.keyboard.press("Enter");
    await expect(krok(page, "odsiew_gotowe")).toBeVisible();
    await expect(krok(page, "odsiew_gotowe").locator("h2")).toBeFocused();
    expect(serwer.wyslane).toHaveLength(1);
    expect(serwer.bezOdpowiedziStubu()).toBe(0);
  });

  // (b2) Fokus po błędzie na „Nie teraz” idzie po zatwierdzeniu renderu, a ogłoszenie błędu nie zależy od ruchu fokusu.
  test("b2) „Nie teraz”: pole z błędem ma aria-invalid i opis w chwili fokusu, a Enter z pola e-mail ogłasza błąd w role=alert", async ({
    page,
  }) => {
    const serwer = await podstawSerwer(page, "odsiew");
    await wejdzKlawiatura(page);
    await doKonca(page, SZUM);
    const ekran = krok(page, "nie_teraz");
    await expect(ekran).toBeVisible();
    await fokusNaNaglowku(page, "nie_teraz");
    const email = ekran.getByRole("textbox", { name: NIE_TERAZ.poleEmail });
    const alert = ekran.getByRole("alert");
    await expect(alert).toHaveCount(0);

    // Zapis stanu atrybutów w momencie, gdy e-mail dostaje fokus (focusin), czyli to, co zobaczyłby czytnik ekranu.
    await page.evaluate(() => {
      const zapis: { invalid: string | null; opis: string | null }[] = [];
      Object.assign(window, { __fokusEmaila: zapis });
      document.addEventListener("focusin", (zdarzenie) => {
        const cel = zdarzenie.target;
        if (cel instanceof HTMLInputElement && cel.type === "email") {
          zapis.push({ invalid: cel.getAttribute("aria-invalid"), opis: cel.getAttribute("aria-describedby") });
        }
      });
    });

    // Próba 1: Enter na przycisku z pustym formularzem. Fokus przechodzi na e-mail dopiero po renderze błędu.
    const odczytajZapisy = () =>
      page.evaluate(() => {
        const zapis: unknown = Reflect.get(window, "__fokusEmaila");
        return Array.isArray(zapis) ? zapis : [];
      });
    await tabDo(page, (f) => f.tag === "button" && new RegExp(NIE_TERAZ.przycisk).test(f.tekst), NIE_TERAZ.przycisk);
    // Tab przez pola przed próbą też zapisał fokus e-maila (jeszcze bez błędu); liczy się wpis dopisany po Enterze.
    const przedProba = (await odczytajZapisy()).length;
    await page.keyboard.press("Enter");
    await expect(email).toBeFocused();
    const zapisy = await odczytajZapisy();
    expect(zapisy.length, "e-mail nie dostał fokusu po próbie wysyłki").toBeGreaterThan(przedProba);
    const poProbie = zapisy[zapisy.length - 1];
    expect(poProbie).toMatchObject({ invalid: "true" });
    expect(poProbie.opis, "fokus na e-mailu bez aria-describedby").not.toBeNull();
    await expect(alert).toContainText(KOMUNIKATY.bladEmaila);

    // Próba 2: fokus już stoi w polu e-mail, Enter z pola wysyła formularz. Fokus się nie rusza, błąd ogłasza alert.
    await page.keyboard.type("zly-adres");
    await page.keyboard.press("Enter");
    await expect(email).toBeFocused();
    await expect(alert).toHaveCount(1);
    await expect(alert).toContainText(KOMUNIKATY.bladEmaila);
    await expect(alert).toContainText(KOMUNIKATY.brakZgodyOdsiew);
    expect(serwer.wyslane).toHaveLength(0);
  });

  // (c) Wstecz i walidacja pytań.
  test("c) błąd walidacji pytania jest ogłaszany i powiązany z grupą, a „Wstecz” wraca z fokusem na nagłówku", async ({
    page,
  }) => {
    const serwer = await podstawSerwer(page, "A");
    await wejdzKlawiatura(page);
    // Pytanie 1 (wielokrotne) bez zaznaczenia: Dalej z klawiatury blokuje przejście.
    await tabDo(page, przyciskDalej, "Dalej");
    await page.keyboard.press("Enter");
    const pierwsze = krok(page, PYTANIA[0]?.id ?? "");
    await expect(pierwsze).toBeVisible();
    await expect(page.locator(KWESTIA)).toHaveText(KOMUNIKATY.brakOdpowiedziMulti);
    // Fokus wraca na nagłówek pytania (czytnik czyta pytanie, potem komunikat z regionu aria-live).
    await expect(pierwsze.locator("h2")).toBeFocused();
    // Komunikat jest powiązany z grupą odpowiedzi (aria-describedby wskazuje na region z błędem).
    const grupa = pierwsze.getByRole("group", { name: poczatek(PYTANIA[0]?.tekst ?? "") });
    const opis = await grupa.getAttribute("aria-describedby");
    expect(opis, "grupa z błędem bez aria-describedby").not.toBeNull();
    await expect(page.locator(`[id="${opis}"]`)).toContainText(KOMUNIKATY.brakOdpowiedziMulti);

    // Zaznaczenie odpowiedzi kasuje błąd; dalej do pytania 2.
    await klawisz(page, "Tab");
    await page.keyboard.press("Space");
    await expect(page.locator(KWESTIA)).not.toContainText(KOMUNIKATY.brakOdpowiedziMulti);
    await expect(grupa).not.toHaveAttribute("aria-describedby", /.+/);
    await tabDo(page, przyciskDalej, "Dalej");
    await page.keyboard.press("Enter");

    // Pytanie 2 (jednokrotne) nie ma „Dalej”: tylko Wstecz. Enter na Wstecz wraca z zapamiętanym wyborem.
    const drugie = PYTANIA[1]?.id ?? "";
    await fokusNaNaglowku(page, drugie);
    await tabDo(page, przyciskWstecz, "Wstecz");
    await page.keyboard.press("Enter");
    await fokusNaNaglowku(page, PYTANIA[0]?.id ?? "");
    await expect(pierwsze.getByRole("checkbox", { name: dokladnie(PYTANIA[0]?.odpowiedzi[0]?.etykieta ?? "") })).toBeChecked();

    // Wstecz z klawiatury działa też z ekranu danych i z „Nie teraz” (inne wyjście niż pytania).
    expect(serwer.wyslane).toHaveLength(0);
  });

  test("c2) za krótki opis: komunikat w regionie aria-live, pole z aria-invalid i opisem błędu, fokus na pytaniu", async ({
    page,
  }) => {
    await podstawSerwer(page, "A");
    await wejdzKlawiatura(page);
    const opisIndeks = PYTANIA.findIndex((p) => p.typ === "tekst");
    const bezOpisu = PYTANIA.slice(0, opisIndeks);
    for (let i = 0; i < bezOpisu.length; i += 1) {
      const id = PYTANIA[i]?.id ?? "";
      if (i > 0) await fokusNaNaglowku(page, id);
      await odpowiedzKlawiatura(page, i, ZDECYDOWANY);
    }
    const opisId = PYTANIA[opisIndeks]?.id ?? "";
    await fokusNaNaglowku(page, opisId);
    await klawisz(page, "Tab");
    await page.keyboard.type("Za krótko");
    await tabDo(page, przyciskDalej, "Dalej");
    await page.keyboard.press("Enter");
    await expect(page.locator(KWESTIA)).toHaveText(KOMUNIKATY.opisZaKrotki);
    await fokusNaNaglowku(page, opisId);
    const pole = krok(page, opisId).getByRole("textbox", { name: poczatek(PYTANIA[opisIndeks]?.opis?.etykieta ?? "") });
    await expect(pole).toHaveAttribute("aria-invalid", "true");
    const opis = await pole.getAttribute("aria-describedby");
    expect(opis, "pole opisu z błędem bez aria-describedby").not.toBeNull();
    await expect(page.locator(`[id="${opis}"]`)).toContainText(KOMUNIKATY.opisZaKrotki);
  });

  test("c3) ekran danych: błędy pól powiązane z polami, a „Wstecz” działa z klawiatury", async ({ page }) => {
    const serwer = await podstawSerwer(page, "A");
    await wejdzKlawiatura(page);
    await doKonca(page, ZDECYDOWANY);
    const ekran = krok(page, "kontakt");
    await fokusNaNaglowku(page, "kontakt");
    await tabDo(page, (f) => f.tag === "button" && new RegExp(KONTAKT.przycisk).test(f.tekst), KONTAKT.przycisk);
    await page.keyboard.press("Enter");
    // Fokus na nagłówku + podpowiedź błędu w regionie aria-live; pola i zgoda mają aria-invalid z opisem.
    await expect(ekran.locator("h2")).toBeFocused();
    await expect(page.locator(KWESTIA)).toHaveText(KONTAKT.podpowiedzBlad);
    const pola = ekran.locator('input[aria-invalid="true"]');
    expect(await pola.count()).toBeGreaterThan(0);
    for (const element of await pola.all()) {
      const opis = await element.getAttribute("aria-describedby");
      expect(opis, "pole z błędem bez aria-describedby").not.toBeNull();
      expect((await page.locator(`[id="${opis}"]`).innerText()).trim().length).toBeGreaterThan(0);
    }
    await expect(ekran.getByRole("checkbox", { name: poczatek(KONTAKT.zgoda) })).toHaveAttribute("aria-invalid", "true");
    // Wstecz wraca do ostatniego pytania z zapamiętanymi odpowiedziami.
    await tabDo(page, przyciskWstecz, "Wstecz");
    await page.keyboard.press("Enter");
    await fokusNaNaglowku(page, PYTANIA[PYTANIA.length - 1]?.id ?? "");
    expect(serwer.wyslane).toHaveLength(0);
    expect(serwer.bezOdpowiedziStubu()).toBe(0);
  });
});
