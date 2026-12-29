import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const L = require("../logic.js");
const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");

function started(stage = 1) {
  const state = L.fresh(0);
  state.stage = stage;
  L.applyStageBoost(state, L.STAGE_BOOSTS[stage][0]);
  state.money = 5000;
  return state;
}

describe("money glitches", () => {
  it("never lets a buy, sell, or swap pay more than it costs", () => {
    const state = started();
    const first = L.makeItem("shirts", 0, 1, 0, 0);
    expect(L.buyItem(state, first, 0)).toBe("buy");
    const afterBuy = state.money;
    const sold = L.sellItem(state, first.id);
    expect(sold.cash).toBeLessThan(first.cost);
    expect(state.money).toBeLessThan(afterBuy + first.cost);
    const next = L.stageOffers(state).find((it) => it.cat === "shirts");
    expect(L.buyItem(state, next, 20000)).toBe("buy");
    expect(state.money).toBeLessThan(afterBuy);
  });

  it("loses money on a restock loop against the 2.2x restock price", () => {
    expect(L.CONFIG.restockRate).toBe(2.2);
    for (const stage of [1, 2, 3, 4, 5]) {
      const state = started(stage);
      const cat = L.STAGES[stage - 1].cats[0];
      const item = L.makeItem(cat, 0, stage, 0, 0);
      expect(L.buyItem(state, item, 0)).toBe("buy");
      const before = state.money;
      L.sellItem(state, item.id);
      const offer = L.stageOffers(state).find((it) => it.cat === cat);
      expect(offer.cost).toBeGreaterThan(item.cost);
      L.buyItem(state, offer, 30000);
      expect(state.money).toBeLessThan(before);
    }
  });

  it("never sells a piece for more than the player paid", () => {
    const state = started();
    const item = L.makeItem("socks", 0, 1, 0, 0);
    L.buyItem(state, item, 0);
    const paid = item.cost;
    const sold = L.sellItem(state, item.id);
    expect(sold.cash).toBeLessThanOrEqual(paid);
    expect(sold.cash).toBe(L.itemSalePrice(item));
  });

  it("blocks selling an empty store for stars and a free level skip", () => {
    const state = started();
    expect(state.owned).toHaveLength(0);
    expect(L.canSell(state)).toBe(false);
    expect(L.applyPrestige(state)).toBe(0);
    expect(state.stage).toBe(1);
    expect(state.stars).toBe(0);
  });

  it("caps offline pay at 4 hours and does not stack a second apply", () => {
    const state = started();
    state.last = 0;
    const six = L.offlinePreview(state, 6 * 3600 * 1000);
    expect(six.capped).toBe(4 * 3600);
    L.applyOffline(state, 6 * 3600 * 1000);
    const once = state.pendingOffline;
    L.applyOffline(state, 6 * 3600 * 1000);
    expect(state.pendingOffline).toBeCloseTo(once, 8);
    expect(once).toBeCloseTo(six.gain, 6);
  });

  it("pays nothing when the clock moves backward or a tab sleep is treated as away", () => {
    const state = started();
    state.last = 10_000;
    state.money = 40;
    expect(L.applyOffline(state, 4_000).gain).toBe(0);
    expect(state.money).toBe(40);
    const game = read("game.js");
    expect(game).toMatch(/if \(gap > 2\) \{ away\(\); gap = 0; \}/);
    expect(game).toMatch(/L\.income\(state\) \* dt/);
    expect(game).toMatch(/visibilitychange/);
  });

  it("ignores a double tap on sell, pick, cat, and influencer", () => {
    const state = started();
    const item = L.makeItem("shirts", 0, 1, 0, 0);
    L.buyItem(state, item, 0);
    expect(L.sellItem(state, item.id).cash).toBeGreaterThan(0);
    expect(L.sellItem(state, item.id)).toBeNull();
    const again = L.makeItem("socks", 1, 1, 0, 0);
    expect(L.buyItem(state, again, 100)).toBe(false);
    const cat = L.applyCatShoot(state, 0);
    expect(cat).toBeGreaterThan(0);
    expect(L.applyCatShoot(state, 10)).toBe(0);
    const game = read("game.js");
    expect(game).toMatch(/if \(sale \|\| !L\.canSell\(state\)\) return null/);
    expect(game).toMatch(/if \(sale \|\| !visit \|\| visit\.phase !== "enter"\) return false/);
    expect(game).toMatch(/if \(!visit \|\| visit\.phase !== "film"\) return/);
    expect(read("storage.js")).toMatch(/Date\.now\(\) - soldAt < 350/);
  });

  it("rejects edited raw imports and clamps Infinity, NaN, and negative money", () => {
    expect(L.decodeSave(JSON.stringify({ v: 2, money: 999999, stage: 1, owned: [] }))).toBeNull();
    const packed = L.encodeSave(L.fresh(1));
    const tampered = packed.slice(0, -2) + "aa";
    expect(L.decodeSave(tampered)).toBeNull();
    expect(L.migrateSave({ v: 2, money: Infinity, stage: 1, owned: [] }, 1).money).toBe(0);
    expect(L.migrateSave({ v: 2, money: -Infinity, stage: 1, owned: [] }, 1).money).toBe(0);
    expect(L.migrateSave({ v: 2, money: NaN, stage: 1, owned: [] }, 1).money).toBe(0);
    expect(L.migrateSave({ v: 2, money: -50, stage: 1, owned: [] }, 1).money).toBe(0);
    const state = started();
    state.money = Infinity;
    const item = L.makeItem("shirts", 0, 1, 0, 0);
    expect(L.buyItem(state, item, 0)).toBe(false);
    expect(Number.isFinite(state.money)).toBe(true);
  });

  it("keeps Continue and New Game from mixing leftover cash or offline pay", () => {
    const game = read("game.js");
    expect(game).toMatch(/if \(choice === "new"\)/);
    expect(game).toMatch(/wipeSave\(\)/);
    expect(game).toMatch(/state = L\.fresh\(\)/);
    expect(game).toMatch(/await enterPlay\(choice === "continue"\)/);
    expect(game).toMatch(/if \(fromSave\) L\.applyOffline\(state\)/);
    const fresh = L.fresh(0);
    expect(fresh.money).toBe(8);
    expect(fresh.stage).toBe(1);
    expect(fresh.pendingBoost).toBe(true);
    expect(fresh.owned).toHaveLength(0);
  });

  it("rebuilds a pick cooldown from remaining time so a reload cannot skip it", () => {
    const state = started();
    state.pickReadyAt = 0;
    state.pickCdLeft = 8000;
    state.clockAt = 1000;
    L.syncCooldownLeft(state, 1000);
    expect(state.pickCdLeft).toBeGreaterThan(7000);
    expect(L.pickReady(state, 1000)).toBe(false);
    const packed = L.encodeSave(state);
    const loaded = L.decodeSave(packed, 1500);
    expect(loaded.pickCdLeft).toBeGreaterThan(7000);
    expect(L.pickReady(loaded, 1500)).toBe(false);
  });

  it("sells mall and flagship overflow when an old save still holds the larger slot counts", () => {
    const owned = [];
    for (let i = 0; i < 6; i++) owned.push(L.makeItem("socks", i, 4, i, 0));
    for (let i = 0; i < 4; i++) owned.push(L.makeItem("jackets", i, 4, i, 0));
    const loaded = L.migrateSave({ v: 2, money: 40, stage: 4, owned, pendingBoost: false }, 1);
    expect(L.slotCount(loaded, "socks")).toBe(L.slotCap(loaded, "socks"));
    expect(L.slotCount(loaded, "jackets")).toBe(L.slotCap(loaded, "jackets"));
    expect(loaded.owned.length).toBeLessThan(owned.length);
    expect(loaded.money).toBeGreaterThan(40);
  });

  it("refuses a free or negative listing price", () => {
    const state = started();
    expect(L.buyItem(state, { cat: "shirts", cost: 0, value: 20, income: 0.1 }, 0)).toBe(false);
    expect(L.buyItem(state, { cat: "shirts", cost: -20, value: 20, income: 0.1 }, 0)).toBe(false);
    expect(state.money).toBe(5000);
    expect(state.owned).toHaveLength(0);
  });
});
