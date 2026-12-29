import { test, expect, L } from "./helpers.js";

test.use({ reducedMotion: "reduce" });

for (const level of [1, 2, 3]) {
  test(`level ${level} opens, offers both boosts, sells one listing and can be sold early`, async ({ game, page }) => {
    await game.open({ level, fill: "boost" });
    await expect(page.locator("#stageName")).toContainText(L.STAGES[level - 1].name);
    for (const boost of L.STAGE_BOOSTS[level]) await expect(page.locator("#cards")).toContainText(boost.title);
    await game.pickBoost(0);
    await game.openMarket();
    await expect(page.locator("#cards").locator("img, svg, canvas"), "listings are text only").toHaveCount(0);
    await game.press("#choiceClose");
    await game.run(400);
    expect(await game.buy(/^Buy/)).toBe(true);
    expect((await game.state()).owned).toHaveLength(1);
    await game.sellStore();
    await game.press("#celeOk");
    await game.run(400);
    await expect(page.locator("#stageName")).toContainText(L.STAGES[level % 3].name);
  });
}

test("admin panel actions work with a test hash and never need the real token", async ({ game, page }) => {
  await game.open({ level: 1 });
  const denied = await page.evaluate(async () => {
    const token = "playwright-test-token";
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    const hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    const mod = await import("./shelf-n4.js");
    const state = {
      money: 10, stage: 1, speed: 1, owned: [], pendingBoost: false,
      stageBoost: { incomeMult: 1, discount: 0, customers: 1, price: 1, flat: 0, catCd: 1, catReward: 1 },
      ups: { lights: 0, hangers: 0, clerk: 0 }, pickCdLeft: 0, pickReadyAt: 0, swaps: 0,
    };
    const api = {
      els: { brand: document.getElementById("brandBtn"), stage: document.getElementById("stageName") },
      getState: () => state,
      jump: async (level) => { state.stage = level; window.__jumps = (window.__jumps || []).concat(level); },
      reset: async () => { window.__reset = true; },
      visit() { window.__visits = (window.__visits || 0) + 1; },
      sfx() {}, save() {}, ui() {}, forget() {},
    };
    await mod.start(api, "wrong-token", hash);
    const blocked = !document.getElementById("kitModal");
    await mod.start(api, token, hash);
    return { blocked, opened: !!document.getElementById("kitModal") };
  });
  expect(denied.blocked).toBe(true);
  expect(denied.opened).toBe(true);
  // The tools open after five taps inside 800 ms. Drive the clock so a slow click cannot reset the count.
  for (let i = 0; i < 5; i++) {
    await page.locator("#brandBtn").click();
    await page.clock.runFor(40);
  }
  await expect(page.locator("#kitModal")).toBeVisible();
  await page.getByRole("button", { name: "Add $100" }).click();
  await page.getByRole("button", { name: "Speed ×3" }).click();
  await page.getByRole("button", { name: "Speed ×10" }).click();
  await page.getByRole("button", { name: "Jump level 2" }).click();
  await page.getByRole("button", { name: "Jump level 3" }).click();
  await page.getByRole("button", { name: "Jump level 1" }).click();
  await page.getByRole("button", { name: "Spawn influencer" }).click();
  await page.getByRole("button", { name: "Reset save" }).click();
  expect(await page.evaluate(() => [window.__jumps, window.__visits, window.__reset])).toEqual([[2, 3, 1], 1, true]);
});

test("sells one piece from its storage spot", async ({ game, page }) => {
  await game.open({ level: 1, fill: "some" });
  const before = await game.state();
  const item = before.owned[0];
  await page.evaluate((cat) => window.LIUUStorage.open(cat), item.cat);
  await game.press(page.locator("#saleList").getByRole("button").first());
  await game.run(200);
  const after = await game.state();
  expect(after.owned).toHaveLength(before.owned.length - 1);
  expect(L.slotCount(after, item.cat)).toBe(L.slotCount(before, item.cat) - 1);
  expect(after.money).toBeGreaterThan(before.money);
  await expect(page.locator("#slotRow")).toContainText(`${L.CATS[item.cat].name} ${L.slotCount(after, item.cat)}/`);
});
