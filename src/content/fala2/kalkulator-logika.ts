// Logika kalkulatora kosztu ręcznej pracy i zwrotu z systemu AI (/narzedzia/kalkulator-zwrotu).
// Czysta matematyka po stronie przeglądarki, bez zewnętrznych API i bez twardego cennika klas.
// Wszystkie wyniki są jawnie oznaczone jako orientacyjny szacunek na danych użytkownika.

export type TypProcesuId = "dokumenty" | "zamowienia" | "research" | "telefony";

export type WerdyktKod = "nie_teraz" | "na_granicy" | "ma_sens";

export interface TypProcesu {
  readonly id: TypProcesuId;
  readonly nazwa: string;
  readonly skrot: string;
  readonly opis: string;
  readonly gdzieZostajeCzlowiek: string;
  readonly udzialAutomatyzacjiOd: number;
  readonly udzialAutomatyzacjiDo: number;
  readonly domyslne: {
    readonly godzinyTygodniowo: number;
    readonly liczbaOsob: number;
    readonly kosztGodzinyPln: number;
    readonly udzialPoprawekProcent: number;
  };
}

export interface WejscieKalkulatora {
  readonly procesId: TypProcesuId;
  readonly godzinyTygodniowo: number;
  readonly liczbaOsob: number;
  readonly kosztGodzinyPln: number;
  readonly udzialPoprawekProcent: number;
}

export interface WerdyktKalkulatora {
  readonly kod: WerdyktKod;
  readonly tytul: string;
  readonly opis: string;
  readonly orientacyjnyZwrot: string;
}

export interface WynikKalkulatora {
  readonly wejsciePoKorekcie: WejscieKalkulatora;
  readonly proces: TypProcesu;
  readonly godzinyBazoweTygodniowo: number;
  readonly godzinyPoprawekTygodniowo: number;
  readonly godzinyLacznieTygodniowo: number;
  readonly godzinyMiesiecznie: number;
  readonly godzinyRocznie: number;
  readonly kosztMiesiecznyPln: number;
  readonly kosztRocznyPln: number;
  readonly godzinyDoOdzyskaniaRocznieOd: number;
  readonly godzinyDoOdzyskaniaRocznieDo: number;
  readonly oszczednoscMiesiecznaPlnOd: number;
  readonly oszczednoscMiesiecznaPlnDo: number;
  readonly oszczednoscRocznaPlnOd: number;
  readonly oszczednoscRocznaPlnDo: number;
  readonly werdykt: WerdyktKalkulatora;
}

export const TYGODNIE_W_MIESIACU = 4.33;
export const TYGODNIE_W_ROKU = 52;
export const UDZIAL_AUTOMATYZACJI_OD = 0.7;
export const UDZIAL_AUTOMATYZACJI_DO = 0.8;

export const PROG_CENOWY_ZASADA =
  "Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.";

export const LIMITY_KALKULATORA = {
  godzinyTygodniowo: { min: 0, max: 40, krok: 1 },
  liczbaOsob: { min: 0, max: 50, krok: 1 },
  kosztGodzinyPln: { min: 0, max: 500, krok: 5 },
  udzialPoprawekProcent: { min: 0, max: 50, krok: 1 },
} as const;

