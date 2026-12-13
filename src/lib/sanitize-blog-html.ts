import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "p",
  "br",
  "h2",
  "h3",
  "h4",
  "strong",
  "em",
  "s",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "figure",
  "figcaption",
  "pre",
  "code",
  "hr",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
] as const;

// Znaczniki, których tekst znika razem z nimi (domyślnie sanitize-html zostawia tekst odrzuconego znacznika).
// `head`, `title` i `h1`: część wpisów ma w treści pełny dokument HTML z własnym tytułem i H1 (audyt CMO 13.12),
// a H1 strona bierze z pola tytułu, więc ich tekst stał luźno nad pierwszym akapitem. `header` zostaje poza listą,
// bo w dwóch wpisach obejmuje też akapit wstępu.
const NON_TEXT_TAGS = ["script", "style", "textarea", "option", "noscript", "head", "title", "h1"];

// Linia kategorii i daty z dawnego szablonu (4 wpisy, 13.12): strona pokazuje te dane sama, a tu stały luźno nad H1.
// Te bloki nie mają zagnieżdżonych divów, więc wystarcza wycięcie do pierwszego zamknięcia.
const STARA_LINIA_META = /<div class="(?:category|meta|article-meta)">[\s\S]*?<\/div>/g;

export function sanitizeBlogHtml(html: string): string {
  return sanitizeHtml(html.replace(STARA_LINIA_META, ""), {
    allowedTags: [...ALLOWED_TAGS],
    nonTextTags: NON_TEXT_TAGS,
    allowedAttributes: {
      a: ["href", "title", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      h2: ["id"],
      h3: ["id"],
      h4: ["id"],
      code: ["class"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https"],
    },
    allowProtocolRelative: false,
    transformTags: {
      a: (_tagName, attributes) => ({
        tagName: "a",
        attribs: {
          ...attributes,
          rel: "noopener noreferrer",
        },
      }),
      img: (_tagName, attributes) => ({
        tagName: "img",
        attribs: {
          ...attributes,
          loading: attributes.loading || "lazy",
        },
      }),
    },
  });
}
