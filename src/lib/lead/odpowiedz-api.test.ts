import { describe, expect, it } from "vitest";
import { wstrzymanieAutoodpowiedzi } from "./autoodpowiedz";
import { czytajStanAutoodpowiedzi, stanDlaKlienta } from "./odpowiedz-api";
import type { StanAutoodpowiedzi } from "./podsumowanie";

describe("stanDlaKlienta: kiedy strona wolno obiecać mail w kilka minut", () => {
  it("zwykła droga z przyjęciem przez agenta daje „przyjeta”", () => {
    expect(stanDlaKlienta("przyjete")).toBe("przyjeta");
  });

  it("każdy inny stan agenta daje „brak”, bo agent celowo nie wysyła maila", () => {
    const inne: StanAutoodpowiedzi[] = [
      "duplikat",
      "pominiete",
      "blad",
      "wstrzymana_bot",
      "wstrzymana_blad_ochrony",
      "wstrzymana_bez_ochrony",
    ];
    for (const stan of inne) {
      expect(stanDlaKlienta(stan), stan).toBe("brak");
    }
  });

  it("BotID bez potwierdzenia człowieka (bot, błąd, droga zapasowa) daje „brak”", () => {
    for (const wynik of ["bot", "blad", "bez_ochrony"] as const) {
      const wstrzymanie = wstrzymanieAutoodpowiedzi(wynik);
      expect(wstrzymanie, wynik).not.toBeNull();
      if (wstrzymanie !== null) {
        expect(stanDlaKlienta(wstrzymanie), wynik).toBe("brak");
      }
    }
  });
});

describe("czytajStanAutoodpowiedzi: parsowanie odpowiedzi API po stronie klienta", () => {
  it("pole „przyjeta” jest odczytane", () => {
    expect(czytajStanAutoodpowiedzi({ ok: true, route: "A", autoodpowiedz: "przyjeta" })).toBe("przyjeta");
  });

  it("brak pola (stara wersja serwera, honeypot) to „brak”", () => {
    expect(czytajStanAutoodpowiedzi({ ok: true, route: "A" })).toBe("brak");
  });

  it("obca wartość i nie-obiekt to „brak”", () => {
    expect(czytajStanAutoodpowiedzi({ autoodpowiedz: "tak" })).toBe("brak");
    expect(czytajStanAutoodpowiedzi({ autoodpowiedz: true })).toBe("brak");
    expect(czytajStanAutoodpowiedzi(null)).toBe("brak");
    expect(czytajStanAutoodpowiedzi("przyjeta")).toBe("brak");
  });
});
