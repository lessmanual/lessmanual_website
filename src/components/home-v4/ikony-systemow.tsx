import type { ReactNode } from "react";
import type { DzialId } from "@/content/home-v4";

// Ikony systemów 1:1 z szkicu S4 (symbole i-phone, i-film, i-target, i-box, i-doc; kreska 1,6 na siatce 32).
// Używają ich klawisze w hero i panel systemu. Trzymane w osobnym pliku, a nie w Icons.tsx, bo zestaw strony ma
// kreskę 1,75 na siatce 24, a te ikony mają wyglądać jak w S4.
export const IKONY_SYSTEMOW: Record<DzialId, ReactNode> = {
  telefony: (
    <>
      <path d="M6.5 17v-2a9.5 9.5 0 0 1 19 0v2" />
      <rect x="4.5" y="17" width="5" height="8" rx="2" />
      <rect x="22.5" y="17" width="5" height="8" rx="2" />
      <path d="M25 25c0 2.2-2.6 3.5-6 3.5h-2" />
    </>
  ),
  marketing: (
    <>
      <rect x="4" y="7" width="24" height="18" rx="3" />
      <path d="m13.5 12.5 6 3.5-6 3.5Z" />
      <path d="M4 11.5h3M4 20.5h3M25 11.5h3M25 20.5h3" />
    </>
  ),
  sprzedaz: (
    <>
      <circle cx="14" cy="18" r="9.5" />
      <circle cx="14" cy="18" r="5" />
      <circle cx="14" cy="18" r="1" fill="currentColor" />
      <path d="M14 18 26 6M21.5 6H26v4.5" />
    </>
  ),
  zamowienia: (
    <>
      <path d="M16 4.5 27 10v12L16 27.5 5 22V10Z" />
      <path d="M5 10l11 5.5L27 10M16 15.5v12" />
      <path d="m10.5 7.2 11 5.6" />
    </>
  ),
  logistyka: (
    <>
      <path d="M8 4.5h11l6 6v17H8Z" />
      <path d="M19 4.5v6h6" />
      <path d="M12 16h9M12 20h9M12 24h5" />
    </>
  ),
};

export function IkonaSystemu({ dzial, className }: { dzial: DzialId; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {IKONY_SYSTEMOW[dzial]}
    </svg>
  );
}
