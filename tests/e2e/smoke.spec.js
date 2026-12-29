import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

function watch(page) {
  const errors = [];
  const kitRequests = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("request", (req) => {
    if (req.url().includes("shelf-n4.js")) kitRequests.push(req.url());
  });
  return { errors, kitRequests };
}

async function seed(page, extra = {}) {
  await page.addInitScript((save) => {
    localStorage.setItem("liuuj-oo-save-v1", JSON.stringify(save));
  }, {
    v: 2, muted: true, money: 50000, stage: 1, stars: 0,
    owned: [], runEarn: 0, lifeEarn: 0, last: Date.now(), speed: 1, prestigeCount: 0,
    pendingBoost: true, tut: 4, pickCdLeft: 0, pickReadyAt: 0, catCdLeft: 0, catReadyAt: 0,
    ...extra,
  });
}

async function boot(page, path = "/") {
  await page.clock.install();
  await page.goto(path);
  await expect(page.locator("#boot")).toBeHidden();
  await expect(page.locator("#app")).toBeVisible();
}

async function pickBoost(page, title) {
  await expect(page.getByText(title)).toBeVisible();
  await page.getByText(title).click({ force: true });
  await page.clock.runFor(400);
}

async function buyOnce(page) {
  await expect(page.locator("#choiceBadge")).toContainText("Pick an item");
  await page.locator("#choiceBadge").click();
  await expect(page.getByRole("heading", { name: "Marketplace" })).toBeVisible();
  const card = page.locator("#choiceModal .market-card").first();
  await expect(card.locator(".nm")).toBeVisible();
  await expect(card.locator(".cost")).toBeVisible();
  await expect(card.locator("img, svg, .art")).toHaveCount(0);
  await card.getByRole("button", { name: /Buy|Swap/ }).click({ force: true });
  await page.clock.runFor(300);
}

async function confirmSell(page) {
  await expect(page.locator("#sellBtn")).toBeVisible();
  await page.locator("#sellBtn").click();
  await expect(page.locator("#sellModal")).toBeVisible();
  await expect(page.locator("#sellAskBody")).toContainText("Sell for");
  await page.locator("#sellYes").click();
}

