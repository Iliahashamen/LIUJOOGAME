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
  return state;
}

function fillTo(state, count) {
  const st = L.STAGES[state.stage - 1];
  while (L.slotsFilled(state) < count) {
    const cat = st.cats.find((name) => L.slotCount(state, name) < L.slotCap(state, name));
    if (!cat) break;
    state.owned.push(L.makeItem(cat, state.owned.length, state.stage, L.slotCount(state, cat), 0));
  }
  L.syncFullMoment(state);
  return state;
}

function sellNeed(state) {
  return Math.ceil(L.slotsTotal(state) * L.CONFIG.sellFill - 1e-9);
}

describe("80% sell gate", () => {
  it("blocks a sale under 80% in logic, including an edited store", () => {
    expect(L.CONFIG.sellFill).toBe(0.8);
    for (const stage of [1, 2, 3, 4, 5]) {
      const state = started(stage);
      const need = sellNeed(state);
      fillTo(state, need - 1);
      expect(L.fillRatio(state)).toBeLessThan(0.8);
      expect(L.canSell(state)).toBe(false);
      expect(L.applyPrestige(state)).toBe(0);
      expect(state.stage).toBe(stage);
      fillTo(state, need);
      expect(L.fillRatio(state)).toBeGreaterThanOrEqual(0.8);
      expect(L.canSell(state)).toBe(true);
    }
  });

  it("still allows a sale at 100% and does not force the player to move on", () => {
    const state = started(1);
    fillTo(state, L.slotsTotal(state));
    expect(L.isStoreFull(state)).toBe(true);
    expect(L.canSell(state)).toBe(true);
    expect(state.stage).toBe(1);
  });

  it("refuses a double sale after the store has already moved up", () => {
    const state = started(1);
    fillTo(state, sellNeed(state));
    const proceeds = L.sellProceeds(state);
    expect(L.applyPrestige(state)).toBeGreaterThan(0);
    expect(state.money).toBe(proceeds);
    expect(L.applyPrestige(state)).toBe(0);
    expect(state.stage).toBe(2);
    expect(state.money).toBe(proceeds);
  });
});

describe("sale-price carry-over", () => {
  it("starts the next shop with the sale price and leaves cash on hand behind", () => {
    const state = started(1);
    fillTo(state, sellNeed(state));
    state.money = 5000;
    const preview = L.salePreview(state);
    expect(preview.cash).toBe(preview.proceeds);
    expect(preview.hand).toBe(5000);
    expect(preview.next).toBe("Corner stall");
    L.applyPrestige(state);
    expect(state.stage).toBe(2);
    expect(state.money).toBe(preview.proceeds);
    expect(state.pendingBoost).toBe(true);
    L.applyStageBoost(state, L.STAGE_BOOSTS[2][0]);
    expect(state.pendingBoost).toBe(false);
    expect(state.money).toBe(preview.proceeds + 160);
  });

  it("does not duplicate carry-over on reload, import, or New Game", () => {
    const state = started(1);
    fillTo(state, sellNeed(state));
    state.money = 80;
    const proceeds = L.sellProceeds(state);
    L.applyPrestige(state);
    const packed = L.encodeSave(state);
    const loaded = L.decodeSave(packed, 1);
    expect(loaded.stage).toBe(2);
    expect(loaded.money).toBe(proceeds);
    expect(L.applyPrestige(loaded)).toBe(0);
    expect(loaded.money).toBe(proceeds);
    const imported = L.migrateSave(JSON.parse(JSON.stringify(state)), 1);
    expect(imported.money).toBe(proceeds);
    expect(imported.stage).toBe(2);
    const fresh = L.fresh(0);
    expect(fresh.money).toBe(8);
    expect(fresh.stage).toBe(1);
    const game = read("game.js");
    expect(game).toMatch(/state = L\.fresh\(\)/);
    expect(game).toMatch(/wipeSave\(\)/);
  });

  it("does not inflate offline pay with carried cash", () => {
    const poor = started(2);
    poor.money = 50;
    poor.last = 0;
    const rich = started(2);
    rich.money = 50000;
    rich.last = 0;
    const a = L.offlinePreview(poor, 3600 * 1000);
    const b = L.offlinePreview(rich, 3600 * 1000);
    expect(a.gain).toBeGreaterThan(0);
    expect(b.gain).toBeCloseTo(a.gain, 8);

    const sold = started(1);
    fillTo(sold, sellNeed(sold));
    sold.money = 9000;
    L.applyPrestige(sold);
    sold.last = 0;
    const after = L.offlinePreview(sold, 3600 * 1000);
    const empty = started(2);
    empty.money = sold.money;
    empty.last = 0;
    empty.stars = sold.stars;
    empty.catBonus = sold.catBonus;
    empty.infBonus = sold.infBonus;
    expect(after.gain).toBeCloseTo(L.offlinePreview(empty, 3600 * 1000).gain, 8);
    const richer = Object.assign({}, sold, { money: sold.money + 80000 });
    expect(L.offlinePreview(richer, 3600 * 1000).gain).toBeCloseTo(after.gain, 8);
  });

  it("starts a flagship replay with the bedroom grant", () => {
    const state = started(5);
    fillTo(state, sellNeed(state));
    state.money = 12000;
    const preview = L.salePreview(state);
    expect(preview.ending).toBe(true);
    expect(preview.cash).toBe(L.STAGES[0].grant);
    L.applyPrestige(state);
    expect(state.stage).toBe(1);
    expect(state.money).toBe(L.STAGES[0].grant);
    expect(state.clearedBoutique).toBe(true);
  });
});
