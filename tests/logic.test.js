import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const L = require("../logic.js");

describe("catalog and config", () => {
  it("keeps item price, store value, income, and level requirement in one catalog", () => {
    expect(L.CONFIG.maxStage).toBe(5);
    expect(L.CONFIG.offlineCapSec).toBe(4 * 3600);
    expect(L.CONFIG.catCdMs).toBeGreaterThanOrEqual(90000);
    expect(L.CONFIG.catCdMs).toBeLessThanOrEqual(120000);
    expect(L.CONFIG.pickCdMs).toEqual([10000, 13000, 16000, 19000, 22000]);
    expect(L.CONFIG.levelTargetMin).toEqual([4, 5, 6, 7, 8]);
    expect(L.STAGES).toHaveLength(5);
    expect(L.CATS.socks.cost).toBeGreaterThan(0);
    expect(L.CATS.socks.value).toBeGreaterThan(0);
    expect(L.CATS.socks.income).toBeGreaterThan(0);
    expect(L.CATS.socks.level).toBe(1);
    expect(L.CATS.bags.level).toBe(3);
    expect(L.CATS.shoes.level).toBe(4);
    expect(L.CATS.jackets.level).toBe(4);
    expect(L.CATS.watches.level).toBe(5);
    expect(L.NAMES.shirts.length).toBeGreaterThan(1);
    expect(L.UPGRADES).toHaveLength(4);
    expect(L.MAX_STAGE).toBe(5);
    expect(L.MAX_STAGE).toBe(require("../levels.js").LEVELS.length);
    expect(L.CONFIG.pickCdMs).toEqual(require("../levels.js").LEVELS.map((level, i) => level.pickCd != null ? level.pickCd : 10000 + 3000 * i));
    expect(L.OFFLINE_CAP_SEC).toBe(L.CONFIG.offlineCapSec);
    expect(L.INF_PITY_MS).toBe(L.CONFIG.infPityMs);
  });

  it("reads every shipped level from the level list", () => {
    const { LEVELS } = require("../levels.js");
    expect(LEVELS.map((level) => level.name)).toEqual(["Small bedroom", "Corner stall", "LIUU JOO boutique", "Mall store", "Flagship store"]);
    for (const level of LEVELS) {
      expect(level.id).toBeGreaterThan(0);
      expect(level.look).toBeTruthy();
      expect(level.cats.length).toBeGreaterThan(0);
      expect(level.boosts).toHaveLength(2);
      expect(level.slots).toBeTruthy();
      expect(L.STAGES[level.id - 1].name).toBe(level.name);
      expect(L.STAGE_BOOSTS[level.id]).toEqual(level.boosts);
    }
    for (let i = 1; i < LEVELS.length; i++) {
      const prev = LEVELS[i - 1], next = LEVELS[i];
      const prevTotal = Object.values(prev.slots).reduce((n, v) => n + v, 0);
      const nextTotal = Object.values(next.slots).reduce((n, v) => n + v, 0);
      expect(nextTotal).toBeGreaterThan(prevTotal);
      prev.cats.forEach((cat) => expect(next.slots[cat]).toBeGreaterThanOrEqual(prev.slots[cat]));
    }
    const last = L.fresh(0);
    last.stage = L.MAX_STAGE;
    expect(L.salePreview(last).ending).toBe(true);
    expect(L.salePreview({ ...last, stage: L.MAX_STAGE - 1 }).ending).toBe(false);
  });

  it("keeps a save version and clamps a stage past the registered list", () => {
    const packed = L.encodeSave(L.fresh(1));
    expect(packed.startsWith("LIUUJOO2.")).toBe(true);
    expect(L.decodeSave(packed, 1).v).toBe(L.CONFIG.schema);
    const kept = L.migrateSave({ v: 2, money: 10, stage: L.MAX_STAGE, owned: [] }, 1);
    expect(kept.stage).toBe(L.MAX_STAGE);
    const ahead = L.migrateSave({ v: 2, money: 10, stage: L.MAX_STAGE + 1, owned: [] }, 1);
    expect(ahead.stage).toBe(L.MAX_STAGE);
    expect(ahead.v).toBe(L.CONFIG.schema);
  });

  it("builds priced marketplace items from the catalog", () => {
    const item = L.makeItem("shirts", 0, 1, 0, 0);
    expect(item.cat).toBe("shirts");
    expect(item.cost).toBe(L.itemCost("shirts", 0, 1, 0));
    expect(item.value).toBeGreaterThan(item.cost);
    expect(item.income).toBeGreaterThan(0);
    expect(item.level).toBe(1);
    expect(L.itemIncome(item)).toBe(item.income);
    expect(L.itemValue(item)).toBe(item.value);
    expect(L.normalizeItem({ cat: "socks", val: 0.1 }).income).toBeGreaterThan(0);
    expect(L.giftShirt("Dad shirt", 20, 1).income).toBe(0.32);
  });

  it("lists only offers the current level can place", () => {
    const state = L.fresh(0);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    const offers = L.stageOffers(state);
    expect(offers.length).toBeGreaterThan(0);
    expect(offers.every((it) => L.STAGES[0].cats.includes(it.cat))).toBe(true);
    expect(offers.every((it) => L.CATS[it.cat].level <= 1)).toBe(true);
  });
});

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

  it("rounds boundary values such as 999.5 and 999,950 into the next unit", () => {
    expect(L.fmt(999.4)).toBe("$999");
    expect(L.fmt(999.5)).toBe("$1.00K");
    expect(L.fmt(999.95)).toBe("$1.00K");
    expect(L.fmt(999950)).toBe("$1.00M");
    expect(L.fmt(999950000)).toBe("$1.00B");
  });

  it("formats wait timers as m:ss", () => {
    expect(L.fmtWait(0)).toBe("0:00");
    expect(L.fmtWait(1000)).toBe("0:01");
    expect(L.fmtWait(61000)).toBe("1:01");
    expect(L.fmtWait(20 * 60 * 1000)).toBe("20:00");
  });
});

