import { expect, test } from "@playwright/test";
import { go, staffLogin, watchErrors } from "./helpers";

test.describe("user journeys", () => {
  test("1 · discover a film, open the athlete, order their coffee", async ({ page }) => {
    const errors = watchErrors(page);
    await go(page, "/watch/dawn-patrol-san-clemente");
    await page.getByRole("link", { name: /Kai Navarro/ }).first().click();
    await expect(page).toHaveURL(/\/athletes\/kai-navarro/);
    await page.getByRole("button", { name: /Order this drink/ }).click();
    await expect(page).toHaveURL(/\/order/);
    await expect(page.getByText("Kai's usual is in your order").first()).toBeVisible();
    await page.getByRole("link", { name: /^Checkout/ }).first().click();
    await expect(page).toHaveURL(/\/order\/checkout/);
    await page.getByRole("button", { name: /Place sandbox order/ }).click();
    await expect(page).toHaveURL(/\/order\/track\//);
    await expect(page.getByText(/sandbox/i).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("2 · customize a drink and complete a pickup order", async ({ page }) => {
    const errors = watchErrors(page);
    await go(page, "/order?item=latte");
    await page.getByRole("radio", { name: /Oat/ }).click();
    await page.getByRole("button", { name: /Add to order/ }).click();
    await page.goto("/order/checkout");
    await page.fill("#promo", "dawn10");
    await page.getByRole("button", { name: "Apply" }).click();
    await page.getByRole("button", { name: /Place sandbox order/ }).click();
    await expect(page).toHaveURL(/\/order\/track\//);
    await expect(page.getByText(/Oat/).first()).toBeVisible();
    await expect(page.getByText(/Received|Preparing/).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("3 · buy a bag of coffee and an apparel item", async ({ page }) => {
    const errors = watchErrors(page);
    await go(page, "/shop/dawn-patrol");
    await page.getByRole("button", { name: /^Add to bag/ }).click();
    await go(page, "/shop/sur-x-tenore-hoodie");
    await expect(page.getByRole("radio", { name: "XL" })).toBeDisabled();
    await page.getByRole("button", { name: /^Add to bag/ }).click();
    await go(page, "/bag");
    await expect(page.locator("main").getByText(/Hoodie/).first()).toBeVisible();
    await page.fill("#email", "shopper@example.test");
    await page.fill("#sname", "Demo Shopper");
    await page.fill("#sstreet", "100 Ocean Ave");
    await page.fill("#scity", "San Clemente");
    await page.fill("#szip", "92672");
    await page.getByRole("button", { name: /Place sandbox order/ }).click();
    await expect(page.getByText("Packed with care")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("4 · upload a clip, approve it in admin, see it in The Lineup", async ({ page }) => {
    test.slow();
    const errors = watchErrors(page);
    await go(page, "/lineup/drop");
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.setInputFiles('input[type="file"]', "tests/e2e/fixtures/gps-test.jpg");
    await expect(page.locator("#upload-status")).toContainText(/removed/i);
    await page.getByRole("button", { name: /^Next/ }).click(); // preview
    await page.getByRole("button", { name: /^Next/ }).click(); // caption
    await page.fill('textarea[aria-label="Caption"]', "E2E glassy lunch session");
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: /^Skip/ }).click(); // story
    await page.getByRole("radio", { name: /Surf/ }).first().click();
    await page.getByRole("button", { name: /^Next/ }).click(); // sport
    await page.fill('input[aria-label="General region"]', "San Clemente");
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: /^Skip/ }).click(); // tags
    await page.getByRole("button", { name: /^Skip/ }).click(); // credit
    await page.getByRole("button", { name: /^(Next|Skip)/ }).first().click(); // challenge
    await page.getByRole("button", { name: /^Next/ }).click(); // audience
    for (const cb of await page.locator('input[type="checkbox"]').all()) await cb.check();
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: /Submit for review/ }).click();
    await page.getByRole("link", { name: "View your post" }).click();
    await expect(page.getByText("In review").first()).toBeVisible();
    const postUrl = page.url();

    await go(page, "/lineup?feed=latest");
    await expect(page.getByText("E2E glassy lunch session")).toHaveCount(0);

    await staffLogin(page, "community_moderator");
    await go(page, "/admin/moderation");
    const card = page.locator("li", { hasText: "E2E glassy lunch session" }).first();
    await card.getByRole("button", { name: "Approve" }).click();
    await expect(page.locator("li", { hasText: "E2E glassy lunch session" })).toHaveCount(0);

    await go(page, "/lineup?feed=latest");
    await expect(page.getByText("E2E glassy lunch session").first()).toBeVisible();
    await go(page, postUrl);
    await expect(page.getByText("In review")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("5 · register for an event and see it in the profile", async ({ page }) => {
    const errors = watchErrors(page);
    await go(page, "/events/dawn-patrol-paddle-out");
    await page.getByRole("button", { name: /RSVP/ }).click();
    await expect(page.getByText("You're going").first()).toBeVisible();
    await go(page, "/profile?tab=events");
    await expect(page.locator("main").getByText(/Dawn Patrol Community Paddle Out/).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("6 · coffee finder → add the recommendation to the bag", async ({ page }) => {
    const errors = watchErrors(page);
    await go(page, "/shop/finder");
    for (const label of ["Pour over", "Fruity", "Light", "2", "Black", "All of it"]) {
      await page.getByRole("radio", { name: new RegExp(`^${label}`) }).first().click();
    }
    const best = page.locator("ol > li").first();
    const title = (await best.locator("h2").textContent())!.trim();
    await best.getByRole("button", { name: /^Add/ }).click();
    await go(page, "/bag");
    await expect(page.locator("main").getByText(title).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("7 · join a challenge and view the submitted entry", async ({ page }) => {
    const errors = watchErrors(page);
    await go(page, "/lineup/challenges/dawn-patrol-challenge");
    await page.getByRole("link", { name: /Enter the challenge/ }).click();
    await expect(page).toHaveURL(/challenge=dawn-patrol-challenge/);
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.setInputFiles('input[type="file"]', "tests/e2e/fixtures/gps-test.jpg");
    await expect(page.locator("#upload-status")).toContainText(/removed/i);
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.fill('textarea[aria-label="Caption"]', "E2E pre-dawn paddle");
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: /^Skip/ }).click();
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.fill('input[aria-label="General region"]', "Orange County");
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: /^Skip/ }).click();
    await page.getByRole("button", { name: /^Skip/ }).click();
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: /^Next/ }).click();
    for (const cb of await page.locator('input[type="checkbox"]').all()) await cb.check();
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: /Submit for review/ }).click();
    await go(page, "/lineup/challenges/dawn-patrol-challenge");
    await expect(page.getByText("E2E pre-dawn paddle").first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("8 · save a film and resume it later", async ({ page }) => {
    const errors = watchErrors(page);
    await go(page, "/watch/dawn-patrol-san-clemente");
    await page.getByRole("button", { name: /^Save / }).first().click();
    await page.getByRole("button", { name: /^Play / }).first().click();
    await page.waitForTimeout(4500);
    await page.getByRole("button", { name: /^Pause/ }).click();
    const pos = await page.evaluate(() => JSON.parse(localStorage.getItem("sur-demo-v1")!).watch["dawn-patrol-san-clemente"].position as number);
    expect(pos).toBeGreaterThan(1);
    await go(page, "/watch");
    await expect(page.getByRole("heading", { name: "Continue watching" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Saved for later" })).toBeVisible();
    await go(page, "/saved");
    await expect(page.locator("main").getByText("5:42 AM, San Clemente").first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("9 · private and unapproved content stays private", async ({ page, request }) => {
    // Unapproved post: not visible to another member.
    await go(page, "/lineup/post/p-pending-1");
    await expect(page.getByText(/isn't available/)).toBeVisible();
    // Staff portal: redirected without a session, APIs refuse.
    await page.goto("/admin/moderation");
    await expect(page).toHaveURL(/\/admin\/login/);
    expect((await request.post("/api/admin/moderation", { data: { postId: "p-pending-1", action: "approve", currentStatus: "pending" } })).status()).toBe(401);
    // Wrong role: server renders no content.
    await staffLogin(page, "cafe_manager");
    await go(page, "/admin/moderation");
    await expect(page.getByText("Not part of your role")).toBeVisible();
    const res = await page.request.post("/api/admin/moderation", { data: { postId: "p-pending-1", action: "approve", currentStatus: "pending" } });
    expect(res.status()).toBe(403);
  });
});
