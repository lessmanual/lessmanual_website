// Wspólna ścieżka „idź do formularza” (Tak, to u nas, kafle dróg): przewija do #formularz i przenosi fokus na jego
// nagłówek, żeby klawiatura i czytnik ekranu zaczęły w formularzu, a nie tam, gdzie był kliknięty przycisk.
//
// `naKarte`: na telefonie nagłówek i wstęp sekcji zajmują cały ekran, więc zdanie o Mapie AI nad pierwszym pytaniem
// stało pod zgięciem i trzeba było przewijać (QA runda 3, 390 px). Wejście z Mapy AI na wąskim ekranie przewija
// prosto do karty formularza; fokus zostaje na nagłówku sekcji.
export function przejdzDoFormularza(opcje: { naKarte?: boolean } = {}): void {
  const sekcja = document.getElementById("formularz");
  if (!sekcja) return;
  const waskiEkran = window.matchMedia("(max-width: 600px)").matches;
  const karta = opcje.naKarte && waskiEkran ? document.getElementById("formularz-karta") : null;
  const cel = karta ?? sekcja;
  const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Płynne przewijanie o kilka tysięcy pikseli zatrzymywało się w połowie drogi (Chromium, 9000 px), więc daleki skok jest natychmiastowy.
  const daleko = Math.abs(cel.getBoundingClientRect().top) > 2 * window.innerHeight;
  cel.scrollIntoView({ block: "start", behavior: bezRuchu || daleko ? "instant" : "smooth" });
  // preventScroll: samo przewijanie już trwa, fokus nie może go przerwać ani skrócić.
  document.getElementById("formularz-title")?.focus({ preventScroll: true });
}