export const TYPY_PROCESOW: readonly TypProcesu[] = [
  {
    id: "dokumenty",
    nazwa: "Przepisywanie dokumentów i faktur",
    skrot: "Dokumenty i faktury",
    opis: "Odczyt dokumentów przyjęcia, faktur kosztowych i listów przewozowych z maila lub PDF do arkusza albo ERP.",
    gdzieZostajeCzlowiek:
      "Człowiek zatwierdza wyjątki, nieczytelne skany i pozycje z niezgodną kwotą.",
    udzialAutomatyzacjiOd: UDZIAL_AUTOMATYZACJI_OD,
    udzialAutomatyzacjiDo: UDZIAL_AUTOMATYZACJI_DO,
    domyslne: {
      godzinyTygodniowo: 6,
      liczbaOsob: 2,
      kosztGodzinyPln: 65,
      udzialPoprawekProcent: 12,
    },
  },
  {
    id: "zamowienia",
    nazwa: "Przyjmowanie zamówień z maili",
    skrot: "Zamówienia z maili",
    opis: "Czytanie zamówień z treści maila, PDF-ów i arkuszy oraz ręczne wprowadzanie pozycji do programu magazynowego.",
    gdzieZostajeCzlowiek:
      "Człowiek sprawdza brakujące kody towarów, nietypowe rabaty i zatwierdza szkic przed wystawieniem dokumentu.",
    udzialAutomatyzacjiOd: UDZIAL_AUTOMATYZACJI_OD,
    udzialAutomatyzacjiDo: UDZIAL_AUTOMATYZACJI_DO,
    domyslne: {
      godzinyTygodniowo: 8,
      liczbaOsob: 2,
      kosztGodzinyPln: 60,
      udzialPoprawekProcent: 10,
    },
  },
  {
    id: "research",
    nazwa: "Ręczny research firm i przetargów",
    skrot: "Research i przetargi",
    opis: "Codzienne przeglądanie ogłoszeń, przetargów i wiadomości o inwestycjach firm oraz przygotowanie tematów dla handlowców.",
    gdzieZostajeCzlowiek:
      "Handlowiec wybiera okazje warte kontaktu, prowadzi rozmowę i odpowiada za zamknięcie sprzedaży.",
    udzialAutomatyzacjiOd: UDZIAL_AUTOMATYZACJI_OD,
    udzialAutomatyzacjiDo: UDZIAL_AUTOMATYZACJI_DO,
    domyslne: {
      godzinyTygodniowo: 5,
      liczbaOsob: 3,
      kosztGodzinyPln: 80,
      udzialPoprawekProcent: 8,
    },
  },
  {
    id: "telefony",
    nazwa: "Odbieranie powtarzalnych telefonów",
    skrot: "Powtarzalne telefony",
    opis: "Odpowiadanie na stałe pytania klientów o terminy, godziny otwarcia, status zlecenia oraz umawianie wizyt.",
    gdzieZostajeCzlowiek:
      "Zespół przejmuje reklamacje, indywidualne wyceny oraz każdą rozmowę, w której klient prosi o człowieka.",
    udzialAutomatyzacjiOd: UDZIAL_AUTOMATYZACJI_OD,
    udzialAutomatyzacjiDo: UDZIAL_AUTOMATYZACJI_DO,
    domyslne: {
      godzinyTygodniowo: 7,
      liczbaOsob: 2,
      kosztGodzinyPln: 55,
      udzialPoprawekProcent: 15,
    },
  },
] as const;

export const DOMYSLNE_WEJSCIE_KALKULATORA: WejscieKalkulatora = {
  procesId: TYPY_PROCESOW[0].id,
  ...TYPY_PROCESOW[0].domyslne,
};

export function znajdzTypProcesu(id: TypProcesuId): TypProcesu {
  return TYPY_PROCESOW.find((p) => p.id === id) ?? TYPY_PROCESOW[0];
}

function przytnij(wartosc: number, min: number, max: number): number {
  if (!Number.isFinite(wartosc)) return min;
  if (wartosc < min) return min;
  if (wartosc > max) return max;
  return wartosc;
}

export function normalizujWejscie(wejscie: WejscieKalkulatora): WejscieKalkulatora {
  return {
    procesId: znajdzTypProcesu(wejscie.procesId).id,
    godzinyTygodniowo: Math.round(
      przytnij(
        wejscie.godzinyTygodniowo,
        LIMITY_KALKULATORA.godzinyTygodniowo.min,
        LIMITY_KALKULATORA.godzinyTygodniowo.max,
      ),
    ),
    liczbaOsob: Math.round(
      przytnij(
        wejscie.liczbaOsob,
        LIMITY_KALKULATORA.liczbaOsob.min,
        LIMITY_KALKULATORA.liczbaOsob.max,
      ),
    ),
    kosztGodzinyPln: Math.round(
      przytnij(
        wejscie.kosztGodzinyPln,
        LIMITY_KALKULATORA.kosztGodzinyPln.min,
        LIMITY_KALKULATORA.kosztGodzinyPln.max,
      ),
    ),
    udzialPoprawekProcent: Math.round(
      przytnij(
        wejscie.udzialPoprawekProcent,
        LIMITY_KALKULATORA.udzialPoprawekProcent.min,
        LIMITY_KALKULATORA.udzialPoprawekProcent.max,
      ),
    ),
  };
}

