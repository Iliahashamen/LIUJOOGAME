import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const L = require("../logic.js");

describe("number formatting", () => {
  it("formats cash with cents, whole dollars, and K/M/B/T", () => {
    expect(L.fmt(0)).toBe("$0.00");
    expect(L.fmt(8)).toBe("$8.00");
    expect(L.fmt(99.5)).toBe("$99.50");
    expect(L.fmt(100)).toBe("$100");
    expect(L.fmt(999)).toBe("$999");
    expect(L.fmt(1000)).toBe("$1.00K");
    expect(L.fmt(12500)).toBe("$12.5K");
    expect(L.fmt(1e6)).toBe("$1.00M");
    expect(L.fmt(2.5e9)).toBe("$2.50B");
    expect(L.fmt(3e12)).toBe("$3.00T");
    expect(L.fmt(-42.5)).toBe("-$42.50");
  });

  it("formats wait timers as m:ss", () => {
    expect(L.fmtWait(0)).toBe("0:00");
    expect(L.fmtWait(1000)).toBe("0:01");
    expect(L.fmtWait(61000)).toBe("1:01");
    expect(L.fmtWait(20 * 60 * 1000)).toBe("20:00");
  });
});

describe("economy math", () => {
  it("starts stage 1 with cheap items around $11 to $16", () => {
    expect(L.itemCost("socks", 0, 1, 0)).toBe(11);
    expect(L.itemCost("shirts", 0, 1, 0)).toBe(12);
    expect(L.itemCost("socks", 1, 1, 0)).toBeGreaterThanOrEqual(11);
    expect(L.itemCost("shirts", 2, 1, 0)).toBeLessThanOrEqual(20);
  });

  it("applies supplier discount to item cost", () => {
    const full = L.itemCost("socks", 0, 2, 0);
    const discounted = L.itemCost("socks", 0, 2, 0.16);
    expect(discounted).toBeLessThan(full);
    expect(discounted).toBe(Math.max(3, Math.round(full * 0.84)));
  });

  it("adds item boosts into income", () => {
    const empty = L.incomeOf([], 1, 0);
    expect(empty).toBeCloseTo(0.52, 5);
    const flat = L.incomeOf([{ cat: "shirts", boost: "flat", val: 0.2 }], 1, 0);
    expect(flat).toBeGreaterThan(empty);
    const priced = L.incomeOf([{ cat: "shirts", boost: "price", val: 1.1 }], 1, 0);
    expect(priced).toBeGreaterThan(L.incomeOf([{ cat: "shirts", boost: "flat", val: 0 }], 1, 0));
    const customers = L.incomeOf([{ cat: "socks", boost: "customers", val: 1.1 }], 1, 0);
    expect(customers).toBeGreaterThan(empty);
  });

  it("gives a set bonus at 3 items of one category", () => {
    const two = [
      { cat: "socks", boost: "flat", val: 0.1 },
      { cat: "socks", boost: "flat", val: 0.1 },
    ];
    const three = two.concat([{ cat: "socks", boost: "flat", val: 0.1 }]);
    const twoIncome = L.incomeOf(two, 1, 0);
    const threeIncome = L.incomeOf(three, 1, 0);
    expect(threeIncome / (0.52 + 0.3 + 3 * 0.08)).toBeCloseTo(1.08, 5);
    expect(threeIncome).toBeGreaterThan(twoIncome);
  });

  it("includes upgrades, stage boosts, and viral doubling", () => {
    const state = L.fresh(0);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    const base = L.income(state);
    state.stageBoost = { ...L.defaultBoost(), incomeMult: 1.14, customers: 1.18, price: 1.16, flat: 0.55 };
    expect(L.income(state)).toBeGreaterThan(base);
    state.ups.lights = 4;
    state.ups.hangers = 3;
    expect(L.income(state)).toBeGreaterThan(base);
    const beforeViral = L.income(state);
    state.viralLeft = 1000;
    expect(L.income(state)).toBeCloseTo(beforeViral * 2, 8);
  });

  it("prices upgrades and bundles ×1, ×10, and Max", () => {
    const state = L.fresh(0);
    state.money = 1000;
    const up = L.UPGRADES[0];
    const one = L.upgradeBundle(state, up, "1");
    const ten = L.upgradeBundle(state, up, "10");
    const max = L.upgradeBundle(state, up, "max");
    expect(one.n).toBe(1);
    expect(ten.n).toBe(10);
    expect(ten.cost).toBeGreaterThan(one.cost);
    expect(max.n).toBeGreaterThan(1);
    expect(max.cost).toBeLessThanOrEqual(state.money);
  });
});

