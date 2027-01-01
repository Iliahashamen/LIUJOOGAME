import { describe, it, expect } from "vitest";
const L = require("../logic.js");
const { playLevel } = require("../tools/balance.js");
const D = require("../levels.js");
const T0 = 1.8e12;
const ready = (level) => { const s = L.fresh(T0); s.level = level || 1; L.enter(s); s.gift = false; return s; };
const finish = (s) => { const l = L.levelOf(s), x = l.extra; l.cats.forEach((c) => { s.depts[c] = l.goal; }); if (x[0] === "staff") s.staff.clerk = x[1]; else s.here[{ serve: "serves", photo: "photos", film: "films", pick: "picks", show: "shows" }[x[0]]] = x[1]; s.money = L.deposit(s); };

describe("content", () => {
  it("has 20 different places, each with four goals and two gifts", () => {
    expect(L.LEVELS).toHaveLength(20);
    expect(new Set(L.LEVELS.map((l) => l.name)).size).toBe(20);
    L.LEVELS.forEach((l) => { expect(l.boosts).toHaveLength(2); expect(l.hard).toBeGreaterThan(0); expect(l.cats.every((c) => D.CATS[c])).toBe(true); expect(L.goals(ready(l.id))).toHaveLength(4); });
  });
  it("only uses pictures that are in the pack", () => {
    const vm = require("vm"), fs = require("fs"), w = { window: {} };
    vm.runInNewContext(fs.readFileSync(__dirname + "/../pack.js", "utf8"), w);
    const names = new Set(w.window.LIUUPack.names), used = [...L.LEVELS.flatMap((l) => [l.icon, ...l.boosts.map((b) => b.i)]), ...Object.values(D.CATS).map((c) => c.i), ...[D.STAFF, D.PERKS, D.AWARDS, D.DAILY].flat().map((x) => x.i)];
    expect(used.filter((n) => !names.has(n))).toEqual([]);
  });
});

describe("departments", () => {
  it("opens in order and takes the exact price", () => {
    const s = ready(2), [a, b, c] = L.levelOf(s).cats;
    expect([a, b, c].map((x) => L.isOpen(s, x))).toEqual([true, true, false]);
    s.money = L.deptCost(s, b, 0);
    expect(L.buyDept(s, b, "1")).toBe(1);
    expect(s.money).toBeCloseTo(0);
    expect(L.buyDept(s, b, "1")).toBe(0);
  });
  it("doubles at a milestone, and every buy mode stays affordable", () => {
    const s = ready(1), a = L.levelOf(s).cats[0];
    expect(L.deptIncome(s, a, 10) / L.deptIncome(s, a, 9)).toBeCloseTo(20 / 9);
    s.money = L.deptCost(s, a, 1) * 6;
    const have = s.money, max = L.deptBuy(s, a, "max");
    expect(max.cost).toBeLessThanOrEqual(have);
    L.buyDept(s, a, "max");
    expect(s.money).toBeGreaterThanOrEqual(0);
    expect(L.deptBuy(s, a, "next").n).toBe(L.nextMilestone(s.depts[a]) - s.depts[a]);
  });
});

describe("moving up", () => {
  it("needs all goals, then keeps team, perks, stars, designs and gifts", () => {
    const s = ready(1);
    expect(L.canMove(s)).toBe(false);
    L.takeBoost(Object.assign(s, { gift: true }), "dad");
    Object.assign(s, { staff: { clerk: 3 }, perks: { fabric: 2 }, designs: { socks1: 4 }, stars: 5 });
    finish(s);
    expect(L.canMove(s)).toBe(true);
    const r = L.move(s, T0);
    expect(s.level).toBe(2);
    expect(s.gift).toBe(true);
    expect(s.stars).toBe(5 + r.stars);
    expect([s.staff.clerk, s.perks.fabric, s.designs.socks1]).toEqual([3, 2, 4]);
    expect(JSON.stringify(s)).toContain("dad");
  });
  it("carries leftover cash, and the last level starts a world tour", () => {
    const s = ready(3); finish(s); s.money += L.unit(s) * 5;
    expect(L.move(s, T0).carry).toBeGreaterThan(0);
    const z = ready(20); finish(z);
    expect(L.move(z, T0).ending).toBe(true);
    expect([z.level, z.tour]).toEqual([1, 1]);
  });
  it("pays more for the same upgrades at every higher place", () => {
    const s = L.fresh(T0); let last = 0;
    for (let i = 1; i <= 20; i++) { s.level = i; L.enter(s); const tip = L.serve(s, true, 1); expect(tip).toBeGreaterThan(last); last = tip; }
  });
});

