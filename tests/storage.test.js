import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const L = require("../logic.js");

function fill(state) {
  const st = L.STAGES[state.stage - 1];
  st.cats.forEach((cat) => {
    while (L.slotCount(state, cat) < L.slotCap(state, cat)) {
      state.owned.push(L.makeItem(cat, state.owned.length, state.stage, L.slotCount(state, cat), 0));
    }
  });
  L.syncFullMoment(state);
  return state;
}

function started(stage, boostId) {
  const state = L.fresh(0);
  state.stage = stage;
  L.applyStageBoost(state, L.STAGE_BOOSTS[stage].find((b) => b.id === boostId) || L.STAGE_BOOSTS[stage][0]);
  return state;
}

describe("manual sale prices", () => {
  it("pays 60% of the piece cost and never more than the cost", () => {
    expect(L.CONFIG.resaleRate).toBe(0.6);
    const item = L.makeItem("shirts", 0, 1, 0, 0);
    expect(L.itemSalePrice(item)).toBe(Math.max(1, Math.round(item.cost * 0.6)));
    expect(L.resalePrice(null, item)).toBe(L.itemSalePrice(item));
    expect(L.itemSalePrice(item)).toBeLessThan(item.cost);
    expect(L.itemSalePrice({ cat: "socks", cost: 0 })).toBe(Math.round(L.CATS.socks.cost * 0.6));
    expect(L.itemSalePrice(null)).toBe(0);
  });

  it("formats sale prices as whole dollars with commas", () => {
    expect(L.fmtPrice(0)).toBe("$0");
    expect(L.fmtPrice(8.4)).toBe("$8");
    expect(L.fmtPrice(1234)).toBe("$1,234");
    expect(L.fmtPrice(12500.6)).toBe("$12,501");
  });

  it("frees the slot, pays cash, and does not count the sale as earnings", () => {
    const state = started(1, "mom");
    const item = L.makeItem("shirts", 0, 1, 0, 0);
    state.owned = [item];
    const money = state.money, earned = state.runEarn, life = state.lifeEarn;
    const done = L.sellItem(state, item.id);
    expect(done).toEqual({ item, cash: L.itemSalePrice(item) });
    expect(state.owned).toHaveLength(0);
    expect(state.money).toBeCloseTo(money + done.cash);
    expect(state.runEarn).toBe(earned);
    expect(state.lifeEarn).toBe(life);
    expect(L.slotCount(state, "shirts")).toBe(0);
    expect(L.sellItem(state, item.id)).toBeNull();
  });
});

describe("restock after a manual sale", () => {
  it("charges the restock rate on the next listing in that category", () => {
    expect(L.CONFIG.restockRate).toBe(2.2);
    const state = started(1, "mom");
    const item = L.makeItem("shirts", 0, 1, 0, 0);
    state.owned = [item];
    expect(L.restockCost(state, "shirts")).toBe(0);
    L.sellItem(state, item.id);
    expect(L.restockCost(state, "shirts")).toBe(Math.ceil(item.cost * L.CONFIG.restockRate));
    const offer = L.stageOffers(state).find((it) => it.cat === "shirts");
    expect(offer.restock).toBe(L.restockCost(state, "shirts"));
    expect(offer.cost).toBe(L.itemCost("shirts", 1, 1, 0) + offer.restock);
  });

  it("makes buying and reselling lose money against keeping the piece", () => {
    const state = started(1, "mom");
    state.money = 5000;
    const first = L.makeItem("shirts", 0, 1, 0, 0);
    expect(L.buyItem(state, first, 0)).toBe("buy");
    const afterBuy = state.money;
    const sold = L.sellItem(state, first.id);
    expect(sold.cash).toBeLessThan(first.cost);
    const next = L.stageOffers(state).find((it) => it.cat === "shirts");
    expect(next.cost).toBeGreaterThan(first.cost);
    expect(L.buyItem(state, next, 20000)).toBe("buy");
    expect(state.money).toBeLessThan(afterBuy);
    expect(L.restockCost(state, "shirts")).toBe(0);
  });

  it("clears restock debt when the level starts or the store is sold", () => {
    const state = started(1, "mom");
    const item = L.makeItem("socks", 0, 1, 0, 0);
    state.owned = [item];
    L.sellItem(state, item.id);
    expect(L.restockCost(state, "socks")).toBeGreaterThan(0);
    while (!L.sellUnlocked(state)) {
      const cat = L.slotCount(state, "socks") < 5 ? "socks" : "shirts";
      state.owned.push(L.makeItem(cat, state.owned.length, 1, L.slotCount(state, cat), 0));
    }
    L.applyPrestige(state);
    expect(state.freed).toBeNull();
    expect(state.stage).toBe(2);
    L.applyStageBoost(state, L.STAGE_BOOSTS[2][0]);
    expect(L.restockCost(state, "socks")).toBe(0);
  });
});

