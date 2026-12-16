"use client";

import type { ReactNode } from "react";
import styles from "./HeroV4.module.css";

// Zachęta „Obejrzyj film” pod filmem hero to przycisk: robi to samo co klik w play (QA 10.12 runda 2, N4: wyglądała
// jak link, a nie reagowała). Nie ma własnej logiki odtwarzania, tylko klika przycisk filmu w tej samej ramce.
// Czytnik ekranu ma przycisk „Odtwórz film” w ramce, więc zachęta jest aria-hidden i poza kolejką tabulatora:
// jeden przycisk dla klawiatury i czytnika, bez podwójnego ogłaszania.
export function ZachetaFilmu({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      className={styles.zacheta}
      aria-hidden="true"
      tabIndex={-1}
      data-qa="hero-zacheta"
      onClick={(zdarzenie) => {
        zdarzenie.currentTarget
          .closest<HTMLElement>('[data-qa="hero-film"]')
          ?.querySelector<HTMLButtonElement>('[data-qa="hero-odtworz"]')
          ?.click();
      }}
    >
      {children}
    </button>
  );
}
