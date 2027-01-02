import { expect, test, type Page } from "@playwright/test";
import {
  DROGI,
  EKRAN_DUZA_FIRMA,
  PO_WYSLANIU,
  EKRAN_PROBA_NIEUDANA,
  EKRAN_WCZESNIE,
  KALENDARZ_ZGODA,
  KONTAKT,
  KONTAKT_DUZA_FIRMA,
  PRZYKLADY_WCZESNIE,
  PYTANIA,
  NIE_TERAZ,
  START,
  WERSJA_FORMULARZA,
} from "../../../content/formularz";
import { HOME_V4 } from "../../../content/home-v4";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";

const KROK = '[data-qa="krok-formularza"]';
const DYMEK = '#formularz p[aria-live="polite"]';
const LICZBA_PYTAN = PYTANIA.length;

type Profil = Readonly<Record<string, string>>;

const OPIS_PELNY = "Zamówienia przychodzą mailem i SMS-em, dwie osoby przepisują je do Subiektu, około 3 godzin dziennie.";

// Profile z R1 (sekcja 3) jako id odpowiedzi; etykiety bierzemy z konfiguracji, żeby test nie dublował treści pytań.
const ZDECYDOWANY: Profil = {
  bol: "dokumenty",
  rola: "wlasciciel",
  wielkosc: "os_31_100",
  etap: "rozmowa_i_zakres",
  budzet: "15_30k",
  termin: "3_miesiace",
};
const PROBA_NIEUDANA: Profil = { ...ZDECYDOWANY, etap: "proba_nieudana" };
const WCZESNIE: Profil = {
  bol: "dokumenty",
  rola: "dyrektor",
  wielkosc: "os_10_30",
  etap: "nie_wiem_od_czego",
  budzet: "nie_wiem",
  termin: "pol_roku",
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

type Zgloszenie = {
  wersja: string;
  odpowiedzi: Record<string, { ids: string[] }>;
  zrodlo?: {
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
    referrer: string | null;
    strona_wejscia: string | null;
  };
};

function jestZgloszeniem(x: unknown): x is Zgloszenie {
  if (typeof x !== "object" || x === null) return false;
  return "wersja" in x && typeof x.wersja === "string" && "odpowiedzi" in x && typeof x.odpowiedzi === "object";
}

function etykieta(pytanieId: string, odpowiedzId: string): string {
  const odpowiedz = PYTANIA.find((p) => p.id === pytanieId)?.odpowiedzi.find((o) => o.id === odpowiedzId);
  if (odpowiedz === undefined) throw new Error(`Brak odpowiedzi ${pytanieId}/${odpowiedzId}`);
  return odpowiedz.etykieta;
}

// Etykiety na stronie mają twarde spacje po jednoliterowych spójnikach (twardeSpacje), a konfiguracja zwykłe:
// spacja we wzorcu to dowolny biały znak, który w JS obejmuje też U+00A0.
function dokladnie(tekst: string): RegExp {
  return new RegExp(`^\\s*${tekst.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s")}\\s*$`);
}

// Decyzja o cookies zapisana przed załadowaniem: baner zgody nie przykrywa przycisków pod obciążeniem całego zestawu.
// Pierwsza decyzja w teście wygrywa (skrypt działa przy każdej nawigacji, a nie nadpisuje zapisanej), żeby test
// ze zgodą analityczną nie tracił jej po `doPierwszegoPytania`.
async function zDecyzjaOCookies(page: Page, analityczne = false) {
  await page.addInitScript(
    ({ klucz, wersja, analityczne }) => {
      if (window.localStorage.getItem(klucz) !== null) return;
      window.localStorage.setItem(
        klucz,
        JSON.stringify({ wersja, czas: new Date().toISOString(), analityczne, kalendarz: false }),
      );
    },
    { klucz: KLUCZ_ZGODY_COOKIES, wersja: WERSJA_ZGODY_COOKIES, analityczne },
  );
}

// Zapisu do CRM nie ma: żądanie przechwytujemy i zwracamy odpowiedź jak z serwera; Cal.com też nie ładuje się naprawdę.
// `autoodpowiedz` odtwarza pole z route.ts: „przyjeta” = agent przyjął zgłoszenie; brak pola = stara wersja, droga zapasowa albo wstrzymanie.
async function podstawSerwer(page: Page, trasa: string, autoodpowiedz?: "przyjeta"): Promise<unknown[]> {
  const wyslane: unknown[] = [];
  await page.route("**/api/formularz", async (route) => {
    wyslane.push(route.request().postDataJSON());
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, route: trasa, ...(autoodpowiedz === undefined ? {} : { autoodpowiedz }) }),
    });
  });
  await page.route("https://cal.com/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "" }));
  return wyslane;
}

