import { LINKS } from "@/content/site";
import { ArrowRight } from "@/components/site/Icons";

// Przycisk do formularza bez noty o czasie: czas wypełnienia podajemy raz, w sekcji „Jak zaczynamy” (wada 9 z QA 10.12).
export function PrzyciskRozmowy() {
  return (
    <a href={LINKS.form} className="lm-btn lm-btn--primary">
      Umów rozmowę
      <ArrowRight className="lm-btn__arrow" />
    </a>
  );
}
