const { test, expect } = require("@playwright/test");

let errors;
test.beforeEach(({ page }) => { errors = []; page.on("pageerror", (e) => errors.push(e.stack)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));

// Buttons that invite a tap keep moving, so the tests press them directly.
const press = (page, sel, n = 0) => page.locator(/^\.(sheet|pickcard|btn)/.test(sel) ? ".modal:not(.leaving) " + sel : sel).nth(n).dispatchEvent("click");
async function begin(page) { await page.goto("/"); await press(page, "#playBtn"); await press(page, ".pickcard", 1); await expect(page.locator(".modal")).toHaveCount(0); }
// Puts the running game on a level with every rack open.
const jump = (page, level, more = {}) => page.evaluate(async ([level, more]) => {
  const L = LIUU.L, s = L.fresh(); s.level = level; L.enter(s); L.levelOf(s).cats.forEach((c) => { s.racks[c] = { open: true, size: 1, stock: 10 }; });
  Object.assign(s, { gift: false, story: false, tip: 9, money: 5000, filmIn: 100, thiefIn: 90 }, more);
  LIUUUi.closeAll(); await LIUU.act.load(L.encode(s));
}, [level, more]);
const done = { here: { sales: 999, photos: 99, films: 99, designs: 99, shows: 99 }, staff: { cashier: 5, stocker: 5, greeter: 5, stylist: 5 }, money: 1e12 };

test("first minute: a customer comes, pays, and the rack is refilled", async ({ page }) => {
  await begin(page);
  await press(page, "#serveBtn");
  expect(await page.evaluate(() => LIUU.state.money)).toBe(12);
  await expect(page.locator("#serveNote")).toContainText("at the till", { timeout: 20000 });
  await press(page, "#serveBtn");
  const after = await page.evaluate(() => [LIUU.state.money, LIUU.state.racks.socks.stock]);
  expect(after[0]).toBeGreaterThan(12); expect(after[1]).toBeLessThan(6);
  await press(page, ".tag");
  expect(await page.evaluate(() => LIUU.state.racks.socks.stock)).toBe(6);
  await page.reload();
  await press(page, "#continueBtn");
  expect(await page.evaluate(() => LIUU.state.stats.sales)).toBe(1);
});

test("rack buttons: new design, bigger rack, next rack", async ({ page }) => {
  await begin(page);
  await page.evaluate(() => { LIUU.state.money = 2000; LIUU.refresh(); });
  await press(page, ".rack .deal.pink"); await press(page, ".rack .deal.sky"); await press(page, ".rack .deal.gold", 1);
  expect(await page.evaluate(() => [LIUU.state.designs.socks, LIUU.state.racks.socks.size, LIUU.state.racks.shirts.open])).toEqual([1, 1, true]);
});

test("moving up keeps the brand and opens the next place", async ({ page }) => {
  await begin(page);
  await jump(page, 4, done);
  await expect(page.locator("#goalBtn")).toHaveClass(/done/);
  await press(page, "#moveBtn");
  await press(page, ".sheet .wide-btn");
  await expect(page.locator(".modal:not(.leaving) .sheet")).toContainText("Cozy attic");
  await press(page, ".sheet .btn.green");
  await expect(page.locator(".modal:not(.leaving) .ribbon")).toHaveText("Cozy attic");
  await press(page, ".pickcard");
  await expect(page.locator("#stageNum")).toHaveText("5");
  expect(await page.evaluate(() => [LIUU.state.staff.cashier, LIUU.moving])).toEqual([5, false]);
});

test("the last place leads to the ending and a world tour", async ({ page }) => {
  await begin(page);
  await jump(page, 20, done);
  await page.evaluate(() => LIUU.act.move());
  await expect(page.locator(".modal:not(.leaving) .ribbon")).toHaveText("You made it!");
  await press(page, ".sheet .btn.green");
  await expect(page.locator(".modal:not(.leaving) .ribbon")).toHaveText("Cardboard corner");
  expect(await page.evaluate(() => LIUU.state.tour)).toBe(1);
});

test("cat photo, influencer and fashion show", async ({ page }) => {
  await begin(page);
  await jump(page, 6, { photoIn: 0, filmIn: 0, showIn: 0 });
  await press(page, "#photoBtn");
  await press(page, ".pickcard");
  await expect(page.locator(".modal")).toHaveCount(0, { timeout: 5000 });
  await expect(page.locator(".buff")).toContainText("Everybody wants");
  await expect(page.locator("#infHit")).toBeVisible({ timeout: 10000 });
  await page.waitForFunction(() => LIUU.crew.star && LIUU.crew.star.state === "wait", null, { timeout: 15000 });
  await press(page, "#infHit");
  await press(page, ".pickcard", 1);
  await page.waitForFunction(() => LIUU.state.here.films === 1, null, { timeout: 8000 });
  await press(page, "#showBtn");
  for (let i = 0; i < 3; i++) await press(page, ".pickcard", i);
  await press(page, ".sheet .wide-btn");
  await expect(page.locator(".modal:not(.leaving) .ribbon")).toContainText("Score");
});

test("all 20 places: nothing sticks out and every tag can be tapped", async ({ page }) => {
  await begin(page);
  for (let level = 1; level <= 20; level++) {
    await jump(page, level);
    const bad = await page.evaluate(() => {
      const out = [], st = document.querySelector("#stage").getBoundingClientRect(), tags = [...document.querySelectorAll(".tag")].map((t) => t.getBoundingClientRect());
      if (document.documentElement.scrollWidth > innerWidth) out.push("page scrolls sideways");
      if (tags.length !== LIUU.L.levelOf(LIUU.state).cats.length) out.push("tags missing");
      tags.forEach((a, i) => { if (a.left < st.left || a.right > st.right + 1 || a.top < st.top || a.bottom > st.bottom + 1) out.push("tag " + i + " outside"); tags.slice(i + 1).forEach((b, j) => { if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) out.push("tags " + i + " and " + (i + j + 1) + " overlap"); }); });
      document.querySelectorAll(".hud button, .dock button, .tab").forEach((b) => { const r = b.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push((b.id || b.textContent) + " outside"); });
      return out;
    });
    expect(bad, "level " + level).toEqual([]);
  }
});

