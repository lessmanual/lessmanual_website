import { twardeSpacje } from "./twarde-spacje";

// Pliki .md polityk i regulaminu zostają bez zmian (to źródło prawne); twarde spacje po jednoliterowych słowach
// dokładamy dopiero w drzewie HTML, w węzłach tekstowych. Kod i pre są pomijane (QA 10.12, wada 14, N13).
type Wezel = { type?: unknown; value?: unknown; tagName?: unknown; children?: unknown };

function jestWezlem(wartosc: unknown): wartosc is Wezel {
  return typeof wartosc === "object" && wartosc !== null;
}

const POMIJANE: ReadonlySet<string> = new Set(["code", "pre", "script", "style"]);

function przejdz(wezel: unknown): void {
  if (!jestWezlem(wezel)) return;
  if (wezel.type === "text" && typeof wezel.value === "string") {
    wezel.value = twardeSpacje(wezel.value);
    return;
  }
  if (typeof wezel.tagName === "string" && POMIJANE.has(wezel.tagName)) return;
  if (Array.isArray(wezel.children)) {
    for (const dziecko of wezel.children) przejdz(dziecko);
  }
}

export function rehypeTwardeSpacje() {
  return (drzewo: unknown): void => przejdz(drzewo);
}
