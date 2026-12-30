import { expect, test } from "@playwright/test";
import { boot, enterFromTitle, fillToSell, seed, watch } from "./helpers.js";

test.use({ reducedMotion: "reduce" });

const LEVELS = [
  { stage: 1, tags: 2, sample: "Socks 0/5" },
  { stage: 2, tags: 4, sample: "Underwear 0/3" },
  { stage: 3, tags: 7, sample: "Jewelry 0/3" },
];

function piece(id, cat, cost, value) {
  return { id, cat, name: cat + " " + id, cost, value, income: 0.08, rarity: 0, hue: 20 };
}

function filled(stage) {
  const slots = {
    1: { socks: 5, shirts: 3 },
    2: { socks: 6, shirts: 4, jeans: 4, underwear: 3 },
    3: { socks: 6, shirts: 5, jeans: 4, underwear: 4, earrings: 3, jewelry: 3, bags: 3 },
    4: { socks: 6, shirts: 5, jeans: 4, underwear: 4, earrings: 3, jewelry: 3, bags: 3, shoes: 4, jackets: 4 },
    5: { socks: 6, shirts: 5, jeans: 4, underwear: 4, earrings: 3, jewelry: 3, bags: 3, shoes: 4, jackets: 4, watches: 3 },
  }[stage];
  const owned = [];
  Object.entries(slots).forEach(([cat, n]) => {
    for (let i = 0; i < n; i++) owned.push(piece(cat[0] + i, cat, 12 + i, 20 + i));
  });
  return owned;
}

async function tagBoxes(page) {
  return page.locator(".store-tag").evaluateAll((tags) => tags.map((tag) => {
    const r = tag.getBoundingClientRect();
    return { cat: tag.dataset.cat, text: tag.innerText.replace(/\s+/g, " ").trim(), l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width };
  }));
}

function overlaps(a, b) {
  return a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
}

for (const level of LEVELS) {
  test(`level ${level.stage} tags sit on the storage and stay inside the width limits`, async ({ page }) => {
    const { errors } = watch(page);
    await seed(page, { stage: level.stage, pendingBoost: false, money: 80 });
    await boot(page);
    await expect(page.locator(".store-tag")).toHaveCount(level.tags);
    await expect(page.locator("#slotRow")).toContainText(level.sample);
    const boxes = await tagBoxes(page);
    const width = page.viewportSize().width;
    boxes.forEach((tag, i) => {
      const max = level.stage === 3 ? (tag.cat === "underwear" || tag.cat === "jewelry" ? 120 : 96) : level.stage === 2 ? 118 : 108;
      expect(tag.w, tag.cat).toBeLessThanOrEqual(max + 0.6);
      expect(tag.l).toBeGreaterThanOrEqual(0);
      expect(tag.r).toBeLessThanOrEqual(width);
      boxes.slice(i + 1).forEach((other) => expect(overlaps(tag, other), tag.cat + " " + other.cat).toBe(false));
    });
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("boutique underwear and jewelry tags sit on the lower front", async ({ page }) => {
  const { errors } = watch(page);
  await page.setViewportSize({ width: 360, height: 640 });
  await seed(page, { stage: 3, pendingBoost: false });
  await boot(page);
  const place = await page.evaluate(() => {
    const v = window.LIUU.view;
    return ["underwear", "jewelry"].map((cat) => {
      const tag = document.querySelector(`.store-tag[data-cat="${cat}"]`).getBoundingClientRect();
      const s = v.store[cat];
      const home = { t: v.oy + s.y * v.k, b: v.oy + (s.y + s.h) * v.k, l: v.ox + s.x * v.k, r: v.ox + (s.x + s.w) * v.k };
      const cy = (tag.top + tag.bottom) / 2, cx = (tag.left + tag.right) / 2;
      return { cat, cy, cx, home, w: tag.width };
    });
  });
  place.forEach((tag) => {
    expect(tag.w).toBeLessThanOrEqual(120.6);
    expect(tag.cx).toBeGreaterThan(tag.home.l);
    expect(tag.cx).toBeLessThan(tag.home.r);
    expect(tag.cy).toBeGreaterThan(tag.home.t + (tag.home.b - tag.home.t) * 0.55);
    expect(tag.cy).toBeLessThan(tag.home.b);
  });
  expect(errors, errors.join("\n")).toEqual([]);
});

test("tapping a storage object opens that category's manual sale", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, {
    pendingBoost: false, money: 100,
    owned: [piece("sh1", "shirts", 20, 28), piece("so1", "socks", 10, 16)],
  });
  await boot(page);
  await page.locator('.store-tag[data-cat="shirts"]').click();
  await expect(page.locator("#sellModal")).toBeVisible();
  await expect(page.locator("#sellAskTitle")).toHaveText("Sell shirts");
  await expect(page.locator("#saleList")).toContainText("shirts sh1");
  await expect(page.locator("#saleList")).not.toContainText("socks so1");
  await page.locator("#wholeTab").click();
  await expect(page.locator("#sellAskTitle")).toHaveText("Sell");
  await expect(page.locator("#sellWhole")).toBeVisible();
  expect(errors, errors.join("\n")).toEqual([]);
});

test("manual sale pays the listed price and frees the slot", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, {
    pendingBoost: false, money: 100,
    owned: [piece("sh1", "shirts", 20, 28)],
  });
  await boot(page);
  await expect(page.locator("#sellBtn")).toBeDisabled();
  await page.evaluate(() => window.LIUUStorage.open());
  await page.locator("#saleTab").click();
  const price = await page.evaluate(() => window.LIUU.L.itemSalePrice(window.LIUU.state.owned[0]));
  await expect(page.locator("#saleList .sale-btn")).toContainText("$" + price);
  const before = await page.evaluate(() => ({ money: window.LIUU.state.money, earn: window.LIUU.state.runEarn }));
  await page.locator("#saleList .sale-btn").click();
  await expect(page.locator("#slotRow")).toContainText("Shirts 0/3");
  const after = await page.evaluate(() => ({ money: window.LIUU.state.money, earn: window.LIUU.state.runEarn, owned: window.LIUU.state.owned.length }));
  expect(after.owned).toBe(0);
  expect(after.money).toBeGreaterThanOrEqual(before.money + price);
  expect(after.money).toBeLessThan(before.money + price + 1);
  expect(after.earn - before.earn).toBeLessThan(1);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("sell sheet whole-store price matches the payout preview", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, {
    pendingBoost: false, money: 40,
    owned: [piece("sh1", "shirts", 20, 28), piece("so1", "socks", 10, 16)],
  });
  await boot(page);
  await expect(page.locator("#sellBtn")).toBeDisabled();
  await fillToSell(page);
  await page.locator("#sellBtn").click();
  await expect(page.locator("#sellWhole")).toBeVisible();
  const preview = await page.evaluate(() => window.LIUU.L.salePreview(window.LIUU.state));
  await expect(page.locator("#sellAskBody")).toContainText("Sell for $" + preview.proceeds);
  await expect(page.locator("#wholeTabSub")).toContainText("$" + preview.proceeds);
  await expect(page.locator("#sellYes")).toContainText("$" + preview.proceeds);
  expect(errors, errors.join("\n")).toEqual([]);
});

