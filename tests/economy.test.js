import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const L = require("../logic.js");
const { LEVELS } = require("../levels.js");
const sim = require("./economy-sim.js");

describe("headless economy simulator", () => {
  it("plays levels 1 through 5 with every listed strategy and reports the money curve", () => {
    expect(sim.STRATEGIES).toEqual(["casual", "optimal", "idle", "spam", "swap", "admin-free"]);
    const runs = sim.playAll({ maxSec: 60 * 55 });
    for (const run of runs) {
      expect(run.curve.length).toBeGreaterThan(3);
      expect(run.share).toEqual(expect.objectContaining({
        sales: expect.any(Number),
        cat: expect.any(Number),
        influencers: expect.any(Number),
        social: expect.any(Number),
        offline: expect.any(Number),
        boosts: expect.any(Number),
      }));
    }
    const casual = runs.find((run) => run.strategy === "casual");
    const optimal = runs.find((run) => run.strategy === "optimal");
    const idle = runs.find((run) => run.strategy === "idle");
    const spam = runs.find((run) => run.strategy === "spam");
    const swap = runs.find((run) => run.strategy === "swap");
    const honest = runs.find((run) => run.strategy === "admin-free");
    expect(casual.ready).toBe(true);
    expect(optimal.ready).toBe(true);
    expect(honest.ready).toBe(true);
    expect(casual.levels).toHaveLength(5);
    expect(optimal.levels.map((lv) => lv.stage)).toEqual([1, 2, 3, 4, 5]);
    for (let i = 1; i < casual.levels.length; i++) {
      expect(casual.levels[i].min).toBeGreaterThan(casual.levels[i - 1].min * 0.85);
    }
    expect(casual.levels[3].min).toBeGreaterThan(8);
    expect(casual.levels[3].min).toBeLessThan(10.5);
    expect(casual.levels[4].min).toBeGreaterThan(10.5);
    expect(casual.levels[4].min).toBeLessThan(13);
    for (const lv of casual.levels.slice(2)) {
      expect(lv.share.boosts).toBeGreaterThan(8);
      expect(lv.share.sales).toBeGreaterThan(5);
      expect(lv.share.cat).toBeGreaterThan(8);
      expect(lv.share.influencers).toBeGreaterThan(12);
    }
    expect(casual.levels[3].share.cat).toBeGreaterThan(20);
    expect(casual.levels[4].share.cat).toBeGreaterThan(20);
    expect(casual.levels[3].catReward).toBeGreaterThan(casual.levels[2].catReward * 2);
    expect(casual.levels[4].catReward).toBeGreaterThan(casual.levels[3].catReward);
    for (let i = 1; i < casual.levels.length; i++) {
      expect(casual.levels[i - 1].nextStart).toBe(casual.levels[i - 1].proceeds);
      expect(casual.levels[i].startMoney).toBeGreaterThanOrEqual(casual.levels[i - 1].proceeds);
    }
    expect(idle.earned.offline).toBeGreaterThan(0);
    expect(idle.share.offline).toBeGreaterThan(0);
    expect(idle.totalMin).toBeGreaterThan(casual.totalMin);
    expect(spam.ready ? spam.totalMin : spam.totalMin + 1).toBeGreaterThan(casual.totalMin);
    if (swap.levels[0]) expect(swap.levels[0].min).toBeGreaterThanOrEqual(casual.levels[0].min * 0.9);
    expect(swap.ready ? swap.totalMin : swap.totalMin + 1).toBeGreaterThan(casual.totalMin);
    expect(honest.levels.every((lv) => lv.stage >= 1 && lv.stage <= 5)).toBe(true);
  });

  it("keeps cat and influencer rewards rising from the level list", () => {
    const cats = LEVELS.map((level) => level.catReward);
    const infs = LEVELS.map((level) => level.infReward);
    const social = LEVELS.map((level) => level.social);
    for (let i = 1; i < LEVELS.length; i++) {
      expect(cats[i]).toBeGreaterThan(cats[i - 1]);
      expect(infs[i]).toBeGreaterThan(infs[i - 1] * 1.35);
      expect(social[i]).toBeGreaterThan(social[i - 1]);
      expect(LEVELS[i].boosts[0].cash || LEVELS[i].boosts[0].customers || LEVELS[i].boosts[0].flat || 1)
        .toBeGreaterThan(0);
    }
    expect(L.CONFIG.pickCdMs).toEqual([10000, 13000, 16000, 19000, 22000]);
    for (const stage of [1, 2, 3, 4, 5]) {
      const state = L.fresh(0);
      state.stage = stage;
      L.applyStageBoost(state, L.STAGE_BOOSTS[stage][0]);
      expect(L.STAGES[stage - 1].catReward).toBe(LEVELS[stage - 1].catReward);
      expect(L.catShootReward(state)).toBeGreaterThanOrEqual(LEVELS[stage - 1].catReward);
      expect(L.influencerReward(state, false).bonus).toBe(LEVELS[stage - 1].infReward);
    }
    const early = L.fresh(0);
    early.stage = 1;
    early.ups.social = 1;
    const late = L.fresh(0);
    late.stage = 5;
    late.ups.social = 1;
    expect(L.catCooldownMs(late)).toBeLessThan(L.catCooldownMs(early) * (L.CONFIG.catCdMs ? 1 : 1));
    expect(L.nextVisitWait(() => 0, 5, late)).toBeLessThan(L.nextVisitWait(() => 0, 5, { ...late, ups: { social: 0 } }));
    const latePlain = L.fresh(0);
    latePlain.stage = 5;
    const earlyPlain = L.fresh(0);
    earlyPlain.stage = 1;
    const lateCut = 1 - L.catCooldownMs(late) / L.catCooldownMs(latePlain);
    const earlyCut = 1 - L.catCooldownMs(early) / L.catCooldownMs(earlyPlain);
    expect(lateCut).toBeGreaterThan(earlyCut);
  });
});