describe("settings", () => {
  it("defaults and clamps music, sfx, brightness, and buy mode", () => {
    expect(L.defaultSettings()).toEqual({ music: 55, sfx: 80, bright: 100, buyMode: "1" });
    expect(L.clampSettings({ music: 140, sfx: -4, bright: 40, buyMode: "nope" })).toEqual({
      music: 100, sfx: 0, bright: 70, buyMode: "1",
    });
    expect(L.clampSettings({ music: 20, sfx: 30, bright: 110, buyMode: "max" }).buyMode).toBe("max");
  });
});

describe("economy math", () => {
  it("starts stage 1 with cheap catalog items", () => {
    expect(L.itemCost("socks", 0, 1, 0)).toBe(10);
    expect(L.itemCost("shirts", 0, 1, 0)).toBe(13);
    expect(L.itemCost("socks", 1, 1, 0)).toBeGreaterThanOrEqual(10);
    expect(L.itemCost("shirts", 2, 1, 0)).toBeLessThanOrEqual(22);
  });

  it("applies supplier discount to item cost", () => {
    const full = L.itemCost("socks", 0, 2, 0);
    const discounted = L.itemCost("socks", 0, 2, 0.44);
    expect(discounted).toBeLessThan(full);
    expect(discounted).toBe(Math.max(3, Math.round(full * 0.56)));
  });

  it("adds item income into the store rate", () => {
    const empty = L.incomeOf([], 1, 0);
    expect(empty).toBeCloseTo(0.18, 5);
    const withShirt = L.incomeOf([{ cat: "shirts", income: 0.11, value: 28 }], 1, 0);
    expect(withShirt).toBeGreaterThan(empty);
  });

  it("includes upgrades, stage boosts, and viral doubling", () => {
    const state = L.fresh(0);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    const base = L.income(state);
    expect(L.incomeNow(state, state.owned)).toBeCloseTo(base, 8);
    state.stageBoost = { ...L.defaultBoost(), incomeMult: 1.14, customers: 1.18, price: 1.16, flat: 0.55 };
    expect(L.income(state)).toBeGreaterThan(base);
    state.ups.lights = 4;
    state.ups.hangers = 3;
    expect(L.upgradeBonus(state).flat).toBeGreaterThan(0);
    expect(L.income(state)).toBeGreaterThan(base);
    const beforeViral = L.income(state);
    state.viralLeft = 1000;
    expect(L.income(state)).toBeCloseTo(beforeViral * 2, 8);
  });

  it("prices upgrades and bundles ×1, ×10, and Max", () => {
    const state = L.fresh(0);
    state.money = 1000;
    const up = L.UPGRADES[0];
    expect(L.upLevel(state, "lights")).toBe(0);
    expect(L.upgradeCost(state, up, 0)).toBeGreaterThan(0);
    const one = L.upgradeBundle(state, up, "1");
    const ten = L.upgradeBundle(state, up, "10");
    const max = L.upgradeBundle(state, up, "max");
    expect(one.n).toBe(1);
    expect(ten.n).toBe(10);
    expect(ten.cost).toBeGreaterThan(one.cost);
    expect(max.n).toBeGreaterThan(1);
    expect(max.cost).toBeLessThanOrEqual(state.money);
  });

  it("pays a manual sale from current income", () => {
    const state = L.fresh(0);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    const gain = L.tapGain(state);
    expect(gain).toBeGreaterThan(0);
    const before = state.money;
    expect(L.applyTap(state)).toBeCloseTo(gain, 8);
    expect(state.money).toBeCloseTo(before + gain, 8);
  });
});