test("public play hides admin tools, including ?admin=true", async ({ page }) => {
  const { errors, kitRequests } = watch(page);
  await seed(page);
  await boot(page, "/?admin=true");
  await expect(page.getByRole("heading", { name: "A little help to start" })).toBeVisible();
  await expect(page.locator("#kitModal")).toHaveCount(0);
  await page.goto("/#admin=not-the-token");
  await expect(page.locator("#kitModal")).toHaveCount(0);
  expect(kitRequests).toEqual([]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("plays marketplace, cooldown, cat, settings, and a confirmed sale on level 1", async ({ page }) => {
  const { errors, kitRequests } = watch(page);
  await seed(page);
  await boot(page);
  await expect(page.getByText("$100 from Mom")).toBeVisible();
  await expect(page.getByText("2 shirts from Dad")).toBeVisible();
  await expect(page.locator("#slotRow")).toContainText("Socks 0/5");
  await expect(page.locator("#nextGoal")).toContainText("boost");
  await pickBoost(page, "$100 from Mom");
  await expect(page.locator("#sellBtn")).toBeVisible();
  await buyOnce(page);
  await expect(page.locator("#choiceBadge")).toContainText("Next pick");
  await page.clock.runFor(8000);
  await expect(page.locator("#choiceBadge")).toContainText("Pick an item");

  await page.locator("#tapSell").click();
  await expect(page.locator(".float-num").first()).toBeVisible();

  await expect(page.locator("#catHit")).toBeVisible({ timeout: 10000 });
  await page.locator("#catHit").click({ force: true });
  await page.clock.runFor(200);

  await page.locator("#settingsBtn").click();
  await expect(page.locator("#settingsModal")).toBeVisible();
  await page.locator("#musicVol").fill("40");
  await page.locator("#sfxVol").fill("50");
  await page.locator("#settingsClose").click();

  await page.locator("#albumBtn").click();
  await expect(page.locator("#albumModal")).toBeVisible();
  await page.locator("#albumClose").click();

  await confirmSell(page);
  await expect(page.locator("#celeModal")).toBeVisible();
  await expect(page.locator("#celeBody")).toContainText("Sold for");
  await page.locator("#celeOk").click();
  await page.clock.runFor(250);
  await expect(page.locator("#stageName")).toContainText("Corner stall");
  await expect(page.getByText("Aunt's small loan")).toBeVisible();

  expect(kitRequests).toEqual([]);
  await expect(page.locator("#kitModal")).toHaveCount(0);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("fills a category and swaps a better listing", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, {
    pendingBoost: false,
    owned: [
      { id: "s1", cat: "shirts", name: "House tee", cost: 14, value: 18, income: 0.07, rarity: 0, hue: 200 },
      { id: "s2", cat: "shirts", name: "Stripe shirt", cost: 16, value: 20, income: 0.08, rarity: 1, hue: 210 },
      { id: "s3", cat: "shirts", name: "Cotton shirt", cost: 18, value: 22, income: 0.09, rarity: 2, hue: 220 },
    ],
  });
  await boot(page);
  await expect(page.locator("#slotRow")).toContainText("Shirts 3/3");
  await page.locator("#choiceBadge").click();
  const swap = page.locator("#choiceModal .market-card").getByRole("button", { name: "Swap" }).first();
  await expect(swap).toBeVisible();
  await swap.click({ force: true });
  await page.clock.runFor(400);
  await expect(page.locator("#slotRow")).toContainText("Shirts 3/3");
  expect(errors, errors.join("\n")).toEqual([]);
});

for (const level of [
  { stage: 2, name: "Corner stall", boost: "Aunt's small loan", slots: "Jeans 0/4" },
  { stage: 3, name: "LIUU JOO boutique", boost: "Influencer shout-out", slots: "Bags 0/3" },
]) {
  test(`covers marketplace, cat, influencer, and sell on level ${level.stage}`, async ({ page }) => {
    const { errors } = watch(page);
    await seed(page, { stage: level.stage, pendingBoost: true });
    await boot(page);
    await expect(page.locator("#stageName")).toContainText(level.name);
    await expect(page.locator("#slotRow")).toContainText(level.slots);
    await pickBoost(page, level.boost);
    await buyOnce(page);
    await page.clock.runFor(10000);
    await expect(page.locator("#catHit")).toBeVisible({ timeout: 10000 });
    await page.locator("#catHit").click({ force: true });
    await page.clock.runFor(50000);
    await expect(page.locator("#infHit")).toBeVisible({ timeout: 10000 });
    await page.locator("#infHit").click({ force: true });
    await page.clock.runFor(2000);
    await expect(page.locator("#postModal")).toBeVisible();
    await page.locator("#postOk").click();
    await confirmSell(page);
    await expect(page.locator("#celeModal")).toBeVisible();
    if (level.stage === 3) {
      await expect(page.locator("#celeTitle")).toContainText("Boutique complete");
    }
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("runs from level 1 through selling level 3", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, { money: 80000 });
  await boot(page);
  await pickBoost(page, "2 shirts from Dad");
  await buyOnce(page);
  await confirmSell(page);
  await page.locator("#celeOk").click();
  await page.clock.runFor(250);
  await expect(page.locator("#stageName")).toContainText("Corner stall");
  await pickBoost(page, "Supplier discount");
  await buyOnce(page);
  await confirmSell(page);
  await page.locator("#celeOk").click();
  await page.clock.runFor(250);
  await expect(page.locator("#stageName")).toContainText("LIUU JOO boutique");
  await pickBoost(page, "Window display");
  await buyOnce(page);
  await confirmSell(page);
  await expect(page.locator("#celeTitle")).toContainText("Boutique complete");
  await page.locator("#celeOk").click();
  await page.clock.runFor(250);
  await expect(page.locator("#stageName")).toContainText("Small bedroom");
  await expect(page.getByText("$100 from Mom")).toBeVisible();
  expect(errors, errors.join("\n")).toEqual([]);
});

test("admin panel actions work with a test hash and never need the real token", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, { pendingBoost: false });
  await boot(page);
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
      SAVE: "liuuj-oo-save-v1",
      els: { brand: document.getElementById("brandBtn"), stage: document.getElementById("stageName") },
      sfx() {}, save() {}, ui() {},
      stage: () => ({ grant: state.stage === 1 ? 8 : 22, cats: ["socks", "shirts"], slots: { socks: 5, shirts: 3 } }),
      fresh: () => ({ money: 8, stage: 1, owned: [], pendingBoost: true }),
      makeItem: () => ({ cat: "socks", cost: 10, value: 14, income: 0.05 }),
      defaultBoost: () => ({ incomeMult: 1 }),
      closeChoice() {}, renderStore() {}, startStageChoice() {},
      spawnInfluencer() { window.__spawned = (window.__spawned || 0) + 1; },
      loadStageInfluencer() {},
      getState: () => state,
      setState: (next) => { Object.keys(state).forEach((k) => delete state[k]); Object.assign(state, next); },
      setOffer() {}, setVisit() {}, forget() {},
    };
    await mod.start(api, "wrong-token", hash);
    const blocked = !document.getElementById("kitModal");
    await mod.start(api, token, hash);
    return { blocked, opened: !!document.getElementById("kitModal") };
  });
  expect(denied.blocked).toBe(true);
  expect(denied.opened).toBe(true);
  for (let i = 0; i < 5; i++) await page.locator("#brandBtn").click();
  await expect(page.locator("#kitModal")).toBeVisible();
  await page.getByRole("button", { name: "Add $100" }).click();
  await page.getByRole("button", { name: "Speed ×3" }).click();
  await page.getByRole("button", { name: "Speed ×10" }).click();
  await page.getByRole("button", { name: "Jump level 2" }).click();
  await page.getByRole("button", { name: "Jump level 3" }).click();
  await page.getByRole("button", { name: "Jump level 1" }).click();
  await page.getByRole("button", { name: "Spawn influencer" }).click();
  await page.getByRole("button", { name: "Reset save" }).click();
  expect(errors, errors.join("\n")).toEqual([]);
});
