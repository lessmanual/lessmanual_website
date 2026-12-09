import { expect, test, type Locator } from "@playwright/test";

// Uwaga Bartka 09.12: w przyciskach „Kliknij pokój / Obejrzyj film / Zobacz przykład” słowa pękały w środku
// („Obejrzy|j”, „przykła|d”), a w kaflach hero nazwy tematów łamały się w trzech liniach. Zawijać wolno tylko
// na granicy słów. Słowo rozbite na dwie linie ma dwa prostokąty w Range.getClientRects().
async function slowaRozbite(el: Locator): Promise<string[]> {
  return el.evaluateAll((elementy) => {
    const rozbite: string[] = [];
    for (const korzen of elementy) {
      const chodzik = document.createTreeWalker(korzen, NodeFilter.SHOW_TEXT);
      for (let wezel = chodzik.nextNode(); wezel; wezel = chodzik.nextNode()) {
        const tekst = wezel.textContent ?? "";
        for (const trafienie of tekst.matchAll(/\S+/g)) {
          const zakres = document.createRange();
          zakres.setStart(wezel, trafienie.index);
          zakres.setEnd(wezel, trafienie.index + trafienie[0].length);
          if (zakres.getClientRects().length > 1) rozbite.push(trafienie[0]);
        }
      }
    }
    return rozbite;
  });
}

const SZEROKOSCI = [
  { width: 360, height: 780 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1100, height: 800 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
];

for (const vp of SZEROKOSCI) {
  test.describe(`łamanie słów ${vp.width}`, () => {
    test.use({ viewport: vp });

    test("przyciski instrukcji w sekcji systemów: żadne słowo nie jest rozbite", async ({ page }) => {
      await page.goto("/");
      const kroki = page.locator('[data-qa="instrukcja"] li');
      await expect(kroki).toHaveCount(3);
      expect(await slowaRozbite(kroki)).toEqual([]);
    });

    test("kafle tematów w hero: żadne słowo nie jest rozbite", async ({ page }) => {
      await page.goto("/");
      const kafle = page.locator('[data-qa="hero-klawisz"]');
      await expect(kafle).toHaveCount(5);
      expect(await slowaRozbite(kafle)).toEqual([]);
    });
  });
}

// Uwaga Bartka 09.12: układ 2+1 wygląda niechlujnie. Trzy przyciski instrukcji stoją albo w jednym rzędzie (ten sam top),
// albo w jednej kolumnie (ten sam left, ta sama szerokość); rząd nie wychodzi poza obszar. Decyduje szerokość obszaru
// (container query), więc test sprawdza wiele szerokości okna, także 1100-1439, gdzie lead jest wąski.
for (const width of [768, 1024, 1100, 1280, 1366, 1440, 1920]) {
  test.describe(`układ przycisków instrukcji ${width}`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("jeden rząd albo jedna kolumna, nigdy 2+1", async ({ page }) => {
      await page.goto("/");
      const pola = await page.locator('[data-qa="instrukcja"] li').evaluateAll((els) =>
        els.map((el) => {
          const b = el.getBoundingClientRect();
          return { left: Math.round(b.left), top: Math.round(b.top), width: Math.round(b.width), right: Math.round(b.right) };
        }),
      );
      expect(pola).toHaveLength(3);
      const wRzedzie = new Set(pola.map((p) => p.top)).size === 1;
      const wKolumnie = new Set(pola.map((p) => p.left)).size === 1;
      expect(wRzedzie !== wKolumnie, `układ: ${JSON.stringify(pola)}`).toBe(true);
      if (wKolumnie) expect(new Set(pola.map((p) => p.width)).size).toBe(1);
      const obszar = await page.locator('[data-qa="instrukcja"]').evaluate((el) => el.parentElement?.getBoundingClientRect().right ?? 0);
      expect(Math.max(...pola.map((p) => p.right))).toBeLessThanOrEqual(Math.ceil(obszar));
    });
  });
}