describe("stage-start boosts", () => {
  it("offers exactly $100 from Mom vs 2 shirts from Dad", () => {
    const boosts = L.STAGE_BOOSTS[1];
    expect(boosts.map((b) => b.title)).toEqual(["$100 from Mom", "2 shirts from Dad"]);
    expect(boosts[0].cash).toBe(100);
    expect(L.boostEffect(boosts[0])).toContain("$100");
    expect(L.boostEffect(boosts[1])).toMatch(/2 shirts/);
  });

  it("applies Mom cash and Dad shirts", () => {
    const mom = L.fresh(0);
    L.applyStageBoost(mom, L.STAGE_BOOSTS[1][0]);
    expect(mom.money).toBe(108);
    expect(mom.owned).toHaveLength(0);
    expect(mom.pendingBoost).toBe(false);

    const dad = L.fresh(0);
    L.applyStageBoost(dad, L.STAGE_BOOSTS[1][1]);
    expect(dad.money).toBe(8);
    expect(dad.owned).toHaveLength(2);
    expect(dad.owned.every((it) => it.cat === "shirts" && it.val === 0.2)).toBe(true);
    expect(L.income(dad)).toBeGreaterThan(L.income(mom));
  });

  it("keeps a boost pair on every stage", () => {
    for (let stage = 1; stage <= 12; stage++) {
      expect(L.STAGE_BOOSTS[stage]).toHaveLength(2);
    }
  });
});

describe("prestige and stars", () => {
  it("scales income by 16% per star", () => {
    expect(L.prestigeMult(0)).toBe(1);
    expect(L.prestigeMult(8)).toBeCloseTo(2.28, 8);
    expect(L.incomeOf([], 1, 8)).toBeCloseTo(L.incomeOf([], 1, 0) * 2.28, 8);
  });

  it("awards stars, advances the stage, and keeps the star bonus", () => {
    const state = L.fresh(0);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    while (state.owned.length < L.STAGES[0].fill) {
      state.owned.push(L.makeItem("socks", state.owned.length, 1, state.owned.length, 0));
    }
    state.runEarn = 250;
    const gained = L.applyPrestige(state);
    expect(gained).toBe(1 + Math.floor(1 * 0.5) + Math.floor(Math.sqrt(250 / 25)));
    expect(state.stars).toBe(gained);
    expect(state.stage).toBe(2);
    expect(state.owned).toHaveLength(0);
    expect(state.prestigeCount).toBe(1);
    expect(state.money).toBe(L.STAGES[1].grant + state.stars * 10);
    expect(state.pendingBoost).toBe(true);
    expect(L.prestigeMult(state.stars)).toBeGreaterThan(1);
  });
});

describe("offline earnings", () => {
  it("ignores short absences and caps at 4 hours", () => {
    const state = L.fresh(0);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    state.last = 0;
    expect(L.offlinePreview(state, 10 * 1000).gain).toBe(0);

    const hour = L.offlinePreview(state, 3600 * 1000);
    expect(hour.gain).toBeCloseTo(L.income(state) * 3600 * L.offlineRate(state), 6);

    const sixHours = L.offlinePreview(state, 6 * 3600 * 1000);
    expect(sixHours.capped).toBe(4 * 3600);
    expect(sixHours.gain).toBeCloseTo(L.income(state) * 4 * 3600 * L.offlineRate(state), 6);
    expect(sixHours.gain).toBeLessThan(L.income(state) * 6 * 3600 * L.offlineRate(state));
  });

  it("raises offline rate with stars and offline items, then collects", () => {
    const state = L.fresh(0);
    expect(L.offlineRate(state)).toBeCloseTo(0.4, 8);
    state.stars = 10;
    expect(L.offlineRate(state)).toBeCloseTo(0.6, 8);
    state.owned.push({ cat: "socks", boost: "offline", val: 0.3 });
    expect(L.offlineRate(state)).toBe(0.75);

    state.last = 0;
    state.stars = 0;
    state.owned = [];
    L.applyOffline(state, 50 * 60 * 1000);
    expect(state.pendingOffline).toBeGreaterThan(0);
    const before = state.money;
    const gained = L.collectOffline(state);
    expect(gained).toBeGreaterThan(0);
    expect(state.money).toBeCloseTo(before + gained, 8);
    expect(state.pendingOffline).toBe(0);
  });
});

