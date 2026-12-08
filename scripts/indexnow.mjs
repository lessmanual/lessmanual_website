#!/usr/bin/env node
/**
 * IndexNow: zgłoszenie zmienionych adresów do Bing (i wyszukiwarek z protokołem IndexNow: Yandex, Naver, Seznam).
 * Bing zasila Copilota i część odpowiedzi ChatGPT, więc szybkie odkrycie zmian ma sens (kanon SEO/GEO, sekcja 3.1).
 * Google IndexNow nie czyta.
 *
 * Plik klucza już stoi: public/44722214a0f6c88e48b5fc6ca5548e80.txt (od 24.09.2026), a klucz IndexNow jest z założenia
 * jawny (musi być pod adresem na stronie). Dlatego nie ma sekretu w repozytorium ani endpointu na stronie.
 *
 * Domyślnie TRYB SUCHY: wypisuje, co by wysłał. Wysyłka wymaga jednocześnie flagi `--send` i zmiennej
 * INDEXNOW_ENABLED=1, żeby przypadkowe uruchomienie niczego nie wysłało (zgoda Bartka: konta i zapisy w Bing/GSC
 * poza zakresem toru R4).
 *
 * Użycie:
 *   node scripts/indexnow.mjs                          # tryb suchy, adresy z https://www.lessmanual.ai/sitemap.xml
 *   node scripts/indexnow.mjs https://www.lessmanual.ai/faq  # tryb suchy, wskazane adresy
 *   INDEXNOW_ENABLED=1 node scripts/indexnow.mjs --send https://www.lessmanual.ai/faq
 */
import { fileURLToPath } from "node:url";

export const HOST = "www.lessmanual.ai";
export const KEY = "44722214a0f6c88e48b5fc6ca5548e80";
export const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
export const ENDPOINT = "https://api.indexnow.org/IndexNow";
const MAX_URLS = 10_000;

/** Zwraca ładunek IndexNow albo rzuca błąd, gdy adres jest spoza hosta strony (protokół odrzuca takie zgłoszenia). */
export function buildPayload(urls) {
  if (urls.length === 0) throw new Error("Brak adresów do zgłoszenia.");
  if (urls.length > MAX_URLS) throw new Error(`Za dużo adresów (${urls.length}, limit ${MAX_URLS}).`);
  const unique = [...new Set(urls)];
  for (const url of unique) {
    if (new URL(url).host !== HOST) throw new Error(`Adres spoza ${HOST}: ${url}`);
  }
  return { host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: unique };
}

export function parseSitemap(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

async function main() {
  const args = process.argv.slice(2);
  const send = args.includes("--send");
  const explicit = args.filter((a) => a.startsWith("https://"));
  const urls = explicit.length > 0 ? explicit : parseSitemap(await (await fetch(`https://${HOST}/sitemap.xml`)).text());
  const payload = buildPayload(urls);
  console.log(`[indexnow] ${payload.urlList.length} adresów, host ${payload.host}`);
  if (!send || process.env.INDEXNOW_ENABLED !== "1") {
    console.log("[indexnow] tryb suchy (wysyłka wymaga --send i INDEXNOW_ENABLED=1). Adresy:");
    for (const url of payload.urlList) console.log(`  ${url}`);
    return;
  }
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  console.log(`[indexnow] odpowiedź ${res.status} (200 i 202 = przyjęte)`);
  if (!res.ok && res.status !== 202) process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
