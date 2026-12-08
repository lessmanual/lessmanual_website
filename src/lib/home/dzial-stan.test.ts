import { describe, expect, it } from "vitest";
import {
  dzialZHasha,
  stanPoczatkowy,
  zdarzenieRoomOpen,
  zmienStan,
} from "./dzial-stan";

describe("stan modułu działu", () => {
  it("bez wyboru aktywny jest Telefony, bo to dział 1, a panel jest zamknięty (widać rzut)", () => {
    const s = stanPoczatkowy("");
    expect([s.aktywny, s.panelOtwarty]).toEqual(["telefony", false]);
  });

  it("kotwica #dzial-logistyka ustawia Logistykę i otwiera jej panel, bo link prowadzi do konkretnego działu", () => {
    const s = stanPoczatkowy("#dzial-logistyka");
    expect([s.aktywny, s.panelOtwarty]).toEqual(["logistyka", true]);
  });

  // uwaga Bartka 08.12: Systemy zamiast Działów. Nowa kotwica #system-<id>, stara #dzial-<id> dalej działa (stare linki).
  it("kotwica #system-logistyka otwiera panel Logistyki tak samo jak stara #dzial-logistyka", () => {
    expect(dzialZHasha("#system-logistyka")).toBe("logistyka");
    expect(stanPoczatkowy("#system-logistyka")).toEqual(stanPoczatkowy("#dzial-logistyka"));
  });

  it.each(["#dzial-", "#dzial-LOGISTYKA", "#dzial-xyz", "#dzialy", "#systemy", "#system-", "#"])(
    "zła kotwica %s nie zmienia działu",
    (h) => {
      expect(dzialZHasha(h)).toBeNull();
    },
  );

  // Uwaga Bartka 01.12: klik w pokój albo w dział w hero ma otworzyć panel działu w jednym miejscu.
  it.each(["hero", "rzut", "kotwica"] as const)("wybór z %s otwiera panel", (z) => {
    expect(zmienStan(stanPoczatkowy(""), { typ: "wybierz", dzial: "marketing", z }).panelOtwarty).toBe(true);
  });

  it("zamknij wraca do rzutu i zostawia aktywny dział", () => {
    const otwarty = zmienStan(stanPoczatkowy(""), { typ: "wybierz", dzial: "sprzedaz", z: "rzut" });
    const s = zmienStan(otwarty, { typ: "zamknij" });
    expect([s.aktywny, s.panelOtwarty]).toEqual(["sprzedaz", false]);
  });

  it("wybór w hero zapamiętuje dział hero, inne źródła go nie ruszają", () => {
    const hero = zmienStan(stanPoczatkowy(""), { typ: "wybierz", dzial: "sprzedaz", z: "hero" });
    expect(hero.wybranyWHero).toBe("sprzedaz");
    const potem = zmienStan(hero, { typ: "wybierz", dzial: "logistyka", z: "rzut" });
    expect(potem.wybranyWHero).toBe("sprzedaz");
  });

  it("byloPierwszeWybranie przełącza się raz, bo przybliżenie pokoju jest tylko przy pierwszym wyborze", () => {
    const start = stanPoczatkowy("");
    expect(start.byloPierwszeWybranie).toBe(false);
    const jeden = zmienStan(start, { typ: "wybierz", dzial: "marketing", z: "hero" });
    expect(jeden.byloPierwszeWybranie).toBe(true);
    const dwa = zmienStan(jeden, { typ: "wybierz", dzial: "logistyka", z: "rzut" });
    expect(dwa.byloPierwszeWybranie).toBe(true);
  });

  it("room_open przy zmianie działu i przy otwarciu panelu, nie przy ponownym kliku w otwarty dział", () => {
    const s = stanPoczatkowy("");
    expect(zdarzenieRoomOpen(s, s, "hero")).toBeNull();
    const po = zmienStan(s, { typ: "wybierz", dzial: "marketing", z: "rzut" });
    expect(zdarzenieRoomOpen(s, po, "rzut")).toEqual({
      nazwa: "room_open",
      params: { dzial: "marketing", z: "rzut" },
    });
    // Telefony są aktywne od wejścia: otwarcie ich panelu też jest wejściem do pokoju.
    const telefony = zmienStan(s, { typ: "wybierz", dzial: "telefony", z: "rzut" });
    expect(zdarzenieRoomOpen(s, telefony, "rzut")?.params.dzial).toBe("telefony");
    expect(zdarzenieRoomOpen(telefony, zmienStan(telefony, { typ: "wybierz", dzial: "telefony", z: "rzut" }), "rzut")).toBeNull();
  });

  // Uwaga Bartka 30.11: jeden klik w hero ma od razu pokazać dział. Przejście z obiektem leży między hero
  // a działami i skraca się w czasie przewijania, więc wybór z hero je zalicza (pomija), a inne źródła nie.
  it("wybór w hero zalicza przejście, bo klawisz od razu przewija do działów", () => {
    const s = stanPoczatkowy("");
    expect(zmienStan(s, { typ: "wybierz", dzial: "sprzedaz", z: "hero" }).przejscieZaliczone).toBe(true);
    expect(zmienStan(s, { typ: "wybierz", dzial: "sprzedaz", z: "rzut" }).przejscieZaliczone).toBe(false);
    expect(zmienStan(s, { typ: "wybierz", dzial: "sprzedaz", z: "kotwica" }).przejscieZaliczone).toBe(false);
  });
});
