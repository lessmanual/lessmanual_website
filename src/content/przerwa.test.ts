import { describe, expect, it } from "vitest";
import { PRZERWA, trwaPrzerwa } from "./przerwa";

describe("przerwa świąteczna (wyłączona 02.01.2027)", () => {
  it("zawsze zwraca false, również dla dawnego okna 24.12.2026 - 06.01.2027", () => {
    expect(trwaPrzerwa(new Date("2026-12-23T22:59:00Z"))).toBe(false);
    expect(trwaPrzerwa(new Date("2026-12-24T10:00:00Z"))).toBe(false);
    expect(trwaPrzerwa(new Date("2027-01-02T10:00:00Z"))).toBe(false);
    expect(trwaPrzerwa(new Date("2027-01-06T22:59:00Z"))).toBe(false);
    expect(trwaPrzerwa()).toBe(false);
  });

  it("nie zawiera komunikatu przerwy świątecznej", () => {
    expect(PRZERWA.zdanie).toBe("");
  });
});
