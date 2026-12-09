import { describe, expect, it } from "vitest";
import { MAX_SKOK_S, dodajPrzedzial, pokrycieSekundy, przyrostObejrzany, progiDoWyslania, zdarzenieDlaProgu } from "@/lib/wideo-pomiar";

describe("przyrostObejrzany", () => {
  it("liczy normalny krok odtwarzania", () => {
    expect(przyrostObejrzany(10, 10.25)).toBeCloseTo(0.25);
  });

  it("nie zalicza przewinięcia do przodu (skok ponad próg)", () => {
    expect(przyrostObejrzany(10, 10 + MAX_SKOK_S + 0.1)).toBe(0);
    expect(przyrostObejrzany(10, 40)).toBe(0);
  });

  it("nie zalicza cofnięcia ani braku punktu odniesienia", () => {
    expect(przyrostObejrzany(40, 10)).toBe(0);
    expect(przyrostObejrzany(null, 10)).toBe(0);
  });
});

describe("progiDoWyslania", () => {
  it("nic przed rozpoczęciem oglądania", () => {
    expect(progiDoWyslania(0, 40, [])).toEqual([]);
  });

  it("pierwsza obejrzana sekunda daje start", () => {
    expect(progiDoWyslania(0.3, 40, [])).toEqual(["start"]);
  });

  it("zwraca progi po kolei, gdy kilka naraz zostało przekroczonych", () => {
    expect(progiDoWyslania(31, 40, [])).toEqual(["start", 25, 50, 75]);
  });

  it("każdy próg najwyżej raz: już wysłane są pomijane", () => {
    expect(progiDoWyslania(30, 40, ["start", 25, 50])).toEqual([75]);
    expect(progiDoWyslania(30, 40, ["start", 25, 50, 75])).toEqual([]);
  });

  it("przewinięcie do końca bez oglądania nie zalicza progów (mała suma obejrzanych sekund)", () => {
    // widz obejrzał 2 s i skoczył na 38 s: suma nadal 2 s
    expect(progiDoWyslania(2, 40, ["start"])).toEqual([]);
  });

  it("100% dopiero przy prawie całym obejrzanym filmie", () => {
    expect(progiDoWyslania(38, 40, ["start", 25, 50, 75, 90])).toEqual([]);
    expect(progiDoWyslania(39, 40, ["start", 25, 50, 75, 90])).toEqual([100]);
  });

  it("film krótszy niż próg skoku: jedna sekunda w całości daje wszystkie progi", () => {
    expect(progiDoWyslania(1, 1, [])).toEqual(["start", 25, 50, 75, 90, 100]);
  });

  it("nieznana albo zerowa długość nie daje progów", () => {
    expect(progiDoWyslania(5, 0, [])).toEqual([]);
    expect(progiDoWyslania(5, Number.NaN, [])).toEqual([]);
    expect(progiDoWyslania(5, Number.POSITIVE_INFINITY, [])).toEqual([]);
  });
});

describe("zdarzenieDlaProgu", () => {
  it("mapuje próg na nazwę zdarzenia GA4 i procent", () => {
    expect(zdarzenieDlaProgu("start")).toEqual({ nazwa: "wideo_start" });
    expect(zdarzenieDlaProgu(50)).toEqual({ nazwa: "wideo_postep", procent: 50 });
    expect(zdarzenieDlaProgu(100)).toEqual({ nazwa: "wideo_koniec" });
  });
});

describe("pokrycie osi filmu (F2)", () => {
  it("scala zachodzące i stykające się przedziały", () => {
    const przedzialy = dodajPrzedzial(dodajPrzedzial(dodajPrzedzial([], 0, 10), 5, 15), 15, 20);
    expect(przedzialy).toEqual([[0, 20]]);
    expect(pokrycieSekundy(przedzialy)).toBe(20);
  });

  it("zostawia rozłączne przedziały osobno", () => {
    const przedzialy = dodajPrzedzial(dodajPrzedzial([], 30, 35), 0, 10);
    expect(przedzialy).toEqual([[0, 10], [30, 35]]);
    expect(pokrycieSekundy(przedzialy)).toBe(15);
  });

  it("ponowne obejrzenie 0-20 s z 40 s nie daje 75%: progi z pokrycia, nie z sumy czasu", () => {
    // widz obejrzał 0-20, cofnął i obejrzał 0-20 jeszcze raz (suma czasu 40 s, pokrycie 20 s)
    const przedzialy = dodajPrzedzial(dodajPrzedzial([], 0, 20), 0, 20);
    const progi = progiDoWyslania(pokrycieSekundy(przedzialy), 40, []);
    expect(progi).toEqual(["start", 25, 50]);
  });

  it("pusty przedział (od >= do) nic nie zmienia", () => {
    expect(dodajPrzedzial([[0, 5]], 7, 7)).toEqual([[0, 5]]);
  });
});
