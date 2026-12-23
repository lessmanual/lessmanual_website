"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import styles from "./zarzad.module.css";

type Stan = "gotowe" | "skopiowane" | "zaznaczone";

// Kopiuje całe polecenie do schowka. Gdy przeglądarka odmówi (stary Safari, webview Instagrama bez zgody na schowek),
// zaznacza tekst w polu, żeby wystarczyło „Kopiuj” z menu systemu.
export function KopiujPolecenie({
  tekst,
  poleId,
  etykieta = "Kopiuj polecenie",
}: {
  tekst: string;
  poleId: string;
  etykieta?: string;
}) {
  const [stan, setStan] = useState<Stan>("gotowe");

  async function kopiuj() {
    try {
      await navigator.clipboard.writeText(tekst);
      setStan("skopiowane");
    } catch {
      const pole = document.getElementById(poleId);
      if (pole instanceof HTMLTextAreaElement) {
        pole.focus();
        pole.setSelectionRange(0, pole.value.length);
      }
      setStan("zaznaczone");
    }
  }

  const napis =
    stan === "skopiowane"
      ? "Skopiowane"
      : stan === "zaznaczone"
        ? "Zaznaczone, wybierz Kopiuj"
        : etykieta;

  return (
    <button type="button" className="lm-btn lm-btn--primary" onClick={kopiuj} data-qa="kopiuj-polecenie">
      {stan === "skopiowane" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      <span className={styles.napis} aria-live="polite">
        {napis}
      </span>
    </button>
  );
}
