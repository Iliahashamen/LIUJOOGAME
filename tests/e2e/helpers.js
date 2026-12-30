import { expect } from "@playwright/test";

export function watch(page) {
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

export async function seed(page, extra = {}) {
  await page.addInitScript((save) => {
    localStorage.setItem("liuuj-oo-save-v1", JSON.stringify(save));
  }, {
    v: 2, muted: true, money: 50000, stage: 1, stars: 0,
    owned: [], runEarn: 0, lifeEarn: 0, last: Date.now(), speed: 1, prestigeCount: 0,
    pendingBoost: true, tut: 4, pickCdLeft: 0, pickReadyAt: 0, catCdLeft: 0, catReadyAt: 0,
    ...extra,
  });
}

export async function enterFromTitle(page) {
  await expect(page.locator("#titleActions")).toBeVisible();
  const cont = page.locator("#continueBtn");
  if (await cont.isVisible()) await cont.click();
  else await page.locator("#playBtn").click();
}

export async function boot(page, path = "/") {
  await page.clock.install();
  await page.goto(path);
  await enterFromTitle(page);
  await expect(page.locator("#boot")).toBeHidden();
  await expect(page.locator("#app")).toBeVisible();
}

export async function pickBoost(page, title) {
  await expect(page.getByText(title)).toBeVisible();
  await page.getByText(title).click({ force: true });
  await page.clock.runFor(400);
}

export async function buyOnce(page) {
  await expect(page.locator("#choiceBadge")).toContainText("Pick an item");
  await page.locator("#choiceBadge").click();
  await expect(page.getByRole("heading", { name: "Marketplace" })).toBeVisible();
  const card = page.locator("#choiceModal .market-card").first();
  await expect(card.locator(".nm")).toBeVisible();
  await expect(card.locator(".cost")).toBeVisible();
  await expect(card.locator("img, svg, .art")).toHaveCount(0);
  await card.getByRole("button", { name: /Buy|Swap/ }).click();
  await page.clock.runFor(300);
  await expect(page.locator("#choiceModal")).toBeHidden();
}

export async function fillToSell(page) {
  await page.evaluate(() => {
    const L = window.LIUU.L, state = window.LIUU.state;
    const st = L.STAGES[state.stage - 1];
    while (!L.sellUnlocked(state)) {
      const cat = st.cats.find((name) => L.slotCount(state, name) < L.slotCap(state, name));
      if (!cat) break;
      state.owned.push(L.makeItem(cat, state.owned.length, state.stage, L.slotCount(state, cat), 0));
    }
    L.syncFullMoment(state);
    window.LIUU.refresh();
  });
}

export async function confirmSell(page) {
  await fillToSell(page);
  await expect(page.locator("#sellBtn")).toBeEnabled();
  await page.locator("#sellBtn").click();
  await expect(page.locator("#sellModal")).toBeVisible();
  await expect(page.locator("#sellAskBody")).toContainText("Sell for");
  await page.locator("#sellYes").click();
}
