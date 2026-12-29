import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

async function buyUntilFull(page) {
  for (let i = 0; i < 40; i++) {
    if (await page.locator("#sellBtn").isVisible()) return;
    const badge = page.locator("#choiceBadge");
    if (await badge.isVisible()) await badge.click({ force: true });
    const card = page.locator("#choiceModal .card:not([disabled])").first();
    await card.waitFor({ state: "visible", timeout: 4000 });
    await card.click({ force: true });
    await page.clock.runFor(350);
  }
  throw new Error("Stage 1 did not fill");
}

test("plays stage 1 to prestige without the private panel", async ({ page }) => {
  const errors = [];
  const kitRequests = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("request", (req) => {
    if (req.url().includes("shelf-n4.js")) kitRequests.push(req.url());
  });

  await page.addInitScript(() => {
    localStorage.setItem("liuuj-oo-save-v1", JSON.stringify({
      v: 1, muted: true, money: 50000, stage: 1, stars: 0,
      owned: [], runEarn: 0, lifeEarn: 0, last: Date.now(), speed: 1, prestigeCount: 0,
      pendingBoost: true, tut: 4,
    }));
  });

  await page.clock.install();
  await page.goto("/");
  await expect(page.locator("#boot")).toBeHidden();
  await expect(page.locator("#app")).toBeVisible();
  await expect(page.getByRole("heading", { name: "A little help to start" })).toBeVisible();
  await expect(page.getByText("$100 from Mom")).toBeVisible();
  await expect(page.getByText("2 shirts from Dad")).toBeVisible();
  await expect(page.locator("#kitModal")).toHaveCount(0);

  await page.getByText("$100 from Mom").click({ force: true });
  await page.clock.runFor(400);
  await buyUntilFull(page);

  await expect(page.locator("#sellBtn")).toBeVisible();
  await page.locator("#sellBtn").click();
  await expect(page.locator("#celeModal")).toBeVisible();
  await expect(page.locator("#celeBody")).toContainText("★");
  await page.locator("#celeOk").click();
  await page.clock.runFor(250);
  await expect(page.locator("#stageName")).toContainText("Corner stall");
  await expect(page.getByText("Aunt's small loan")).toBeVisible();

  expect(kitRequests).toEqual([]);
  await expect(page.locator("#kitModal")).toHaveCount(0);
  expect(errors, errors.join("\n")).toEqual([]);
});
