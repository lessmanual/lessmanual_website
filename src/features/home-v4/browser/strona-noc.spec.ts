import { expect, test, type Page } from "@playwright/test";
import { DZIALY, HOME_V4, PODSTRONA_SYSTEMU, type DzialId } from "../../../content/home-v4";
import { NARZEDZIA } from "../../../content/narzedzia";
import { bezLamania, efektPokoju, NAPISY_NOC } from "../../../content/strona-noc";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";
import { twardeSpacje } from "../../../lib/twarde-spacje";
import { kliknijPokoj } from "./pokoj-klik";

// Strona główna „firma nocą” (wybór Bartka 30.12.2026). Pilnujemy tego, co ma działać dla odwiedzającego: klikania w
// pokoje, filmów, przykładu, opinii, narzędzi i tego, że firma z filmem mieszczą się razem na ekranie laptopa.
const OPIS = '[data-qa="panel-dzialu"]:visible';
const LAMPY = "#plan-firmy img[data-lampa]";

async function otworz(page: Page, adres = "/") {
  await page.addInitScript(
    ({ klucz, wersja }) => {
      window.localStorage.setItem(
        klucz,
        JSON.stringify({ wersja, czas: new Date().toISOString(), analityczne: false, kalendarz: false }),
      );
    },
    { klucz: KLUCZ_ZGODY_COOKIES, wersja: WERSJA_ZGODY_COOKIES },
  );
  await page.goto(adres);
  await expect(page.locator('#plan-firmy[data-gotowe="true"]')).toBeAttached();
}

async function swieca(page: Page): Promise<string[]> {
  return page.locator(`${LAMPY}[data-swieci="tak"]`).evaluateAll((els) => els.map((el) => el.getAttribute("data-lampa") ?? ""));
}

const bezPrzewijaniaWBok = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