describe("slots, buying, swaps, and selling", () => {
  it("counts slots and reports the next goal", () => {
    const state = L.fresh(0);
    expect(L.nextGoal(state)).toMatch(/boost/i);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    expect(L.slotCap(state, "socks")).toBe(5);
    expect(L.slotCount(state, "socks")).toBe(0);
    expect(L.slotsTotal(state)).toBe(8);
    expect(L.slotsFilled(state)).toBe(0);
    expect(L.catItems(state.owned, "shirts")).toEqual([]);
    expect(L.nextGoal(state)).toMatch(/80%/);
    const mall = L.fresh(0);
    mall.stage = 4;
    L.applyStageBoost(mall, L.STAGE_BOOSTS[4][0]);
    expect(L.nextGoal(mall)).toMatch(/80%/);
    L.STAGES[3].cats.filter((cat) => cat !== "jackets").forEach((cat) => {
      while (L.slotCount(mall, cat) < L.slotCap(mall, cat) && !L.sellUnlocked(mall)) {
        mall.owned.push(L.makeItem(cat, mall.owned.length, 4, L.slotCount(mall, cat), 0));
      }
    });
    expect(L.sellUnlocked(mall)).toBe(true);
    expect(L.nextGoal(mall)).toMatch(/Sell/);
    const flagship = L.fresh(0);
    flagship.stage = 5;
    L.applyStageBoost(flagship, L.STAGE_BOOSTS[5][0]);
    expect(L.nextGoal(flagship)).toMatch(/80%/);
    L.STAGES[4].cats.filter((cat) => cat !== "watches").forEach((cat) => {
      while (L.slotCount(flagship, cat) < L.slotCap(flagship, cat) && !L.sellUnlocked(flagship)) {
        flagship.owned.push(L.makeItem(cat, flagship.owned.length, 5, L.slotCount(flagship, cat), 0));
      }
    });
    expect(L.sellUnlocked(flagship)).toBe(true);
    expect(L.nextGoal(flagship)).toMatch(/Sell/);
  });

  it("fills category slots and then swaps a better piece", () => {
    const state = L.fresh(0);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    state.money = 5000;
    for (let i = 0; i < 3; i++) {
      const it = L.makeItem("shirts", i, 1, i, 0);
      it.value = 20 + i;
      expect(L.buyItem(state, it, i * 20000)).toBe("buy");
    }
    expect(L.slotCount(state, "shirts")).toBe(3);
    expect(L.isCatFull(state, "shirts")).toBe(true);
    const cheap = L.lowestInCat(state, "shirts");
    const better = L.makeItem("shirts", 9, 1, 4, 0);
    better.value = cheap.value + 15;
    better.cost = 40;
    better.income = cheap.income + 0.05;
    expect(L.canPlace(state, better)).toBe(true);
    expect(L.buyItem(state, better, 80000)).toBe("swap");
    expect(L.slotCount(state, "shirts")).toBe(3);
    expect(state.owned.some((it) => it.id === better.id)).toBe(true);
    expect(state.owned.some((it) => it.id === cheap.id)).toBe(false);
    expect(state.swaps).toBe(1);
    expect(L.storeValue(state)).toBeGreaterThan(60);
  });

  it("lets the player sell from 80% full, with proceeds from contents", () => {
    const empty = L.fresh(0);
    L.applyStageBoost(empty, L.STAGE_BOOSTS[1][0]);
    expect(L.canSell(empty)).toBe(false);
    expect(L.sellProceeds(empty)).toBe(0);
    expect(L.applyPrestige(empty)).toBe(0);
    expect(empty.stage).toBe(1);

    const stocked = L.fresh(0);
    L.applyStageBoost(stocked, L.STAGE_BOOSTS[1][0]);
    stocked.money = 200;
    const shirt = L.makeItem("shirts", 0, 1, 0, 0);
    L.buyItem(stocked, shirt, 0);
    expect(L.canSell(stocked)).toBe(false);
    expect(L.applyPrestige(stocked)).toBe(0);
    while (L.slotsFilled(stocked) < 7) {
      const cat = L.slotCount(stocked, "socks") < 5 ? "socks" : "shirts";
      stocked.owned.push(L.makeItem(cat, stocked.owned.length, 1, L.slotCount(stocked, cat), 0));
    }
    expect(L.slotsFilled(stocked)).toBe(7);
    expect(L.isStoreFull(stocked)).toBe(false);
    expect(L.canSell(stocked)).toBe(true);
    expect(L.sellProceeds(stocked)).toBeGreaterThan(L.sellProceeds(empty));
    expect(L.prestigeGain(stocked)).toBeGreaterThan(0);
    const gained = L.applyPrestige(stocked);
    expect(gained).toBeGreaterThan(0);
    expect(stocked.stage).toBe(2);
    expect(stocked.owned).toHaveLength(0);
    expect(stocked.pendingBoost).toBe(true);
  });

  it("ends the last store with a replay flag and returns to level 1", () => {
    const state = L.fresh(0);
    state.stage = L.MAX_STAGE;
    L.applyStageBoost(state, L.STAGE_BOOSTS[L.MAX_STAGE][0]);
    L.STAGES[4].cats.forEach((cat) => {
      while (L.slotCount(state, cat) < L.slotCap(state, cat) && !L.sellUnlocked(state)) {
        state.owned.push(L.makeItem(cat, state.owned.length, 5, L.slotCount(state, cat), 0));
      }
    });
    L.applyPrestige(state);
    expect(state.clearedBoutique).toBe(true);
    expect(state.stage).toBe(1);
    expect(state.pendingBoost).toBe(true);
  });

  it("moves a boutique sale on to the mall store", () => {
    const state = L.fresh(0);
    state.stage = 3;
    L.applyStageBoost(state, L.STAGE_BOOSTS[3][0]);
    expect(L.salePreview(state).ending).toBe(false);
    expect(L.salePreview(state).next).toBe("Mall store");
    L.STAGES[2].cats.forEach((cat) => {
      while (L.slotCount(state, cat) < L.slotCap(state, cat) && !L.sellUnlocked(state)) {
        state.owned.push(L.makeItem(cat, state.owned.length, 3, L.slotCount(state, cat), 0));
      }
    });
    L.applyPrestige(state);
    expect(state.stage).toBe(4);
    expect(state.pendingBoost).toBe(true);
  });
});

