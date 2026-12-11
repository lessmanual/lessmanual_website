import { expect, test } from "@playwright/test";

// Znak logo to wizjer Bzyka, więc oczy mają kolor oczu Bzyka (turkus #3FD0C2). Do 11.12 znak miał miedziane oczy
// z projektu 10.11, a favicony i logo w danych dla Google były starymi literami „LM” (zgłoszenie Bartka 11.12).

test("logo w nagłówku i stopce ma turkusowe oczy Bzyka, bez starych miedzianych", async ({ page }) => {
  await page.goto("/");
  const kolory = await page.evaluate(() =>
    [...document.querySelectorAll('svg[aria-label="LessManual.ai"] rect')].map((r) => r.getAttribute("fill")),
  );
  expect(kolory.filter((k) => k === "#3FD0C2").length).toBeGreaterThanOrEqual(4);
  expect(kolory).not.toContain("#D9965A");
});

test("favicon, ikona ekranu głównego i logo dla Google są obrazami ze znakiem", async ({ request }) => {
  for (const [sciezka, typ] of [
    ["/favicon.ico", "image/"],
    ["/favicon-32x32.png", "image/png"],
    ["/apple-touch-icon.png", "image/png"],
    ["/logo-icon.png", "image/png"],
  ] as const) {
    const odpowiedz = await request.get(sciezka);
    expect(odpowiedz.status(), sciezka).toBe(200);
    expect(odpowiedz.headers()["content-type"], sciezka).toContain(typ);
  }
});
