"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { NAV } from "@/content/site";
import type { NavPozycja } from "@/content/home-v4";
import { czyZModyfikatorem, przewinNaGore } from "./przewinNaGore";
import styles from "./SiteHeader.module.css";

function czyAktywnyLink(sciezka: string, href: string): boolean {
  if (href === "/systemy") return sciezka === "/systemy";
  if (href === "/narzedzia") {
    return (
      sciezka === "/narzedzia" ||
      sciezka === "/zarzad" ||
      (sciezka.startsWith("/narzedzia/") &&
        !sciezka.startsWith("/narzedzia/kalkulator-zwrotu") &&
        !sciezka.startsWith("/narzedzia/ocena"))
    );
  }
  return sciezka === href || sciezka.startsWith(`${href}/`);
}

function czyAktywnaPozycja(sciezka: string, item: NavPozycja): boolean {
  if (item.podpozycje) return item.podpozycje.some((sub) => czyAktywnyLink(sciezka, sub.href));
  return item.href ? czyAktywnyLink(sciezka, item.href) : false;
}

function Chevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={14}
      height={14}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

// 6 prostych pozycji menu + rozwijane listy (Systemy, Wdrożenia, Demo i narzędzia).
// Desktop: otwierane na hover i klik, zamykane po kliknięciu, Escape lub kliknięciu poza listą.
// Mobile: rozwijane sekcje z pełną obsługą klawiatury i celami dotyku min. 44 px.
export function SiteHeaderLinki({ wariant }: { wariant: "desktop" | "mobile" }) {
  const sciezka = usePathname();
  const baseId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [otwarteDesktop, setOtwarteDesktop] = useState<string | null>(null);
  const otwartoPrzezHoverRef = useRef<string | null>(null);
  const [otwarteMobile, setOtwarteMobile] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setOtwarteDesktop(null);
  }, [sciezka]);

  useEffect(() => {
    if (wariant !== "desktop" || !otwarteDesktop) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const aktualne = otwarteDesktop;
        setOtwarteDesktop(null);
        const btn = containerRef.current?.querySelector<HTMLButtonElement>(`button[data-grupa="${aktualne}"]`);
        btn?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && containerRef.current && !containerRef.current.contains(event.target)) {
        setOtwarteDesktop(null);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [wariant, otwarteDesktop]);

  const obsluzKlikLinku = (zdarzenie: MouseEvent<HTMLAnchorElement>, href: string) => {
    setOtwarteDesktop(null);
    if (sciezka !== href || czyZModyfikatorem(zdarzenie)) return;
    zdarzenie.preventDefault();
    przewinNaGore();
  };

  if (wariant === "mobile") {
    return (
      <div className={styles.mobileLista}>
        {NAV.map((item: NavPozycja, idx: number) => {
          if (item.podpozycje) {
            const otwarte = Boolean(otwarteMobile[item.label]);
            const panelId = `${baseId}-m-${idx}`;
            const aktywna = czyAktywnaPozycja(sciezka, item);
            return (
              <div key={item.label} className={styles.mobileGrupa} data-otwarte={otwarte ? "tak" : "nie"}>
                <button
                  type="button"
                  className={styles.mobileGrupaPrzycisk}
                  aria-expanded={otwarte}
                  aria-controls={panelId}
                  aria-current={aktywna ? "page" : undefined}
                  data-qa="mobile-dropdown-trigger"
                  onClick={() =>
                    setOtwarteMobile((prev) => ({
                      ...prev,
                      [item.label]: !prev[item.label],
                    }))
                  }
                >
                  <span>{item.label}</span>
                  <Chevron className={styles.strzalka} />
                </button>
                <div id={panelId} className={styles.mobilePodlista} hidden={!otwarte}>
                  {item.podpozycje.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      className={styles.mobilePodlink}
                      aria-current={czyAktywnyLink(sciezka, sub.href) ? "page" : undefined}
                      onClick={(e) => obsluzKlikLinku(e, sub.href)}
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>
            );
          }
          const href = item.href ?? "/";
          return (
            <Link
              key={href}
              href={href}
              className={styles.linkMenu}
              aria-current={czyAktywnyLink(sciezka, href) ? "page" : undefined}
              onClick={(e) => obsluzKlikLinku(e, href)}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={styles.desktopLista}>
      {NAV.map((item: NavPozycja, idx: number) => {
        if (item.podpozycje) {
          const otwarte = otwarteDesktop === item.label;
          const panelId = `${baseId}-d-${idx}`;
          const aktywna = czyAktywnaPozycja(sciezka, item);
          return (
            <div
              key={item.label}
              className={styles.grupa}
              data-otwarte={otwarte ? "tak" : "nie"}
              onMouseEnter={() => {
                if (otwarteDesktop !== item.label) {
                  otwartoPrzezHoverRef.current = item.label;
                  setOtwarteDesktop(item.label);
                }
              }}
              onMouseLeave={() => {
                if (otwartoPrzezHoverRef.current === item.label) otwartoPrzezHoverRef.current = null;
                setOtwarteDesktop((prev) => (prev === item.label ? null : prev));
              }}
            >
              <button
                type="button"
                className={styles.linkPrzycisk}
                data-grupa={item.label}
                data-qa="nav-dropdown-trigger"
                aria-expanded={otwarte}
                aria-haspopup="menu"
                aria-controls={panelId}
                aria-current={aktywna ? "page" : undefined}
                onClick={() => {
                  if (otwartoPrzezHoverRef.current === item.label) {
                    otwartoPrzezHoverRef.current = null;
                    setOtwarteDesktop(item.label);
                    return;
                  }
                  setOtwarteDesktop((prev) => (prev === item.label ? null : item.label));
                }}
              >
                <span>{item.label}</span>
                <Chevron className={styles.strzalka} />
              </button>
              <div id={panelId} className={styles.dropdown} role="menu" aria-label={item.label} hidden={!otwarte}>
                {item.podpozycje.map((sub) => (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    role="menuitem"
                    className={styles.dropdownLink}
                    aria-current={czyAktywnyLink(sciezka, sub.href) ? "page" : undefined}
                    onClick={(e) => obsluzKlikLinku(e, sub.href)}
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
            </div>
          );
        }
        const href = item.href ?? "/";
        return (
          <Link
            key={href}
            href={href}
            className={styles.link}
            aria-current={czyAktywnyLink(sciezka, href) ? "page" : undefined}
            onClick={(e) => obsluzKlikLinku(e, href)}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
