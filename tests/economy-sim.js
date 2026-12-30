// Headless playthrough of levels 1-5. Strategies never jump levels or edit saves.
const L = require("../logic.js");

const STRATEGIES = ["casual", "optimal", "idle", "spam", "swap", "admin-free"];

function shareOf(bag) {
  const total = Object.values(bag).reduce((n, v) => n + v, 0) || 1;
  return Object.fromEntries(Object.entries(bag).map(([k, v]) => [k, +(100 * v / total).toFixed(1)]));
}

function emptyEarn() {
  return { sales: 0, cat: 0, influencers: 0, social: 0, offline: 0, boosts: 0, passive: 0 };
}

function credit(bag, key, amount) {
  if (amount > 0 && Number.isFinite(amount)) bag[key] += amount;
}

function incomeParts(state) {
  const saved = state.stageBoost || L.defaultBoost();
  const u = L.upgradeBonus(state);
  const items = L.incomeOf(state.owned, state.stage, state.stars);
  const cat = state.catBonus || 0;
  const inf = (state.infBonus || 0) + (state.infAllBonus || 0);
  const rest = items + (u.flat || 0) + L.STAGES[state.stage - 1].base * L.prestigeMult(state.stars);
  state.stageBoost = L.defaultBoost();
  const plain = L.incomeNow(state, state.owned);
  state.stageBoost = saved;
  const boosted = L.incomeNow(state, state.owned);
  const boostGain = Math.max(0, boosted - plain);
  const raw = Math.max(0.0001, plain);
  const viral = state.viralLeft > 0 ? boosted : 0;
  const socialOn = (state.ups && state.ups.social) > 0;
  return { raw, cat, inf, boostGain, rest, viral, socialOn, total: boosted + viral, boosted };
}

function pickBoost(stage, strategy) {
  const boosts = L.STAGE_BOOSTS[stage];
  if (strategy === "optimal") return boosts[1];
  return boosts[0];
}

function rankOffers(state, strategy) {
  const pool = L.stageOffers(state).filter((it) => L.canPlace(state, it) && state.money >= it.cost);
  pool.sort((a, b) => {
    if (strategy === "swap") {
      const aSwap = L.isCatFull(state, a.cat) ? 1 : 0;
      const bSwap = L.isCatFull(state, b.cat) ? 1 : 0;
      if (aSwap !== bSwap) return bSwap - aSwap;
      return L.itemValue(b) - L.itemValue(a);
    }
    if (strategy === "optimal" || strategy === "admin-free") {
      return (L.itemIncome(b) / b.cost) - (L.itemIncome(a) / a.cost);
    }
    const aFull = L.isCatFull(state, a.cat) ? 1 : 0;
    const bFull = L.isCatFull(state, b.cat) ? 1 : 0;
    if (aFull !== bFull) return aFull - bFull;
    return a.cost - b.cost || a.id.localeCompare(b.id);
  });
  return pool;
}