describe("cat, influencers, shows", () => {
  it("a trending cat photo pays double and raises popularity, then rests", () => {
    const s = ready(4); s.catAt = 0; s.designs = {};
    const hot = L.trend(s), off = Object.keys(D.CATS).find((c) => c !== hot);
    s.designs[hot + 0] = 1; s.designs[off + 0] = 1;
    const a = structuredClone(s), b = structuredClone(s), now = s.clockAt;
    const hit = L.photo(a, now, hot + 0), miss = L.photo(b, now, off + 0);
    expect(hit.hit).toBe(true); expect(miss.hit).toBe(false);
    expect(hit.cash / miss.cash).toBeCloseTo(2);
    expect(a.pop).toBeGreaterThan(b.pop);
    expect(L.photo(a, now + 1000, hot + 0)).toBeFalsy();
  });
  it("an influencer raises income, most of all the chosen department", () => {
    const s = ready(4), c = L.levelOf(s).cats[0], was = L.income(s), fans = s.fans;
    L.film(s, T0, c);
    expect(L.income(s)).toBeGreaterThan(was * 1.5);
    expect(L.hotMult(s, c)).toBeGreaterThanOrEqual(3);
    expect(s.fans).toBeGreaterThan(fans);
  });
  it("popularity multiplies income and fades", () => {
    const s = ready(1), was = L.income(s); s.pop = 100;
    expect(L.income(s)).toBeCloseTo(was * 2);
    L.tick(s, 10, s.clockAt + 10000);
    expect(s.pop).toBeLessThan(100);
  });
  it("a fashion show needs three designs and pays by score", () => {
    const s = ready(5); s.showAt = 0;
    expect(L.show(s, ["socks0", "socks1"], T0)).toBeFalsy();
    s.designs = { socks3: 2, shirts3: 2, hats3: 1 };
    const r = L.show(s, ["socks3", "shirts3", "hats3"], T0);
    expect(r.score).toBeGreaterThanOrEqual(7); expect(r.cash).toBeGreaterThan(0);
    expect(L.showReady(s, T0 + 1000)).toBe(false);
  });
});

describe("saves", () => {
  it("round-trips through the backup text and refuses damaged text", () => {
    const s = ready(7); s.stars = 12; s.designs.socks2 = 3;
    const text = L.encode(s), back = L.decode(text);
    expect([back.level, back.stars, back.designs.socks2]).toEqual([7, 12, 3]);
    expect(L.decode(text.slice(0, -6) + "xxxxxx")).toBeFalsy();
    expect(L.decode("hello")).toBeFalsy();
  });
  it("repairs nonsense values", () => {
    const s = L.load({ v: 3, level: 99, money: "abc", stars: -4, depts: { socks: -3 }, picks: 1e9 }, T0);
    expect(s.level).toBeGreaterThanOrEqual(1); expect(s.level).toBeLessThanOrEqual(20);
    expect(Number.isFinite(s.money)).toBe(true); expect(s.stars).toBeGreaterThanOrEqual(0); expect(s.picks).toBeLessThanOrEqual(99);
    expect(Number.isFinite(L.income(s))).toBe(true);
  });
  it("earns while away, up to the limit", () => {
    const run = (h) => { const s = ready(3); s.last = T0; s.clockAt = T0; L.applyAway(s, T0 + h * 3600e3); return s.away; };
    expect(run(1)).toBeGreaterThan(0);
    expect(run(50)).toBeCloseTo(run(4));
  });
  it("gives the daily gift once a day", () => {
    const s = ready(1);
    expect(L.claimDaily(s, T0)).toBeTruthy(); expect(L.claimDaily(s, T0 + 1000)).toBeFalsy(); expect(L.claimDaily(s, T0 + 864e5 * 1.01)).toBeTruthy();
  });
});

describe("pace", () => {
  it("an ordinary player climbs all 20 places in 3 to 7 hours without long dead spots", () => {
    const s = L.fresh(0); let t = 0;
    for (let i = 1; i <= 20; i++) { const r = playLevel(s, t, 300 + i, 90); t = r.t; expect(r.min, "level " + i).toBeLessThan(i < 4 ? 9 : 45); expect(r.longest, "wait on level " + i).toBeLessThan(90); }
    expect(s.tour).toBe(1);
    expect(t / 3600e3).toBeGreaterThan(3); expect(t / 3600e3).toBeLessThan(7);
  }, 60000);
  it("somebody who barely taps never gets stuck in the first half", () => {
    const s = L.fresh(0); let t = 0;
    for (let i = 1; i <= 8; i++) { const r = playLevel(s, t, 40 + i, 400, true); t = r.t; expect(s.level).toBe(i + 1); }
  }, 60000);
});