// Od 01.12 nie ma ekranu „Zaczynamy”: pierwsze pytanie stoi od razu (formularz ładuje się osobnym kawałkiem JS).
async function doPierwszegoPytania(page: Page, adres = "/#formularz") {
  await zDecyzjaOCookies(page);
  await page.goto(adres);
  await expect(page.locator(`${KROK}[data-krok="${PYTANIA[0]?.id}"]`)).toBeVisible({ timeout: 15000 });
}

function krok(page: Page, id: string) {
  return page.locator(`${KROK}[data-krok="${id}"]`);
}

async function wypelnijKontakt(page: Page, przycisk: string = KONTAKT.przycisk) {
  await expect(krok(page, "kontakt")).toBeVisible();
  await page.getByLabel(KONTAKT.pola.imie).fill("Test Testowy");
  await page.getByLabel(KONTAKT.pola.firma).fill("Testowa Firma");
  await page.getByLabel(KONTAKT.pola.strona).fill("testowa-firma.example");
  await page.getByLabel(KONTAKT.pola.email).fill("test@testowa-firma.example");
  await page.getByLabel(KONTAKT.zgoda).check();
  await page.getByRole("button", { name: new RegExp(przycisk) }).click();
}

// Wspólny przebieg myszą: klik w odpowiedź jednokrotną sam przechodzi dalej, „Dalej” tylko przy wyborze wielokrotnym i opisie.
async function odpowiedzNaPytania(page: Page, profil: Profil, opis = OPIS_PELNY) {
  for (const pytanie of PYTANIA) {
    // W obrębie bieżącego kroku: poprzedni krok nie może przejąć kliknięcia.
    const biezacy = krok(page, pytanie.id);
    await expect(biezacy).toBeVisible();
    if (pytanie.typ === "tekst") {
      await biezacy.getByLabel(pytanie.opis?.etykieta ?? "").fill(opis);
      await biezacy.getByRole("button", { name: /Dalej/ }).click();
      continue;
    }
    const wybor = etykieta(pytanie.id, profil[pytanie.id] ?? "");
    await biezacy.locator("label", { hasText: dokladnie(wybor) }).first().click();
    if (pytanie.typ === "multi") {
      await biezacy.getByRole("button", { name: /Dalej/ }).click();
    }
  }
}