describe("timestamp cooldowns", () => {
  it("scales the marketplace pick cooldown from the level list", () => {
    expect(L.CONFIG.pickCdMs).toEqual([10000, 13000, 16000, 19000, 22000]);
    for (const stage of [1, 2, 3, 4, 5]) {
      const state = L.fresh(0);
      state.stage = stage;
      expect(L.pickCooldownMs(state)).toBe(10000 + 3000 * (stage - 1));
      expect(L.pickCooldownMs(state)).toBe(L.STAGES[stage - 1].pickCd);
    }
    const later = L.fresh(0);
    later.stage = 6;
    expect(L.pickCooldownMs(later)).toBe(10000 + 3000 * 5);
  });

  it("blocks a second pick until the timestamp cooldown ends", () => {
    const state = L.fresh(1000);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    state.money = 200;
    const a = L.makeItem("socks", 0, 1, 0, 0);
    const b = L.makeItem("socks", 1, 1, 1, 0);
    expect(L.pickCooldownMs(state)).toBe(L.CONFIG.pickCdMs[0]);
    expect(L.buyItem(state, a, 1000)).toBe("buy");
    expect(L.pickReady(state, 1000)).toBe(false);
    expect(L.buyItem(state, b, 1200)).toBe(false);
    L.tickPickCd(state, 0, 1000 + L.CONFIG.pickCdMs[0] + 5);
    expect(L.pickReady(state, 1000 + L.CONFIG.pickCdMs[0] + 5)).toBe(true);
    expect(L.buyItem(state, b, 1000 + L.CONFIG.pickCdMs[0] + 5)).toBe("buy");
  });

  it("keeps remaining cooldown when the clock jumps backward", () => {
    const state = L.fresh(5000);
    L.startPickCd(state, 5000);
    const left = state.pickCdLeft;
    L.syncCooldownLeft(state, 2000);
    expect(state.pickCdLeft).toBe(left);
    expect(L.safeElapsedSec(5000, 2000)).toBe(0);
    expect(L.safeElapsedSec(5000, 8000)).toBe(3);
  });

  it("uses a 1.5 to 2 minute cat cooldown that survives a later timestamp", () => {
    const state = L.fresh(0);
    expect(L.catCooldownMs(state)).toBe(L.CONFIG.catCdMs);
    expect(L.catReadyNow(state, 0)).toBe(true);
    const gain = L.applyCatShoot(state, 0);
    expect(gain).toBeGreaterThan(0);
    expect(L.catShootReward(state)).toBeGreaterThan(0);
    expect(state.catShoots).toBe(1);
    expect(state.catCdLeft).toBe(L.CONFIG.catCdMs);
    expect(L.applyCatShoot(state, 1000)).toBe(0);
    L.tickCatCd(state, 0, L.CONFIG.catCdMs + 5);
    expect(L.catReadyNow(state, L.CONFIG.catCdMs + 5)).toBe(true);
  });

  it("applies stage boosts to cat cooldown and reward", () => {
    const state = L.fresh(0);
    state.stage = 3;
    L.applyStageBoost(state, L.STAGE_BOOSTS[3][1]);
    expect(L.catCooldownMs(state)).toBeCloseTo(L.CONFIG.catCdMs * 0.9, 5);
    const boosted = L.fresh(0);
    boosted.stage = 3;
    L.applyStageBoost(boosted, L.STAGE_BOOSTS[3][0]);
    expect(L.catShootReward(boosted)).toBeGreaterThan(L.catShootReward({ ...L.fresh(0), stage: 3 }));
  });

  it("sells Social Media Ad as a costlier upgrade that shortens visits and cat rest", () => {
    const social = L.UPGRADES.find((up) => up.id === "social");
    const others = L.UPGRADES.filter((up) => up.id !== "social");
    expect(social).toMatchObject({ name: "Social Media Ad" });
    expect(social.desc.length).toBeGreaterThan(10);
    expect(social.base).toBeGreaterThan(Math.max(...others.map((up) => up.base)));
    expect(L.CONFIG.socialAd.infWait).toBeLessThan(1);
    expect(L.CONFIG.socialAd.catCd).toBeLessThan(1);
    expect(L.STAGES.every((st) => st.social > 0)).toBe(true);
    const state = L.fresh(0);
    expect(state.ups.social).toBe(0);
    const plainWait = L.nextVisitWait(() => 0, 1, state);
    const plainCd = L.catCooldownMs(state);
    state.ups.social = 1;
    expect(L.nextVisitWait(() => 0, 1, state)).toBeLessThan(plainWait);
    expect(L.catCooldownMs(state)).toBeLessThan(plainCd);
    expect(L.catCooldownMs(state)).toBeCloseTo(plainCd * L.CONFIG.socialAd.catCd, 5);
  });

  it("schedules influencer visits from timestamps that fit inside a level", () => {
    expect(L.nextVisitWait(() => 0, 1)).toBe(Math.round(L.CONFIG.infWaitMs[0] * 0.85));
    expect(L.nextVisitWait(() => 1, 1)).toBe(Math.round(L.CONFIG.infWaitMs[0] * 1.15));
    expect(L.CONFIG.infWaitMs[2]).toBeLessThan(60000);
    const state = L.fresh(1000);
    const wait = L.scheduleVisit(state, 1000, () => 0);
    expect(wait).toBeGreaterThan(0);
    expect(L.influencerDue(state, 1000)).toBe(false);
    expect(L.influencerDue(state, 1000 + wait)).toBe(true);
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
    expect(dad.owned.every((it) => it.cat === "shirts" && it.income === 0.32)).toBe(true);
    expect(L.income(dad)).toBeGreaterThan(L.income(mom));
  });

  it("applies both boosts on every level", () => {
    for (let stage = 1; stage <= 5; stage++) {
      expect(L.STAGE_BOOSTS[stage]).toHaveLength(2);
      for (const boost of L.STAGE_BOOSTS[stage]) {
        const state = L.fresh(0);
        state.stage = stage;
        state.money = L.STAGES[stage - 1].grant;
        L.applyStageBoost(state, boost);
        expect(state.pendingBoost).toBe(false);
        expect(L.boostEffect(boost).length).toBeGreaterThan(0);
      }
    }
    expect(L.defaultBoost().incomeMult).toBe(1);
  });
});

