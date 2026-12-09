import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Render zmienił liczbę klatek (v2: 108, v3: 113, v4.1: 135, v4.2: 135); zła liczba w kodzie zostawiłaby puste klatki albo ucięty koniec filmu.
describe("sekwencja przejścia", () => {
  it("liczba klatek w kodzie zgadza się z plikami w public i wszystkie są kolejno numerowane", () => {
    const zrodlo = readFileSync(join(__dirname, "PrzejscieObiekt.tsx"), "utf8");
    const zapis = /const LICZBA_KLATEK = (\d+);/.exec(zrodlo);
    const sciezka = /\/wideo\/(render-v\d+(?:-\d+)?)\/sekwencja\//.exec(zrodlo);
    expect(zapis).not.toBeNull();
    expect(sciezka).not.toBeNull();
    const pliki = readdirSync(join(__dirname, "../../../public/wideo", sciezka?.[1] ?? "", "sekwencja")).sort();
    expect(pliki).toHaveLength(Number(zapis?.[1]));
    pliki.forEach((nazwa, i) => expect(nazwa).toBe(`f${String(i).padStart(3, "0")}.webp`));
  });
});