async function przejdzDoWyniku(page: Page, profil: Profil, trasa: string, autoodpowiedz?: "przyjeta") {
  const wyslane = await podstawSerwer(page, trasa, autoodpowiedz);
  await doPierwszegoPytania(page);
  await odpowiedzNaPytania(page, profil);
  await wypelnijKontakt(page, trasa === "duza_firma" ? KONTAKT_DUZA_FIRMA.przycisk : KONTAKT.przycisk);
  return wyslane;
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`formularz ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon });

    test("opis osoby i linia pod H2 pochodzą z tekstów", async ({ page }) => {
      await page.goto("/");
      const f = HOME_V4.formularz;
      await expect(page.locator("#formularz-title")).toHaveText(f.h2);
      await expect(page.locator("#formularz")).toContainText(f.linia);
      await expect(page.locator('[data-qa="formularz-osoba"]')).toHaveText(f.opis);
      await expect(page.locator("#formularz")).not.toContainText("Dane i kod są Twoje");
    });

    // Liczba pytań na stronie musi zgadzać się z formularzem: 7 pytań, wybór terminu od razu w kalendarzu.
    test("strona obiecuje tyle pytań, ile ma formularz, i wybór terminu w kalendarzu", async ({ page }) => {
      await page.goto("/");
      expect(LICZBA_PYTAN).toBe(7);
      await expect(page.locator("#formularz")).toContainText(HOME_V4.formularz.linia);
      await expect(page.locator("#formularz")).toContainText(HOME_V4.formularz.odpowiedz);
      await expect(page.locator("#formularz")).toContainText("Rozmowę prowadzę osobiście");
      await expect(page.locator("#formularz")).not.toContainText("1 dnia roboczego");
      await expect(page.locator('[data-qa="przerwa"]')).toHaveCount(0);
    });

    test("pierwsze pytanie widać od razu, z podpowiedzią i licznikiem „Pytanie 1 z 7”", async ({ page }) => {
      await doPierwszegoPytania(page);
      await expect(page.getByRole("button", { name: /Zaczynamy/ })).toHaveCount(0);
      await expect(page.locator("#formularz")).toContainText(`Pytanie 1 z ${LICZBA_PYTAN}`);
      await expect(page.getByRole("progressbar", { name: "Postęp formularza" })).toHaveAttribute(
        "aria-valuemax",
        String(LICZBA_PYTAN),
      );
      // Jedna drobna linia pod pytaniem (bez osobnego dymka nad nim): „Możesz zaznaczyć kilka” plus wskazówka startowa.
      await expect(page.locator(DYMEK)).toHaveText("");
      await expect(krok(page, "bol").locator("legend")).toContainText(`Możesz zaznaczyć kilka. ${START.podpowiedz}`);
      // Decyzja Bartka 09.12: w formularzu nie ma postaci Bzyka ani jego powitania (Bzyk zostaje przy rzucie i w panelu).
      await expect(page.locator("#formularz")).not.toContainText("Bzyk");
      await expect(page.locator("#formularz svg[data-mood]")).toHaveCount(0);
      // Jedna kolumna równych przycisków: wszystkie odpowiedzi mają ten sam lewy brzeg i tę samą szerokość.
      const ramki = await krok(page, "bol").locator('[data-qa="odpowiedz"]').evaluateAll((el) =>
        el.map((e) => {
          const r = e.getBoundingClientRect();
          return { x: Math.round(r.x), w: Math.round(r.width) };
        }),
      );
      expect(new Set(ramki.map((r) => r.x)).size).toBe(1);
      expect(new Set(ramki.map((r) => r.w)).size).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });

    test("klik w odpowiedź jednokrotną przechodzi do następnego pytania bez „Dalej”", async ({ page }) => {
      await doPierwszegoPytania(page);
      await krok(page, "bol").locator("label", { hasText: dokladnie(etykieta("bol", "dokumenty")) }).click();
      await krok(page, "bol").getByRole("button", { name: /Dalej/ }).click();
      const rola = krok(page, "rola");
      await expect(rola).toBeVisible();
      // Przy pytaniu jednokrotnym nie ma „Dalej”, jest tylko „Wstecz”.
      await expect(rola.getByRole("button", { name: /Dalej/ })).toHaveCount(0);
      await expect(rola.getByRole("button", { name: /Wstecz/ })).toBeVisible();
      // Odpowiedź z polem do wpisania nie przechodzi sama: pojawia się pole i „Dalej”.
      await rola.locator("label", { hasText: dokladnie("Inna") }).click();
      await expect(rola.getByLabel("Jaka to rola?")).toBeVisible();
      await expect(rola.getByRole("button", { name: /Dalej/ })).toBeVisible();
      await rola.getByLabel("Jaka to rola?").fill("Kierownik zakupów");
      await rola.getByRole("button", { name: /Dalej/ }).click();
      await expect(krok(page, "wielkosc")).toBeVisible();
      await expect(page.locator("#formularz")).toContainText(`Pytanie 3 z ${LICZBA_PYTAN}`);
      // „Wstecz” wraca do roli z zapamiętanym wyborem.
      await krok(page, "wielkosc").getByRole("button", { name: /Wstecz/ }).click();
      await expect(krok(page, "rola").getByLabel("Inna")).toBeChecked();
    });

    // R1: pole „Opisz w 1-2 zdaniach” jest wymagane (min. 30 znaków) i ma przykład w polu.
    test("opis wymaga 30 znaków, a przykład stoi w polu jako podpowiedź", async ({ page }) => {
      await doPierwszegoPytania(page);
      const bez = { ...ZDECYDOWANY };
      for (const pytanie of PYTANIA.slice(0, -1)) {
        const biezacy = krok(page, pytanie.id);
        await expect(biezacy).toBeVisible();
        await biezacy.locator("label", { hasText: dokladnie(etykieta(pytanie.id, bez[pytanie.id] ?? "")) }).first().click();
        if (pytanie.typ === "multi") await biezacy.getByRole("button", { name: /Dalej/ }).click();
      }
      const opis = krok(page, "opis");
      await expect(opis).toBeVisible();
      const pole = opis.getByLabel("Jak to dziś wygląda");
      await expect(pole).toHaveAttribute("placeholder", /Subiektu/);
      await pole.fill("Za krótko");
      await opis.getByRole("button", { name: /Dalej/ }).click();
      await expect(page.locator(DYMEK)).toContainText("co najmniej 30 znaków");
      await expect(opis).toBeVisible();
      await pole.fill(OPIS_PELNY);
      await opis.getByRole("button", { name: /Dalej/ }).click();
      await expect(krok(page, "kontakt")).toBeVisible();
    });

    test("ZDECYDOWANY z drogą A: ekran rozmowy 45 minut, kalendarz, wersja i źródło w zgłoszeniu", async ({ page }) => {
      const wyslane = await podstawSerwer(page, "A");
      await doPierwszegoPytania(page, "/?utm_source=linkedin#formularz");
      await odpowiedzNaPytania(page, ZDECYDOWANY);
      await wypelnijKontakt(page);
      await expect(page.locator(KROK)).toContainText(DROGI.A.tekst);
      await expect(page.locator(KROK)).not.toContainText(EKRAN_PROBA_NIEUDANA.tekst);
      await expect(page.locator(DYMEK)).toContainText(DROGI.A.podpowiedz);
      await page.getByRole("button", { name: new RegExp(KALENDARZ_ZGODA.przycisk) }).click();
      await expect(page.locator(`${KROK} iframe`)).toHaveAttribute("src", /\/45min\?/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

      expect(wyslane).toHaveLength(1);
      const tresc = wyslane[0];
      expect(jestZgloszeniem(tresc)).toBe(true);
      if (!jestZgloszeniem(tresc)) return;
      expect(tresc.wersja).toBe(WERSJA_FORMULARZA);
      expect(Object.keys(tresc.odpowiedzi).sort()).toEqual(
        ["bol", "budzet", "etap", "opis", "rola", "termin", "wielkosc"],
      );
      expect(tresc.zrodlo?.utm_source).toBe("linkedin");
    });

    test("odpowiedź „Próbowaliśmy już z kimś i nie wyszło” daje ekran pilota z własnym tekstem i kalendarzem 30 minut", async ({
      page,
    }) => {
      const wyslane = await przejdzDoWyniku(page, PROBA_NIEUDANA, "C");
      await expect(page.locator(KROK)).toContainText(EKRAN_PROBA_NIEUDANA.tekst);
      await expect(page.locator(DYMEK)).toContainText(EKRAN_PROBA_NIEUDANA.podpowiedz);
      await page.getByRole("button", { name: new RegExp(KALENDARZ_ZGODA.przycisk) }).click();
      await expect(page.locator(`${KROK} iframe`)).toHaveAttribute("src", /\/pilot-30min\?/);
      const tresc = wyslane[0];
      expect(jestZgloszeniem(tresc) && tresc.odpowiedzi.etap?.ids).toEqual(["proba_nieudana"]);
    });

    test("WCZEŚNIE: dwa przyciski, Mapa AI otwiera dane i kalendarz 30 minut", async ({ page }) => {
      const wyslane = await podstawSerwer(page, "wczesnie");
      await doPierwszegoPytania(page);
      await odpowiedzNaPytania(page, WCZESNIE);
      await expect(krok(page, "wczesnie")).toBeVisible();
      await expect(page.locator(KROK)).toContainText(EKRAN_WCZESNIE.tekst);
      await expect(page.locator(DYMEK)).toContainText(EKRAN_WCZESNIE.podpowiedz);
      await expect(page.getByRole("button", { name: new RegExp(EKRAN_WCZESNIE.przyciskPrzyklady) })).toBeVisible();
      // Lejek wariant B (18.12): kto „się rozgląda”, ma też wejście do oceny jednej pracy ze znacznikiem miejsca.
      await expect(page.locator('[data-qa="wczesnie-ocena"]')).toHaveAttribute(
        "href",
        "https://ocena.lessmanual.ai/?z=formularz-wczesnie",
      );
      await page.getByRole("button", { name: new RegExp(EKRAN_WCZESNIE.przyciskMapa) }).click();
      // „Wstecz” z danych wraca do wyboru, nie do ostatniego pytania.
      await krok(page, "kontakt").getByRole("button", { name: /Wstecz/ }).click();
      await expect(krok(page, "wczesnie")).toBeVisible();
      await page.getByRole("button", { name: new RegExp(EKRAN_WCZESNIE.przyciskMapa) }).click();
      await wypelnijKontakt(page);
      await page.getByRole("button", { name: new RegExp(KALENDARZ_ZGODA.przycisk) }).click();
      await expect(page.locator(`${KROK} iframe`)).toHaveAttribute("src", /\/mapa-ai-30min\?/);
      expect(wyslane).toHaveLength(1);
    });

    test("WCZEŚNIE: „Najpierw wyślij mi przykłady” prosi tylko o e-mail i zgodę", async ({ page }) => {
      const wyslane = await podstawSerwer(page, "wczesnie", "przyjeta");
      await doPierwszegoPytania(page);
      await odpowiedzNaPytania(page, WCZESNIE);
      await page.getByRole("button", { name: new RegExp(EKRAN_WCZESNIE.przyciskPrzyklady) }).click();
      await expect(krok(page, "nie_teraz")).toBeVisible();
      await expect(page.locator(KROK)).toContainText(PRZYKLADY_WCZESNIE.tekst);
      await expect(page.locator(KROK)).not.toContainText(NIE_TERAZ.pomylka);
      await page.getByRole("textbox", { name: NIE_TERAZ.poleEmail }).fill("test@testowa-firma.example");
      await page.getByLabel(NIE_TERAZ.zgoda).check();
      await page.getByRole("button", { name: new RegExp(NIE_TERAZ.przycisk) }).click();
      await expect(krok(page, "odsiew_gotowe")).toBeVisible();
      await expect(page.locator(DYMEK)).toContainText(PRZYKLADY_WCZESNIE.potwierdzeniePodpowiedz.przyjeta);
      const tresc = wyslane[0];
      expect(typeof tresc === "object" && tresc !== null && "rodzaj" in tresc && tresc.rodzaj).toBe("odsiew");
    });

    test("WCZEŚNIE bez przyjęcia przez agenta (brak pola w odpowiedzi): potwierdzenie bez „kilka minut”", async ({ page }) => {
      await podstawSerwer(page, "wczesnie");
      await doPierwszegoPytania(page);
      await odpowiedzNaPytania(page, WCZESNIE);
      await page.getByRole("button", { name: new RegExp(EKRAN_WCZESNIE.przyciskPrzyklady) }).click();
      await page.getByRole("textbox", { name: NIE_TERAZ.poleEmail }).fill("test@testowa-firma.example");
      await page.getByLabel(NIE_TERAZ.zgoda).check();
      await page.getByRole("button", { name: new RegExp(NIE_TERAZ.przycisk) }).click();
      await expect(krok(page, "odsiew_gotowe")).toBeVisible();
      await expect(page.locator(DYMEK)).toContainText(PRZYKLADY_WCZESNIE.potwierdzeniePodpowiedz.brak);
      await expect(page.locator(DYMEK)).not.toContainText("kilka minut");
    });

    // P1 z QA 08.12: ekran danych mówił „potem wybierzesz termin” i miał przycisk „Wybierz termin”, a kalendarza nie ma.
    test("DUŻA FIRMA: ekran danych ma własną podpowiedź i przycisk, bez zapowiedzi terminu", async ({ page }) => {
      await podstawSerwer(page, "duza_firma");
      await doPierwszegoPytania(page);
      await odpowiedzNaPytania(page, DUZA_FIRMA);
      await expect(krok(page, "kontakt")).toBeVisible();
      await expect(page.locator(DYMEK)).toContainText(KONTAKT_DUZA_FIRMA.podpowiedz);
      await expect(page.locator(DYMEK)).not.toContainText("termin");
      await expect(page.getByRole("button", { name: KONTAKT_DUZA_FIRMA.przycisk })).toBeVisible();
      await expect(page.getByRole("button", { name: new RegExp(KONTAKT.przycisk) })).toHaveCount(0);
    });

    // P3 z QA 08.12: utm_source z pierwszego wejścia (np. /systemy) ginął po przejściu na stronę z formularzem.
    test("źródło z pierwszego wejścia na podstronie trafia do żądania formularza ze strony głównej", async ({ page }) => {
      // Zapis w karcie wymaga zgody na cookies analityczne (Polityka cookies § 4.1); skrypt GA nie ma się pobrać.
      await page.route(/googletagmanager\.com|google-analytics\.com/, (trasa) => trasa.abort());
      await zDecyzjaOCookies(page, true);
      await page.goto("/systemy?utm_source=linkedin&utm_medium=post&utm_campaign=grudzien");
      await page.waitForFunction(() => window.sessionStorage.getItem("lm_zrodlo_wejscia") !== null);
      const wyslane = await przejdzDoWyniku(page, ZDECYDOWANY, "A");
      const tresc = wyslane[0];
      expect(jestZgloszeniem(tresc) && tresc.zrodlo).toEqual({
        utm_source: "linkedin",
        utm_medium: "post",
        utm_campaign: "grudzien",
        referrer: null,
        strona_wejscia: "/systemy",
      });
    });

    // Art. 399 PKE: bez zgody analitycznej karta nic nie trzyma, a formularz zna tylko stronę, na której go wysłano.
    test("bez zgody analitycznej źródło z podstrony nie przechodzi, idzie tylko bieżąca strona", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/systemy?utm_source=linkedin&utm_medium=post&utm_campaign=grudzien");
      await expect(page.locator("h1").first()).toBeVisible();
      expect(await page.evaluate(() => window.sessionStorage.getItem("lm_zrodlo_wejscia"))).toBeNull();
      const wyslane = await przejdzDoWyniku(page, ZDECYDOWANY, "A");
      const tresc = wyslane[0];
      expect(jestZgloszeniem(tresc) && tresc.zrodlo).toEqual({
        utm_source: null,
        utm_medium: null,
        utm_campaign: null,
        referrer: null,
        strona_wejscia: "/",
      });
    });

    test("DUŻA FIRMA: dane bez kalendarza i obietnica odpowiedzi mailem w 1 dzień roboczy", async ({ page }) => {
      await przejdzDoWyniku(page, DUZA_FIRMA, "duza_firma", "przyjeta");
      await expect(krok(page, "duza_firma_gotowe")).toBeVisible();
      await expect(page.locator(KROK)).toContainText(EKRAN_DUZA_FIRMA.tekst.przyjeta);
      await expect(page.locator(DYMEK)).toContainText(EKRAN_DUZA_FIRMA.podpowiedz);
      await expect(page.locator(`${KROK} iframe`)).toHaveCount(0);
      await expect(page.getByRole("button", { name: new RegExp(KALENDARZ_ZGODA.przycisk) })).toHaveCount(0);
    });

    // Agent nie przyjął zgłoszenia (droga zapasowa, BotID, limit, błąd): odpowiedź API bez pola `autoodpowiedz`.
    test("DUŻA FIRMA bez przyjęcia przez agenta: bez „za kilka minut”, z odpowiedzią Bartka w 1 dzień roboczy", async ({ page }) => {
      await przejdzDoWyniku(page, DUZA_FIRMA, "duza_firma");
      await expect(krok(page, "duza_firma_gotowe")).toBeVisible();
      await expect(page.locator(KROK)).toContainText(EKRAN_DUZA_FIRMA.tekst.brak);
      await expect(page.locator(KROK)).not.toContainText("kilka minut");
    });

    test("droga A po przyjęciu przez agenta obiecuje mail w kilka minut", async ({ page }) => {
      await przejdzDoWyniku(page, ZDECYDOWANY, "A", "przyjeta");
      await expect(page.locator(KROK)).toContainText(PO_WYSLANIU.przyjeta);
    });

    test("droga A bez przyjęcia przez agenta (brak pola w odpowiedzi) nie obiecuje maila w kilka minut", async ({ page }) => {
      await przejdzDoWyniku(page, ZDECYDOWANY, "A");
      await expect(page.locator(KROK)).toContainText(PO_WYSLANIU.brak);
      await expect(page.locator(KROK)).not.toContainText("kilka minut");
    });

    test("SZUM: ekran „Na razie przykłady zamiast rozmowy” bez kalendarza, tylko e-mail na przykłady", async ({ page }) => {
      await podstawSerwer(page, "odsiew");
      await doPierwszegoPytania(page);
      await odpowiedzNaPytania(page, SZUM);
      await expect(krok(page, "nie_teraz")).toBeVisible();
      await expect(page.locator(KROK)).toContainText(NIE_TERAZ.tekst);
      await expect(page.locator(KROK)).toContainText(NIE_TERAZ.pomylka);
      await page.getByRole("textbox", { name: NIE_TERAZ.poleEmail }).fill("test@testowa-firma.example");
      await page.getByLabel(NIE_TERAZ.zgoda).check();
      await page.getByRole("button", { name: new RegExp(NIE_TERAZ.przycisk) }).click();
      await expect(krok(page, "odsiew_gotowe")).toBeVisible();
    });

    test("na ekranie danych „Wstecz” stoi po lewej, „Wybierz termin” po prawej", async ({ page }) => {
      await podstawSerwer(page, "A");
      await doPierwszegoPytania(page);
      await odpowiedzNaPytania(page, ZDECYDOWANY);
      await expect(krok(page, "kontakt")).toBeVisible();
      const wstecz = await krok(page, "kontakt").getByRole("button", { name: /Wstecz/ }).boundingBox();
      const dalej = await krok(page, "kontakt").getByRole("button", { name: new RegExp(KONTAKT.przycisk) }).boundingBox();
      expect(wstecz?.x ?? 999).toBeLessThan(dalej?.x ?? 0);
    });
  });
}

test.describe("formularz z klawiatury 1440", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  async function tabDo(page: Page, opis: RegExp) {
    for (let i = 0; i < 20; i += 1) {
      await page.keyboard.press("Tab");
      const tekst = await page.evaluate(() => document.activeElement?.textContent ?? "");
      if (opis.test(tekst)) return;
    }
    throw new Error(`Tab nie doszedł do ${opis}`);
  }

  // Cały formularz da się przejść klawiaturą: Spacja i Enter wybierają i przechodzą dalej, strzałki tylko przesuwają.
  test("cały formularz da się przejść klawiaturą, a nagłówek pytania nie ma widocznej ramki", async ({ page }) => {
    await podstawSerwer(page, "A");
    await doPierwszegoPytania(page);
    // Pytanie 1 (wielokrotne): Spacja zaznacza, Tab do „Dalej”, Enter.
    await krok(page, "bol").locator("input").first().focus();
    await page.keyboard.press("Space");
    await expect(krok(page, "bol").locator("input").first()).toBeChecked();
    await tabDo(page, /Dalej/);
    await page.keyboard.press("Enter");

    // Pytanie 2: fokus na nagłówku, bez widocznej ramki (uwaga Bartka 01.12).
    const naglowek = krok(page, "rola").locator("h2");
    await expect(naglowek).toBeFocused();
    const obrys = await naglowek.evaluate((el) => {
      const s = getComputedStyle(el);
      return { styl: s.outlineStyle, grubosc: s.outlineWidth };
    });
    expect(obrys.styl === "none" || obrys.grubosc === "0px").toBe(true);
    // Tab do pierwszej odpowiedzi, strzałka zaznacza drugą bez przejścia, Enter przechodzi dalej.
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(400);
    await expect(krok(page, "rola")).toBeVisible();
    await expect(krok(page, "rola").getByLabel("Wspólnik albo członek zarządu")).toBeChecked();
    await page.keyboard.press("Enter");

    // Pytania 3-6: Tab do pierwszej odpowiedzi, strzałką na właściwą, Spacja wybiera i przechodzi dalej.
    for (const [id, przesuniecie] of [
      ["wielkosc", 2],
      ["etap", 0],
      ["budzet", 2],
      ["termin", 1],
    ] as const) {
      await expect(krok(page, id).locator("h2")).toBeFocused();
      await page.keyboard.press("Tab");
      for (let i = 0; i < przesuniecie; i += 1) await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Space");
    }

    // Opis: pole tekstowe, potem „Dalej” Enterem.
    await expect(krok(page, "opis").locator("h2")).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.type(OPIS_PELNY);
    await tabDo(page, /Dalej/);
    await page.keyboard.press("Enter");

    // Dane kontaktowe: pola po kolei Tabem, zgoda Spacją, wysyłka Enterem.
    await expect(krok(page, "kontakt").locator("h2")).toBeFocused();
    for (const wartosc of ["Test Testowy", "Testowa Firma", "testowa-firma.example", "test@testowa-firma.example"]) {
      await page.keyboard.press("Tab");
      await page.keyboard.type(wartosc);
    }
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.type("Z polecenia");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await expect(page.getByLabel(KONTAKT.zgoda)).toBeChecked();
    await tabDo(page, new RegExp(KONTAKT.przycisk));
    await page.keyboard.press("Enter");
    await expect(page.locator(KROK)).toContainText(DROGI.A.tekst);
  });
});

// Przegląd 30.12: przy „ogranicz ruch” pierwszy krok na /kontakt zostawał przesunięty o 14 px (inny stan na serwerze i w przeglądarce).
test("przy ograniczonym ruchu pierwszy krok na /kontakt stoi na swoim miejscu", async ({ page }) => {
  const bledy: string[] = [];
  page.on("console", (wpis) => {
    if (wpis.type() === "error") bledy.push(wpis.text());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/kontakt");
  const krok = page.locator("#formularz form, main form").first().locator("xpath=..");
  await expect.poll(() => krok.evaluate((el) => `${getComputedStyle(el).transform} ${getComputedStyle(el).opacity}`)).toBe("none 1");
  expect(bledy.filter((b) => /hydrat/i.test(b))).toEqual([]);
});
