import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { nazwyCookiesGa, trackEvent, zbudujSkryptGa, ZDARZENIE_KALENDARZA, ZDARZENIE_ODSIEWU } from "@/lib/analytics";

describe("trackEvent", () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, "window");
  });

  it("reports that an event was not sent without an active Google tag", () => {
    expect(trackEvent("growth_map_form_started")).toBe(false);
  });

  it("reports success only after passing the event to the active Google tag", () => {
    const calls: unknown[][] = [];
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        gtag: (...args: unknown[]) => calls.push(args),
      },
    });

    expect(
      trackEvent("growth_map_form_started", {
        delivery_mode: "manual_email",
      }),
    ).toBe(true);
    expect(calls).toEqual([
      [
        "event",
        "growth_map_form_started",
        {
          delivery_mode: "manual_email",
        },
      ],
    ]);
  });
});

describe("zbudujSkryptGa", () => {
  it("denies all consent types by default before config and never uses anonymize_ip", () => {
    const skrypt = zbudujSkryptGa("G-TEST123");
    expect(skrypt.indexOf("'consent','default'")).toBeLessThan(skrypt.indexOf("'config'"));
    for (const klucz of ["analytics_storage", "ad_storage", "ad_user_data", "ad_personalization"]) {
      expect(skrypt).toContain(`${klucz}:'denied'`);
    }
    expect(skrypt).not.toContain("anonymize_ip");
    expect(skrypt).toContain('"G-TEST123"');
  });
});

describe("nazwyCookiesGa", () => {
  it("picks only Google Analytics cookie names", () => {
    expect(nazwyCookiesGa("a=1; _ga=GA1.1.2; _ga_ABC123=x; _gid=3; inne=4")).toEqual([
      "_ga",
      "_ga_ABC123",
      "_gid",
    ]);
    expect(nazwyCookiesGa("")).toEqual([]);
  });
});

// Zdarzenie kluczowe GA4 to `form_submit`. Gdy trasa odsiewu je wysyła, raport liczy odmowy jako leady.
describe("zdarzenie odsiewu", () => {
  it("ma własną nazwę, różną od form_submit", () => {
    expect(ZDARZENIE_ODSIEWU).toBe("form_odsiew");
    expect(ZDARZENIE_ODSIEWU).not.toBe("form_submit");
  });

  it("LeadForm wysyła form_submit tylko dla tras z rozmową lub dużej firmy, nigdy dla odsiewu, oraz calendar_click przy kalendarzu", () => {
    const zrodlo = readFileSync("src/components/form/LeadForm.tsx", "utf-8");
    expect(zrodlo).not.toMatch(/trackEvent\("form_submit",\s*\{\s*route:\s*"odsiew"/);
    expect(zrodlo).toContain("trackEvent(ZDARZENIE_ODSIEWU");
    expect(ZDARZENIE_KALENDARZA).toBe("calendar_click");
    expect(zrodlo).toContain("trackEvent(ZDARZENIE_KALENDARZA");
  });
});
