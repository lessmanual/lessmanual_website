import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { LegalPageContent } from "@/components/legal/LegalPageContent";

export const metadata: Metadata = pageMetadata({
  title: "Polityka cookies | LessManual",
  description: "Polityka cookies serwisu lessmanual.ai: jakie cookies zapisujemy, po co i jak zmienić zgodę.",
  path: "/legal/polityka-cookies",
});

export default function PolitykaCookiesPage() {
  return <LegalPageContent title="Polityka cookies" filename="polityka-cookies.md" />;
}
