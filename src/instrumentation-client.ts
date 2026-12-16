// Niewidoczna ochrona przed botami (Vercel BotID): klient rozwiązuje wyzwanie i dołącza wynik do wysłania formularza.
// Chronimy tylko POST /api/formularz, bo tylko on może wywołać mail agenta na wpisany adres (root 10.12).
import { initBotId } from "botid/client/core";

initBotId({
  protect: [{ path: "/api/formularz", method: "POST" }],
});
