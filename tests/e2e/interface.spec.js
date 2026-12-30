import { expect, test } from "@playwright/test";
import { boot, fillToSell, seed, watch } from "./helpers.js";

test.use({ reducedMotion: "reduce" });

const SIZES = [[360, 640], [390, 844], [412, 915], [1280, 800], [1920, 1080]];
const LEVELS = [
  { stage: 1, name: "Small bedroom", tags: 2 },
  { stage: 2, name: "Corner stall", tags: 4 },
  { stage: 3, name: "LIUU JOO boutique", tags: 7 },
];

const hit = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

async function boxes(page) {
  return page.evaluate(() => {
    const vis = (el) => {
      if (!el || el.hidden || el.closest("[hidden]")) return false;
      const s = getComputedStyle(el);
      if (s.visibility === "hidden" || s.display === "none") return false;
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    };
    const box = (el, name) => {
      const r = el.getBoundingClientRect();
      return { name, l: r.left, t: r.top, r: r.right, b: r.bottom, w: el.offsetWidth || r.width, h: el.offsetHeight || r.height };
    };
    const chrome = [...document.querySelectorAll("#hud button, #dock button, .modal:not([hidden]) button, #tut button")];
    const buttons = chrome.filter(vis).map((el) => box(el, el.id || el.textContent.trim().slice(0, 24)));
    const modalButtons = [...document.querySelectorAll(".modal:not([hidden]) button")].filter(vis).map((el) => box(el, el.id || el.textContent.trim().slice(0, 24)));
    const tags = [...document.querySelectorAll(".store-tag")].filter(vis).map((el) => box(el, el.textContent.trim()));
    const bars = ["hud", "dock"].map((id) => box(document.getElementById(id), id));
    const toastEl = document.querySelector("#toast span");
    const toastBox = toastEl && !document.getElementById("toast").hidden ? box(toastEl, "toast") : null;
    const ribbonEl = document.querySelector(".full-ribbon");
    return {
      buttons, modalButtons, tags, bars,
      toast: toastBox && toastBox.w > 1 ? toastBox : null,
      ribbon: ribbonEl && vis(ribbonEl) ? box(ribbonEl, "ribbon") : null,
      width: innerWidth, height: innerHeight,
    };
  });
}

function filled(stage) {
  const slots = {
    1: { socks: 5, shirts: 3 },
    2: { socks: 6, shirts: 4, jeans: 4, underwear: 3 },
    3: { socks: 6, shirts: 5, jeans: 4, underwear: 4, earrings: 3, jewelry: 3, bags: 3 },
  }[stage];
  const owned = [];
  Object.entries(slots).forEach(([cat, n]) => {
    for (let i = 0; i < n; i++) owned.push({ id: cat[0] + i, cat, name: cat + " " + i, cost: 12 + i, value: 20 + i, income: 0.08, rarity: 0, hue: 20 });
  });
  return owned;
}

