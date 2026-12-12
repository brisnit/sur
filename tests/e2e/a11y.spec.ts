import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { go, staffLogin } from "./helpers";

const PAGES = [
  "/",
  "/watch",
  "/watch/dawn-patrol-san-clemente",
  "/athletes",
  "/athletes/kai-navarro",
  "/order",
  "/order/checkout",
  "/lineup",
  "/lineup/drop",
  "/lineup/challenges/dawn-patrol-challenge",
  "/shop",
  "/shop/dawn-patrol",
  "/shop/finder",
  "/bag",
  "/explore",
  "/events",
  "/events/dawn-patrol-paddle-out",
  "/locations/san-clemente",
  "/club",
  "/profile",
  "/profile/settings",
  "/journal",
  "/about",
  "/admin/login",
];

test.describe("WCAG 2.2 AA (axe)", () => {
  for (const path of PAGES) {
    test(path, async ({ page }) => {
      await go(page, path);
      await page.waitForTimeout(600);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
    });
  }

  test("/admin/moderation", async ({ page }) => {
    await staffLogin(page, "community_moderator");
    await go(page, "/admin/moderation");
    await page.waitForTimeout(600);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
});
