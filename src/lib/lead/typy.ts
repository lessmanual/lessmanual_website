// Typy zgłoszenia z formularza. Zgłoszenie po `parsujZgloszenie` jest już poprawne:
// dalszy kod (decyzja, CRM, mail) nie sprawdza go ponownie.

export type WybranaOdpowiedz = {
  ids: readonly string[];
  /** Teksty z pól „inne” i nazw programów, kluczem jest id odpowiedzi. */
  teksty: Readonly<Record<string, string>>;
};

export type OdpowiedziZgloszenia = Readonly<Record<string, WybranaOdpowiedz>>;

export type DaneKontaktowe = {
  imie: string;
  firma: string;
  /** Znormalizowany adres z `https://`. */
  strona: string;
  /** Małymi literami. */
  email: string;
  telefon: string | null;
  /** Opcjonalna odpowiedź klienta na „Skąd o nas wiesz?” (Fala 1, 31.12.2026). */
  skad: string | null;
};

export type ZgloszeniePelne = {
  rodzaj: "zgloszenie";
  wersja: string;
  odpowiedzi: OdpowiedziZgloszenia;
  kontakt: DaneKontaktowe;
  /** Opcjonalna zgoda na e-mailowe informacje o systemach; brak pola w żądaniu = false. */
  zgodaMarketing: boolean;
  /** Kanał wejścia (`utm_source` albo strona odsyłająca), już znormalizowany; null = brak danych. */
  kanal: string | null;
  /** Pierwsza ścieżka w karcie (bez query), np. `/blog/ile-kosztuje-wdrozenie-ai-2026`; null = brak danych. Idzie do `metadata` w CRM. */
  stronaWejscia: string | null;
};

export type ZgloszenieOdsiew = {
  rodzaj: "odsiew";
  wersja: string;
  odpowiedzi: OdpowiedziZgloszenia;
  email: string;
  zgodaMarketing: boolean;
  /** Kanał wejścia (`utm_source` albo strona odsyłająca), już znormalizowany; null = brak danych. */
  kanal: string | null;
  /** Pierwsza ścieżka w karcie (bez query), np. `/blog/ile-kosztuje-wdrozenie-ai-2026`; null = brak danych. Idzie do `metadata` w CRM. */
  stronaWejscia: string | null;
};

export type Zgloszenie = ZgloszeniePelne | ZgloszenieOdsiew;

export type Wynik<T> = { ok: true; wartosc: T } | { ok: false; blad: string };

export type PoleKontaktu = "imie" | "firma" | "strona" | "email" | "telefon" | "skad";
