import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { buildWhatsappUrl, getWhatsappTarget } from "@/lib/whatsapp";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  const createTestRouter = () =>
    createRouter({ routeTree, context: { queryClient: new QueryClient() } });

  it("matches a page for / instead of falling back to not found", () => {
    const router = createTestRouter();
    const matches = router.matchRoutes("/");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches dedicated pages for /renk-paleti, /pencere-talebi, and /uretim", () => {
    const router = createTestRouter();
    for (const path of ["/renk-paleti", "/pencere-talebi", "/uretim"]) {
      const matches = router.matchRoutes(path);
      expect(matches.at(-1)?.routeId).toBe(path);
    }
  });

  it("does not match removed /kariyer route", () => {
    const router = createTestRouter();
    const matches = router.matchRoutes("/kariyer");
    expect(matches.at(-1)?.routeId).not.toBe("/kariyer");
  });
});

describe("Language-based WhatsApp routing", () => {
  it("routes English, Arabic, and Russian to their dedicated numbers", () => {
    expect(getWhatsappTarget("en").phone).toBe("905512135718");
    expect(getWhatsappTarget("ar").phone).toBe("9054439403852");
    expect(getWhatsappTarget("ru").phone).toBe("905301770988");
    expect(buildWhatsappUrl("ru")).toContain("https://wa.me/905301770988");
    expect(buildWhatsappUrl("ar")).toContain("https://wa.me/9054439403852");
  });
});
