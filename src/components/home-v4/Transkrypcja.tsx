import { HOME_V4 } from "@/content/home-v4";
import { filmSeo, type FilmSeoId } from "@/content/filmy-seo";
import { twardeSpacje } from "@/lib/twarde-spacje";
import styles from "./Transkrypcja.module.css";

// Pełny tekst lektora pod filmem, zwinięty, ale otwierany przez każdego (09.12). To ta sama treść, którą niesie
// VideoObject w JSON-LD: nic nie jest ukryte przed człowiekiem, a roboty i czytnik ekranu dostają ją w HTML.
// Film bez wpisu w filmySeo() (system bez pliku) nie ma transkrypcji, więc komponent nic nie rysuje.
export function Transkrypcja({ film }: { film: FilmSeoId }) {
  const dane = filmSeo(film);
  if (dane === null) return null;
  return (
    <details className={styles.transkrypcja} data-qa="transkrypcja">
      <summary className={styles.naglowek}>{HOME_V4.dzialy.panel.transkrypcja}</summary>
      <p className={styles.tekst}>{twardeSpacje(dane.transkrypcja)}</p>
    </details>
  );
}
