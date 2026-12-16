import { describe, expect, it } from "vitest";
import { bezTwardychSpacji, twardeSpacje, utwardz } from "./twarde-spacje";

const N = "\u00A0";

describe("twardeSpacje", () => {
  it("wiąże jednoliterowy przyimek z następnym słowem, żeby nie zostawał na końcu linii", () => {
    expect(twardeSpacje("Umów rozmowę o systemie")).toBe(`Umów rozmowę o${N}systemie`);
    expect(twardeSpacje("Firma i dokumenty u nas w pracy")).toBe(`Firma i${N}dokumenty u${N}nas w${N}pracy`);
  });

  it("obsługuje wielką literę, początek tekstu i słowa po cudzysłowie", () => {
    expect(twardeSpacje("W firmie, A potem „o czym”")).toBe(`W${N}firmie, A${N}potem „o${N}czym”`);
  });

  it("łańcuch jednoliterowych słów wiąże każde z następnym", () => {
    expect(twardeSpacje("z a w domu")).toBe(`z${N}a${N}w${N}domu`);
  });

  it("nie rusza liter wewnątrz słów, kodów ani dłuższych słów", () => {
    expect(twardeSpacje("oraz na A1-A4 i ok")).toBe(`oraz na A1-A4 i${N}ok`);
    expect(twardeSpacje("kawa z mlekiem")).toBe(`kawa z${N}mlekiem`);
    expect(twardeSpacje("Ala ma kota")).toBe("Ala ma kota");
  });

  it("trzyma miesiąc z rokiem, żeby sam rok nie spadał do osobnej linii", () => {
    expect(twardeSpacje("od grudnia 2025 uruchomiliśmy")).toBe(`od grudnia${N}2025 uruchomiliśmy`);
    expect(twardeSpacje("Grudnia 2025 i Grudzień 2026")).toBe(`Grudnia${N}2025 i${N}Grudzień${N}2026`);
    expect(twardeSpacje("maja 12345 sztuk")).toBe("maja 12345 sztuk");
  });

  it("trzyma liczbę z jednostką, ale nie rusza liczby przed zwykłym słowem", () => {
    expect(twardeSpacje("około 3 godz. dziennie, 5 tys. zł, 20 min")).toBe(
      `około 3${N}godz. dziennie, 5${N}tys. zł, 20${N}min`,
    );
    expect(twardeSpacje("9 systemów i 3 minutowe filmy")).toBe(`9 systemów i${N}3 minutowe filmy`);
  });

  it("wiąże krótki przyimek z „który” w dowolnej formie („dla których”)", () => {
    expect(twardeSpacje("Co mówią firmy, dla których budujemy")).toBe(`Co mówią firmy, dla${N}których budujemy`);
    expect(twardeSpacje("w której, po którym")).toBe(`w${N}której, po${N}którym`);
  });

  it("jest idempotentna", () => {
    const raz = twardeSpacje("Dziś ktoś o tym i o tamtym");
    expect(twardeSpacje(raz)).toBe(raz);
  });
});

describe("utwardz", () => {
  it("przechodzi przez obiekty i tablice, zachowuje kształt i pomija pola adresów", () => {
    const wejscie = { h1: "Praca w firmie", lista: ["u nas", "bez"], href: "/a b/ i c", liczba: 5, brak: null };
    expect(utwardz(wejscie)).toEqual({
      h1: `Praca w${N}firmie`,
      lista: [`u${N}nas`, "bez"],
      href: "/a b/ i c",
      liczba: 5,
      brak: null,
    });
  });
});

describe("bezTwardychSpacji", () => {
  it("cofa utwardz w całym drzewie, więc testy treści mogą porównywać ze zwykłymi spacjami", () => {
    const zrodlo = { h1: "Praca w firmie", lista: ["u nas", "bez"], liczba: 5 };
    expect(bezTwardychSpacji(utwardz(zrodlo))).toEqual(zrodlo);
  });
});
