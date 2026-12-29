import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const L = require("../logic.js");

describe("15-minute pacing", () => {
  it("lets Mom and Dad both reach a typical first sale near 4 minutes", () => {
    const mom = L.simulateStage({ boostId: "mom", stage: 1 });
    const dad = L.simulateStage({ boostId: "dad", stage: 1 });
    expect(mom.ready).toBe(true);
    expect(dad.ready).toBe(true);
    expect(mom.min).toBeGreaterThan(3);
    expect(mom.min).toBeLessThan(6);
    expect(dad.min).toBeGreaterThan(3);
    expect(dad.min).toBeLessThan(7);
    const gap = Math.abs(mom.min - dad.min) / Math.max(mom.min, dad.min);
    expect(gap).toBeLessThan(0.3);
    expect(mom.swaps).toBeGreaterThan(0);
  });

  it("keeps later levels near 5 and 6 minutes with swaps available", () => {
    const stall = L.simulateStage({ boostId: "loan", stage: 2 });
    const boutique = L.simulateStage({ boostId: "window", stage: 3 });
    expect(stall.ready).toBe(true);
    expect(boutique.ready).toBe(true);
    expect(stall.min).toBeGreaterThan(3.5);
    expect(stall.min).toBeLessThan(7);
    expect(boutique.min).toBeGreaterThan(4);
    expect(boutique.min).toBeLessThan(8);
    expect(stall.swaps).toBeGreaterThan(0);
    expect(boutique.swaps).toBeGreaterThan(0);
  });

  it("finishes a typical 3-level run near 15 minutes", () => {
    const run = L.simulateRun();
    expect(run.ready).toBe(true);
    expect(run.levels).toHaveLength(3);
    expect(run.totalMin).toBeGreaterThan(12);
    expect(run.totalMin).toBeLessThan(18);
    expect(L.CONFIG.catCdMs).toBeLessThan(run.levels[0].sec * 1000);
    expect(L.CONFIG.infWaitMs[0]).toBeLessThan(run.levels[0].sec * 1000);
  });

  it("makes a starred replay clearly faster", () => {
    const first = L.simulateStage({ boostId: "mom", stars: 0, stage: 1 });
    const replay = L.simulateStage({ boostId: "mom", stars: 8, stage: 1 });
    expect(replay.ready).toBe(true);
    expect(replay.min).toBeLessThan(first.min * 0.85);
  });
});
