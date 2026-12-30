import { describe, expect, it } from "vitest";
import { PRZERWA, trwaPrzerwa } from "./przerwa";

describe("przerwa świąteczna", () => {
  it("trwa od pierwszej do ostatniej minuty podanych dni, według czasu polskiego", () => {
    expect(trwaPrzerwa(new Date("2026-12-23T22:59:00Z"))).toBe(false);
    expect(trwaPrzerwa(new Date("2026-12-23T23:00:00Z"))).toBe(true);
    expect(trwaPrzerwa(new Date("2027-01-06T22:59:00Z"))).toBe(true);
    expect(trwaPrzerwa(new Date("2027-01-06T23:00:00Z"))).toBe(false);
  });

  it("zdanie podaje te same dni co daty", () => {
    expect(PRZERWA.zdanie).toContain("24 grudnia do 6 stycznia");
  });
});
