import { expect, test } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";

// Uwaga Bartka 09.12: wstęp sekcji Systemy „powinien być na środku”. Wcześniej od 1100 px był zwężony do lewej połowy
// (scena rzutu zachodziła pod niego), a „Kliknij pokój / Obejrzyj film / Zobacz przykład” wyglądały jak przyciski,
// choć nie da się ich kliknąć. Teraz wszystko stoi na osi strony na każdej szerokości.
for (const vp of [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
]) {
  test.describe(`wstęp Systemów ${vp.width}`, () => {
    test.use({ viewport: vp });

    test("H2, lead, zdanie o poufności i instrukcja są wyśrodkowane na osi strony", async ({ page }) => {
      await page.goto("/");
      const srodek = async (sel: string) => {
        const b = await page.locator(sel).first().boundingBox();
        if (!b) throw new Error(`brak boundingBox: ${sel}`);
        return b.x + b.width / 2;
      };
      for (const sel of ["#systemy-title", "#systemy-title ~ p", '[data-qa="systemy-potwierdzenie"]', '[data-qa="instrukcja"]']) {
        expect(Math.abs((await srodek(sel)) - vp.width / 2), sel).toBeLessThanOrEqual(2);
      }
      for (const sel of ["#systemy-title", '[data-qa="systemy-potwierdzenie"]']) {
        expect(await page.locator(sel).evaluate((el) => getComputedStyle(el).textAlign), sel).toBe("center");
      }
    });

    test("lead nie jest zwężony do połowy ekranu, a zdanie o poufności to mniejszy podpis 15 px", async ({ page }) => {
      await page.goto("/");
      const lead = await page.locator("#systemy-title ~ p").first().boundingBox();
      if (!lead) throw new Error("brak leadu");
      // Przy 1280 poprzednia reguła zwężała lead do ok. 454 px; teraz zajmuje do 60 znaków, czyli co najmniej 480 px.
      if (vp.width >= 1024) expect(lead.width).toBeGreaterThanOrEqual(480);
      const potw = page.locator('[data-qa="systemy-potwierdzenie"]');
      await expect(potw).toHaveText(HOME_V4.dzialy.potwierdzenie);
      expect(await potw.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(15);
    });

    test("instrukcja nie wygląda jak przyciski: bez tła, cienia i ramki, z ikoną przy każdym kroku", async ({ page }) => {
      await page.goto("/");
      const kroki = page.locator('[data-qa="instrukcja"] li');
      await expect(kroki).toHaveCount(3);
      const style = await kroki.evaluateAll((els) =>
        els.map((el) => {
          const c = getComputedStyle(el);
          return { tlo: c.backgroundColor, cien: c.boxShadow, ramka: c.borderTopWidth, ikona: el.querySelectorAll("svg").length };
        }),
      );
      for (const s of style) {
        expect(s.tlo).toBe("rgba(0, 0, 0, 0)");
        expect(s.cien).toBe("none");
        expect(s.ramka).toBe("0px");
        expect(s.ikona).toBe(1);
      }
      // Od 768 trzy kroki mieszczą się w jednym rzędzie; na wąskim telefonie rząd może się zawinąć, ale zostaje na środku.
      const wiersze = await kroki.evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size);
      if (vp.width >= 768) expect(wiersze).toBe(1);
    });

    test("prawa krawędź otwartego panelu systemu pokrywa się z prawą krawędzią treści strony", async ({ page }) => {
      test.skip(vp.width < 1100, "panel stoi na scenie dopiero od 1100 px; niżej leży pod sceną w szerokości treści");
      await page.goto("/");
      await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
      await page.locator('[data-qa="hero-klawisz"][data-dzial="sprzedaz"]').click();
      const panel = page.locator('[data-qa="panel-dzialu"]:visible');
      await expect(panel).toHaveAttribute("data-dzial", "sprzedaz");
      // Kamera i panel dojeżdżają w 1,2 s; czekamy na stabilną pozycję krawędzi.
      await expect
        .poll(async () => (await panel.boundingBox())?.x ?? -1, { timeout: 8_000 })
        .toBeGreaterThan(0);
      await page.waitForTimeout(1500);
      const prawyPanelu = await panel.evaluate((el) => el.getBoundingClientRect().right);
      const prawyTresci = await page.locator("#systemy .lm-container").evaluate((el) => {
        const c = getComputedStyle(el);
        return el.getBoundingClientRect().right - parseFloat(c.paddingRight);
      });
      expect(Math.abs(prawyPanelu - prawyTresci)).toBeLessThanOrEqual(2);
    });
  });
}
