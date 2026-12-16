// POST /api/formularz/zapasowy: ta sama obsługa co /api/formularz, dla przeglądarki, w której ochrona BotID
// nie zadziałała (skrypt się nie załadował albo wyzwanie nie wróciło w limicie, src/lib/lead/wysylka.ts).
// route.ts rozpoznaje ten adres (czyDrogaZapasowa): zgłoszenie trafia do CRM i do Bartka ze stanem
// „przeglądarka nie przeszła ochrony”, a autoodpowiedź agenta jest wstrzymana. Bot wysyłający tu bezpośrednio
// przechodzi te same limity i nie dostaje agenta, więc ta droga nie omija ochrony.
export { POST } from "../route";

// Konfiguracja segmentu musi być literałem w tym pliku (Next analizuje ją statycznie), wartości jak w ../route.ts.
export const runtime = "nodejs";
export const preferredRegion = "fra1";
