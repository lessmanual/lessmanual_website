#!/usr/bin/env node
/**
 * Generate markdown variants for MARKDOWNABLE_ROUTES.
 * Reads rendered HTML from a running Next server, strips chrome,
 * converts to markdown via turndown, writes to public/md/.
 *
 * Prereq: npm i -D turndown jsdom
 * Run: npm run md:gen (requires `npm run dev` on port 3000, albo MD_GEN_BASE=<adres serwera `next dev --webpack`>)
 *
 * Tylko serwer `next dev --webpack`: selektory w przygotujDom() szukają nazw klas modułów CSS z webpacka
 * („Karty_efekt__…”). Build produkcyjny (turbopack) nazywa je „Karty-module__…__efekt”, selektory nic nie łapią
 * i słowa się zlepiają (12.12.2026). Dlatego generate() przerywa, gdy widzi nazwy klas turbopacka.
 */
import { writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { JSDOM } from "jsdom";
import TurndownService from "turndown";

// Te same trasy co MARKDOWNABLE_ROUTES w src/middleware.ts i ALLOWED w src/app/md/[[...slug]]/route.ts.
// /blog celowo poza listą (R6 P6, 10.12): lista wpisów zmienia się z bazy, a statyczna kopia z 27.07 linkowała wpisy z noindex.
// Do 08.12.2026 lista zawierała nieistniejące /oferta/*, a warianty markdown zostały z wersji 3 strony
// (10 pytań w formularzu, stara ocena), więc boty z Accept: text/markdown dostawały nieaktualny tekst.
const ROUTES = [
  "/",
  "/systemy",
  "/systemy/logistyka",
  "/systemy/operacje",
  "/systemy/sprzedaz",
  "/systemy/recepcja",
  "/systemy/marketing",
  "/systemy/logistyka/odczyt-dokumentow",
  "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi",
  "/systemy/operacje/panel-firmy",
  "/systemy/marketing/tresci-sklepu-pod-google",
  "/o-nas",
  "/faq",
  "/kontakt",
];

const BASE = process.env.MD_GEN_BASE || "http://localhost:3000";
const PUBLIC_BASE = process.env.MD_GEN_PUBLIC_BASE || "https://www.lessmanual.ai";
const OUT_DIR = "public/md";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
});
turndown.remove(["script", "style", "noscript", "nav", "footer", "aside"]);
// Kafle i pokoje działów to przyciski jeden obok drugiego bez tekstu między nimi; bez reguły turndown skleja je w jedno
// słowo („RecepcjaMarketingSprzedażOperacjeLogistyka”). Każdy dział jako osobny punkt listy.
turndown.addRule("przyciskDzialu", {
  filter: (node) => node.nodeName === "BUTTON" && ["hero-klawisz", "pokoj"].includes(node.getAttribute("data-qa") ?? ""),
  replacement: (tresc) => `\n- ${tresc.trim()}\n`,
});
// Zakładki panelu (Przykład / Opinia / Pomysły oraz wybór rozmowy) to też przyciski jeden obok drugiego: lista, nie jedno słowo.
turndown.addRule("zakladka", {
  filter: (node) => node.nodeName === "BUTTON" && node.getAttribute("role") === "tab",
  replacement: (tresc) => `\n- ${tresc.trim()}\n`,
});

/**
 * Przygotowanie DOM przed konwersją. Na stronie spacje i zawijanie robi CSS (flex, display:block na spanach),
 * a turndown widzi sąsiednie <span> bez tekstu między nimi i skleja je w jedno słowo („AgentDzień dobry”).
 * Zmiany dotyczą tylko wersji dla botów; treść widoczna dla człowieka zostaje ta sama.
 */
