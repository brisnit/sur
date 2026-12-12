import { test } from "@playwright/test";
import { go } from "./helpers";

/** Responsive capture for review: npx playwright test --project=screens → screenshots/<width>/<page>.png */
const WIDTHS = [375, 390, 430, 768, 1024, 1440, 1920];
const PAGES: [string, string][] = [
  ["home", "/"],
  ["watch", "/watch"],
  ["film", "/watch/dawn-patrol-san-clemente"],
  ["athlete", "/athletes/kai-navarro"],
  ["order", "/order"],
  ["lineup", "/lineup"],
  ["shop", "/shop"],
  ["product", "/shop/dawn-patrol"],
  ["explore", "/explore"],
  ["events", "/events"],
  ["club", "/club"],
  ["profile", "/profile"],
];

for (const w of WIDTHS) {
  test(`screens @ ${w}`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: w, height: w < 768 ? 844 : w < 1440 ? 1024 : 1000 });
    for (const [name, path] of PAGES) {
      await go(page, path);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `screenshots/${w}/${name}.png`, fullPage: w === 390 || w === 1440 });
    }
  });
}