describe("prestige and stars", () => {
  it("scales income by 16% per star", () => {
    expect(L.prestigeMult(0)).toBe(1);
    expect(L.prestigeMult(8)).toBeCloseTo(2.28, 8);
    expect(L.incomeOf([], 1, 8)).toBeCloseTo(L.incomeOf([], 1, 0) * 2.28, 8);
  });

  it("awards stars from store contents and advances the level", () => {
    const state = L.fresh(0);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    state.money = 5000;
    while (L.slotCount(state, "socks") < 5) {
      state.owned.push(L.makeItem("socks", state.owned.length, 1, state.owned.length, 0));
    }
    while (L.slotCount(state, "shirts") < 2) {
      state.owned.push(L.makeItem("shirts", state.owned.length, 1, state.owned.length, 0));
    }
    const sold = L.sellProceeds(state);
    const gained = L.applyPrestige(state);
    expect(gained).toBe(1 + Math.floor(1 * 0.5) + Math.floor(Math.sqrt(sold / 20)));
    expect(state.stars).toBe(gained);
    expect(state.stage).toBe(2);
    expect(state.owned).toHaveLength(0);
    expect(state.prestigeCount).toBe(1);
    expect(state.money).toBeGreaterThan(L.STAGES[1].grant);
    expect(state.pendingBoost).toBe(true);
  });
});

