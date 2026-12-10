import { describe, expect, it } from "vitest";
import { ADRES_CHRONIONY, ADRES_ZAPASOWY, czyDrogaZapasowa, wyslijZZapasem, type Wyslij } from "./wysylka";

// Dlaczego: skrypt ochrony przed botami w przeglądarce podmienia fetch i czeka na wyzwanie bez limitu czasu (QA 10.12).
// Gdy skrypt się nie załaduje (adblock, sieć) albo wyzwanie nie wróci, lead nie może zostać z błędem i bez zapisu w CRM.
// Droga zapasowa nie ma wyniku ochrony, więc serwer zapisze zgłoszenie i powiadomi Bartka, ale agent nie odpisze.

type Wywolanie = { adres: string; sygnal: AbortSignal | undefined };

function nagrywajacy(odpowiedz: (adres: string) => Promise<Response>): { wyslij: Wyslij; wywolania: Wywolanie[] } {
  const wywolania: Wywolanie[] = [];
  const wyslij: Wyslij = (adres, sygnal) => {
    wywolania.push({ adres, sygnal });
    return odpowiedz(adres);
  };
  return { wyslij, wywolania };
}

describe("wysyłka zgłoszenia z drogą zapasową", () => {
  it("ochrona działa: jedno wysłanie, bez drogi zapasowej (brak duplikatu leada)", async () => {
    const { wyslij, wywolania } = nagrywajacy(async () => new Response("ok"));
    const odpowiedz = await wyslijZZapasem(wyslij, 50);
    expect(await odpowiedz.text()).toBe("ok");
    expect(wywolania.map((w) => w.adres)).toEqual([ADRES_CHRONIONY]);
  });

  it("odpowiedź serwera z błędem nie uruchamia drogi zapasowej (zgłoszenie dotarło do serwera)", async () => {
    const { wyslij, wywolania } = nagrywajacy(async () => new Response("x", { status: 500 }));
    const odpowiedz = await wyslijZZapasem(wyslij, 50);
    expect(odpowiedz.status).toBe(500);
    expect(wywolania.map((w) => w.adres)).toEqual([ADRES_CHRONIONY]);
  });

  it("skrypt ochrony się nie ładuje: zgłoszenie idzie drogą zapasową", async () => {
    const { wyslij, wywolania } = nagrywajacy(async (adres) => {
      if (adres === ADRES_CHRONIONY) throw new Error("Error loading script");
      return new Response("zapas");
    });
    const odpowiedz = await wyslijZZapasem(wyslij, 50);
    expect(await odpowiedz.text()).toBe("zapas");
    expect(wywolania.map((w) => w.adres)).toEqual([ADRES_CHRONIONY, ADRES_ZAPASOWY]);
  });

  it("wyzwanie ochrony wisi: po limicie droga zapasowa, a spóźnione wysłanie chronione zostaje przerwane", async () => {
    const { wyslij, wywolania } = nagrywajacy((adres) =>
      adres === ADRES_CHRONIONY ? new Promise<Response>(() => undefined) : Promise.resolve(new Response("zapas")),
    );
    const odpowiedz = await wyslijZZapasem(wyslij, 20);
    expect(await odpowiedz.text()).toBe("zapas");
    expect(wywolania.map((w) => w.adres)).toEqual([ADRES_CHRONIONY, ADRES_ZAPASOWY]);
    // Przerwany sygnał sprawia, że fetch po spóźnionym wyzwaniu nie wyśle drugiego zgłoszenia.
    expect(wywolania[0]?.sygnal?.aborted).toBe(true);
  });
});

// Dlaczego: serwer musi odróżnić drogę zapasową, żeby Bartek zobaczył w mailu „przeglądarka nie przeszła ochrony”,
// a nie „bot”; seria takich zgłoszeń znaczy, że ochrona nie działa u wszystkich.
describe("rozpoznanie drogi zapasowej na serwerze", () => {
  it.each([
    ["https://www.lessmanual.ai/api/formularz/zapasowy", true],
    ["https://www.lessmanual.ai/api/formularz", false],
    ["https://www.lessmanual.ai/api/formularz?zapasowy", false],
  ])("%s -> %s", (adres, zapasowa) => {
    expect(czyDrogaZapasowa(adres)).toBe(zapasowa);
  });
});
