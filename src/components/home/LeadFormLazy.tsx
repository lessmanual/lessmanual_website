"use client";

import dynamic from "next/dynamic";
import { START } from "@/content/formularz";
import styles from "./LeadFormLazy.module.css";

// Formularz (z biblioteką Motion) ładujemy osobnym kawałkiem JS po hydratacji strony,
// żeby nie konkurował z pierwszym ekranem o pasmo i procesor (budżet LCP mobile 2,5 s).
// Formularz jest na końcu strony i nie niesie treści dla Google, więc SSR nie jest potrzebny.
// Zastępczy ekran startowy ma ten sam wygląd co pierwszy ekran formularza (bez skoku układu) i to samo id, żeby
// „Zacznij od Mapy AI” kliknięte przed doczytaniem formularza też przewijało do karty (przejdzDoFormularza).
const LeadForm = dynamic(() => import("@/components/form/LeadForm").then((m) => m.LeadForm), {
  ssr: false,
  loading: () => (
    <section id="formularz-karta" className={styles.placeholder} aria-label="Formularz kwalifikujący" aria-busy="true">
      <p className={styles.podpowiedz}>{START.podpowiedz}</p>
    </section>
  ),
});

export function LeadFormLazy() {
  return (
    <>
      <LeadForm />
      {/* Bez JS formularz się nie załaduje: zostaje bezpośredni kontakt (QA 11.11). */}
      <noscript>
        <p className="lm-small">
          Formularz wymaga JavaScriptu. Napisz na <a href="mailto:kontakt@lessmanual.ai">kontakt@lessmanual.ai</a>, a
          odpiszemy z terminem rozmowy.
        </p>
      </noscript>
    </>
  );
}