test("pop-ups fit, on a small phone and a phone on its side too", async ({ page }) => {
  await begin(page);
  for (const size of [null, { width: 360, height: 640 }, { width: 740, height: 360 }]) {
    if (size) await page.setViewportSize(size);
    await page.waitForTimeout(200);
    await jump(page, 6, { photoIn: 0, showIn: 0 });
    for (const id of ["photoBtn", "showBtn", "moveBtn", "brandBtn", "settingsBtn", "popBtn", "catHit"]) {
      await press(page, "#" + id);
      await expect(page.locator(".modal:not(.leaving) .sheet"), id).toHaveCount(1);
      await page.waitForTimeout(350);
      const fits = await page.evaluate(() => { const r = document.querySelector(".sheet").getBoundingClientRect(), x = document.querySelector(".sheet .close").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth && x.top >= 0 && x.right <= innerWidth + 1 && [...document.querySelectorAll(".sheet > .wide-btn")].every((b) => b.getBoundingClientRect().bottom <= r.bottom); });
      expect(fits, id + " " + JSON.stringify(size)).toBe(true);
      await page.evaluate(() => LIUUUi.closeAll());
      await expect(page.locator(".modal:not(.leaving) .sheet")).toHaveCount(0);
    }
  }
});

test("a save from the old game starts over with extra cash, and backups move between devices", async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem("liuuj-oo-save-v4")) localStorage.setItem("liuuj-oo-save-v1", JSON.stringify({ v: 2, stage: 3, money: 500, stars: 8, followers: 90 })); });
  await page.goto("/");
  await page.locator("#continueBtn, #playBtn").locator("visible=true").first().dispatchEvent("click");
  await expect(page.locator(".modal:not(.leaving) .sheet")).toContainText("Welcome back");
  await press(page, ".pickcard");
  expect(await page.evaluate(() => LIUU.state.money)).toBeGreaterThanOrEqual(52);
  await jump(page, 9);
  await press(page, "#settingsBtn");
  const text = await page.locator(".modal:not(.leaving) #saveStr").inputValue();
  await page.evaluate(() => LIUUUi.closeAll());
  await jump(page, 2);
  await press(page, "#settingsBtn");
  await page.locator(".modal:not(.leaving) #saveStr").fill(text);
  await press(page, ".save-box .violet");
  await expect(page.locator("#stageNum")).toHaveText("9");
});

test("time away is paid, and the game opens offline", async ({ page, context }) => {
  await begin(page);
  await jump(page, 3, { staff: { cashier: 1 } });
  await page.addInitScript(() => { const k = "liuuj-oo-save-v4", d = JSON.parse(localStorage.getItem(k) || "null"); if (d && !sessionStorage.aged) { sessionStorage.aged = 1; d.last -= 3600e3; localStorage.setItem(k, JSON.stringify(d)); } });
  await page.reload();
  await press(page, "#continueBtn");
  await expect(page.locator(".modal:not(.leaving) .ribbon")).toHaveText("Welcome back");
  await press(page, ".sheet .btn.green");
  await page.evaluate(async () => { await navigator.serviceWorker.register("./sw.js"); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise((ok) => navigator.serviceWorker.addEventListener("controllerchange", ok, { once: true })); });
  await context.setOffline(true);
  await page.reload();
  await press(page, "#continueBtn");
  await expect(page.locator("#stageName")).toHaveText("Laundromat");
  errors = errors.filter((e) => !/Failed to load resource|ERR_/.test(e));
});

test("keyboard: numbers refill, Escape closes", async ({ page }) => {
  await begin(page);
  await jump(page, 2);
  await page.evaluate(() => { LIUU.state.racks.shirts.stock = 1; });
  await page.keyboard.press("2");
  const cat = await page.evaluate(() => LIUU.state.racks.shirts.stock);
  expect(cat).toBeGreaterThanOrEqual(9);
  await press(page, "#brandBtn");
  await expect(page.locator(".modal:not(.leaving) .sheet")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.locator(".modal:not(.leaving) .sheet")).toHaveCount(0);
});