for (const level of LEVELS) {
  for (const [width, height] of SIZES) {
    test(`interface stays clear on ${level.name} at ${width}x${height}`, async ({ page }) => {
      const { errors } = watch(page);
      await page.setViewportSize({ width, height });
      await seed(page, { stage: level.stage, pendingBoost: false, money: 5000 });
      await boot(page);
      await expect(page.locator("#stageName")).toHaveText(level.name);
      await expect(page.locator(".store-tag")).toHaveCount(level.tags);
      const name = page.locator("#stageName");
      expect(await name.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);

      const before = await boxes(page);
      before.buttons.forEach((btn) => {
        expect(btn.w, btn.name).toBeGreaterThanOrEqual(44);
        expect(btn.h, btn.name).toBeGreaterThanOrEqual(44);
        expect(btn.l).toBeGreaterThanOrEqual(-0.5);
        expect(btn.r).toBeLessThanOrEqual(width + 0.5);
      });
      before.buttons.forEach((a, i) => before.buttons.slice(i + 1).forEach((b) => expect(hit(a, b), a.name + " / " + b.name).toBe(false)));
      before.tags.forEach((tag) => {
        expect(tag.l).toBeGreaterThanOrEqual(0);
        expect(tag.r).toBeLessThanOrEqual(width);
        expect(hit(tag, before.bars[0]), tag.name + " hud").toBe(false);
        expect(hit(tag, before.bars[1]), tag.name + " dock").toBe(false);
      });
      expect(hit(before.bars[0], before.bars[1])).toBe(false);

      await page.locator("#choiceBadge").click();
      await expect(page.locator("#choiceModal")).toBeVisible();
      await page.evaluate(() => window.LIUU.fx.toast("Next pick in 0:04"));
      await expect(page.locator("#toast")).toBeVisible();
      const open = await boxes(page);
      expect(open.toast).toBeTruthy();
      open.modalButtons.forEach((btn) => expect(hit(open.toast, btn), "toast / " + btn.name).toBe(false));
      await page.locator("#choiceClose").click();
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }
}

test("marketplace cards stay text-only and mark a swap", async ({ page }) => {
  const { errors } = watch(page);
  await page.setViewportSize({ width: 360, height: 640 });
  await seed(page, {
    pendingBoost: false, money: 8,
    owned: [
      { id: "s1", cat: "shirts", name: "House tee", cost: 14, value: 18, income: 0.07, rarity: 0, hue: 200 },
      { id: "s2", cat: "shirts", name: "Stripe shirt", cost: 16, value: 20, income: 0.08, rarity: 1, hue: 210 },
      { id: "s3", cat: "shirts", name: "Cotton shirt", cost: 18, value: 22, income: 0.09, rarity: 2, hue: 220 },
    ],
  });
  await boot(page);
  await page.locator("#choiceBadge").click();
  await expect(page.getByRole("heading", { name: "Marketplace" })).toBeVisible();
  const card = page.locator("#choiceModal .market-card").first();
  await expect(card.locator(".nm")).toBeVisible();
  await expect(card.locator(".cost")).toBeVisible();
  await expect(card.locator("img, svg, .art")).toHaveCount(0);
  await expect(card.getByRole("button", { name: /Need|Swap|Buy/ })).toBeVisible();
  await page.locator("#filters").getByRole("tab", { name: /Shirts/ }).click();
  const swap = page.locator("#choiceModal .market-card").first();
  await expect(swap).toContainText("Shirts");
  await expect(swap.locator(".swap-info")).toContainText("Replaces");
  await expect(swap.locator(".stats")).toBeVisible();
  expect(await swap.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("pick button cools down, then rings when it is ready", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, { pendingBoost: false, money: 5000 });
  await boot(page);
  await page.locator("#choiceBadge").click();
  await expect(page.getByRole("heading", { name: "Marketplace" })).toBeVisible();
  const buy = page.locator("#choiceModal .market-card").first().getByRole("button", { name: /Buy|Swap/ });
  await expect(buy).toBeVisible();
  await buy.click({ force: true });
  await page.clock.runFor(400);
  await expect(page.locator("#choiceModal")).toBeHidden();
  await expect(page.locator("#choiceBadge")).toContainText("Next pick");
  await expect(page.locator("#choiceBadge")).toHaveClass(/waiting/);
  const left = await page.evaluate(() => window.LIUU.state.pickCdLeft);
  await page.clock.runFor(left + 250);
  await expect(page.locator("#choiceBadge")).toContainText("Pick an item");
  await expect(page.locator("#choiceBadge")).toHaveClass(/ready/);
  await expect(page.locator("#choiceBadge")).toHaveClass(/ring/);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("a pick that finished while the tab was closed still rings", async ({ page }) => {
  const { errors } = watch(page);
  const now = Date.now();
  await seed(page, { pendingBoost: false, pickBell: true, pickReadyAt: now - 50, pickCdLeft: 0, clockAt: now - 8000 });
  await boot(page);
  await expect(page.locator("#choiceBadge")).toContainText("Pick an item");
  await expect(page.locator("#choiceBadge")).toHaveClass(/ring/);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("settings, album, upgrades, welcome, posted, and sale screens open", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, {
    pendingBoost: false, money: 400, stage: 1,
    owned: [{ id: "s1", cat: "shirts", name: "House tee", cost: 20, value: 40, income: 0.4, rarity: 0, hue: 200 }],
    last: Date.now() - 120000,
  });
  await boot(page);
  await expect(page.locator("#welcomeModal")).toBeVisible();
  await expect(page.locator("#welcomeCash")).not.toHaveText("$0");
  await page.locator("#welcomeOk").click();
  await expect(page.locator("#welcomeModal")).toBeHidden();

  await page.locator("#settingsBtn").click();
  await expect(page.locator("#settingsModal")).toBeVisible();
  await page.locator("#musicVol").fill("40");
  await page.locator("#settingsClose").click();

  await page.locator("#albumBtn").click();
  await expect(page.locator("#albumModal")).toBeVisible();
  await expect(page.locator(".album-cell")).toHaveCount(5);
  await page.locator("#albumClose").click();

  await page.locator("#upgradeBtn").click();
  await expect(page.locator("#upgradeModal")).toBeVisible();
  await expect(page.locator(".upgrade-row")).toHaveCount(4);
  await expect(page.locator(".upgrade-row").filter({ hasText: "Social Media Ad" })).toHaveCount(1);
  await page.locator("#upgradeClose").click();

  await page.evaluate(() => window.LIUU.emit("visit", { id: 1, phase: "posted", fans: 18, together: true }));
  await expect(page.locator("#postModal")).toBeVisible();
  await page.locator("#postOk").click();

  await expect(page.locator("#sellBtn")).toBeDisabled();
  await expect(page.locator("#sellBtn")).toContainText("Sell unlocks at 80%");
  await fillToSell(page);
  await page.locator("#sellBtn").click();
  await expect(page.locator("#sellModal")).toBeVisible();
  await expect(page.locator("#sellWhole")).toBeVisible();
  await page.locator("#saleTab").click();
  await expect(page.locator("#saleList")).toContainText("House tee");
  await page.locator("#wholeTab").click();
  await page.locator("#sellYes").click();
  await expect(page.locator("#celeModal")).toBeVisible();
  await expect(page.locator("#celeTitle")).toContainText("Store sold");
  await expect(page.locator("#celeBody")).toContainText("You start the Corner stall with");
  expect(errors, errors.join("\n")).toEqual([]);
});

for (const [width, height] of [[360, 640], [1280, 800]]) {
  test(`sell sheets stay clear of the bars at ${width}x${height}`, async ({ page }) => {
    const { errors } = watch(page);
    await page.setViewportSize({ width, height });
    await seed(page, {
      pendingBoost: false, money: 80, stage: 1,
      owned: [
        { id: "sh1", cat: "shirts", name: "House tee", cost: 20, value: 28, income: 0.1, rarity: 0, hue: 20 },
        { id: "so1", cat: "socks", name: "Wool socks", cost: 10, value: 16, income: 0.06, rarity: 0, hue: 40 },
      ],
    });
    await boot(page);
    await page.evaluate(() => window.LIUUStorage.open());
    await expect(page.locator("#sellModal")).toBeVisible();
    await expect(page.locator("#sellWhole")).toBeVisible();
    let open = await boxes(page);
    open.modalButtons.forEach((btn) => {
      expect(btn.w, btn.name).toBeGreaterThanOrEqual(44);
      expect(btn.h, btn.name).toBeGreaterThanOrEqual(44);
    });
    await page.locator("#saleTab").click();
    await expect(page.locator("#saleList")).toContainText("House tee");
    open = await boxes(page);
    open.modalButtons.forEach((btn) => {
      expect(btn.w, btn.name).toBeGreaterThanOrEqual(44);
      expect(btn.h, btn.name).toBeGreaterThanOrEqual(44);
    });
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("the store-full ribbon stays on the sell button and off the top bar", async ({ page }) => {
  const { errors } = watch(page);
  await page.setViewportSize({ width: 360, height: 640 });
  await seed(page, { pendingBoost: false, money: 50, owned: filled(1), fullMoment: 2 });
  await boot(page);
  await expect(page.locator(".full-ribbon")).toBeVisible();
  const open = await boxes(page);
  expect(open.ribbon).toBeTruthy();
  expect(hit(open.ribbon, open.bars[0])).toBe(false);
  expect(open.ribbon.t).toBeGreaterThanOrEqual(0);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("selling the boutique continues to the mall store", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, {
    stage: 3, pendingBoost: false, money: 2000,
    owned: [
      { id: "b1", cat: "bags", name: "Day bag", cost: 80, value: 400, income: 1.2, rarity: 2, hue: 20 },
      { id: "j1", cat: "jewelry", name: "Gold hoop", cost: 70, value: 400, income: 1.1, rarity: 2, hue: 40 },
      { id: "e1", cat: "earrings", name: "Pearl drop", cost: 60, value: 300, income: 0.9, rarity: 2, hue: 60 },
    ],
  });
  await boot(page);
  await fillToSell(page);
  await page.locator("#sellBtn").click();
  await page.locator("#sellYes").click();
  await expect(page.locator("#celeTitle")).toContainText("Store sold!");
  await expect(page.locator("#celeBody")).toContainText("You start the Mall store with");
  await expect(page.locator("#celeOk")).toHaveText("Move in");
  await page.locator("#celeOk").click();
  await page.clock.runFor(250);
  await expect(page.locator("#stageName")).toContainText("Mall store");
  expect(errors, errors.join("\n")).toEqual([]);
});

test("the level 5 ending screen offers another run", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, {
    stage: 5, pendingBoost: false, money: 4000,
    owned: [
      { id: "w1", cat: "watches", name: "Gold watch", cost: 120, value: 800, income: 2.2, rarity: 2, hue: 46 },
      { id: "k1", cat: "jackets", name: "Wool coat", cost: 90, value: 600, income: 1.6, rarity: 2, hue: 214 },
      { id: "h1", cat: "shoes", name: "Ankle boots", cost: 80, value: 500, income: 1.4, rarity: 2, hue: 24 },
    ],
  });
  await boot(page);
  await fillToSell(page);
  await page.locator("#sellBtn").click();
  await page.locator("#sellYes").click();
  await expect(page.locator("#celeTitle")).toContainText("Flagship store complete");
  await expect(page.locator("#celeOk")).toHaveText("Play again");
  expect(errors, errors.join("\n")).toEqual([]);
});

test("the first tip points at Pick an item", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, { tut: 0, pendingBoost: false });
  await boot(page);
  await expect(page.locator("#tut")).toBeVisible();
  await expect(page.locator("#tutText")).toContainText("shop cat");
  await page.locator("#tutNext").click();
  await expect(page.locator("#tutText")).toContainText("marketplace");
  expect(errors, errors.join("\n")).toEqual([]);
});
