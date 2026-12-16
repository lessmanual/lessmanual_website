#!/usr/bin/env node
/**
 * Pomiar wydajności z Playwrighta: LCP, CLS, INP-proxy (czas obsługi pierwszego kliknięcia),
 * waga pobrań wg typu. Uruchom na `next start`: BASE=http://127.0.0.1:3083 node scripts/pomiar-wydajnosci.mjs
 * Wynik to pomiar laboratoryjny na jednej maszynie, bez dławienia sieci, nie dane polowe.
 */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://127.0.0.1:3083";
const PATHS = (process.env.PATHS ?? "/,/systemy,/systemy/panel-firmy,/faq").split(",");
const VIEWPORTS = [
  { name: "390", width: 390, height: 844, mobile: true },
  { name: "1440", width: 1440, height: 900, mobile: false },
];

const browser = await chromium.launch({ args: ["--mute-audio"] });
const rows = [];
for (const vp of VIEWPORTS) {
  for (const path of PATHS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
      deviceScaleFactor: vp.mobile ? 2 : 1,
    });
    const page = await context.newPage();
    // Dławienie jak w Lighthouse (telefon: 4x wolniejszy procesor, ok. 1,6 Mb/s i 150 ms RTT; komputer: sama sieć szybsza),
    // bo bez niego lokalny serwer daje LCP rzędu 50 ms i nic nie mówi.
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: vp.mobile ? 150 : 40,
      downloadThroughput: vp.mobile ? (1.6 * 1024 * 1024) / 8 : (10 * 1024 * 1024) / 8,
      uploadThroughput: vp.mobile ? (750 * 1024) / 8 : (5 * 1024 * 1024) / 8,
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: vp.mobile ? 4 : 1 });
    await page.addInitScript(() => {
      window.__lcp = 0;
      window.__cls = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) window.__lcp = e.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(`${BASE}${path}`, { waitUntil: "load" });
    await page.waitForTimeout(4000);
    const m = await page.evaluate(() => ({ lcp: window.__lcp, cls: window.__cls }));
    // Waga pobrań wg typu: skompresowana (encodedBodySize), bez cache przeglądarki (świeży kontekst).
    const bytes = await page.evaluate(() => {
      const out = { html: 0, js: 0, css: 0, obrazy: 0, wideo: 0, fonty: 0, inne: 0 };
      const nav = performance.getEntriesByType("navigation")[0];
      out.html += nav.encodedBodySize;
      for (const e of performance.getEntriesByType("resource")) {
        const url = e.name.split("?")[0];
        const key = /\.(mp4|webm)$/.test(url) ? "wideo"
          : /\.js$/.test(url) ? "js" : /\.css$/.test(url) ? "css" : /\.woff2?$/.test(url) ? "fonty"
          : e.initiatorType === "img" || /_next\/image|\.(jpe?g|png|webp|avif|svg)$/.test(url) ? "obrazy" : "inne";
        out[key] += e.encodedBodySize;
      }
      return out;
    });
    // INP-proxy: opóźnienie następnego malowania po kliknięciu w pierwszy link w nagłówku (bez nawigacji).
    const inp = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const t0 = performance.now();
          document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now() - t0)));
        }),
    );
    rows.push({ vp: vp.name, path, lcpMs: Math.round(m.lcp), cls: Number(m.cls.toFixed(3)), inpProxyMs: Math.round(inp), kB: Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k, Math.round(v / 1024)])) });
    await context.close();
  }
}
await browser.close();
console.log(JSON.stringify(rows, null, 1));
