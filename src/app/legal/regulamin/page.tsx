import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { LegalPageContent } from "@/components/legal/LegalPageContent";

export const metadata: Metadata = pageMetadata({
  title: "Regulamin | LessManual",
  description: "Regulamin serwisu lessmanual.ai i usług LessManual.",
  path: "/legal/regulamin",
});

export default function RegulaminPage() {
  return <LegalPageContent title="Regulamin" filename="regulamin.md" />;
}
