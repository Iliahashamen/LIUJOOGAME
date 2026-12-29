import { test, expect, needs, L } from "./helpers.js";

// One continuous game from a brand-new save, with real prices and real cooldowns on a fast-forwarded clock.
// Fills a free slot. Listings only change after a purchase, so when no free category is on offer it swaps, like a player must.
// Opens the marketplace once per try: a failed Buy used to close it and open it again for the Swap.
async function earnUntilPick(game, forced) {
  for (let i = 0; i < 60; i++) {
    await game.openMarket();
    const cards = game.page.locator("#cards");
    const buy = cards.getByRole("button", { name: /^Buy/, disabled: false });
    if (await buy.count()) {
      await game.press(buy.first());
      await game.run(400);
      return;
    }
    const onlySwaps = await game.page.evaluate(() => window.LIUU && window.LIUU.offers.every((o) => window.LIUU.L.isCatFull(window.LIUU.state, o.cat)));
    const swap = cards.getByRole("button", { name: /^Swap/, disabled: false });
    if (onlySwaps && await swap.count()) {
      await game.press(swap.first());
      await game.run(400);
      forced.push(1);
      const stage = (await game.state()).stage;
      await game.skip(L.pickCooldownMs({ stage }) + 400);
      continue;
    }
    await game.press("#choiceClose");
    await game.run(400);
    await game.press("#tapSell");
    await game.skip(8000);
  }
  const seen = await game.page.evaluate(() => (window.LIUU ? window.LIUU.offers.map((o) => `${o.cat} ${o.cost}`) : []));
  const s = await game.state();
  throw new Error(`No free slot could be filled in 8 minutes. Level ${s.stage}, cash ${s.money.toFixed(0)}, ${s.owned.length} items, listings: ${seen.join(", ")}`);
}

test("whole game from a new save to the ending and replay", async ({ game, page }) => {
  test.setTimeout(720000);
  await game.open({ save: null });
  const modern = await game.has("sell choices");
  if (await game.has("app")) await game.listen("store-full", "pick-ready", "sold", "sell-item", "visit");
  const minutes = [], forced = [];

  for (let level = 1; level <= 3; level++) {
    await test.step(`level ${level}`, async () => {
      const started = game.elapsed;
      const stage = L.STAGES[level - 1];
      await expect(page.locator("#stageName")).toContainText(stage.name);
      await expect(page.locator("#cards button")).toHaveCount(2);
      const before = await game.state();
      await game.pickBoost(level % 2 ? 0 : 1);
      if (level === 1) expect((await game.state()).money).toBeGreaterThanOrEqual(before.money + 100);

      await game.dismissTips();

      if (before.catCdLeft > 0) await game.skip(before.catCdLeft);
      await game.pressActor("catHit");
      await game.run(200);
      expect((await game.state()).catBonus, "cat ad pays").toBeGreaterThan(before.catBonus);
      await game.pressActor("catHit");
      await expect(page.locator("#toast")).toBeVisible();
      await game.skip(3000);

      await earnUntilPick(game, forced);
      const cooling = await game.state();
      expect(cooling.pickReadyAt, "a pick starts the cooldown").toBeGreaterThan(0);
      await game.press("#choiceBadge");
      await game.run(300);
      await expect(page.locator("#choiceModal"), "no market during the cooldown").toBeHidden();
      await game.skip(stage.pickCd);

      const total = L.slotsTotal(cooling);
      const fullBefore = modern ? (await game.events("store-full")).length : 0;
      while ((await game.state()).owned.length < total) {
        const n = (await game.state()).owned.length;
        await earnUntilPick(game, forced);
        expect((await game.state()).owned.length).toBe(n + 1);
        if (n + 1 < total) await game.skip(stage.pickCd);
      }

      if (modern) {
        expect((await game.events("store-full")).length, "store-full event").toBe(fullBefore + 1);
        await game.run(800);
        await expect(page.locator("#fullModal")).toBeVisible();
        await expect(page.locator("#fullTitle")).toHaveAttribute("aria-label", "Store full!");
        await game.openManualSale();
        const full = await game.state();
        await game.press(game.saleButtons().first());
        await game.run(400);
        const sold = await game.state();
        expect(sold.owned).toHaveLength(total - 1);
        const gone = full.owned.find((it) => !sold.owned.some((o) => o.id === it.id));
        const price = L.itemSalePrice(gone);
        expect(price, "manual sale price stays at or under the item cost").toBeLessThanOrEqual(gone.cost);
        expect(sold.money, "a manual sale pays").toBeGreaterThanOrEqual(full.money + price - 0.01);
        await game.closeDialogs();
        await game.skip(stage.pickCd);
        await earnUntilPick(game, forced);
        await game.run(800);
        if (await page.locator("#fullModal").isVisible()) await game.press("#fullClose");
        await game.closeDialogs();
      }

      await game.skip(stage.pickCd);
      const worth = L.storeValue(await game.state());
      let swapped = false;
      for (let i = 0; i < 40 && !swapped; i++) {
        swapped = await game.buy(/^Swap/);
        if (!swapped) await game.skip(8000);
      }
      const after = await game.state();
      expect(swapped, "a swap was offered").toBe(true);
      expect(after.owned).toHaveLength(total);
      expect(L.storeValue(after), "a swap raises the store value").toBeGreaterThan(worth);

      const inf = page.locator("#infHit");
      for (let i = 0; i < 20 && !(await inf.isVisible()); i++) await game.skip(10000);
      await game.run(1500);
      await game.pressActor("infHit");
      await game.run(4000);
      await expect(page.locator("#postModal")).toBeVisible();
      await game.press("#postOk");
      await game.run(300);
      expect((await game.state()).followers).toBeGreaterThan(before.followers);

      minutes.push(+((game.elapsed - started) / 60000).toFixed(1));
      await game.sellStore();
      if (level === 3) await expect(page.locator("#celeTitle")).toContainText("Boutique complete");
      await game.press("#celeOk");
      await game.run(500);
    });
  }

  await expect(page.locator("#stageName")).toContainText(L.STAGES[0].name);
  const replay = await game.state();
  expect(replay.stage).toBe(1);
  expect(replay.owned).toEqual([]);
  expect(replay.stars, "stars stay for the replay").toBeGreaterThan(0);
  await expect(page.locator("#cards")).toContainText("$100 from Mom");
  test.info().annotations.push({ type: "game minutes per level", description: `${minutes.join(", ")}; swaps forced by missing listings: ${forced.length}` });
});

test("tapping each storage object opens the manual sale list for that category", async ({ game }) => {
  await game.open({ level: 3, fill: "full" });
  await needs(game, "sell choices");
  await game.run(800);
  if (await game.page.locator("#fullModal").isVisible()) await game.press("#fullClose");
  for (const { cat, tap, tag } of await game.storage()) {
    const hit = game.page.locator(`.store-hit[data-cat="${cat}"]`);
    if (await hit.count()) await game.press(hit);
    else await game.pressAt({ x: tag.x + tag.w / 2, y: tag.y + tag.h / 2 });
    await game.run(500);
    await expect(game.page.locator("#sellModal"), cat).toBeVisible();
    await expect(game.dialog(), cat).toContainText(new RegExp(L.CATS[cat].name, "i"));
    await game.closeDialogs();
    expect(tap.w).toBeGreaterThan(0);
  }
});
