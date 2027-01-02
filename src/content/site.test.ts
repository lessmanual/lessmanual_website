import { describe, expect, it } from "vitest";
import { PROOF, opinieLabel } from "./site";

// Pasek dowodów pokazuje liczbę opinii z Map Google; zła odmiana („4 opinii”) psuje zdanie.
describe("opinieLabel", () => {
  it.each([
    [1, "1 opinia"],
    [4, "4 opinie"],
    [5, "5 opinii"],
    [12, "12 opinii"],
    [22, "22 opinie"],
  ])("%i -> %s", (liczba, oczekiwane) => {
    expect(opinieLabel(liczba)).toBe(oczekiwane);
  });
});

// Ujednolicone 31.12.2026 (audyt CMO): wizytówka Google pokazuje 5,0 i 4 opinie (zgodnie z home-v4.ts i llms.txt).
describe("ocena Google", () => {
  it("ma 4 opinie i 5,0 (ujednolicone z wizytówką Google, home-v4.ts i llms.txt)", () => {
    expect(PROOF.google?.reviews).toBe(4);
    expect(PROOF.google?.ratingValue).toBe(5);
  });
});
