import type { RodzajPracy } from "@/content/wspolpraca-warianty";
import { Bzyk } from "@/components/site/Bzyk";
import styles from "./Ilustracje.module.css";

// Ilustracje etapów w stylu strony: miedź, turkus Bzyka, jasne tło. Dekoracyjne (aria-hidden): sens niesie tekst obok.
// Ruch (mrugnięcie, puls) tylko przy prefers-reduced-motion: no-preference, bez niego obraz stoi w stanie końcowym.

const MIEDZ = "#B87333";
const MIEDZ_CIEMNA = "#8A4F1C";
const TURKUS = "#3FD0C2";
const ATRAMENT = "#0A0A0A";

function Etap1() {
  return (
    <>
      <g className={styles.babelek}>
        <path d="M22 26h86a14 14 0 0 1 14 14v22a14 14 0 0 1-14 14H58l-18 14v-14H22a14 14 0 0 1-14-14V40a14 14 0 0 1 14-14z" fill="#fff" stroke={ATRAMENT} strokeWidth="2" />
        <circle cx="38" cy="51" r="5" fill={TURKUS} />
        <circle cx="58" cy="51" r="5" fill={TURKUS} />
        <circle cx="78" cy="51" r="5" fill={TURKUS} />
      </g>
      <g className={`${styles.babelek} ${styles.opoznienie1}`}>
        <path d="M138 44h84a14 14 0 0 1 14 14v22a14 14 0 0 1-14 14h-18v14l-18-14h-48a14 14 0 0 1-14-14V58a14 14 0 0 1 14-14z" fill={MIEDZ} />
        <rect x="150" y="58" width="68" height="6" rx="3" fill="#fff" />
        <rect x="150" y="72" width="46" height="6" rx="3" fill="#fff" opacity=".8" />
      </g>
      <g className={`${styles.babelek} ${styles.opoznienie2}`}>
        <rect x="84" y="104" width="76" height="46" rx="8" fill="#fff" stroke={ATRAMENT} strokeWidth="2" />
        <rect x="95" y="115" width="38" height="5" rx="2.5" fill="#D9C7B0" />
        <rect x="95" y="126" width="54" height="5" rx="2.5" fill="#D9C7B0" />
        <rect x="95" y="137" width="30" height="5" rx="2.5" fill="#D9C7B0" />
        <circle cx="154" cy="108" r="13" fill={TURKUS} stroke={ATRAMENT} strokeWidth="2" />
        <path d="M148 108l4 4 8-8" fill="none" stroke={ATRAMENT} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
}

function Etap2() {
  return (
    <>
      <g>
        <rect x="8" y="30" width="44" height="26" rx="7" fill="#fff" stroke={ATRAMENT} strokeWidth="2" />
        <rect x="8" y="68" width="44" height="26" rx="7" fill="#fff" stroke={ATRAMENT} strokeWidth="2" />
        <rect x="8" y="106" width="44" height="26" rx="7" fill="#fff" stroke={ATRAMENT} strokeWidth="2" />
        <path d="M18 43h24M18 81h24M18 119h24" stroke="#D9C7B0" strokeWidth="5" strokeLinecap="round" />
        <path className={styles.przeplyw} d="M54 43C80 43 78 80 96 80M54 81h42M54 119c26 0 24-39 42-39" fill="none" stroke={MIEDZ} strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <g>
        <rect x="96" y="44" width="76" height="72" rx="18" fill={MIEDZ} />
        <rect x="96" y="44" width="76" height="72" rx="18" fill="none" stroke={MIEDZ_CIEMNA} strokeWidth="2" />
        <circle className={styles.oko} cx="120" cy="74" r="7" fill={TURKUS} />
        <circle className={styles.oko} cx="148" cy="74" r="7" fill={TURKUS} />
        <path d="M118 96q16 10 32 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g>
        <path d="M172 80h26" stroke={MIEDZ} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="196" y="52" width="38" height="56" rx="7" fill="#fff" stroke={ATRAMENT} strokeWidth="2" />
        <path d="M204 70l5 5 9-10M204 90l5 5 9-10" fill="none" stroke={ATRAMENT} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="226" cy="56" r="9" fill={TURKUS} stroke={ATRAMENT} strokeWidth="2" />
      </g>
      <path d="M100 140h68" stroke="#B9A58E" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" />
    </>
  );
}

function Etap3() {
  return (
    <>
      <g stroke={MIEDZ} strokeWidth="2.5" strokeLinecap="round" fill="none">
        <path d="M100 66L58 38M140 66l42-28M120 98v34" />
      </g>
      <rect x="32" y="20" width="42" height="36" rx="10" fill="#fff" stroke={ATRAMENT} strokeWidth="2" />
      <rect x="166" y="20" width="42" height="36" rx="10" fill="#fff" stroke={ATRAMENT} strokeWidth="2" />
      <rect x="99" y="128" width="42" height="26" rx="10" fill="none" stroke={MIEDZ_CIEMNA} strokeWidth="2.4" strokeDasharray="5 4" />
      <path d="M120 135v12M114 141h12" stroke={MIEDZ_CIEMNA} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="120" cy="82" r="32" fill={MIEDZ} stroke={MIEDZ_CIEMNA} strokeWidth="2" />
      <path className={styles.puls} d="M96 84h14l6-16 10 30 8-20 4 6h12" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="53" cy="34" r="5" fill={TURKUS} />
      <circle cx="187" cy="34" r="5" fill={TURKUS} />
      <path d="M40 46h26M174 46h26" stroke="#D9C7B0" strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

type IlustracjaProps = { nr: 1 | 2 | 3; className?: string };

/** Ilustracja etapu 1-3 na tle ciepłej karty. */
export function IlustracjaEtapu({ nr, className }: IlustracjaProps) {
  return (
    <svg
      viewBox="0 0 240 160"
      className={className ? `${styles.ilustracja} ${className}` : styles.ilustracja}
      aria-hidden="true"
      focusable="false"
    >
      {nr === 1 ? <Etap1 /> : nr === 2 ? <Etap2 /> : <Etap3 />}
    </svg>
  );
}

/** Ikona rodzaju pracy po naszej stronie (tor „My”). */
export function IkonaPracy({ rodzaj, size = 28 }: { rodzaj: RodzajPracy; size?: number }) {
  const wspolne = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
      {rodzaj === "zakres" ? (
        <g {...wspolne}>
          <rect x="7" y="4" width="18" height="24" rx="3" />
          <path d="M11 11h10M11 16h10M11 21h6" />
        </g>
      ) : rodzaj === "budowa" ? (
        <g {...wspolne}>
          <rect x="4" y="17" width="10" height="10" rx="2" />
          <rect x="18" y="17" width="10" height="10" rx="2" />
          <rect x="11" y="5" width="10" height="10" rx="2" />
        </g>
      ) : rodzaj === "testy" ? (
        <g {...wspolne}>
          <circle cx="16" cy="16" r="12" />
          <path d="M10.5 16.5l4 4 7-8" />
        </g>
      ) : rodzaj === "pilnowanie" ? (
        <g {...wspolne}>
          <path d="M2.5 16S8 7 16 7s13.5 9 13.5 9S24 25 16 25 2.5 16 2.5 16z" />
          <circle cx="16" cy="16" r="4" />
        </g>
      ) : (
        <g {...wspolne}>
          <rect x="5" y="4" width="22" height="24" rx="3" />
          <path d="M10 22v-5M16 22V11M22 22v-8" />
        </g>
      )}
    </svg>
  );
}

const KSZTALTY_SYSTEMOW = [
  "M6 9a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H14l-6 5v-5a3 3 0 0 1-2-3z",
  "M4 9l12 9 12-9M4 8h24v16H4z",
  "M8 4h11l6 6v18H8zM19 4v6h6",
  "M3 6h4l3 14h14l3-10H9M12 26a1.6 1.6 0 1 0 0 .01M22 26a1.6 1.6 0 1 0 0 .01",
  "M4 6h24v20H4zM4 13h24M4 20h24M13 6v20",
  "M5 26V16M13 26V8M21 26V13M29 26V4",
  "M9 4h6l2 7-3 2a14 14 0 0 0 6 6l2-3 7 2v6a3 3 0 0 1-3 3C14 27 5 18 5 7a3 3 0 0 1 3-3z",
  "M16 10a6 6 0 1 0 0.01 0M16 3v4M16 25v4M3 16h4M25 16h4",
  "M5 8h22v19H5zM5 14h22M11 4v6M21 4v6",
] as const;

/** Jeden z dziewięciu glifów systemu (rozmowa, poczta, dokument, zamówienia, arkusz, wykres, telefon, ustawienia, kalendarz). */
export function IkonaSystemu({ indeks, size = 30 }: { indeks: number; size?: number }) {
  const sciezka = KSZTALTY_SYSTEMOW[indeks % KSZTALTY_SYSTEMOW.length];
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
      <path d={sciezka} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Plakat filmu: ciepła ramka 16:9 z Bzykiem i podpisem „Film wkrótce” zamiast przycisku play. */
export function PlakatFilmu({ podpis, wkrotce, className }: { podpis: string; wkrotce: string; className?: string }) {
  return (
    <figure className={className ? `${styles.plakat} ${className}` : styles.plakat} data-qa="plakat-filmu-wspolpracy">
      <span className={styles.poswiata} aria-hidden="true" />
      <Bzyk mood="happy" width={150} className={styles.plakatBzyk} />
      <figcaption className={styles.plakatPodpis}>
        <span>{podpis}</span>
        <strong className={styles.wkrotce}>{wkrotce}</strong>
      </figcaption>
    </figure>
  );
}
