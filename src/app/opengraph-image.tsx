import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { HOME_V4 } from "@/content/home-v4";

export const alt = "LessManual.ai: systemy AI, które ograniczają ręczną pracę w firmie";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Grafika udostępniania powtarza pierwszy ekran strony (30.12): jasny stopień z tytułem, za nim zdjęcie na czerni.
// Kroje jako TTF, bo ImageResponse nie czyta woff2. Bez danych z żądania, więc obraz powstaje raz, przy budowie.
const plik = (nazwa: string) => readFile(join(process.cwd(), "src/app/_og", nazwa));

export default async function Image() {
  const [duzy, tekst, zdjecie] = await Promise.all([plik("bigshoulders-700.ttf"), plik("outfit-400.ttf"), plik("bartek.jpg")]);
  const { h1, paskLiczb } = HOME_V4.hero;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0E0F13", fontFamily: "Outfit" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse rysuje zwykły <img> */}
        <img
          src={`data:image/jpeg;base64,${zdjecie.toString("base64")}`}
          alt=""
          width={560}
          height={700}
          style={{ position: "absolute", right: 0, top: 0 }}
        />
        <div style={{ position: "absolute", left: 64, top: 36, display: "flex", alignItems: "center", fontSize: 36, color: "#FFFFFF" }}>
          {/* Znak z wizjerem Bzyka jak w Logo.tsx: podgląd linku pokazuje to samo logo co strona. */}
          <svg width="57" height="44" viewBox="0 0 44 34" style={{ marginRight: 14 }}>
            <rect x="0" y="0" width="44" height="34" rx="17" fill="#B87333" />
            <rect x="6" y="7" width="32" height="20" rx="10" fill="#141414" />
            <rect x="14" y="11.5" width="5" height="11" rx="2.5" fill="#3FD0C2" />
            <rect x="25" y="11.5" width="5" height="11" rx="2.5" fill="#3FD0C2" />
          </svg>
          <span>LessManual</span>
          <span style={{ color: "#D98F4E" }}>.ai</span>
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 116,
            width: 724,
            height: 514,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "34px 40px 40px 64px",
            background: "#F4F1EC",
            color: "#0E0F13",
          }}
        >
          <div style={{ display: "flex", fontFamily: "Big Shoulders", fontSize: 100, lineHeight: 0.94, letterSpacing: "-0.01em" }}>
            {h1.replace("nad firmą", "nad\u00a0firmą")}
          </div>
          <div style={{ display: "flex", fontSize: 26 }}>{paskLiczb}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Big Shoulders", data: duzy, weight: 700, style: "normal" },
        { name: "Outfit", data: tekst, weight: 400, style: "normal" },
      ],
    },
  );
}
