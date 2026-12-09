import { expect, type Page } from "@playwright/test";

// Klik w pokój na rzucie systemów (QA 09.12: wariant „działy 1440” padał mimo poprawnej strony).
// Powód: nowy akapit `systemy-potwierdzenie` przesunął rzut o 80 px, więc Playwright przed klikiem przewija
// stronę, a przyklejone przejście (data-qa="przejscie") w trakcie tego przewijania zmienia układ. Klik trafia
// w pokój, ale panel się nie otwiera. Człowiek przewija raz i klika w stabilny układ, więc tak samo robimy tu:
// ustawiamy pokój na środku ekranu, czekamy aż jego położenie przestanie się zmieniać i dopiero klikamy.
export async function kliknijPokoj(page: Page, dzial: string): Promise<void> {
  const pokoj = page.locator(`[data-qa="pokoj"][data-dzial="${dzial}"]:visible`);
  await pokoj.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await pokoj.evaluate(
    (el) =>
      new Promise<void>((resolve) => {
        let poprzednio = Number.NaN;
        let stabilne = 0;
        const sprawdz = () => {
          const gora = el.getBoundingClientRect().top;
          stabilne = gora === poprzednio ? stabilne + 1 : 0;
          poprzednio = gora;
          if (stabilne >= 3) resolve();
          else requestAnimationFrame(sprawdz);
        };
        requestAnimationFrame(sprawdz);
      }),
  );
  await pokoj.click();
  await expect(page.locator(`[data-qa="panel-dzialu"][data-dzial="${dzial}"]:visible`)).toBeVisible();
}