for (const vp of [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
]) {
  test.describe(`firma nocą ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: vp.width < 800 });

    test("każdy pokój pokazuje swój system, świeci tylko on, a strona nie przewija się w bok", async ({ page }) => {
      await otworz(page);
      expect(await bezPrzewijaniaWBok(page)).toBe(true);
      for (const id of DZIALY) {
        await kliknijPokoj(page, id);
        await expect(page.locator(OPIS)).toHaveCount(1);
        await expect(page.locator(`${OPIS} h3`)).toHaveText(bezLamania(HOME_V4.dzialy.lista[id].karty[0].tytul));
        expect(await swieca(page)).toEqual([id]);
        await expect(page.locator(`[data-qa="pokoj"][data-dzial="${id}"]`)).toHaveAttribute("aria-pressed", "true");
        expect(await bezPrzewijaniaWBok(page)).toBe(true);
      }
      // Drugi klik w ten sam pokój wraca do całej firmy.
      await page.locator('[data-qa="pokoj"][data-dzial="logistyka"]').click();
      await expect(page.locator(OPIS)).toHaveCount(0);
      expect(await swieca(page)).toEqual([...DZIALY]);
    });

    test("pierwszy ekran: tytuł i przycisk rozmowy widać bez przewijania", async ({ page }) => {
      await otworz(page);
      await expect(page.locator("h1")).toHaveText(HOME_V4.hero.h1);
      await expect(page.locator("h1")).toBeInViewport();
      // Na najmniejszym telefonie (320 × 640) przycisk może wypaść tuż pod zgięciem.
      if (vp.width > 320) await expect(page.locator('[data-qa="hero-umow"]')).toBeInViewport({ ratio: 1 });
    });

    if (vp.width >= 1024) {
      test("po wyborze pokoju firma i cały film są razem na jednym ekranie, a sekcja nie zmienia wysokości", async ({ page }) => {
        await otworz(page);
        const wysokosc = () => page.locator("#systemy").evaluate((el) => el.getBoundingClientRect().height);
        const przed = await wysokosc();
        await kliknijPokoj(page, "telefony");
        expect(await wysokosc()).toBe(przed);
        await page.locator("#systemy").evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
        await expect(page.locator("#plan-firmy")).toBeInViewport({ ratio: 1 });
        await expect(page.locator(`${OPIS} video`)).toBeInViewport({ ratio: 1 });
        await expect(page.locator(`${OPIS} [data-qa="film-systemu"]`)).toBeInViewport({ ratio: 1 });
        // Film jest główną rzeczą sekcji (Bartek 30.12): zajmuje co najmniej 45% szerokości treści.
        const film = await page.locator(`${OPIS} video`).boundingBox();
        expect(film?.width ?? 0).toBeGreaterThanOrEqual(Math.min(vp.width * 0.92, 1296) * 0.45);
      });
    }
  });
}

// Bartek 30.12: w prawie kwadratowym oknie twarz zajmowała pół ekranu. Kadr ma zatwierdzone proporcje 16:10 w każdym oknie.
test.describe("proporcje pierwszego ekranu", () => {
  for (const vp of [
    { width: 768, height: 1024 },
    { width: 820, height: 1180 },
    { width: 1024, height: 1366 },
    { width: 1260, height: 1198 },
    { width: 1440, height: 900 },
    { width: 1440, height: 1200 },
    { width: 1920, height: 1400 },
  ]) {
    test(`kadr 16:10 w oknie ${vp.width} × ${vp.height}, a tytuł nie zasłania twarzy`, async ({ page }) => {
      await page.setViewportSize(vp);
      await otworz(page);
      const [ekran, zdjecie, tytul] = await Promise.all(
        ['[data-qa="hero"]', '[data-qa="hero"] > img', "h1"].map((s) => page.locator(s).boundingBox()),
      );
      if (!ekran || !zdjecie || !tytul) throw new Error("brak pierwszego ekranu");
      expect(ekran.width / ekran.height).toBeCloseTo(1.6, 1);
      // Bartek 30.12: twarz nie jest najważniejsza, ale zdjęcie ma charakter. Skala do 105% ekranu (było 118%), do prawej
      // krawędzi, a tytuł zajmuje więcej niż jedną trzecią wysokości.
      expect(zdjecie.height / ekran.height).toBeLessThanOrEqual(1.05);
      expect(Math.round(zdjecie.x + zdjecie.width)).toBe(vp.width);
      expect(tytul.height / ekran.height).toBeGreaterThan(0.34);
      // Twarz zaczyna się w około 30% szerokości zdjęcia.
      expect(tytul.x + (await page.locator("h1").evaluate((el) => {
        const zakres = document.createRange();
        zakres.selectNodeContents(el);
        return zakres.getBoundingClientRect().width;
      }))).toBeLessThan(zdjecie.x + zdjecie.width * 0.3);
    });
  }
});

test.describe("firma nocą: zachowanie", () => {
  test("pokoje zapalają się po kolei po wjechaniu na ekran, wcześniej jest ciemno", async ({ page }) => {
    await otworz(page);
    expect(await swieca(page)).toEqual([]);
    await page.locator("#plan-firmy").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => swieca(page), { timeout: 6000 }).toEqual([...DZIALY]);
  });

  test("przy ograniczonym ruchu cała firma świeci od razu", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await otworz(page);
    await page.locator("#plan-firmy").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => swieca(page), { timeout: 600 }).toEqual([...DZIALY]);
  });

  test("klawiatura: Enter na pokoju, „Następny pokój” przenosi fokus, na końcu powrót do całej firmy", async ({ page }) => {
    await otworz(page);
    const pokoj = (id: DzialId) => page.locator(`[data-qa="pokoj"][data-dzial="${id}"]`);
    await pokoj("telefony").focus();
    await page.keyboard.press("Enter");
    for (const id of DZIALY.slice(1)) {
      await page.locator(`${OPIS} [data-qa="nastepny-pokoj"]`).focus();
      await page.keyboard.press("Enter");
      await expect(page.locator(OPIS)).toHaveAttribute("data-dzial", id);
      await expect(pokoj(id)).toBeFocused();
    }
    await expect(page.locator(`${OPIS} [data-qa="nastepny-pokoj"]`)).toHaveText(NAPISY_NOC.calaFirma);
    await page.locator(`${OPIS} [data-qa="nastepny-pokoj"]`).click();
    await expect(page.locator('[data-qa="cala-firma"]')).toBeVisible();
  });

  test("zachęta „Kliknij pokój” znika po wyborze i nie zasłania klikania", async ({ page }) => {
    await otworz(page);
    const zacheta = page.locator('[data-qa="zacheta"]');
    await expect(zacheta).toContainText(NAPISY_NOC.kliknijPokoj);
    expect(await zacheta.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
    await kliknijPokoj(page, "marketing");
    await expect.poll(() => zacheta.evaluate((el) => getComputedStyle(el).opacity)).toBe("0");
  });

  test("klik w podłogę pokoju działa jak klik w etykietę", async ({ page }) => {
    await otworz(page);
    await page.locator("#plan-firmy").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.locator('[data-podloga="zamowienia"]').dispatchEvent("click");
    await expect(page.locator(OPIS)).toHaveAttribute("data-dzial", "zamowienia");
  });
});

test.describe("film w oknie", () => {
  for (const [nazwa, przycisk, plik] of [
    ["hero", '[data-qa="hero-odtworz"]', /hero-v2-1-169\.mp4$/],
    ["współpraca", '[data-qa="film-wspolpracy"]', /wspolpraca-v2-169\.mp4$/],
  ] as const) {
    test(`${nazwa}: film, napisy i transkrypcja w oknie, Escape zamyka i oddaje fokus`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await otworz(page);
      await expect(page.locator('[data-qa="kino"]:visible')).toHaveCount(0);
      await page.locator(przycisk).click();
      const okno = page.locator('[data-qa="kino"]:visible');
      await expect(okno).toHaveCount(1);
      await expect(okno.locator("video")).toHaveAttribute("src", plik);
      const napisy = await okno.locator('track[kind="captions"][srclang="pl"]').getAttribute("src");
      expect((await page.request.get(napisy ?? "/brak")).ok()).toBe(true);
      await okno.locator('[data-qa="transkrypcja"] summary').click();
      await expect(okno.locator('[data-qa="transkrypcja"] p')).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.locator('[data-qa="kino"]:visible')).toHaveCount(0);
      await expect(page.locator(przycisk)).toBeFocused();
    });
  }

  test("telefon dostaje pionowy kadr filmu z pierwszego ekranu, a okno mieści się na ekranie", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await otworz(page);
    await page.locator('[data-qa="hero-odtworz"]').click();
    const wideo = page.locator('[data-qa="kino"]:visible video');
    await expect(wideo).toHaveAttribute("src", /hero-v2-1-916\.mp4$/);
    const pudlo = await wideo.boundingBox();
    expect((pudlo?.y ?? 0) + (pudlo?.height ?? 9999)).toBeLessThanOrEqual(844);
    await expect(page.locator('[data-qa="zamknij-film"]:visible')).toBeInViewport();
  });

  test("każdy system ma swój film i warunki, które stoją pod nim", async ({ page }) => {
    await otworz(page);
    for (const id of DZIALY) {
      const karta = HOME_V4.dzialy.lista[id].karty[0];
      const opis = page.locator(`#panel-dzialu-${id}`);
      await expect(opis.locator("video")).toHaveAttribute("src", karta.film.src);
      await expect(opis.locator('[data-qa="warunki-systemu"] li')).toHaveText([...karta.warunki]);
      for (const zakaz of karta.czegoNieZrobi) await expect(opis).toContainText(zakaz);
      await expect(opis).toContainText(karta.plakietka);
      await expect(opis.locator('[data-qa="efekt-systemu"]')).toContainText(bezLamania(efektPokoju(id)));
      const link = opis.locator('[data-qa="opis-systemu"]');
      const adres = PODSTRONA_SYSTEMU[id];
      if (adres) await expect(link).toHaveAttribute("href", adres);
      else await expect(link).toHaveCount(0);
    }
    // Liczby z wdrożeń, które zniknęły razem ze starymi kartami.
    for (const liczba of ["2 906", "967", "325"]) await expect(page.locator("#systemy")).toContainText(liczba);
  });
});

