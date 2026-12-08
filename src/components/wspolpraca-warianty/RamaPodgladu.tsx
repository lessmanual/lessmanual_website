import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

// Rama podglądu wariantu: nagłówek i stopka strony, żeby oceniać sekcję w kontekście. Strony /podglad/* mają noindex
// (metadata w page.tsx) i nie ma ich w sitemap.ts.
export function RamaPodgladu({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
