import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const L = createRequire(import.meta.url)("../logic.js");

// The marketplace rule in game.js: up to four random listings, one of them a swap when a category is full.
function roll(s, rand) {
  const pool = L.stageOffers(s).filter((x) => L.canPlace(s, x)).map((x) => [rand(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  const out = [], seen = {};
  for (const x of pool) {
    const key = x.cat + ":" + x.name;
    if (out.length >= 4) break;
    if (seen[key] && out.length < 3) continue;
    seen[key] = true;
    out.push(x);
  }
  const swap = pool.find((x) => L.isCatFull(s, x.cat));
  if (swap && !out.some((x) => L.isCatFull(s, x.cat))) { if (out.length >= 4) out[3] = swap; else out.push(swap); }
  return out;
}

// Plays a level with the listings a player really sees, which only change after a purchase.
// It is separate from simulateStage in logic.js, so changing that function cannot hide a pacing problem.
function minutes(stage, boost, seed) {
  let a = seed * 7919 + 13;
  const rand = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  const s = L.fresh(0);
  s.stage = stage;
  s.money = L.STAGES[stage - 1].grant;
  L.applyStageBoost(s, boost);
  let offer = roll(s, rand);
  for (let t = 0; t < 3600; t += 0.5) {
    if (L.typicalReady(s)) return t / 60;
    s.money += L.income(s) * 0.5;
    if (t % 6 === 0) L.applyTap(s);
    if (!L.pickReady(s, t * 1000)) continue;
    const fits = offer.filter((x) => L.canPlace(s, x)).sort((p, q) => L.isCatFull(s, p.cat) - L.isCatFull(s, q.cat) || p.cost - q.cost);
    if (fits.length && s.money >= fits[0].cost) { L.buyItem(s, fits[0], t * 1000); offer = roll(s, rand); }
  }
  return Infinity;
}

const mean = (stage, boost) => Array.from({ length: 120 }, (_, i) => minutes(stage, boost, i + 1)).reduce((n, m) => n + m, 0) / 120;

describe("pacing with the listings players really see", () => {
  const table = [1, 2, 3].map((stage) => L.STAGE_BOOSTS[stage].map((b) => ({ id: b.id, min: mean(stage, b) })));

  it("keeps the two boosts of each level within 5%", () => {
    const gaps = table.map(([a, b]) => ({ pair: `${a.id} ${a.min.toFixed(2)} / ${b.id} ${b.min.toFixed(2)}`, gap: Math.abs(a.min - b.min) / Math.max(a.min, b.min) }));
    expect(gaps.filter((g) => !(g.gap <= 0.05))).toEqual([]);
  });

  it("takes about 15 minutes in total", () => {
    const total = table.reduce((n, [a, b]) => n + (a.min + b.min) / 2, 0);
    expect(total).toBeGreaterThan(12);
    expect(total).toBeLessThan(18);
  });
});
