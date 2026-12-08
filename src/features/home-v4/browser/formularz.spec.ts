import { expect, test, type Page } from "@playwright/test";
import { DROGI, EKRAN_PROBA_NIEUDANA, KALENDARZ_ZGODA, KONTAKT, PYTANIA, START, WERSJA_FORMULARZA } from "../../../content/formularz";
import { HOME_V4 } from "../../../content/home-v4";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";

const KROK = '[data-qa="krok-formularza"]';
const DYMEK = '#formularz .lm-bubble[aria-live="polite"]';

// Etykiety odpowiedzi do kliknięcia w kolejności pytań; żadna nie uruchamia odsiewu ani dużej firmy.
const WYBORY: Readonly<Record<string, string>> = {
  bol: "Przepisywanie dokumentów i faktur",
  etap: "Próbowaliśmy, ale nie wyszło",
  rola: "Właściciel albo prezes",
  wielkosc: "10-30",
  budzet: "15-25 tys. zł netto",
  termin: "W ciągu 3 miesięcy",
};

type Zgloszenie = { wersja: string; odpowiedzi: Record<string, { ids: string[] }> };

function jestZgloszeniem(x: unknown): x is Zgloszenie {
  if (typeof x !== "object" || x === null) return false;
  return "wersja" in x && typeof x.wersja === "string" && "odpowiedzi" in x && typeof x.odpowiedzi === "object";
}

// Decyzja o cookies zapisana przed załadowaniem: baner zgody nie przykrywa przycisków pod obciążeniem całego zestawu.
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

// Zapisu do CRM nie ma: żądanie przechwytujemy i zwracamy odpowiedź jak z serwera; Cal.com też nie ładuje się naprawdę.
async function podstawSerwer(page: Page, trasa: "A" | "C"): Promise<unknown[]> {
  const wyslane: unknown[] = [];
  await page.route("**/api/formularz", async (route) => {
    wyslane.push(route.request().postDataJSON());
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, route: trasa }) });
  });
  await page.route("https://cal.com/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "" }));
  return wyslane;
}

// Od 01.12 nie ma ekranu „Zaczynamy”: pierwsze pytanie stoi od razu (formularz ładuje się osobnym kawałkiem JS).
async function doPierwszegoPytania(page: Page) {
  await zDecyzjaOCookies(page);
  await page.goto("/#formularz");
  await expect(page.locator(`${KROK}[data-krok="${PYTANIA[0]?.id}"]`)).toBeVisible({ timeout: 15000 });
}

function krok(page: Page, id: string) {
  return page.locator(`${KROK}[data-krok="${id}"]`);
}

async function wypelnijKontakt(page: Page) {
  await expect(krok(page, "kontakt")).toBeVisible();
  await page.getByLabel(KONTAKT.pola.imie).fill("Test Testowy");
  await page.getByLabel(KONTAKT.pola.firma).fill("Testowa Firma");
  await page.getByLabel(KONTAKT.pola.strona).fill("testowa-firma.example");
  await page.getByLabel(KONTAKT.pola.email).fill("test@testowa-firma.example");
  await page.getByLabel(KONTAKT.zgoda).check();
  await page.getByRole("button", { name: new RegExp(KONTAKT.przycisk) }).click();
}