describe("save/load and migration", () => {
  it("round-trips a packed save string", () => {
    const state = L.fresh(123);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][1]);
    state.stars = 4;
    state.money = 77.5;
    const packed = L.encodeSave(state);
    expect(packed.startsWith("LIUUJOO1.")).toBe(true);
    const loaded = L.decodeSave(packed, 123);
    expect(loaded.stars).toBe(4);
    expect(loaded.money).toBe(77.5);
    expect(loaded.owned).toHaveLength(2);
  });

  it("migrates older saves that are missing later fields", () => {
    const legacy = {
      money: 40,
      stage: 3,
      stars: 2,
      owned: [{ cat: "socks", boost: "flat", val: 0.1 }],
    };
    const migrated = L.migrateSave(legacy, 999);
    expect(migrated.v).toBe(1);
    expect(migrated.stage).toBe(3);
    expect(migrated.ups).toEqual({ lights: 0, hangers: 0, clerk: 0 });
    expect(migrated.catBonus).toBe(0);
    expect(migrated.pendingBoost).toBe(false);
    expect(migrated.tut).toBe(4);
    expect(migrated.stageBoost.incomeMult).toBe(1);
  });

  it("clamps impossible stages and rejects corrupt data", () => {
    expect(L.migrateSave("{nope")).toBeNull();
    expect(L.migrateSave({ v: 2, money: 10 })).toBeNull();
    expect(L.decodeSave("")).toBeNull();
    const high = L.migrateSave({ v: 1, money: 9, stage: 99, owned: [] });
    expect(high.stage).toBe(12);
  });
});

describe("cat and influencer cooldowns", () => {
  it("uses a 20 minute cat cooldown on stage 1 and shortens it later", () => {
    const state = L.fresh(0);
    expect(L.catCooldownMs(state)).toBe(20 * 60 * 1000);
    expect(L.catReadyNow(state)).toBe(true);
    const gain = L.applyCatShoot(state);
    expect(gain).toBeGreaterThan(0);
    expect(state.catShoots).toBe(1);
    expect(state.catCdLeft).toBe(20 * 60 * 1000);
    expect(L.applyCatShoot(state)).toBe(0);
    L.tickCatCd(state, 60);
    expect(state.catCdLeft).toBe(19 * 60 * 1000);
    state.stage = 12;
    expect(L.catCooldownMs(state)).toBe(20 * 60 * 1000 * 0.7);
  });

  it("applies stage boosts to cat cooldown and reward", () => {
    const state = L.fresh(0);
    state.stage = 3;
    L.applyStageBoost(state, L.STAGE_BOOSTS[3][1]);
    expect(L.catCooldownMs(state)).toBeCloseTo(20 * 60 * 1000 * (1 - 0.08) * 0.9, 5);
    const boosted = L.fresh(0);
    boosted.stage = 3;
    L.applyStageBoost(boosted, L.STAGE_BOOSTS[3][0]);
    expect(L.catShootReward(boosted)).toBeGreaterThan(L.catShootReward({ ...L.fresh(0), stage: 3 }));
  });

  it("waits 25 to 40 minutes for a visit, with a 60 minute pity timer", () => {
    expect(L.nextVisitWait(() => 0)).toBe(25 * 60 * 1000);
    expect(L.nextVisitWait(() => 1)).toBe(40 * 60 * 1000);
    const state = L.fresh(0);
    state.infWaitMs = 30 * 60 * 1000;
    state.infPlayMs = 10 * 60 * 1000;
    state.infPityMs = 10 * 60 * 1000;
    expect(L.influencerDue(state)).toBe(false);
    state.infPlayMs = 30 * 60 * 1000;
    expect(L.influencerDue(state)).toBe(true);
    state.infPlayMs = 0;
    state.infPityMs = 60 * 60 * 1000;
    expect(L.influencerDue(state)).toBe(true);
    expect(L.INF_PITY_MS).toBe(60 * 60 * 1000);
  });
});