describe("offline earnings", () => {
  it("ignores short absences, uses timestamps, and caps at 4 hours", () => {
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

  it("raises offline rate with stars, then collects", () => {
    const state = L.fresh(0);
    expect(L.offlineRate(state)).toBeCloseTo(0.4, 8);
    state.stars = 10;
    expect(L.offlineRate(state)).toBeCloseTo(0.6, 8);

    state.last = 0;
    state.stars = 0;
    L.applyOffline(state, 50 * 60 * 1000);
    expect(state.pendingOffline).toBeGreaterThan(0);
    const before = state.money;
    const gained = L.collectOffline(state);
    expect(gained).toBeGreaterThan(0);
    expect(state.money).toBeCloseTo(before + gained, 8);
    expect(state.pendingOffline).toBe(0);
  });

  it("does not grant offline cash when the clock moves backward", () => {
    const state = L.fresh(10_000);
    state.last = 10_000;
    state.money = 40;
    const result = L.applyOffline(state, 4_000);
    expect(result.gain).toBe(0);
    expect(state.money).toBe(40);
    expect(state.last).toBe(4_000);
  });
});

describe("save export, import, and migration", () => {
  it("round-trips a compact Base64 save with schema version and checksum", () => {
    const state = L.fresh(123);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][1]);
    state.stars = 4;
    state.money = 77.5;
    const packed = L.encodeSave(state);
    expect(packed.startsWith("LIUUJOO2.")).toBe(true);
    expect(L.checksum(JSON.stringify(state))).toHaveLength(8);
    const loaded = L.decodeSave(packed, 123);
    expect(loaded.v).toBe(2);
    expect(loaded.stars).toBe(4);
    expect(loaded.money).toBe(77.5);
    expect(loaded.owned).toHaveLength(2);
  });

  it("rejects corrupt or edited strings", () => {
    const packed = L.encodeSave(L.fresh(1));
    expect(L.decodeSave(packed.slice(0, -3) + "zzz")).toBeNull();
    expect(L.decodeSave("LIUUJOO2.not-base64")).toBeNull();
    expect(L.decodeSave("")).toBeNull();
    expect(L.migrateSave("{nope")).toBeNull();
    expect(L.migrateSave({ v: 9, money: 10 })).toBeNull();
  });

  it("migrates older saves and existing 12-stage progress", () => {
    const legacy = {
      money: 40,
      stage: 3,
      stars: 2,
      owned: [{ cat: "socks", boost: "flat", val: 0.1 }],
    };
    const migrated = L.migrateSave(legacy, 999);
    expect(migrated.v).toBe(2);
    expect(migrated.stage).toBe(3);
    const boutique = L.migrateSave({ v: 2, money: 80, stage: 3, owned: [], pendingBoost: false }, 1);
    expect(boutique.stage).toBe(3);
    expect(migrated.ups).toEqual({ lights: 0, hangers: 0, clerk: 0, social: 0 });
    expect(migrated.catBonus).toBe(0);
    expect(migrated.pendingBoost).toBe(false);
    expect(migrated.tut).toBe(4);
    expect(migrated.stageBoost.incomeMult).toBe(1);
    expect(migrated.owned[0].income).toBeGreaterThan(0);

    const packedOld = "LIUUJOO1." + Buffer.from(JSON.stringify({ v: 1, money: 12, stage: 2, owned: [] }), "utf8").toString("base64");
    const fromOld = L.decodeSave(packedOld, 5);
    expect(fromOld.stage).toBe(2);
    expect(fromOld.v).toBe(2);

    const high = L.migrateSave({
      v: 1, money: 9, stage: 12,
      owned: [{ cat: "socks", val: 0.1 }, { cat: "bags", val: 0.2 }, { cat: "not-a-real-cat", val: 1 }],
    });
    expect(high.stage).toBe(5);
    expect(high.owned.every((it) => L.STAGES[4].cats.includes(it.cat))).toBe(true);
  });
});

