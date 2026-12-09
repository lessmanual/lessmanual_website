import { expect, test } from "@playwright/test";

// Podpisy pokoi mają stałą wielkość (odwrotność skali kamery), a odległości między pokojami rosną z szerokością sceny,
// więc na wąskim rzucie (768-900 px) podpis „Operacje: zamówienia z SMS-a” zasłaniał koniec „Marketing: treści pod Google”
// (przegląd 09.12: 45×24 px przy 768, 28×24 przy 820, 1×22 przy 900). Żadna para podpisów nie może się przecinać.
for (const [width, height] of [[768, 900], [820, 900], [900, 900], [1024, 900], [1280, 900], [1440, 900], [1920, 900], [1300, 700]]) {
  test.describe(`podpisy pokoi na rzucie ${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    test("prostokąty podpisów parami się nie przecinają", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
      await page.locator("#dzialy-zakladki").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      // Pozycja podpisów przechodzi przez przejście CSS kamery (1,2 s), więc czekamy na stabilne prostokąty.
      const pobierz = () =>
        page.locator('[data-qa="pokoj"] [class*="pigulka"]').evaluateAll((els) =>
          els.map((el) => {
            const b = el.getBoundingClientRect();
            return { tekst: el.textContent ?? "", l: b.left, r: b.right, t: b.top, d: b.bottom };
          }),
        );
      let poprzednie = JSON.stringify(await pobierz());
      await expect
        .poll(async () => {
          const teraz = JSON.stringify(await pobierz());
          const stabilne = teraz === poprzednie;
          poprzednie = teraz;
          return stabilne;
        })
        .toBe(true);
      const pola = await pobierz();
      expect(pola).toHaveLength(5);
      const nachodzace: string[] = [];
      for (let i = 0; i < pola.length; i += 1) {
        for (let j = i + 1; j < pola.length; j += 1) {
          const a = pola[i];
          const b = pola[j];
          const szer = Math.min(a.r, b.r) - Math.max(a.l, b.l);
          const wys = Math.min(a.d, b.d) - Math.max(a.t, b.t);
          if (szer > 0 && wys > 0) nachodzace.push(`${a.tekst} × ${b.tekst}: ${Math.round(szer)}×${Math.round(wys)} px`);
        }
      }
      expect(nachodzace).toEqual([]);
    });
  });
}
