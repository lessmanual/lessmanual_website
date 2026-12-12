import { describe, expect, it } from "vitest";
import { ocenaMetryki, parametryWebVitals } from "./web-vitals";

describe("parametryWebVitals", () => {
  it("LCP i INP idą w milisekundach, zaokrąglone, z oceną według progów web.dev", () => {
    expect(parametryWebVitals({ name: "LCP", value: 2433.7 }, "/")).toEqual({
      metryka: "LCP",
      wartosc: 2434,
      ocena: "good",
      strona: "/",
    });
    expect(parametryWebVitals({ name: "INP", value: 350 }, "/systemy")?.ocena).toBe("needs-improvement");
    expect(parametryWebVitals({ name: "LCP", value: 9100 }, "/")?.ocena).toBe("poor");
  });

  // Bez mnożenia CLS 0,0123 po zaokrągleniu byłby 0 i raport nie odróżniałby dobrej strony od złej.
  it("CLS idzie razy 1000, żeby zaokrąglenie do całości nie zerowało wartości", () => {
    expect(parametryWebVitals({ name: "CLS", value: 0.0123 }, "/")).toMatchObject({ wartosc: 12, ocena: "good" });
    expect(parametryWebVitals({ name: "CLS", value: 0.3 }, "/")).toMatchObject({ wartosc: 300, ocena: "poor" });
  });

  it("progi są włącznie po stronie lepszej oceny", () => {
    expect(ocenaMetryki("LCP", 2500)).toBe("good");
    expect(ocenaMetryki("LCP", 4000)).toBe("needs-improvement");
    expect(ocenaMetryki("CLS", 0.1)).toBe("good");
  });

  it("metryk innych niż LCP, INP i CLS nie wysyłamy", () => {
    expect(parametryWebVitals({ name: "TTFB", value: 100 }, "/")).toBeNull();
    expect(parametryWebVitals({ name: "FCP", value: 100 }, "/")).toBeNull();
  });
});
