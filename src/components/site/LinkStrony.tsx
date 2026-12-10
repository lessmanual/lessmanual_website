"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { czyZModyfikatorem, przewinNaGore } from "./przewinNaGore";

// Link wewnętrzny stopki: gdy prowadzi do bieżącej strony, ma aria-current="page" i przewija na górę zamiast
// nic nie robić (QA 10.12, wada 20). Pozostałe linki to zwykły <Link>.
export function LinkStrony({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const sciezka = usePathname();
  const biezaca = sciezka === href;
  const naKlik = (zdarzenie: MouseEvent<HTMLAnchorElement>) => {
    if (!biezaca || czyZModyfikatorem(zdarzenie)) return;
    zdarzenie.preventDefault();
    przewinNaGore();
  };
  return (
    <Link href={href} className={className} aria-current={biezaca ? "page" : undefined} onClick={naKlik}>
      {children}
    </Link>
  );
}
