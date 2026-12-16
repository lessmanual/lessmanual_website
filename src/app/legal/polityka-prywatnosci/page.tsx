import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { LegalPageContent } from "@/components/legal/LegalPageContent";

export const metadata: Metadata = pageMetadata({
  title: "Polityka prywatności | LessManual",
  description:
    "Polityka prywatności serwisu lessmanual.ai: administrator, cele, odbiorcy, okresy przechowywania i Twoje prawa.",
  path: "/legal/polityka-prywatnosci",
});

export default function PolitykaPrywatnosciPage() {
  return <LegalPageContent title="Polityka prywatności" filename="polityka-prywatnosci.md" />;
}
