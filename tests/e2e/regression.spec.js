import { test, expect, needs, L, SETTINGS, makeSave } from "./helpers.js";
import oldSaves from "./old-saves.json" with { type: "json" };

const HOUR = 3600 * 1000;
test.skip(({ hasTouch }) => hasTouch, "not about the device, so one project is enough");

test.describe("offline earnings", () => {
  for (const [hours, paid] of [[1, 1], [4, 4], [30, 4]]) {
    test(`${hours} h away pays ${paid} h`, async ({ game, page }) => {
      const now = Date.now();
      const save = { ...makeSave({ level: 1, fill: "some", now }), last: now - hours * HOUR };
      await game.open({ save });
      await expect(page.locator("#welcomeModal")).toBeVisible();
      const due = L.income(save) * paid * 3600 * L.offlineRate(save);
      const before = await game.state();
      expect(before.pendingOffline / due).toBeCloseTo(1, 2);
      await expect(page.locator("#welcomeCash")).toHaveText(L.fmt(before.pendingOffline));
      await expect(page.locator("#welcomeBody")).toContainText(`${paid} h 0 min`);
      if (hours > 4) await expect(page.locator("#welcomeBody")).toContainText("Earnings stop after 4 hours.");
      await game.press("#welcomeOk");
      await game.run(200);
      const after = await game.state();
      expect(after.pendingOffline).toBe(0);
      expect((after.money - before.money) / due).toBeCloseTo(1, 1);
    });
  }

  test("nothing for a clock set back or a short break", async ({ game, page }) => {
    const now = Date.now();
    await game.open({ save: { ...makeSave({ fill: "some", now }), last: now + 5 * HOUR } });
    await expect(page.locator("#welcomeModal")).toBeHidden();
    expect((await game.state()).pendingOffline).toBe(0);
  });
});

test.describe("saves", () => {
  test("export, then import into a new game", async ({ game, page }) => {
    await game.open({ level: 2, fill: "some" });
    await game.press("#settingsBtn");
    await game.press("#exportBtn");
    const text = await page.locator("#saveStr").inputValue();
    expect(text.length).toBeGreaterThan(100);
    const before = await game.state();
    await page.evaluate(() => localStorage.clear());
    await page.locator("#saveStr").fill(L.encodeSave(L.fresh()));
    await game.press("#importBtn");
    await game.run(500);
    expect((await game.state()).stage).toBe(1);
    await page.locator("#settingsBtn").dispatchEvent("click");
    await page.locator("#saveStr").fill(text);
    await page.locator("#importBtn").dispatchEvent("click");
    await game.run(500);
    const after = await game.state();
    expect(after.owned).toEqual(before.owned);
    expect([after.stage, after.stars]).toEqual([before.stage, before.stars]);
  });

  test("a damaged save string changes nothing", async ({ game, page }) => {
    await game.open({ level: 2, fill: "some" });
    const before = await game.state();
    await game.press("#settingsBtn");
    await page.locator("#saveStr").fill("LIUUJOO2.broken");
    await game.press("#importBtn");
    await expect(page.locator("#toast")).toBeVisible();
    expect((await game.state()).owned).toEqual(before.owned);
  });

  for (const old of oldSaves) {
    for (const way of ["stored in the browser", "pasted in settings"]) {
      test(`${old.name}, ${way}`, async ({ game, page }) => {
        const pasted = way.startsWith("pasted");
        await game.open(pasted ? { level: 1 } : { save: old.save });
        if (pasted) {
          await game.press("#settingsBtn");
          await page.locator("#saveStr").fill(old.save);
          await game.press("#importBtn");
          await game.run(500);
        }
        const s = await game.state();
        expect(s.stage).toBe(old.stage);
        expect(s.stars).toBe(old.stars);
        expect(s.money).toBeGreaterThanOrEqual(old.money);
        expect(s.owned.every((it) => L.STAGES[s.stage - 1].cats.includes(it.cat) && it.cost >= 0 && it.income > 0 && it.value > 0)).toBe(true);
        if (await page.locator("#welcomeOk").isVisible()) await game.press("#welcomeOk");
        await game.run(400);
        await expect(page.locator("#app")).not.toContainText(/NaN|undefined|null/);
        await game.openMarket();
        await expect(page.locator("#cards")).toContainText("$");
      });
    }
  }
});

