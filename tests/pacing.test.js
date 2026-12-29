import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const L = require("../logic.js");

describe("stage 1 pacing", () => {
  it("lets Mom and Dad both reach the first prestige near 20 minutes", () => {
    const mom = L.simulateStageFill({ boostId: "mom" });
    const dad = L.simulateStageFill({ boostId: "dad" });
    expect(mom.filled).toBe(true);
    expect(dad.filled).toBe(true);
    expect(mom.min).toBeGreaterThan(15);
    expect(mom.min).toBeLessThan(30);
    expect(dad.min).toBeGreaterThan(15);
    expect(dad.min).toBeLessThan(30);
    const gap = Math.abs(mom.min - dad.min) / Math.max(mom.min, dad.min);
    expect(gap).toBeLessThan(0.25);
  });

  it("makes a starred replay clearly faster", () => {
    const first = L.simulateStageFill({ boostId: "mom", stars: 0 });
    const replay = L.simulateStageFill({ boostId: "mom", stars: 8 });
    expect(replay.filled).toBe(true);
    expect(replay.min).toBeLessThan(first.min * 0.7);
    expect(replay.min).toBeLessThan(14);
  });
});