test("na telefonie zdjęcie zajmuje najwyżej jedną trzecią ekranu, a tytuł jest większy od niego", async ({ page }) => {
  for (const vp of [
    { width: 360, height: 740 },
    { width: 390, height: 844 },
    { width: 430, height: 932 },
  ]) {
    await page.setViewportSize(vp);
    await otworz(page);
    const stopien = await page.locator("h1").locator("xpath=..").boundingBox();
    const tytul = await page.locator("h1").boundingBox();
    if (!stopien || !tytul) throw new Error("brak pierwszego ekranu");
    expect(stopien.y).toBeLessThanOrEqual(vp.height / 3);
    expect(tytul.height).toBeGreaterThan(130);
    await expect(page.locator('[data-qa="hero-umow"]')).toBeInViewport({ ratio: 1 });
  }
});

test.describe("film w pokoju", () => {
  for (const vp of [
    { width: 768, height: 1024 },
    { width: 820, height: 1180 },
  ]) {
    test(`tablet ${vp.width}: cały film i „Włącz dźwięk” stoją nad dolnym paskiem`, async ({ page }) => {
      await page.setViewportSize(vp);
      await otworz(page);
      await kliknijPokoj(page, "telefony");
      const dol = async () => {
        const przycisk = await page.locator(`${OPIS} [data-qa="film-systemu"]`).boundingBox();
        return przycisk ? przycisk.y + przycisk.height : Infinity;
      };
      // Dolny pasek z „Umów rozmowę” ma 73 px.
      await expect.poll(dol).toBeLessThanOrEqual(vp.height - 73);
      expect((await page.locator(`${OPIS} video`).boundingBox())?.y ?? -1).toBeGreaterThan(0);
    });
  }

  test("gdy przeglądarka odmówi odtwarzania, przycisk dalej mówi „Włącz dźwięk”", async ({ page }) => {
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("odmowa", "NotAllowedError"));
    });
    await otworz(page);
    await kliknijPokoj(page, "telefony");
    const dzwiek = page.locator(`${OPIS} [data-qa="film-systemu"]`);
    await dzwiek.click();
    await expect(dzwiek).toHaveText(NAPISY_NOC.wlaczDzwiek);
    expect(await page.locator(`${OPIS} video`).evaluate((el) => (el as HTMLVideoElement).muted)).toBe(true);
  });

  // Chromium z Playwrighta nie ma kodeka H.264, więc liczymy wywołania play i pause zamiast prawdziwego odtwarzania.
  async function podsluchaj(page: Page) {
    await page.addInitScript(() => {
      const wywolania: string[] = [];
      Reflect.set(window, "__film", wywolania);
      for (const nazwa of ["play", "pause"] as const) {
        HTMLMediaElement.prototype[nazwa] = function () {
          wywolania.push(`${nazwa} ${this.closest("article")?.id ?? "?"}`);
          return Promise.resolve();
        };
      }
    });
  }
  const wywolania = (page: Page) => page.evaluate(() => [...Reflect.get(window, "__film")] as string[]);

  test("rusza bez dźwięku po wyborze pokoju, „Włącz dźwięk” gra od początku, a zmiana pokoju go zatrzymuje", async ({ page }) => {
    await podsluchaj(page);
    await otworz(page);
    await kliknijPokoj(page, "telefony");
    expect(await wywolania(page)).toContain("play panel-dzialu-telefony");
    const wideo = page.locator(`${OPIS} video`);
    const dzwiek = page.locator(`${OPIS} [data-qa="film-systemu"]`);
    expect(await wideo.evaluate((el) => (el as HTMLVideoElement).muted)).toBe(true);
    await expect(dzwiek).toHaveText(NAPISY_NOC.wlaczDzwiek);
    await dzwiek.click();
    expect(await wideo.evaluate((el) => (el as HTMLVideoElement).muted)).toBe(false);
    await expect(dzwiek).toHaveText(NAPISY_NOC.wycisz);
    await kliknijPokoj(page, "marketing");
    expect((await wywolania(page)).slice(-2).sort()).toEqual(["pause panel-dzialu-telefony", "play panel-dzialu-marketing"]);
    // Powrót do pokoju zaczyna się bez dźwięku.
    await kliknijPokoj(page, "telefony");
    expect(await wideo.evaluate((el) => (el as HTMLVideoElement).muted)).toBe(true);
  });

  test("przy ograniczonym ruchu film czeka na kliknięcie", async ({ page }) => {
    await podsluchaj(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await otworz(page);
    await kliknijPokoj(page, "telefony");
    expect((await wywolania(page)).filter((w) => w.startsWith("play"))).toEqual([]);
    await expect(page.locator(`${OPIS} video`)).toHaveAttribute("controls", "");
  });

  test("lista obok firmy ma pięć filmów, a klik otwiera film tego pokoju", async ({ page }) => {
    await otworz(page);
    const lista = page.locator('[data-qa="film-z-listy"]');
    await expect(lista).toHaveCount(DZIALY.length);
    await lista.nth(2).press("Enter");
    // Lista znika, więc fokus nie może przepaść razem z nią.
    await expect(page.locator(`[data-qa="pokoj"][data-dzial="${DZIALY[2]}"]`)).toBeFocused();
    await expect(page.locator(OPIS)).toHaveAttribute("data-dzial", DZIALY[2]);
    await expect(page.locator(`${OPIS} video`)).toBeInViewport({ ratio: 1 });
  });
});