test("settings and sound choice survive a reload", async ({ game, page }) => {
  await game.open({ level: 1, fill: "some", muted: false });
  await game.press("#settingsBtn");
  await page.locator("#musicVol").fill("21");
  await page.locator("#sfxVol").fill("34");
  await page.locator("#brightVol").fill("88");
  await game.press("#muteBtn");
  await game.press("#settingsClose");
  await game.run(300);
  await game.press("#upgradeBtn");
  await game.press('#buyModes [data-mode="10"]');
  await game.press("#upgradeClose");
  await game.reload();
  await game.press("#settingsBtn");
  await expect(page.locator("#musicVol")).toHaveValue("21");
  await expect(page.locator("#sfxVol")).toHaveValue("34");
  await expect(page.locator("#brightVol")).toHaveValue("88");
  await expect(page.locator("#muteBtn")).toHaveAttribute("aria-pressed", "true");
  expect(JSON.parse(await page.evaluate((k) => localStorage.getItem(k), SETTINGS)).buyMode).toBe("10");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("nothing keeps moving on its own", async ({ game, page }) => {
    await game.open({ level: 3, fill: "almost" });
    if (await game.has("app")) expect(await page.evaluate(() => window.LIUU.still)).toBe(true);
    const moving = () => page.evaluate(() => document.getAnimations()
      .filter((a) => a.playState === "running" && a.effect.getTiming().iterations * a.effect.getTiming().duration > 300)
      .map((a) => a.animationName || a.transitionProperty));
    expect(await moving()).toEqual([]);
    await game.buy();
    await game.skip(L.pickCooldownMs({ stage: 3 }));
    expect(await moving(), "Pick button must not shake").toEqual([]);
  });
});

test.describe("private tools stay private", () => {
  for (const url of ["/?admin=true", "/?admin=true#admin=true", "/#admin=wrong"]) {
    test(url, async ({ game, page }) => {
      await game.open({ level: 1, fill: "some", path: url });
      for (let i = 0; i < 6; i++) await page.locator("#brandBtn").dispatchEvent("click");
      await page.keyboard.press("`");
      await page.keyboard.press("Control+Shift+A");
      await game.run(1000);
      await expect(page.locator("#kitModal")).toHaveCount(0);
      await expect(page.locator("body")).not.toContainText(/admin|testing tools/i);
      expect(game.seen.requests.filter((r) => r.includes("shelf-n4"))).toEqual([]);
    });
  }
});

test("a manual sale never pays more than the item cost", async ({ game }) => {
  await game.open({ level: 3, fill: "full" });
  await needs(game, "sell choices");
  const gains = await game.page.evaluate(() => {
    const out = [];
    while (window.LIUU.state.owned.length) {
      const it = window.LIUU.state.owned[0], before = window.LIUU.state.money;
      window.LIUU.act.sellItem(it.id);
      out.push({ name: it.name, cost: it.cost, paid: window.LIUU.state.money - before });
      if (out.length > 100) break;
    }
    return out;
  });
  expect(gains.length).toBe(L.slotsTotal({ stage: 3 }));
  expect(gains.filter((g) => g.paid > g.cost + 0.001)).toEqual([]);
});

test.describe("after the first visit", () => {
  test.use({ serviceWorkers: "allow" });
  test("the game opens without a connection", async ({ game, page, context }) => {
    await game.open({ level: 1, fill: "some", clock: false });
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      for (let i = 0; i < 50 && !navigator.serviceWorker.controller; i++) await new Promise((r) => setTimeout(r, 100));
    });
    await context.setOffline(true);
    await game.reload();
    await game.press("#choiceBadge");
    await expect(page.locator("#cards .buy-btn").first()).toBeVisible();
    await context.setOffline(false);
    // Background refreshes are expected to fail here. A script error is not.
    game.seen.failed.length = 0;
    game.seen.errors = game.seen.errors.filter((e) => !e.startsWith("Failed to load resource"));
  });
});