for (const stage of [1, 2, 3, 4, 5]) {
  test(`store full on level ${stage} shows once and survives a reload`, async ({ page }) => {
    const { errors } = watch(page);
    await page.addInitScript((save) => {
      if (!localStorage.getItem("liuuj-oo-save-v1")) localStorage.setItem("liuuj-oo-save-v1", JSON.stringify(save));
    }, {
      v: 2, muted: true, money: 50, stage, stars: 0, owned: filled(stage),
      pendingBoost: false, tut: 4, last: Date.now(),
    });
    await boot(page);
    await page.clock.runFor(600);
    await expect(page.locator("#fullModal")).toBeVisible();
    await expect(page.locator("#fullTitle")).toHaveAttribute("aria-label", "Store full!");
    if (stage === 3) await expect(page.locator("#fullWholeTitle")).toHaveText("Sell whole store");
    if (stage === 5) await expect(page.locator("#fullWholeTitle")).toHaveText("Sell the flagship store");
    await page.reload();
    await enterFromTitle(page);
    await expect(page.locator("#boot")).toBeHidden();
    await page.clock.runFor(600);
    await expect(page.locator("#fullModal")).toBeVisible();
    await page.locator("#fullClose").click();
    await expect(page.locator("#fullModal")).toBeHidden();
    expect(await page.evaluate(() => window.LIUU.state.fullMoment)).toBe(2);
    await page.reload();
    await enterFromTitle(page);
    await expect(page.locator("#boot")).toBeHidden();
    await page.clock.runFor(800);
    await expect(page.locator("#fullModal")).toBeHidden();
    await expect(page.locator(".full-ribbon")).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("an old save without storage fields still loads", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, {
    v: 1, pendingBoost: false, money: 40, tut: 4,
    owned: [piece("sh1", "shirts", 14, 18)],
  });
  await boot(page);
  await expect(page.locator("#slotRow")).toContainText("Shirts 1/3");
  await expect(page.locator("#sellBtn")).toBeVisible();
  expect(await page.evaluate(() => window.LIUU.state.fullMoment)).toBe(0);
  expect(errors, errors.join("\n")).toEqual([]);
});