describe("store full moment", () => {
  it("marks a filled store once and remembers that the celebration was seen", () => {
    const state = started(1, "mom");
    expect(L.isStoreFull(state)).toBe(false);
    expect(L.syncFullMoment(state)).toBe(0);
    fill(state);
    expect(L.isStoreFull(state)).toBe(true);
    expect(state.fullMoment).toBe(1);
    expect(L.syncFullMoment(state)).toBe(1);
    L.markFullSeen(state);
    expect(state.fullMoment).toBe(2);
    expect(L.syncFullMoment(state)).toBe(2);
    L.sellItem(state, state.owned[0].id);
    expect(L.isStoreFull(state)).toBe(false);
    expect(state.fullMoment).toBe(0);
    fill(state);
    expect(state.fullMoment).toBe(1);
  });

  it("previews the whole-store sale, including the flagship ending", () => {
    const bedroom = fill(started(1, "mom"));
    const preview = L.salePreview(bedroom);
    expect(preview.proceeds).toBe(L.sellProceeds(bedroom));
    expect(preview.stars).toBe(L.prestigeGain(bedroom));
    expect(preview.ending).toBe(false);
    expect(preview.next).toBe("Corner stall");
    const boutique = fill(started(3, "shout"));
    const mid = L.salePreview(boutique);
    expect(mid.ending).toBe(false);
    expect(mid.next).toBe("Mall store");
    const flagship = fill(started(5, "vip"));
    const last = L.salePreview(flagship);
    expect(last.ending).toBe(true);
    expect(last.next).toBe("Small bedroom");
    expect(last.proceeds).toBeGreaterThan(L.storeValue(flagship));
  });
});

describe("old saves", () => {
  it("loads a save that never stored restock or the full-store flag", () => {
    const owned = [];
    for (let i = 0; i < 5; i++) owned.push(L.makeItem("socks", i, 1, i, 0));
    for (let i = 0; i < 3; i++) owned.push(L.makeItem("shirts", i, 1, i, 0));
    const loaded = L.migrateSave({
      v: 1, money: 40, stage: 1, stars: 0, owned, pendingBoost: false, tut: 4, last: 0,
    }, 0);
    expect(loaded.owned).toHaveLength(8);
    expect(loaded.freed).toBeNull();
    expect(L.isStoreFull(loaded)).toBe(true);
    expect(loaded.fullMoment).toBe(1);
    expect(L.restockCost(loaded, "socks")).toBe(0);
  });

  it("keeps a seen celebration across encode and decode", () => {
    const state = fill(started(2, "loan"));
    L.markFullSeen(state);
    const packed = L.encodeSave(state);
    const loaded = L.decodeSave(packed, 0);
    expect(loaded.fullMoment).toBe(2);
    expect(L.isStoreFull(loaded)).toBe(true);
    expect(loaded.owned).toHaveLength(state.owned.length);
  });
});

describe("resale cannot beat ordinary play", () => {
  it("never finishes a level sooner by selling and restocking", () => {
    const stages = [
      [1, "mom"], [1, "dad"],
      [2, "loan"], [2, "supplier"],
      [3, "shout"], [3, "window"],
      [4, "opening"], [4, "atrium"],
      [5, "vip"], [5, "skylight"],
    ];
    const rank = [
      (it) => L.itemValue(it),
      (it) => -it.cost,
      (it) => L.itemIncome(it),
    ];
    for (const [stage, boostId] of stages) {
      const normal = L.simulateStage({ stage, boostId });
      expect(normal.ready).toBe(true);
      for (let n = 0; n < 12; n++) {
        let sold = 0, last = -1e9;
        const limit = 1 + (n % 4);
        const every = 20 + n * 7;
        const after = (n % 5) * 25;
        const whenFull = n % 2 === 0;
        const by = rank[n % rank.length];
        const turn = (state, now) => {
          const t = now / 1000;
          if (t < after || t - last < every || sold >= limit || !state.owned.length) return;
          if (whenFull && !L.isStoreFull(state)) return;
          const item = state.owned.slice().sort((a, b) => by(a) - by(b))[0];
          L.sellItem(state, item.id);
          sold += 1;
          last = t;
        };
        const run = L.simulateStage({ stage, boostId, turn });
        if (run.ready) expect(run.sec).toBeGreaterThanOrEqual(normal.sec);
      }
    }
  });
});