function play(strategy, opts) {
  const options = opts || {};
  const dt = options.dt || 0.5;
  const maxSec = options.maxSec || 60 * 55;
  const state = L.fresh(0);
  const curve = [];
  const levels = [];
  const earned = emptyEarn();
  let clock = 0;
  let t = 0;
  let lastTap = -99;
  let lastAway = 0;
  let lastSpam = -99;
  let levelStart = 0;
  let levelStartMoney = 0;
  let levelEarn = emptyEarn();
  const tapEvery = strategy === "idle" ? 1e9 : strategy === "casual" ? 6 : 4;
  const buySocial = strategy === "optimal" || strategy === "casual" || strategy === "admin-free";
  const honest = strategy === "admin-free" ? "casual" : strategy;
  const tapsCat = strategy !== "idle";
  const meetsInf = strategy !== "idle";

  const add = (key, amount) => {
    credit(earned, key, amount);
    credit(levelEarn, key, amount);
  };

  while (levels.length < L.MAX_STAGE && t < maxSec) {
    if (state.pendingBoost) {
      const before = state.money;
      L.applyStageBoost(state, pickBoost(state.stage, honest === "casual" ? "casual" : strategy));
      add("boosts", Math.max(0, state.money - before));
      levelStartMoney = state.money;
    }

    if (strategy === "idle" && t - lastAway >= 75) {
      state.last = clock;
      clock += 180000;
      L.applyOffline(state, clock);
      add("offline", L.collectOffline(state));
      t += 180;
      lastAway = t;
    }

    const parts = incomeParts(state);
    const gain = L.income(state) * dt;
    if (gain > 0) {
      state.money += gain;
      state.runEarn += gain;
      state.lifeEarn += gain;
      const boostGain = parts.boostGain * dt * (parts.viral ? 2 : 1);
      const plainGain = Math.max(0, gain - boostGain);
      add("boosts", boostGain);
      const base = Math.max(0.0001, parts.raw);
      add("passive", plainGain * (parts.rest / base));
      const catGain = plainGain * (parts.cat / base);
      const infGain = plainGain * (parts.inf / base) + (parts.viral ? plainGain * 0.5 : 0);
      if (parts.socialOn) {
        const saved = state.ups.social;
        state.ups.social = 0;
        const slowCat = Math.max(L.catCooldownMs(state), 1);
        const slowWait = Math.max(L.nextVisitWait(() => 0.5, state.stage, state), 1);
        state.ups.social = saved;
        const catGainShare = Math.max(0, 1 - L.catCooldownMs(state) / slowCat);
        const infGainShare = Math.max(0, 1 - L.nextVisitWait(() => 0.5, state.stage, state) / slowWait);
        add("social", catGain * catGainShare + infGain * infGainShare);
        add("cat", catGain * (1 - catGainShare));
        add("influencers", infGain * (1 - infGainShare));
      } else {
        add("cat", catGain);
        add("influencers", infGain);
      }
    }
    if (state.viralLeft > 0) state.viralLeft = Math.max(0, state.viralLeft - dt * 1000);

    L.tickPickCd(state, dt, clock);
    L.tickCatCd(state, dt, clock);

    if (t - lastTap >= tapEvery) {
      add("sales", L.applyTap(state));
      lastTap = t;
    }
    if (tapsCat && L.catReadyNow(state, clock)) L.applyCatShoot(state, clock);
    if (meetsInf && L.influencerDue(state, clock)) {
      L.applyInfluencerPost(state, L.catReadyNow(state, clock));
      L.scheduleVisit(state, clock, () => 0.5);
    } else if (!state.infDueAt) L.scheduleVisit(state, clock, () => 0.5);

    if (buySocial && (state.ups.social || 0) < 1 + Math.floor(state.stage / 2)) {
      const cost = L.upgradeCost(state, L.UPGRADES[3], state.ups.social || 0);
      if (state.money > cost * 2.4) {
        state.money -= cost;
        state.ups.social = (state.ups.social || 0) + 1;
      }
    }

    if (strategy === "spam" && state.owned.length && t - lastSpam >= 16) {
      L.sellItem(state, state.owned[0].id);
      lastSpam = t;
    }

    if (L.pickReady(state, clock)) {
      const pool = rankOffers(state, strategy === "idle" || strategy === "admin-free" ? "casual" : strategy);
      if (pool[0]) {
        const paid = pool[0].cost;
        const full = L.itemCost(pool[0].cat, L.slotCount(state, pool[0].cat), state.stage, 0);
        if (L.buyItem(state, pool[0], clock)) add("boosts", Math.max(0, full - paid));
      }
    }

    if (L.canSell(state)) {
      finishLevel();
    }

    if (Math.round(t) % 30 < dt) {
      curve.push({ t: +(t / 60).toFixed(2), stage: state.stage, money: +Math.max(0, state.money).toFixed(2) });
    }
    clock += dt * 1000;
    t += dt;
  }

  function finishLevel() {
    const preview = L.salePreview(state);
    const stage = state.stage;
    const catReward = L.catShootReward({ ...state, owned: state.owned, stageBoost: state.stageBoost });
    const infReward = L.influencerReward(state, false).bonus;
    const catPerSec = +(catReward / Math.max(0.001, L.catCooldownMs(state) / 1000)).toFixed(4);
    L.applyPrestige(state);
    levels.push({
      stage,
      min: +((t - levelStart) / 60).toFixed(2),
      startMoney: +levelStartMoney.toFixed(2),
      money: +preview.hand.toFixed(2),
      proceeds: preview.proceeds,
      nextStart: +state.money.toFixed(2),
      catReward,
      catPerSec,
      infReward,
      share: shareOf(levelEarn),
      earned: Object.fromEntries(Object.entries(levelEarn).map(([k, v]) => [k, +v.toFixed(2)])),
    });
    levelStart = t;
    levelEarn = emptyEarn();
  }

  return {
    strategy,
    levels,
    curve,
    earned: Object.fromEntries(Object.entries(earned).map(([k, v]) => [k, +v.toFixed(2)])),
    share: shareOf(earned),
    totalMin: +(t / 60).toFixed(2),
    ready: levels.length === L.MAX_STAGE,
    money: state.money,
  };
}

function playAll(opts) {
  return STRATEGIES.map((strategy) => play(strategy, opts));
}

module.exports = { STRATEGIES, play, playAll, shareOf };
