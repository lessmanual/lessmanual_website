import { describe, expect, it } from "vitest";
import robots from "./robots";

function groupFor(agent: string) {
  const rules = robots().rules;
  const list = Array.isArray(rules) ? rules : [rules];
  return list.find((rule) =>
    Array.isArray(rule.userAgent) ? rule.userAgent.includes(agent) : rule.userAgent === agent,
  );
}

describe("robots.txt", () => {
  // Wyszukiwarki i wyszukiwarki AI muszą mieć wolną drogę, inaczej strona znika z odpowiedzi.
  it.each(["Googlebot", "Bingbot", "OAI-SearchBot", "PerplexityBot", "ChatGPT-User"])(
    "wpuszcza %s",
    (agent) => {
      expect(groupFor(agent)?.allow).toBe("/");
    },
  );

  // Bot z własną grupą ignoruje grupę „*”, więc zakaz /api/ musi być powtórzony w każdej grupie z Allow.
  it("zakazuje /api/ także botom z własną grupą", () => {
    for (const agent of ["*", "Googlebot", "OAI-SearchBot", "GPTBot"]) {
      expect(groupFor(agent)?.disallow).toContain("/api/");
    }
  });

  it("blokuje tylko CCBot i wskazuje mapę strony", () => {
    expect(groupFor("CCBot")?.disallow).toBe("/");
    expect(robots().sitemap).toBe("https://www.lessmanual.ai/sitemap.xml");
  });
});
