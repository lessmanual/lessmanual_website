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
