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

    test("instrukcja w sekcji systemów: żadne słowo nie jest rozbite", async ({ page }) => {
      await page.goto("/");
      const kroki = page.locator('[data-qa="instrukcja"] li');
      await expect(kroki).toHaveCount(3);
      expect(await slowaRozbite(kroki)).toEqual([]);
    });

    test("kafle działów pod hero: żadne słowo nie jest rozbite", async ({ page }) => {
      await page.goto("/");
      const kafle = page.locator('[data-qa="hero-klawisz"]');
      await expect(kafle).toHaveCount(5);
      expect(await slowaRozbite(kafle)).toEqual([]);
    });
  });
}

// Uwaga Bartka 09.12: polska typografia. Jednoliterowy spójnik lub przyimek (i, u, o, w, z, a) nie może stać na końcu
// linii. Sprawdzamy to w przeglądarce, bo na tym, czy twarda spacja (src/lib/twarde-spacje.ts) trafiła w tekst, zależy
// dopiero zawijanie: dla każdego takiego słowa porównujemy położenie jego litery i początku następnego słowa.
// Poza testem: formularz (pytania żyją w formularz.ts, etykiety odpowiedzi trafiają do CRM) i rozwijana transkrypcja
// lektora (tekst z filmy-seo.ts, ten sam co w JSON-LD; komponent Transkrypcja nie jest częścią tego pakietu).
async function jednoliterowceNaKoncuLinii(page: import("@playwright/test").Page): Promise<string[]> {
  return page.evaluate(() => {
    const wynik: string[] = [];
    const JEDNOLITEROWE = new Set(["i", "u", "o", "w", "z", "a", "I", "U", "O", "W", "Z", "A"]);
    const korzen = document.querySelector("main");
    if (!korzen) return ["brak <main>"];
    const chodzik = document.createTreeWalker(korzen, NodeFilter.SHOW_TEXT);
    for (let wezel = chodzik.nextNode(); wezel; wezel = chodzik.nextNode()) {
      if (wezel.parentElement?.closest("#formularz, [data-qa='transkrypcja'], script, style, noscript")) continue;
      const tekst = wezel.textContent ?? "";
      for (const trafienie of tekst.matchAll(/\S+/g)) {
        if (!JEDNOLITEROWE.has(trafienie[0])) continue;
        const poczatek = trafienie.index;
        const nastepny = tekst.slice(poczatek + 1).search(/\S/);
        if (nastepny === -1) continue;
        const startNastepnego = poczatek + 1 + nastepny;
        const litera = document.createRange();
        litera.setStart(wezel, poczatek);
        litera.setEnd(wezel, poczatek + 1);
        const kolejne = document.createRange();
        kolejne.setStart(wezel, startNastepnego);
        kolejne.setEnd(wezel, startNastepnego + 1);
        const a = litera.getClientRects()[0];
        const b = kolejne.getClientRects()[0];
        if (!a || !b) continue;
        if (b.top >= a.bottom - 2) wynik.push(tekst.slice(Math.max(0, poczatek - 15), poczatek + 25));
      }
    }
    return wynik;
  });
}

for (const vp of SZEROKOSCI) {
  test.describe(`jednoliterowe słowa ${vp.width}`, () => {
    test.use({ viewport: vp });

    test("żadne i, u, o, w, z, a nie stoi na końcu linii w treści strony (bez formularza)", async ({ page }) => {
      await page.goto("/");
      // Panele systemów i rząd opinii są w HTML od początku, więc test obejmuje całą stronę, nie tylko widoczny ekran.
      expect(await jednoliterowceNaKoncuLinii(page)).toEqual([]);
    });
  });
}
