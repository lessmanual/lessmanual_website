// Generuje ikony strony ze znaku logo (wizjer Bzyka): favicony, ikonę ekranu głównego, logo dla danych strukturalnych.
// Uruchom: node scripts/ikony.mjs (po każdej zmianie znaku w src/components/site/Logo.tsx).
//
// Dlaczego skrypt: do 11.12 favicony i logo w danych dla Google były starymi literami „LM” sprzed nowej marki, a znak
// na stronie miał miedziane oczy zamiast turkusu Bzyka. Jedno źródło znaku tutaj = ikony nie rozjadą się z logo.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const MIEDZ = "#B87333";
const WIZJER = "#141414";
const OCZY = "#3FD0C2"; // --patina, kolor oczu Bzyka
const TLO_STRONY = "#F4EFE8"; // --bg

// Znak 44 × 34 (ten sam co w Logo.tsx), wyśrodkowany w kwadracie `bok` z marginesem `margines` (ułamek boku).
function znakSvg(bok, { tlo = null, margines = 0 } = {}) {
  const szer = bok * (1 - 2 * margines);
  const skala = szer / 44;
  const x = (bok - 44 * skala) / 2;
  const y = (bok - 34 * skala) / 2;
  const prostokatTla = tlo ? `<rect width="${bok}" height="${bok}" fill="${tlo}"/>` : "";
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${bok}" height="${bok}" viewBox="0 0 ${bok} ${bok}">${prostokatTla}` +
      `<g transform="translate(${x} ${y}) scale(${skala})">` +
      `<rect x="0" y="0" width="44" height="34" rx="17" fill="${MIEDZ}"/>` +
      `<rect x="6" y="7" width="32" height="20" rx="10" fill="${WIZJER}"/>` +
      `<rect x="14" y="11.5" width="5" height="11" rx="2.5" fill="${OCZY}"/>` +
      `<rect x="25" y="11.5" width="5" height="11" rx="2.5" fill="${OCZY}"/>` +
      `</g></svg>`,
  );
}

async function png(bok, opcje) {
  return sharp(znakSvg(bok, opcje)).png().toBuffer();
}

// ICO z osadzonymi PNG (format wspierany przez wszystkie współczesne przeglądarki): nagłówek, katalog, dane.
function ico(obrazy) {
  const naglowek = Buffer.alloc(6);
  naglowek.writeUInt16LE(0, 0);
  naglowek.writeUInt16LE(1, 2);
  naglowek.writeUInt16LE(obrazy.length, 4);
  const katalog = Buffer.alloc(16 * obrazy.length);
  let przesuniecie = 6 + katalog.length;
  obrazy.forEach(({ bok, dane }, i) => {
    const o = i * 16;
    katalog.writeUInt8(bok >= 256 ? 0 : bok, o);
    katalog.writeUInt8(bok >= 256 ? 0 : bok, o + 1);
    katalog.writeUInt8(0, o + 2);
    katalog.writeUInt8(0, o + 3);
    katalog.writeUInt16LE(1, o + 4);
    katalog.writeUInt16LE(32, o + 6);
    katalog.writeUInt32LE(dane.length, o + 8);
    katalog.writeUInt32LE(przesuniecie, o + 12);
    przesuniecie += dane.length;
  });
  return Buffer.concat([naglowek, katalog, ...obrazy.map((obraz) => obraz.dane)]);
}

// Małe ikony bez marginesu i bez tła: w 16 px liczy się każdy piksel znaku.
const f16 = await png(16);
const f32 = await png(32);
await writeFile("public/favicon-16x16.png", f16);
await writeFile("public/favicon-32x32.png", f32);
await writeFile("src/app/favicon.ico", ico([{ bok: 16, dane: f16 }, { bok: 32, dane: f32 }]));

// Ekran główny telefonu: tło nieprzezroczyste (iOS wypełnia przezroczystość czernią), margines na zaokrąglenie rogów.
await writeFile("public/apple-touch-icon.png", await png(180, { tlo: TLO_STRONY, margines: 0.16 }));
await writeFile("public/web-app-manifest-192x192.png", await png(192, { tlo: TLO_STRONY, margines: 0.16 }));
await writeFile("public/web-app-manifest-512x512.png", await png(512, { tlo: TLO_STRONY, margines: 0.16 }));

// Logo w danych strukturalnych (Organization.logo): kwadrat na białym tle, Google wymaga min. 112 px.
await writeFile("public/logo-icon.png", await png(512, { tlo: "#FFFFFF", margines: 0.12 }));

console.log("ikony: favicon 16/32 + ico, apple 180, manifest 192/512, logo-icon 512");