function przygotujDom(root) {
  const doc = root.ownerDocument;
  // Inicjał awatara („D” przed „Dawid Kar”) jest dekoracją z aria-hidden i dla czytnika też nie istnieje.
  // Skrócona wersja podpisu zakładki („Pytanie”) dubluje pełną („Pytanie klienta”): na stronie przełącza je CSS.
  for (const el of root.querySelectorAll('[aria-hidden="true"], [class*="Karty_krotka"]')) el.remove();
  // Przyciski filmów i przejścia między pokojami oraz ozdobne obrazki (alt="") nic nie mówią poza stroną.
  const PRZYCISKI = ["hero-odtworz", "film-systemu", "film-wspolpracy", "zamknij-film", "chce-taki-system", "nastepny-pokoj", "zacheta", "lista-filmow"];
  for (const el of root.querySelectorAll([...PRZYCISKI.map((qa) => `[data-qa="${qa}"]`), 'img[alt=""]'].join(", "))) el.remove();
  // Puste pola we wzorze zakresu („z __ h do __ h”).
  for (const el of root.querySelectorAll('[data-qa="umowa"] dd i:empty')) el.replaceWith(doc.createTextNode("…"));
  // Etykieta rozmowy i pola dokumentu: „Agent: Dzień dobry…”.
  for (const el of root.querySelectorAll('[class*="zrodloEtykieta"]')) el.after(doc.createTextNode(": "));
  // Nagłówek opinii: „imię · podpis”.
  for (const kto of root.querySelectorAll('[class*="Karty_kto"]')) {
    for (const dziecko of Array.from(kto.children).slice(1)) dziecko.before(doc.createTextNode(" · "));
  }
  // Nagłówek efektu i jego opis to dwa spany obok siebie: każdy własnym akapitem.
  for (const el of root.querySelectorAll('[class*="Karty_efekt"]')) {
    for (const span of [el.previousElementSibling, el]) {
      if (span?.tagName !== "SPAN") continue;
      const akapit = doc.createElement("p");
      akapit.innerHTML = span.innerHTML;
      span.replaceWith(akapit);
    }
  }
}

async function generate(route) {
  const url = `${BASE}${route}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`[md-gen] ${route} -> HTTP ${res.status}, skip`);
    return { route, status: "skip", reason: `HTTP ${res.status}` };
  }
  const html = await res.text();
  if (/class="[^"]*-module__/.test(html)) {
    throw new Error("serwer daje nazwy klas turbopacka (build produkcyjny); uruchom `next dev --webpack` i podaj MD_GEN_BASE");
  }
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const main = doc.querySelector("main") || doc.body;
  przygotujDom(main);
  const md = turndown
    .turndown(main.innerHTML)
    .replace(/\]\(([^)\n]+)\)(?=\[)/g, "]($1)\n\n")
    // Wersja dla botów jest czytana poza stroną: adresy względne i obrazki z /_next/image nic im nie dają.
    .replace(/\]\(\/(?!\/)/g, `](${PUBLIC_BASE}/`)
    // Twarde spacje po jednoliterowych spójnikach (src/lib/twarde-spacje.ts) służą łamaniu linii na stronie; w tekście
    // dla botów nic nie dają, a utrudniałyby wyszukiwanie fraz, więc wracają do zwykłych spacji.
    .replaceAll("\u00A0", " ")
    .replaceAll("\u2060", "");

  const title = doc.querySelector("title")?.textContent || "LessManual";
  const desc = doc.querySelector('meta[name="description"]')?.getAttribute("content") || "";
  const publicUrl = `${PUBLIC_BASE}${route}`;
  const full = `# ${title}\n\n> ${desc}\n\n> Source: ${publicUrl}\n> Generated: ${new Date().toISOString()}\n\n---\n\n${md}\n`
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n");

  const outPath = route === "/" ? `${OUT_DIR}/index.txt` : `${OUT_DIR}${route}.txt`;
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, full, "utf-8");
  console.log(`[md-gen] ${route} -> ${outPath} (${full.length} bytes)`);
  return { route, status: "ok", bytes: full.length, path: outPath };
}

console.log(`[md-gen] generating ${ROUTES.length} markdown variants from ${BASE}`);
const results = [];
for (const r of ROUTES) {
  try {
    results.push(await generate(r));
  } catch (e) {
    console.error(`[md-gen] ${r} failed:`, e.message);
    results.push({ route: r, status: "error", error: e.message });
  }
}
const ok = results.filter((x) => x.status === "ok").length;
const skip = results.filter((x) => x.status === "skip").length;
const err = results.filter((x) => x.status === "error").length;
console.log(`[md-gen] done: ${ok} ok, ${skip} skip, ${err} error`);
if (err > 0) process.exit(1);
