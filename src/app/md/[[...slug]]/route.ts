import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED = new Set([
  "index",
  "faq",
  "o-nas",
  "kontakt",
  "systemy",
  "systemy/logistyka",
  "systemy/operacje",
  "systemy/sprzedaz",
  "systemy/recepcja",
  "systemy/marketing",
  "systemy/logistyka/odczyt-dokumentow",
  "systemy/sprzedaz/okazje-sprzedazowe-i-przetargi",
  "systemy/operacje/panel-firmy",
  "systemy/marketing/tresci-sklepu-pod-google",
]);

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug?: string[] }> },
) {
  const { slug } = await params;
  const key = !slug || slug.length === 0 ? "index" : slug.join("/");
  if (!ALLOWED.has(key)) {
    return new NextResponse("Not Found", { status: 404 });
  }
  const file = join(process.cwd(), "public", "md", `${key}.txt`);
  try {
    const body = await readFile(file, "utf-8");
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        Vary: "Accept",
        "X-Robots-Tag": "noindex, follow",
      },
    });
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
}
