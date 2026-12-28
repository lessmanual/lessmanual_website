// Plik .webp jest już zmniejszony, więc idzie wprost, z pominięciem /_next/image. Powód: po wyczerpaniu limitu przeróbek
// Vercel oddaje 402 dla każdego obrazu spoza pamięci podręcznej (28.12.2026: 57 z 60 miniatur bloga się nie ładowało).
// Nowa okładka wpisu ma być od razu w webp, do ok. 200 kB.
const LEKKI_WEBP = /\.webp(?:[?#]|$)/i;

export function czyLekkiWebp(adres: string): boolean {
  return LEKKI_WEBP.test(adres);
}
