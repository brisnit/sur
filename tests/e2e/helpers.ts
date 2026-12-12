import { expect, type Page } from "@playwright/test";

/** Collect uncaught errors so every journey also asserts a clean console. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    // Playwright hides the caret during screenshots, which React reports as a hydration attribute diff.
    if (m.type() === "error" && !m.text().includes("caret-color")) errors.push(m.text());
  });
  return errors;
}

export async function go(page: Page, path: string) {
  await page.goto(path, { waitUntil: "load" });
  // Client components hydrate from the on-device demo store after load.
  await page.waitForFunction(() => document.readyState === "complete");
}

export async function staffLogin(page: Page, role: string, name = "E2E") {
  const res = await page.request.post("/api/admin/session", { data: { passcode: process.env.DEMO_ADMIN_PASSCODE ?? "sur-demo", role, name } });
  expect(res.ok()).toBeTruthy();
}
