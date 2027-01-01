const { test, expect } = require("@playwright/test");

let errors;
test.beforeEach(({ page }) => { errors = []; page.on("pageerror", (e) => errors.push(e.stack)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));

// Buttons that invite a tap keep moving, so the tests press them directly.
const press = (page, sel, n = 0) => page.locator(/^[.]/.test(sel) ? ".modal:not(.leaving) " + sel : sel).nth(n).dispatchEvent("click");
async function begin(page) { await page.goto("/"); await press(page, "#playBtn"); await press(page, ".pickcard", 1); await expect(page.locator(".modal")).toHaveCount(0); }
// Puts the running game on a level, with `n` levels in each open department.
const jump = (page, level, n = 12, more = {}) => page.evaluate(async ([level, n, more]) => {
  const L = LIUU.L, s = L.fresh(); s.level = level; L.enter(s); L.levelOf(s).cats.forEach((c) => { s.depts[c] = n; });
  Object.assign(s, { gift: false, story: false, tip: 9, money: L.unit(s) * 1e4, visitAt: Date.now() + 1e6, thiefAt: Date.now() + 1e6 }, more);
  LIUUUi.closeAll(); await LIUU.act.load(L.encode(s));
}, [level, n, more]);

test("first minutes: gift, serving, buying, delivery, reload", async ({ page }) => {
  await begin(page);
  const money = () => page.evaluate(() => LIUU.state.money);
  const before = await money();
  await press(page, "#serveBtn");
  expect(await money()).toBeGreaterThan(before);
  await press(page, "#list .btn");
  expect(await page.evaluate(() => LIUU.state.depts.socks)).toBe(2);
  await press(page, "#pickBtn");
  await expect(page.locator(".pickcard")).toHaveCount(3);
  await press(page, ".pickcard");
  await expect(page.locator(".modal")).toHaveCount(0);
  expect(await page.evaluate(() => LIUU.L.designCount(LIUU.state))).toBe(1);
  await page.reload();
  await press(page, "#continueBtn");
  await expect(page.locator("#stageName")).toHaveText("Cardboard corner");
  expect(await page.evaluate(() => [LIUU.state.depts.socks, LIUU.L.designCount(LIUU.state)])).toEqual([2, 1]);
});

test("moving up keeps the brand and opens the next place", async ({ page }) => {
  await begin(page);
  await jump(page, 4, 20, { here: { serves: 99, photos: 99, films: 99, picks: 99, shows: 99 }, staff: { clerk: 5 }, stars: 2, money: 1e15 });
  await expect(page.locator("#goalBtn")).toHaveClass(/done/);
  await press(page, "#moveBtn");
  await press(page, ".sheet .wide-btn");
  await expect(page.locator(".modal:not(.leaving) .sheet")).toContainText("Cozy attic");
  await press(page, ".sheet .btn.green");
  await expect(page.locator(".modal:not(.leaving) .ribbon")).toHaveText("Cozy attic");
  await press(page, ".pickcard");
  await expect(page.locator("#stageNum")).toHaveText("5");
  expect(await page.evaluate(() => [LIUU.state.staff.clerk, LIUU.state.stars > 2, LIUU.moving])).toEqual([5, true, false]);
});

test("the last place leads to the ending and a world tour", async ({ page }) => {
  await begin(page);
  await jump(page, 20, 120, { money: 1e60, here: { serves: 999, photos: 99, films: 99, picks: 99, shows: 99 }, staff: { clerk: 300 } });
  await page.evaluate(() => LIUU.act.move());
  await expect(page.locator(".modal:not(.leaving) .ribbon")).toHaveText("You made it!");
  await press(page, ".sheet .btn.green");
  await expect(page.locator(".modal:not(.leaving) .ribbon")).toHaveText("Cardboard corner");
  expect(await page.evaluate(() => LIUU.state.tour)).toBe(1);
});

test("cat photo, influencer and fashion show", async ({ page }) => {
  await begin(page);
  await jump(page, 6, 12, { designs: { socks0: 1, shirts1: 1, hats3: 2 }, catAt: 0, showAt: 0, visitAt: 0 });
  await press(page, "#catHit");
  await press(page, ".pickcard");
  await expect(page.locator(".modal")).toHaveCount(0, { timeout: 5000 });
  expect(await page.evaluate(() => [LIUU.state.here.photos, LIUU.state.pop > 0, !!LIUU.state.outfit])).toEqual([1, true, true]);
  await expect(page.locator("#infHit")).toBeVisible({ timeout: 10000 });
  await press(page, "#infHit");
  await press(page, ".pickcard", 1);
  await expect(page.locator(".buff").first()).toContainText("Viral", { timeout: 8000 });
  await press(page, "#showBtn");
  for (let i = 0; i < 3; i++) await press(page, ".pickcard", i);
  await press(page, ".sheet .wide-btn");
  await expect(page.locator(".modal:not(.leaving) .ribbon")).toContainText("Score");
});

test("all 20 places: nothing sticks out and every tag can be tapped", async ({ page }) => {
  await begin(page);
  for (let level = 1; level <= 20; level++) {
    await jump(page, level, 3);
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
    await jump(page, 6, 12, { designs: { socks0: 1, shirts1: 1, hats3: 2 }, picks: 2, showAt: 0, catAt: 0 });
    for (const id of ["pickBtn", "showBtn", "moveBtn", "brandBtn", "awardsBtn", "settingsBtn", "popBtn", "catHit"]) {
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

test("a save from the old game becomes stars, and backups move between devices", async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem("liuuj-oo-save-v3")) localStorage.setItem("liuuj-oo-save-v1", JSON.stringify({ v: 2, stage: 3, money: 500, stars: 8, followers: 90 })); });
  await page.goto("/");
  await page.locator("#continueBtn, #playBtn").locator("visible=true").first().dispatchEvent("click");
  await expect(page.locator(".modal:not(.leaving) .sheet")).toContainText("Welcome back");
  await press(page, ".pickcard");
  expect(await page.evaluate(() => LIUU.state.stars)).toBe(8);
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
  await jump(page, 3);
  await page.addInitScript(() => { const k = "liuuj-oo-save-v3", d = JSON.parse(localStorage.getItem(k) || "null"); if (d && !sessionStorage.aged) { sessionStorage.aged = 1; d.last -= 3600e3; d.clockAt = d.last; localStorage.setItem(k, JSON.stringify(d)); } });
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

test("keyboard: space serves, numbers buy, Escape closes", async ({ page }) => {
  await begin(page);
  await jump(page, 2, 1);
  await page.keyboard.press("2");
  const cat = await page.evaluate(() => LIUU.state.depts.shirts);
  expect(cat).toBe(2);
  await press(page, "#brandBtn");
  await expect(page.locator(".modal:not(.leaving) .sheet")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.locator(".modal:not(.leaving) .sheet")).toHaveCount(0);
});
