#!/usr/bin/env node
/**
 * Test mapy strony na prawdziwym buildzie: `npm run test:mapa` (ok. 40 s, nadpisuje .next).
 *
 * Pilnuje błędu z 22.12.2026: `next start` odświeżał mapę poprawnie, a Vercel pokazywał stan z wdrożenia, bo Next
 * w wyniku dla hostingu (adapter) oddawał /sitemap.xml jako STATIC_FILE i gubił `revalidate`. Test jednostkowy
 * tego nie widzi. Baza jest atrapą na localhost, test nie dotyka Supabase ani plików .env.
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";

const NEXT = path.resolve("node_modules/next/dist/bin/next");
const tmp = mkdtempSync(path.join(tmpdir(), "mapa-"));
const wpis = (slug, updated_at) => ({
  id: slug, slug, title_pl: slug, content_pl: "Treść", status: "published",
  published_at: "2026-12-01T10:00:00+00:00", created_at: "2026-12-01T10:00:00+00:00", updated_at,
});

let wiersze = [wpis("wpis-a", "2026-12-12T10:00:00+00:00")];
let awaria = false;
const baza = http.createServer((req, res) => {
  const slug = new URL(req.url, "http://x").searchParams.get("slug");
  const wynik = slug ? wiersze.find((w) => `eq.${w.slug}` === slug) : wiersze;
  res.writeHead(awaria ? 500 : 200, { "content-type": "application/json" });
  res.end(JSON.stringify(awaria ? { message: "awaria" } : wynik));
});
const wolnyPort = (serwer) => new Promise((ok) => serwer.listen(0, "127.0.0.1", () => ok(serwer.address().port)));

let strona;
try {
  const adapter = path.join(tmp, "adapter.mjs");
  const zrzut = path.join(tmp, "wynik.json");
  writeFileSync(adapter, `import { writeFileSync } from "node:fs";
export default { name: "test-mapa", onBuildComplete({ outputs }) {
  const typy = Object.values(outputs).flat().filter((o) => o?.pathname === "/sitemap.xml").map((o) => o.type);
  writeFileSync(${JSON.stringify(zrzut)}, JSON.stringify(typy));
} };`);
  const env = {
    ...process.env,
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${await wolnyPort(baza)}`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "test",
    NEXT_TELEMETRY_DISABLED: "1",
  };

  const kod = await new Promise((ok) =>
    spawn(process.execPath, [NEXT, "build"], { env: { ...env, NEXT_ADAPTER_PATH: adapter }, stdio: ["ignore", "ignore", "inherit"] })
      .on("exit", ok));
  assert.equal(kod, 0, "next build nie przeszedł");
  assert.deepEqual(JSON.parse(readFileSync(zrzut, "utf8")), ["APP_ROUTE"], "hosting musi dostać mapę jako funkcję, nie plik");
  console.log("OK: w wyniku builda mapa jest funkcją");

  const sonda = http.createServer();
  const port = await wolnyPort(sonda);
  await new Promise((ok) => sonda.close(ok));
  strona = spawn(process.execPath, [NEXT, "start", "-H", "127.0.0.1", "-p", String(port)], { env, stdio: "ignore" });
  const mapa = () => fetch(`http://127.0.0.1:${port}/sitemap.xml`);
  let odp;
  for (let i = 0; i < 60 && !odp; i++) odp = await mapa().catch(() => new Promise((ok) => setTimeout(ok, 500)));
  assert.ok(odp, "serwer nie wstał");
  assert.match(odp.headers.get("content-type"), /application\/xml/);
  assert.match(await odp.text(), /blog\/wpis-a<\/loc>\s*<lastmod>2026-12-12T10/);

  wiersze = [wpis("wpis-b", "2027-01-05T08:00:00+00:00"), wpis("wpis-a", "2026-12-22T08:10:00+00:00")];
  const xml = await (await mapa()).text();
  assert.match(xml, /blog\/wpis-a<\/loc>\s*<lastmod>2026-12-22T08:10/);
  assert.match(xml, /blog\/wpis-b<\/loc>/);
  console.log("OK: zmiana i nowy wpis z bazy są w mapie bez nowego builda");

  awaria = true;
  assert.equal((await mapa()).status, 500, "przy awarii bazy mapa nie może wrócić 200 bez wpisów");
  console.log("OK: awaria bazy daje 500, nie mapę bez bloga");
} finally {
  strona?.kill();
  baza.close();
  baza.closeAllConnections();
  rmSync(tmp, { recursive: true, force: true });
}
