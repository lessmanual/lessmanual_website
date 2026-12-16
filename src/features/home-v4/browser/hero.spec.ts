import { expect, test } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";

const KLAWISZ = '[data-qa="hero-klawisz"]';

// Uwaga Bartka 09.12: hero było „strasznie nasrane”. Dzielimy je na trzy sekcje jedna po drugiej: hero (tekst, przycisk,
// film), pas z liczbami i „Gdzie u Ciebie ucieka najwięcej czasu?” z kaflami działów. Testy sprawdzają zachowanie:
// przycisk w pierwszym ekranie, układ dwóch kolumn od 1024, film wyśrodkowany poniżej, brak cytatu i Bzyka w hero.
const EKRANY = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
];

for (const vp of EKRANY) {
  const telefon = vp.width === 390;
  const dwieKolumny = vp.width >= 1024;
  test.describe(`hero ${vp.width}`, () => {
    test.use({ viewport: vp });

    test(`${dwieKolumny ? "dwie kolumny: tekst po lewej, film po prawej" : "tekst, potem film wyśrodkowany pod nim"}`, async ({ page }) => {
      await page.goto("/");
      const box = async (sel: string) => {
        const b = await page.locator(sel).first().boundingBox();
        if (!b) throw new Error(`brak boundingBox: ${sel}`);
        return b;
      };
      const h1 = await box("h1");
      const cta = await box('[data-qa="hero-umow"]');
      const film = await box('[data-qa="hero-film-ekran"]');
      if (dwieKolumny) {
        expect(film.x).toBeGreaterThan(h1.x + h1.width - 1);
        expect(film.width).toBeGreaterThan(360);
        // Film i tekst stoją obok siebie: środek filmu leży na wysokości tekstu.
        expect(film.y + film.height / 2).toBeGreaterThan(h1.y);
        expect(film.y + film.height / 2).toBeLessThan(cta.y + cta.height);
      } else {
        // Film pod przyciskiem, wyśrodkowany względem okna (margin-inline: auto), na tablecie nie węższy niż 400 px.
        expect(film.y).toBeGreaterThan(cta.y + cta.height - 1);
        expect(Math.abs(film.x + film.width / 2 - vp.width / 2)).toBeLessThanOrEqual(2);
        if (!telefon) expect(film.width).toBeGreaterThanOrEqual(480);
      }
    });

    // Cel audytu 09.12: na 1280 × 800 i 1440 × 900 przycisk jest w pierwszym ekranie, z powietrzem pod sobą.
    if (vp.width >= 1280) {
      test("przycisk „Umów rozmowę z Bartkiem” mieści się w pierwszym ekranie z zapasem", async ({ page }) => {
        await page.goto("/");
        const cta = await page.locator('[data-qa="hero-umow"]').boundingBox();
        if (!cta) throw new Error("brak przycisku");
        expect(cta.y + cta.height).toBeLessThanOrEqual(vp.height - 120);
      });
    }

    test("hero ma nadtytuł, H1, jedno zdanie i przycisk z dopiskiem, bez cytatu, liczb i Bzyka", async ({ page }) => {
      await page.goto("/");
      const hero = page.locator('[data-qa="hero"]');
      await expect(hero.locator("h1")).toContainText("Mniej ręcznej pracy");
      await expect(hero).toContainText(HOME_V4.hero.nadtytul);
      await expect(hero).toContainText(HOME_V4.hero.podtytul);
      // Zdanie o poprawianiu na nasz koszt wypadło z hero (zostaje we Współpracy i w pytaniach).
      await expect(hero).not.toContainText("na nasz koszt");
      await expect(hero.locator('[data-qa="hero-umow"]')).toHaveText(HOME_V4.hero.przyciskGlowny);
      await expect(hero).toContainText(HOME_V4.hero.liniaPodPrzyciskiem);
      await expect(hero.locator('[data-qa="hero-cytat"], [data-qa="hero-liczby"], [data-qa="hero-klawisz"]')).toHaveCount(0);
      await expect(hero.locator("svg.bzyk, [class*=bzyk]")).toHaveCount(0);
      // Film bez osobnego podpisu nad nim; „Co mówi lektor” zostaje pod filmem.
      await expect(page.locator('[data-qa="hero-film"] figcaption')).toHaveCount(0);
      await expect(page.locator('[data-qa="hero-film"] [data-qa="transkrypcja"]')).toBeVisible();
    });

    // Uwaga Bartka 01.12: pytanie i cytat były w wąskim szeryfie, reszta w Interze. Szeryf zostaje tylko jako akcent H1.
    test("jeden krój; szeryf tylko w akcencie H1, w miedzi", async ({ page }) => {
      await page.goto("/");
      const akcent = page.locator("h1 em");
      await expect(akcent).toHaveText(HOME_V4.hero.h1Akcent);
      expect(await akcent.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/instrument/i);
      expect(await akcent.evaluate((el) => getComputedStyle(el).color)).toBe("rgb(150, 82, 29)");
      expect(await page.locator("#gdzie-ucieka-title").evaluate((el) => getComputedStyle(el).fontFamily)).not.toMatch(/instrument/i);
    });

    test("pas z liczbami: trzy liczby w jednym rzędzie, na środku, niski", async ({ page }) => {
      await page.goto("/");
      const pas = page.locator('[data-qa="dowod-liczby"]');
      const liczby = pas.locator("li");
      await expect(liczby).toHaveCount(3);
      const boxy = await liczby.evaluateAll((els) =>
        els.map((el) => {
          const b = el.getBoundingClientRect();
          return { x: b.x, y: Math.round(b.y), w: b.width, h: b.height };
        }),
      );
      expect(new Set(boxy.map((b) => b.y)).size).toBe(1);
      const srodek = (boxy[0].x + boxy[2].x + boxy[2].w) / 2;
      expect(Math.abs(srodek - vp.width / 2)).toBeLessThanOrEqual(24);
      // Od 10.12 pod liczbami stoi zdanie Marcina, więc niski ma być sam rząd liczb, nie cały pas.
      const rzad = await pas.locator('[data-qa="hero-liczby"]').boundingBox();
      expect(rzad?.height ?? 999).toBeLessThanOrEqual(telefon ? 140 : 160);
      const rozmiary = await liczby.evaluateAll((els) =>
        els.map((el) => parseFloat(getComputedStyle(el.firstElementChild ?? el).fontSize)),
      );
      for (const r of rozmiary) expect(r).toBeGreaterThanOrEqual(32);
      for (const l of HOME_V4.hero.liczby) await expect(pas).toContainText(l.wartosc);
      // Etykiety nie łamią się na trzy linie (uwaga Bartka 09.12).
      const linie = await pas
        .locator("li span:last-child")
        .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))));
      for (const n of linie) expect(n).toBeLessThanOrEqual(2);
    });

    // Uwaga Bartka 10.12: opinia Marcina między liczbami a pytaniem „Gdzie u Ciebie ucieka…”. Zdanie musi być słowem
    // z jego pełnej opinii w Google (rząd Opinii), bo skrót wymyślony przez nas byłby fałszywą opinią.
    test("pod liczbami jedno zdanie Marcina z jego opinii, nad pytaniem o czas, w Interze", async ({ page }) => {
      await page.goto("/");
      const opinia = page.locator('[data-qa="opinia-pod-liczbami"]');
      await expect(opinia).toBeVisible();
      await expect(opinia).toContainText(HOME_V4.hero.opinia.tekst);
      await expect(opinia).toContainText(HOME_V4.hero.opinia.autor);
      expect(HOME_V4.opinie.karty.some((k) => "tekst" in k && k.tekst.includes(HOME_V4.hero.opinia.tekst))).toBe(true);
      const liczby = await page.locator('[data-qa="hero-liczby"]').boundingBox();
      const cytat = await opinia.boundingBox();
      const pytanie = await page.locator("#gdzie-ucieka-title").boundingBox();
      if (!liczby || !cytat || !pytanie) throw new Error("brak boundingBox");
      expect(cytat.y).toBeGreaterThan(liczby.y + liczby.height);
      expect(pytanie.y).toBeGreaterThan(cytat.y + cytat.height);
      expect(Math.abs(cytat.x + cytat.width / 2 - vp.width / 2)).toBeLessThanOrEqual(24);
      expect(await opinia.locator("blockquote").evaluate((el) => getComputedStyle(el).fontFamily)).not.toMatch(/instrument/i);
    });

    // Uwaga Bartka 10.12: pod filmem mała strzałka i „Obejrzyj film”. Znika po starcie filmu i po otwarciu transkrypcji.
    test("pod filmem zachęta ze strzałką w jednym rzędzie z „Co mówi lektor”, znika po starcie filmu", async ({ page }) => {
      await page.goto("/");
      const film = page.locator('[data-qa="hero-film"]');
      const zacheta = film.locator('[data-qa="hero-zacheta"]');
      await expect(zacheta).toBeVisible();
      await expect(zacheta).toHaveText(HOME_V4.hero.zachetaFilmu);
      const z = await zacheta.boundingBox();
      const t = await film.locator('[data-qa="transkrypcja"] summary').boundingBox();
      const ekran = await film.locator('[data-qa="hero-film-ekran"]').boundingBox();
      if (!z || !t || !ekran) throw new Error("brak boundingBox");
      expect(z.y).toBeGreaterThanOrEqual(ekran.y + ekran.height);
      if (telefon) {
        // Ramka 260 px: zachęta na środku pod ramką, „Co mówi lektor” pod nią w jednej linii.
        expect(Math.abs(z.x + z.width / 2 - (ekran.x + ekran.width / 2))).toBeLessThanOrEqual(4);
        expect(t.y).toBeGreaterThanOrEqual(z.y + z.height - 1);
        expect(t.height).toBeLessThanOrEqual(48);
      } else {
        expect(Math.abs(z.y + z.height / 2 - (t.y + t.height / 2))).toBeLessThanOrEqual(4);
      }
      expect(z.x + z.width).toBeLessThanOrEqual(ekran.x + ekran.width + 2);
      expect(z.height).toBeLessThanOrEqual(48);
      await film.locator('[data-qa="hero-odtworz"]').click();
      await expect(zacheta).toBeHidden();
    });

    test("film hero z lektorem: plakat, play, start po kliknięciu, plik 9:16 na telefonie", async ({ page }) => {
      await page.goto("/");
      const film = page.locator('[data-qa="hero-film"]');
      await expect(film).toBeVisible();
      await expect(film).toHaveAttribute("data-film", "jest");
      await expect(film.locator('[data-qa="hero-odtworz"]')).toHaveCount(1);
      const wideo = film.locator("video");
      await expect(wideo).toHaveAttribute("preload", "none");
      // Wypalone napisy: ścieżka WebVTT bez default, żeby przeglądarka nie rysowała drugich.
      const sciezka = wideo.locator("track");
      await expect(sciezka).toHaveAttribute("kind", "captions");
      expect(await sciezka.evaluate((el) => el.hasAttribute("default"))).toBe(false);
      await expect(wideo).toHaveAttribute("src", telefon ? /hero-v2-1-916\.mp4$/ : /hero-v2-1-169\.mp4$/);
      const ekran = await film.locator('[data-qa="hero-film-ekran"]').boundingBox();
      if (!ekran) throw new Error("brak boundingBox");
      if (telefon) expect(ekran.height / ekran.width).toBeGreaterThan(1.6);
      else expect(Math.abs(ekran.width / ekran.height - 16 / 9)).toBeLessThan(0.03);
      await film.locator('[data-qa="hero-odtworz"]').click();
      await expect(film.locator('[data-qa="hero-odtworz"]')).toHaveCount(0);
      await expect(wideo).toHaveAttribute("controls", "");
    });

    // Uwaga Bartka 01.12: przyciski w treści były turkusowe, a w nagłówku miedziany. Jeden kolor z tokenu --cta.
    test("wszystkie główne przyciski na stronie mają to samo tło co przycisk w nagłówku (miedź)", async ({ page }) => {
      await page.goto("/");
      const tla = await page
        .locator(".lm-btn--primary:not([aria-disabled='true']):not([disabled])")
        .evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
      expect(tla.length).toBeGreaterThanOrEqual(2);
      expect(new Set(tla)).toEqual(new Set(["rgb(184, 115, 51)"]));
      const naglowek = page.locator(vp.width <= 600 ? '[data-qa="naglowek-umow"]' : 'nav[aria-label="Główna nawigacja"] a.lm-btn');
      expect(await naglowek.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(184, 115, 51)");
    });

    test("bez przewijania w bok", async ({ page }) => {
      await page.goto("/");
      const [szer, okno] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(szer).toBeLessThanOrEqual(okno);
    });
  });
}
