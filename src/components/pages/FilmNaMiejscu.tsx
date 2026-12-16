"use client";

import { useEffect, useRef, useState } from "react";
import type { DzialId, KartaFilm } from "@/content/home-v4";
import { FilmSystemu } from "@/components/home-v4/KartaSystem";
import styles from "./systemy.module.css";

// „Obejrzyj film” dla systemów bez podstrony opisu (Recepcja, Operacje): film otwiera się na miejscu i od razu rusza,
// zamiast wyrzucać na stronę główną (QA 10.12 runda 2, N8). Przycisk niesie aria-expanded, bo pokazuje i chowa film.
export function FilmNaMiejscu({ karta, dzial, etykieta }: { karta: KartaFilm; dzial: DzialId; etykieta: string }) {
  const [otwarty, setOtwarty] = useState(false);
  const filmRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!otwarty) return;
    // Klik w przycisk daje krótkie przyzwolenie przeglądarki na odtwarzanie; uruchamiamy ten sam play co w panelu na głównej.
    filmRef.current?.querySelector<HTMLButtonElement>('[data-qa="odtworz"]')?.click();
  }, [otwarty]);

  return (
    <>
      <div className={styles.akcje}>
        <button
          type="button"
          className="lm-link"
          data-qa="panel-systemu"
          aria-expanded={otwarty}
          onClick={() => setOtwarty((teraz) => !teraz)}
        >
          {etykieta}
        </button>
      </div>
      {otwarty ? (
        <div className={styles.filmNaMiejscu} ref={filmRef} data-qa="film-na-miejscu">
          <FilmSystemu karta={karta} dzial={dzial} />
        </div>
      ) : null}
    </>
  );
}
