import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const L = require("../logic.js");

function gap(a, b) {
  return Math.abs(a - b) / Math.max(a, b);
}

describe("sell-gate pacing", () => {
  it("keeps Mom and Dad close on level 1", () => {
    const mom = L.simulateStage({ boostId: "mom", stage: 1 });
    const dad = L.simulateStage({ boostId: "dad", stage: 1 });
    expect(L.STAGE_BOOSTS[1].map((b) => b.title)).toEqual(["$100 from Mom", "2 shirts from Dad"]);
    expect(mom.ready).toBe(true);
    expect(dad.ready).toBe(true);
    expect(mom.min).toBeGreaterThan(0.8);
    expect(mom.min).toBeLessThan(2.2);
    expect(dad.min).toBeGreaterThan(0.8);
    expect(dad.min).toBeLessThan(2.2);
    expect(gap(mom.min, dad.min)).toBeLessThan(0.08);
    expect(mom.income).toBeGreaterThan(0);
    expect(dad.income).toBeGreaterThan(mom.income);
  });

  it("keeps each later boost pair close after the longer pick waits", () => {
    const loan = L.simulateStage({ boostId: "loan", stage: 2 });
    const supplier = L.simulateStage({ boostId: "supplier", stage: 2 });
    const shout = L.simulateStage({ boostId: "shout", stage: 3 });
    const windowBoost = L.simulateStage({ boostId: "window", stage: 3 });
    const opening = L.simulateStage({ boostId: "opening", stage: 4 });
    const atrium = L.simulateStage({ boostId: "atrium", stage: 4 });
    const vip = L.simulateStage({ boostId: "vip", stage: 5 });
    const skylight = L.simulateStage({ boostId: "skylight", stage: 5 });
    for (const run of [loan, supplier, shout, windowBoost, opening, atrium, vip, skylight]) expect(run.ready).toBe(true);
    expect(loan.min).toBeGreaterThan(2.4);
    expect(supplier.min).toBeLessThan(4.2);
    expect(shout.min).toBeGreaterThan(5);
    expect(windowBoost.min).toBeLessThan(7.2);
    expect(gap(loan.min, supplier.min)).toBeLessThan(0.12);
    expect(gap(shout.min, windowBoost.min)).toBeLessThan(0.12);
    expect(gap(opening.min, atrium.min)).toBeLessThan(0.18);
    expect(gap(vip.min, skylight.min)).toBeLessThan(0.18);
    expect(opening.min).toBeGreaterThan(8);
    expect(opening.min).toBeLessThan(10.5);
    expect(atrium.min).toBeGreaterThan(8);
    expect(atrium.min).toBeLessThan(10.5);
    expect(vip.min).toBeGreaterThan(10.5);
    expect(vip.min).toBeLessThan(13);
    expect(skylight.min).toBeGreaterThan(10.5);
    expect(skylight.min).toBeLessThan(13);
    expect(atrium.income).toBeGreaterThan(opening.income);
    expect(skylight.income).toBeGreaterThan(vip.income);
    for (const stage of [4, 5]) {
      const none = L.simulateStage({ stage, boostId: "none" });
      expect(none.ready).toBe(true);
      for (const boost of L.STAGE_BOOSTS[stage]) {
        const run = L.simulateStage({ stage, boostId: boost.id });
        expect(run.min).toBeLessThanOrEqual(none.min + 0.05);
        if (boost.kind === "cash") expect(run.money).toBeGreaterThan(none.money);
        else expect(run.income).toBeGreaterThan(none.income);
      }
    }
  });

  it("finishes the first three shops, then the mall and flagship", () => {
    const early = [
      ["mom", "loan", "window"],
      ["mom", "loan", "shout"],
      ["mom", "supplier", "window"],
      ["mom", "supplier", "shout"],
      ["dad", "loan", "window"],
      ["dad", "loan", "shout"],
      ["dad", "supplier", "window"],
      ["dad", "supplier", "shout"],
    ];
    for (const boosts of early) {
      const run = L.simulateRun({ boosts: boosts.concat(["opening", "vip"]) });
      expect(run.ready).toBe(true);
      const first = run.levels.slice(0, 3).reduce((n, lv) => n + lv.min, 0);
      expect(first).toBeGreaterThan(8);
      expect(first).toBeLessThan(14);
      expect(run.levels).toHaveLength(5);
      expect(run.levels[3].min).toBeGreaterThan(run.levels[2].min);
      expect(run.levels[4].min).toBeGreaterThan(run.levels[3].min);
    }
    const typical = L.simulateRun();
    expect(typical.levels).toHaveLength(5);
    expect(L.CONFIG.infWaitMs[0]).toBeLessThan(typical.levels[0].sec * 1000);
    expect(typical.levels[0].sec).toBeGreaterThan(50);
  });

  it("makes a starred replay earn faster", () => {
    const first = L.simulateStage({ boostId: "mom", stars: 0, stage: 1 });
    const replay = L.simulateStage({ boostId: "mom", stars: 8, stage: 1 });
    expect(replay.ready).toBe(true);
    expect(replay.income).toBeGreaterThan(first.income * 1.5);
    expect(replay.min).toBeLessThanOrEqual(first.min + 0.05);
  });
});
