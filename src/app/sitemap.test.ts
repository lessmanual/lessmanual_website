import { beforeEach, describe, expect, it, vi } from "vitest";

const getPublishedPosts = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase", () => ({ getPublishedPosts }));

import { PRZEKIEROWANE_BLOG_SLUGS, WPIS_O_AGENCIE } from "@/lib/blog-przekierowane";
import * as mapa from "./sitemap";

const wpis = (slug: string, updated_at: string) => ({ slug, updated_at, published_at: "2026-12-01T10:00:00+00:00" });
const wpisyBloga = async () =>
  (await mapa.default()).filter((w) => w.url.includes("/blog/")).map((w) => [w.url.split("/blog/")[1], w.lastModified]);

describe("sitemap.xml", () => {
  beforeEach(() => getPublishedPosts.mockReset());

  // Sam `revalidate` nie działa na Vercelu (22.12.2026): Next oddaje taką mapę jako plik statyczny z builda.
  // Pełny dowód na wyniku builda: `npm run test:mapa`.
  it("liczy się przy każdym zapytaniu, a nie raz przy wdrożeniu", () => {
    expect(mapa).toHaveProperty("dynamic", "force-dynamic");
    expect(mapa).not.toHaveProperty("revalidate");
  });

  it("pokazuje nową datę i nowy wpis zaraz po zmianie w bazie", async () => {
    getPublishedPosts.mockResolvedValueOnce([wpis("a", "2026-12-12T10:00:00+00:00")]);
    expect(await wpisyBloga()).toEqual([["a", "2026-12-12T10:00:00+00:00"]]);

    getPublishedPosts.mockResolvedValueOnce([
      wpis("b", "2027-01-05T08:00:00+00:00"),
      wpis("a", "2026-12-22T08:10:00+00:00"),
    ]);
    expect(await wpisyBloga()).toEqual([
      ["b", "2027-01-05T08:00:00+00:00"],
      ["a", "2026-12-22T08:10:00+00:00"],
    ]);
  });

  it("pomija wpisy z 301, choć w bazie dalej są opublikowane", async () => {
    getPublishedPosts.mockResolvedValueOnce(
      [WPIS_O_AGENCIE, ...PRZEKIEROWANE_BLOG_SLUGS].map((slug) => wpis(slug, "2026-12-28T10:00:00+00:00")),
    );
    expect(await wpisyBloga()).toEqual([[WPIS_O_AGENCIE, "2026-12-28T10:00:00+00:00"]]);
  });

  // getPublishedPosts przy błędzie bazy zwraca []. Mapa 200 bez bloga mówiłaby Google, że wpisy zniknęły.
  it("przy pustej odpowiedzi bazy zgłasza błąd zamiast oddać mapę bez bloga", async () => {
    getPublishedPosts.mockResolvedValueOnce([]);
    await expect(mapa.default()).rejects.toThrow(/blog/);
  });
});