test.describe("osoba przy formularzu", () => {
  // Bartek 30.12: przy jego słowach ma stać jego zdjęcie, ale mniejsze niż na pierwszym ekranie.
  test("zdjęcie Bartka stoi obok jego słów i nie spycha formularza", async ({ page }) => {
    await otworz(page);
    const osoba = page.locator('[data-qa="formularz-osoba"]');
    await osoba.scrollIntoViewIfNeeded();
    const zdjecie = osoba.locator("img");
    await expect.poll(() => zdjecie.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    const z = (await zdjecie.boundingBox())!;
    expect(z.width).toBeLessThanOrEqual(216);
    expect(z.width / page.viewportSize()!.width).toBeLessThan(0.34);
    expect((await osoba.boundingBox())!.height).toBeLessThan(380);
  });
});

test.describe("narzędzia", () => {
  test("polecenia obiecane pod rolkami mają linki na stronie głównej, w menu i w stopce", async ({ page }) => {
    await otworz(page);
    const linki = page.locator('[data-qa="narzedzia"] [data-qa="narzedzie"]');
    await expect(linki).toHaveText(NARZEDZIA.lista.map((n) => twardeSpacje(n.tytul)));
    for (const n of NARZEDZIA.lista) expect((await page.request.get(n.href)).ok()).toBe(true);
    const przycisk = page.locator('[data-qa="narzedzia-wszystkie"]');
    await expect(przycisk).toHaveAttribute("href", "/narzedzia");
    // Bartek 30.12: przycisk, nie zwykły link. Stoi przed listą, więc na telefonie widać go od razu pod opisem.
    expect((await przycisk.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await przycisk.boundingBox())!.y).toBeLessThan((await linki.last().boundingBox())!.y);
    await przycisk.click();
    await expect(page).toHaveURL(/\/narzedzia$/, { timeout: 20_000 });
    await page.goBack();
    await expect(page.locator('nav[aria-label="Główna nawigacja"] a[href="/narzedzia"]')).toHaveCount(1);
    await expect(page.locator('footer a[href="/narzedzia"]')).toHaveCount(1);
  });
});

test.describe("przykład zamówienia", () => {
  test("zakładki SMS, Mail i PDF przełączają się myszą i strzałkami", async ({ page }) => {
    await otworz(page);
    const zakladki = page.locator('[data-qa="zakladka-przykladu"]');
    const [, przyklad] = HOME_V4.dzialy.lista.zamowienia.karty;
    await expect(zakladki).toHaveText(przyklad.zakladki.map((z) => z.etykieta));
    await zakladki.nth(1).click();
    await expect(page.locator("#przyklad-1-panel")).toBeVisible();
    await expect(page.locator("#przyklad-0-panel")).toBeHidden();
    await page.keyboard.press("ArrowRight");
    await expect(zakladki.nth(2)).toBeFocused();
    await expect(page.locator("#przyklad-2-panel")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(zakladki.nth(0)).toBeFocused();
    await expect(zakladki.nth(0)).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#przyklad-0-panel")).toContainText(przyklad.zakladki[0].plakietka);
  });
});

test.describe("opinie", () => {
  test("wszystkie opinie z tekstów są na stronie raz, z pełną treścią i podpisem", async ({ page }) => {
    await otworz(page);
    const tekst = await page.locator("#opinie").innerText();
    // Marcin ma swoje zdanie wyżej, przy liczbach, więc nie powtarza się w sekcji opinii.
    await expect(page.locator('[data-qa="dowod-liczby"]')).toContainText(HOME_V4.hero.opinia.tekst);
    const wSekcji = HOME_V4.opinie.karty.filter((o) => !o.podpis.startsWith(HOME_V4.hero.opinia.autor));
    await expect(page.locator('#opinie [data-qa="opinia"]')).toHaveCount(wSekcji.length);
    for (const o of wSekcji) expect(tekst).toContain(o.zrodlo === "linkedin" ? o.tlumaczenie : o.tekst);
    await page.locator('[data-qa="opinia-oryginal-przelacznik"]').click();
    await expect(page.locator('[data-qa="opinia-oryginal"]')).toBeVisible();
    await expect(page.locator('#opinie [data-qa="link-opinii"]')).toBeVisible();
  });

  // Decyzja 30.11: opinie Google z żółtymi gwiazdkami; nowa strona 30.12 je zgubiła. Referencja i LinkedIn gwiazdek nie mają.
  test("gwiazdki stoją przy każdej opinii Google i tylko przy nich", async ({ page }) => {
    await otworz(page);
    const gwiazdki = `[role="img"][aria-label="${HOME_V4.opinie.etykietaOceny}"]`;
    await expect(page.locator(`[data-qa="dowod-liczby"] ${gwiazdki}`)).toBeVisible();
    for (const opinia of await page.locator('#opinie [data-qa="opinia"]').all()) {
      const google = (await opinia.getAttribute("data-zrodlo")) === "google";
      await expect(opinia.locator(gwiazdki)).toHaveCount(google ? 1 : 0);
    }
  });
});

test.describe("pierwsza wizyta, przed decyzją o cookies", () => {
  for (const vp of [
    { width: 390, height: 664 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1280, height: 720 },
    { width: 1440, height: 900 },
  ]) {
    test(`baner zgody nie zasłania „Umów rozmowę” na ${vp.width} × ${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto("/");
      await expect(page.locator(".lm-cookie-banner")).toBeVisible();
      // Klik próbny (trial) nie przejdzie, jeśli przycisk przykrywa coś innego; przewijanie by to ukryło, więc sprawdzamy kadr.
      const przycisk = page.locator('[data-qa="hero-umow"]');
      await expect(przycisk).toBeInViewport({ ratio: 1 });
      const naWierzchu = await przycisk.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return [r.top + 3, r.bottom - 3].every((y) => el.contains(document.elementFromPoint(r.left + r.width / 2, y)));
      });
      expect(naWierzchu).toBe(true);
    });
  }
});

test.describe("okno filmu na niskim ekranie", () => {
  for (const vp of [
    { width: 1366, height: 650 },
    { width: 844, height: 390 },
  ]) {
    test(`cały film i „Zamknij film” mieszczą się na ${vp.width} × ${vp.height}, a strona pod spodem stoi`, async ({ page }) => {
      await page.setViewportSize(vp);
      await otworz(page);
      await page.locator('[data-qa="hero-odtworz"]').click();
      const okno = page.locator('[data-qa="kino"]:visible');
      await expect(okno.locator('[data-qa="zamknij-film"]')).toBeInViewport({ ratio: 1 });
      await expect(okno.locator("video")).toBeInViewport({ ratio: 1 });
      const przed = await page.evaluate(() => window.scrollY);
      await page.mouse.move(vp.width / 2, vp.height / 2);
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(300);
      expect(await page.evaluate(() => window.scrollY)).toBe(przed);
    });
  }
});

test.describe("sekcje pod firmą", () => {
  test("link do pytania pokazuje samo pytanie, a nie koniec odpowiedzi", async ({ page }) => {
    await otworz(page);
    await page.locator('[data-qa="umowa"] a[href="#pytanie-obietnica"]').click();
    await expect(page.locator("#pytanie-obietnica")).toHaveAttribute("open", "");
    await expect(page.locator("#pytanie-obietnica summary")).toBeInViewport({ ratio: 0.9 });
  });

  test("współpraca: trzy kroki z rolą klienta, podpis filmu i link „Jak pracujemy”", async ({ page }) => {
    await otworz(page);
    const w = HOME_V4.wspolpraca;
    await expect(page.locator('[data-qa="krok-wspolpracy"]')).toHaveCount(3);
    await expect(page.locator("#wspolpraca")).toContainText("Wzory dokumentów, dane przykładowe");
    await expect(page.locator('[data-qa="link-jak-pracujemy"]')).toHaveAttribute("href", w.linkJakPracujemy.href);
  });

  test("ocena pracy prowadzi do narzędzia, a serwery mają wszystkie trzy zasady", async ({ page }) => {
    await otworz(page);
    await expect(page.locator('[data-qa="karta-oceny"] a')).toHaveAttribute("href", /^https:\/\/ocena\.lessmanual\.ai\//);
    for (const zdanie of ["Centra danych w UE", "Umowa powierzenia danych", "Hasła w sejfie haseł"]) {
      await expect(page.locator("#bezpieczenstwo")).toContainText(zdanie);
    }
  });

  for (const szerokosc of [320, 390, 1024, 1440]) {
    test(`etykiety pokoi nie nachodzą na siebie i mają co najmniej 24 px na ${szerokosc}`, async ({ page }) => {
      await page.setViewportSize({ width: szerokosc, height: 900 });
      await otworz(page);
      const pudla = await page.locator('[data-qa="pokoj"]').evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { l: r.left, p: r.right, g: r.top, d: r.bottom };
        }),
      );
      expect(pudla).toHaveLength(DZIALY.length);
      pudla.forEach((a, i) => {
        expect(a.d - a.g).toBeGreaterThanOrEqual(24);
        for (const b of pudla.slice(i + 1)) expect(a.p <= b.l || b.p <= a.l || a.d <= b.g || b.d <= a.g).toBe(true);
      });
    });
  }

  test("wczytanie strony nie przesuwa układu", async ({ page }) => {
    await page.addInitScript(() => {
      Reflect.set(window, "__cls", 0);
      new PerformanceObserver((lista) => {
        for (const wpis of lista.getEntries()) {
          if (Reflect.get(wpis, "hadRecentInput")) continue;
          Reflect.set(window, "__cls", Number(Reflect.get(window, "__cls")) + Number(Reflect.get(wpis, "value")));
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "load" });
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => Number(Reflect.get(window, "__cls")))).toBeLessThan(0.05);
  });
});