// Wspólny przebieg myszą: klik w odpowiedź jednokrotną sam przechodzi dalej, „Dalej” tylko przy wielokrotnym wyborze.
async function przejdzDoWyniku(page: Page, etap: string, trasa: "A" | "C") {
  const wyslane = await podstawSerwer(page, trasa);
  await doPierwszegoPytania(page);
  for (const pytanie of PYTANIA) {
    // W obrębie bieżącego kroku: poprzedni krok nie może przejąć kliknięcia.
    const biezacy = krok(page, pytanie.id);
    await expect(biezacy).toBeVisible();
    const wybor = pytanie.id === "etap" ? etap : WYBORY[pytanie.id];
    await biezacy.locator("label", { hasText: new RegExp(`^\\s*${wybor}\\s*$`) }).first().click();
    if (pytanie.typ === "multi") {
      await biezacy.getByRole("button", { name: /Dalej/ }).click();
    }
  }
  await wypelnijKontakt(page);
  return wyslane;
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`formularz ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon });

    test("opis osoby, zdjęcie i linia pod H2 pochodzą z tekstów v4", async ({ page }) => {
      await page.goto("/");
      const f = HOME_V4.formularz;
      const osoba = page.locator('[data-qa="formularz-osoba"]');
      await expect(page.locator("#formularz-title")).toHaveText(f.h2);
      await expect(page.locator("#formularz")).toContainText(f.linia);
      await expect(osoba).toContainText(f.imie);
      await expect(osoba).toContainText(f.rola);
      await expect(osoba).toContainText(f.opis);
      await expect(page.locator("#formularz")).not.toContainText("Dane i kod są Twoje");
      // Zdjęcie Bartka obok imienia (uwaga Bartka 01.12): 96-112 px i po lewej od imienia.
      const zdjecie = await osoba.locator("img").boundingBox();
      const imie = await osoba.getByText(f.imie, { exact: true }).boundingBox();
      expect(zdjecie?.width ?? 0).toBeGreaterThanOrEqual(96);
      expect(zdjecie?.width ?? 999).toBeLessThanOrEqual(120);
      expect((zdjecie?.x ?? 0) + (zdjecie?.width ?? 0)).toBeLessThanOrEqual(imie?.x ?? 0);
    });

    // Uwaga Bartka 01.12: pusta karta z jednym przyciskiem „Zaczynamy” zniknęła, licznik mówi o 6 pytaniach.
    test("pierwsze pytanie widać od razu, z powitaniem Bzyka i licznikiem „Pytanie 1 z 6”", async ({ page }) => {
      await doPierwszegoPytania(page);
      expect(PYTANIA).toHaveLength(6);
      await expect(page.getByRole("button", { name: /Zaczynamy/ })).toHaveCount(0);
      await expect(page.locator("#formularz")).toContainText("Pytanie 1 z 6");
      await expect(page.getByRole("progressbar", { name: "Postęp formularza" })).toHaveAttribute("aria-valuemax", "6");
      await expect(page.locator(DYMEK)).toHaveText(new RegExp(START.bzyk));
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
      await krok(page, "bol").locator("label", { hasText: WYBORY.bol }).click();
      await krok(page, "bol").getByRole("button", { name: /Dalej/ }).click();
      const etap = krok(page, "etap");
      await expect(etap).toBeVisible();
      // Przy pytaniu jednokrotnym nie ma „Dalej”, jest tylko „Wstecz”.
      await expect(etap.getByRole("button", { name: /Dalej/ })).toHaveCount(0);
      await expect(etap.getByRole("button", { name: /Wstecz/ })).toBeVisible();
      await etap.locator("label", { hasText: "Nie wiem, od czego zacząć" }).click();
      await expect(krok(page, "rola")).toBeVisible();
      await expect(page.locator("#formularz")).toContainText("Pytanie 3 z 6");
      // Odpowiedź z polem do wpisania nie przechodzi sama: pojawia się pole i „Dalej”.
      await krok(page, "rola").locator("label", { hasText: /^\s*Inna\s*$/ }).click();
      await expect(krok(page, "rola").getByLabel("Jaka to rola?")).toBeVisible();
      await expect(krok(page, "rola").getByRole("button", { name: /Dalej/ })).toBeVisible();
      // „Wstecz” wraca do etapu z zapamiętanym wyborem.
      await krok(page, "rola").getByRole("button", { name: /Wstecz/ }).click();
      await expect(krok(page, "etap").getByLabel("Nie wiem, od czego zacząć")).toBeChecked();
    });

    test("odpowiedź „Próbowaliśmy, ale nie wyszło” daje ekran pilota z własnym tekstem, kalendarzem 30 minut i nową wersją", async ({
      page,
    }) => {
      const wyslane = await przejdzDoWyniku(page, "Próbowaliśmy, ale nie wyszło", "C");
      await expect(page.locator(KROK)).toContainText(EKRAN_PROBA_NIEUDANA.tekst);
      await expect(page.locator(DYMEK)).toContainText(EKRAN_PROBA_NIEUDANA.bzyk);
      await page.getByRole("button", { name: new RegExp(KALENDARZ_ZGODA.przycisk) }).click();
      await expect(page.locator(`${KROK} iframe`)).toHaveAttribute("src", /\/pilot-30min\?/);

      expect(wyslane).toHaveLength(1);
      const tresc = wyslane[0];
      expect(jestZgloszeniem(tresc)).toBe(true);
      if (!jestZgloszeniem(tresc)) return;
      expect(tresc.wersja).toBe("2026-12-01-szesc-pytan");
      expect(tresc.wersja).toBe(WERSJA_FORMULARZA);
      expect(tresc.odpowiedzi.etap.ids).toEqual(["proba_nieudana"]);
      // Wysyłamy tylko 6 obecnych pytań.
      expect(Object.keys(tresc.odpowiedzi).sort()).toEqual(["bol", "budzet", "etap", "rola", "termin", "wielkosc"]);
    });

    // Kontrola negatywna: sąsiednia odpowiedź nie może dostać ekranu pilota po nieudanej próbie.
    test("„Już coś wdrożyliśmy i chcemy iść dalej” zostaje przy ekranie drogi A i kalendarzu 45 minut", async ({ page }) => {
      await przejdzDoWyniku(page, "Już coś wdrożyliśmy i chcemy iść dalej", "A");
      await expect(page.locator(KROK)).toContainText(DROGI.A.tekst);
      await expect(page.locator(KROK)).not.toContainText(EKRAN_PROBA_NIEUDANA.tekst);
      await expect(page.locator(DYMEK)).toContainText(DROGI.A.bzyk);
      await page.getByRole("button", { name: new RegExp(KALENDARZ_ZGODA.przycisk) }).click();
      await expect(page.locator(`${KROK} iframe`)).toHaveAttribute("src", /\/45min\?/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });

    test("na ekranie danych „Wstecz” stoi po lewej, „Wybierz termin” po prawej", async ({ page }) => {
      await podstawSerwer(page, "A");
      await doPierwszegoPytania(page);
      for (const pytanie of PYTANIA) {
        const biezacy = krok(page, pytanie.id);
        await expect(biezacy).toBeVisible();
        await biezacy.locator("label", { hasText: new RegExp(`^\\s*${WYBORY[pytanie.id]}\\s*$`) }).first().click();
        if (pytanie.typ === "multi") await biezacy.getByRole("button", { name: /Dalej/ }).click();
      }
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
    const naglowek = krok(page, "etap").locator("h2");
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
    await expect(krok(page, "etap")).toBeVisible();
    await expect(krok(page, "etap").getByLabel("Mam listę pomysłów albo własny plan wdrożenia")).toBeChecked();
    await page.keyboard.press("Enter");

    // Pytania 3-6: Tab do pierwszej odpowiedzi, strzałką na właściwą, Spacja wybiera i przechodzi dalej.
    for (const [id, przesuniecie] of [
      ["rola", 0],
      ["wielkosc", 1],
      ["budzet", 2],
      ["termin", 1],
    ] as const) {
      await expect(krok(page, id).locator("h2")).toBeFocused();
      await page.keyboard.press("Tab");
      for (let i = 0; i < przesuniecie; i += 1) await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Space");
    }

    // Dane kontaktowe: pola po kolei Tabem, zgoda Spacją, wysyłka Enterem.
    await expect(krok(page, "kontakt").locator("h2")).toBeFocused();
    for (const wartosc of ["Test Testowy", "Testowa Firma", "testowa-firma.example", "test@testowa-firma.example"]) {
      await page.keyboard.press("Tab");
      await page.keyboard.type(wartosc);
    }
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await expect(page.getByLabel(KONTAKT.zgoda)).toBeChecked();
    await tabDo(page, new RegExp(KONTAKT.przycisk));
    await page.keyboard.press("Enter");
    await expect(page.locator(KROK)).toContainText(DROGI.A.tekst);
  });
});