function ocenWerdykt(
  kosztRocznyPln: number,
  oszczednoscRocznaPlnOd: number,
  oszczednoscRocznaPlnDo: number,
): WerdyktKalkulatora {
  if (kosztRocznyPln === 0 || oszczednoscRocznaPlnDo < 18000) {
    return {
      kod: "nie_teraz",
      tytul: "Na dziś skala jest za mała na system na miarę",
      opis:
        "Przy tych liczbach roczny koszt ręcznej pracy jest poniżej progu, przy którym wdrożenie szybko się zwraca (" +
        "pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto). " +
        "Lepiej na razie uprościć arkusz albo szablon i wrócić do automatyzacji, gdy liczba spraw urośnie.",
      orientacyjnyZwrot:
        kosztRocznyPln === 0
          ? "Brak danych kosztowych do wyliczenia zwrotu"
          : "Powyżej 12 miesięcy względem progu od kilkunastu tys. zł netto",
    };
  }

  if (oszczednoscRocznaPlnOd < 36000) {
    return {
      kod: "na_granicy",
      tytul: "Na granicy opłacalności: warto policzyć też koszt pomyłek i opóźnień",
      opis:
        "Sama wartość odzyskanego czasu jest blisko progu wejścia (pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto). " +
        "Wdrożenie ma sens, jeśli proces blokuje sprzedaż, powoduje drogie pomyłki albo uzależnia firmę od jednej osoby. " +
        "Sprawdzimy to uczciwie na 45-minutowej rozmowie przed jakimkolwiek kosztem.",
      orientacyjnyZwrot: "Orientacyjnie 6-12 miesięcy (zależnie od zakresu integracji)",
    };
  }

  const orientacyjnyZwrot =
    oszczednoscRocznaPlnOd >= 72000
      ? "Orientacyjnie poniżej 4-6 miesięcy (szacunek na Twoich liczbach)"
      : "Orientacyjnie około 4-8 miesięcy (szacunek na Twoich liczbach)";

  return {
    kod: "ma_sens",
    tytul: "Wdrożenie ma wyraźny sens ekonomiczny",
    opis:
      "Na Twoich danych roczna wartość odzyskanego czasu przekracza orientacyjny próg pierwszego systemu " +
      "(pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto). " +
      "Przy tej skali warto zacząć od jednego procesu na próbce Twoich danych i sprawdzić integracje z programami firmy.",
    orientacyjnyZwrot,
  };
}

export function obliczZwrot(wejscie: WejscieKalkulatora): WynikKalkulatora {
  const czyste = normalizujWejscie(wejscie);
  const proces = znajdzTypProcesu(czyste.procesId);

  const godzinyBazoweTygodniowo = czyste.godzinyTygodniowo * czyste.liczbaOsob;
  const godzinyPoprawekTygodniowo =
    godzinyBazoweTygodniowo * (czyste.udzialPoprawekProcent / 100);
  const godzinyLacznieTygodniowo =
    godzinyBazoweTygodniowo + godzinyPoprawekTygodniowo;

  const godzinyMiesiecznie =
    Math.round(godzinyLacznieTygodniowo * TYGODNIE_W_MIESIACU * 10) / 10;
  const godzinyRocznie = Math.round(godzinyLacznieTygodniowo * TYGODNIE_W_ROKU);

  const kosztMiesiecznyPln = Math.round(
    godzinyLacznieTygodniowo * TYGODNIE_W_MIESIACU * czyste.kosztGodzinyPln,
  );
  const kosztRocznyPln = Math.round(
    godzinyLacznieTygodniowo * TYGODNIE_W_ROKU * czyste.kosztGodzinyPln,
  );

  const godzinyDoOdzyskaniaRocznieOd = Math.round(
    godzinyRocznie * proces.udzialAutomatyzacjiOd,
  );
  const godzinyDoOdzyskaniaRocznieDo = Math.round(
    godzinyRocznie * proces.udzialAutomatyzacjiDo,
  );

  const oszczednoscMiesiecznaPlnOd = Math.round(
    kosztMiesiecznyPln * proces.udzialAutomatyzacjiOd,
  );
  const oszczednoscMiesiecznaPlnDo = Math.round(
    kosztMiesiecznyPln * proces.udzialAutomatyzacjiDo,
  );

  const oszczednoscRocznaPlnOd = Math.round(
    kosztRocznyPln * proces.udzialAutomatyzacjiOd,
  );
  const oszczednoscRocznaPlnDo = Math.round(
    kosztRocznyPln * proces.udzialAutomatyzacjiDo,
  );

  const werdykt = ocenWerdykt(
    kosztRocznyPln,
    oszczednoscRocznaPlnOd,
    oszczednoscRocznaPlnDo,
  );

  return {
    wejsciePoKorekcie: czyste,
    proces,
    godzinyBazoweTygodniowo,
    godzinyPoprawekTygodniowo,
    godzinyLacznieTygodniowo,
    godzinyMiesiecznie,
    godzinyRocznie,
    kosztMiesiecznyPln,
    kosztRocznyPln,
    godzinyDoOdzyskaniaRocznieOd,
    godzinyDoOdzyskaniaRocznieDo,
    oszczednoscMiesiecznaPlnOd,
    oszczednoscMiesiecznaPlnDo,
    oszczednoscRocznaPlnOd,
    oszczednoscRocznaPlnDo,
    werdykt,
  };
}

export function formatujLiczbe(wartosc: number): string {
  const zaokraglona = Math.round(Number.isFinite(wartosc) ? wartosc : 0);
  const znak = zaokraglona < 0 ? "-" : "";
  const cyfry = String(Math.abs(zaokraglona));
  const grupy: string[] = [];
  for (let i = cyfry.length; i > 0; i -= 3) {
    grupy.unshift(cyfry.slice(Math.max(0, i - 3), i));
  }
  return `${znak}${grupy.join(" ")}`;
}

export function formatujPln(kwota: number): string {
  return `${formatujLiczbe(kwota)} zł`;
}