describe("typical readiness", () => {
  it("marks a filled valuable store as typically ready", () => {
    const state = L.fresh(0);
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    expect(L.typicalReady(state)).toBe(false);
    L.STAGES[0].cats.forEach((cat) => {
      while (L.slotCount(state, cat) < L.slotCap(state, cat)) {
        const it = L.makeItem(cat, state.owned.length, 1, L.slotCount(state, cat), 0);
        it.value = 80;
        state.owned.push(it);
      }
    });
    expect(L.typicalReady(state)).toBe(true);
    expect(L.simulateStageFill({ boostId: "mom", stage: 1 }).ready).toBe(true);
  });

  it("lets the mall and flagship finish at the 80% sell gate before every slot is full", () => {
    for (const stage of [4, 5]) {
      const state = L.fresh(0);
      state.stage = stage;
      L.applyStageBoost(state, L.STAGE_BOOSTS[stage][0]);
      const st = L.STAGES[stage - 1];
      while (!L.sellUnlocked(state)) {
        const cat = st.cats.find((name) => L.slotCount(state, name) < L.slotCap(state, name));
        state.owned.push(L.makeItem(cat, state.owned.length, stage, L.slotCount(state, cat), 0));
      }
      expect(L.slotsFilled(state)).toBeLessThan(L.slotsTotal(state));
      expect(L.fillRatio(state)).toBeGreaterThanOrEqual(0.8);
      expect(L.typicalReady(state)).toBe(true);
      state.owned.pop();
      expect(L.typicalReady(state)).toBe(false);
    }
  });
});

describe("selling one item", () => {
  it("frees the slot and never pays more than the item cost", () => {
    const state = L.fresh();
    L.applyStageBoost(state, L.STAGE_BOOSTS[1][0]);
    const item = L.makeItem("shirts", 0, 1, 0, 0);
    state.owned = [item];
    const money = state.money, earned = state.runEarn;
    const done = L.sellItem(state, item.id);
    expect(done.item).toBe(item);
    expect(done.cash).toBe(L.itemSalePrice(item));
    expect(done.cash).toBeGreaterThan(0);
    expect(done.cash).toBeLessThan(item.cost);
    expect(state.money).toBeCloseTo(money + done.cash);
    expect(state.runEarn).toBe(earned);
    expect(state.owned).toHaveLength(0);
    expect(L.sellItem(state, item.id)).toBeNull();
  });
});
