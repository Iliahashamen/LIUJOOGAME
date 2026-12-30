(function (root, factory) {
  const levels = root.LIUULevels || (typeof require === "function" ? require("./levels.js") : null);
  const api = factory(levels);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LIUULogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (Levels) {
  // Level rows come from levels.js. Lengthen timings on that list later.
  const LEVELS = Levels.LEVELS;
  const CONFIG = {
    schema: 2,
    maxStage: LEVELS.length,
    offlineCapSec: 4 * 3600,
    offlineMinSec: 20,
    catCdMs: 105000,
    infWaitMs: LEVELS.map((level) => level.infWaitMs),
    infPityMs: 90000,
    // Missing pickCd follows 10s + 3s per level index, so a later level keeps the same step.
    pickCdMs: LEVELS.map((level, i) => level.pickCd != null ? level.pickCd : 10000 + 3000 * i),
    levelTargetMin: LEVELS.map((level) => level.targetMin),
    socialAd: { infWait: 0.9, catCd: 0.92, floor: 0.5 },
    momCash: 100,
    sellFill: 0.8,
    resaleRate: 0.6,
    // Next piece for a sold slot also costs this many times the sold piece.
    // Two times the cost still let a resale finish a level sooner after the longer pick waits.
    restockRate: 2.2,
  };

  const CATS = {
    socks: { name: "Socks", hue: 18, income: 0.05, cost: 9, value: 14, level: 1 },
    shirts: { name: "Shirts", hue: 200, income: 0.08, cost: 12, value: 18, level: 1 },
    jeans: { name: "Jeans", hue: 220, income: 0.1, cost: 16, value: 24, level: 2 },
    underwear: { name: "Underwear", hue: 330, income: 0.09, cost: 14, value: 21, level: 2 },
    earrings: { name: "Earrings", hue: 48, income: 0.12, cost: 18, value: 28, level: 3 },
    jewelry: { name: "Jewelry", hue: 42, income: 0.15, cost: 24, value: 36, level: 3 },
    bags: { name: "Bags", hue: 28, income: 0.14, cost: 22, value: 33, level: 3 },
    shoes: { name: "Shoes", hue: 24, income: 0.16, cost: 28, value: 42, level: 4 },
    jackets: { name: "Jackets", hue: 214, income: 0.17, cost: 32, value: 48, level: 4 },
    watches: { name: "Watches", hue: 46, income: 0.2, cost: 40, value: 60, level: 5 },
  };

  const STAGES = LEVELS.map((level) => ({
    id: level.id, name: level.name, look: level.look,
    cats: level.cats, slots: level.slots,
    grant: level.grant, base: level.base, growth: level.growth, scale: level.scale,
    pickCd: level.pickCd != null ? level.pickCd : 10000 + 3000 * LEVELS.indexOf(level),
    readyValue: level.readyValue, targetMin: level.targetMin, social: level.social || 1,
    catReward: level.catReward, infReward: level.infReward, infViralSec: level.infViralSec,
    tap: level.tap != null ? level.tap : 0.35,
    goal: level.goal || level.cats[0],
  }));

  const UPGRADES = [
    { id: "lights", name: "Window lights", desc: "Adds a little income every second.", base: 16, growth: 1.16, kind: "flat", val: 0.035 },
    { id: "hangers", name: "Better hangers", desc: "Every customer pays a bit more.", base: 22, growth: 1.17, kind: "mult", val: 0.03 },
    { id: "clerk", name: "Shop helper", desc: "Serving a customer earns more cash.", base: 18, growth: 1.155, kind: "tap", val: 0.06 },
    { id: "social", name: "Social Media Ad", desc: "Pays for ads so influencers visit more and the cat rests less.", base: 48, growth: 1.18, kind: "social" },
  ];
  const defaultUps = () => ({ lights: 0, hangers: 0, clerk: 0, social: 0 });

  const STAGE_BOOSTS = Object.fromEntries(LEVELS.map((level) => [level.id, level.boosts]));

  const NAMES = {
    socks: ["Striped socks", "Wool socks", "Sport socks", "Glow socks", "Sock set", "Lace socks", "Cozy socks"],
    shirts: ["House tee", "Stripe shirt", "Cotton shirt", "Logo tee", "Linen shirt", "Evening shirt", "Soft tee"],
    jeans: ["Straight jeans", "Light jeans", "Wide jeans", "Dark jeans", "Washed jeans", "Crop jeans"],
    underwear: ["Cotton set", "Lace set", "Daily set", "Silk set", "Soft set"],
    earrings: ["Hoop earrings", "Pearl earrings", "Star earrings", "Drop earrings"],
    jewelry: ["Fine chain", "Gold bracelet", "Soft ring", "Jewelry set"],
    bags: ["Cloth bag", "Side bag", "Evening bag", "Leather bag"],
    shoes: ["City sneakers", "Block heels", "Soft loafers", "Ankle boots", "Court shoes"],
    jackets: ["Denim jacket", "Wool coat", "Crop jacket", "Trench coat", "Puffer jacket"],
    watches: ["Gold watch", "Slim watch", "Sport watch", "Dress watch"],
  };

  const OFFLINE_CAP_SEC = CONFIG.offlineCapSec;
  const INF_PITY_MS = CONFIG.infPityMs;
  const MAX_STAGE = CONFIG.maxStage;

  function nowMs(now) { return now == null ? Date.now() : now; }

  function finiteMoney(n) {
    const v = Number(n);
    return Number.isFinite(v) && v > 0 ? v : 0;
  }

  function finiteCount(n) {
    const v = Number(n);
    return Number.isFinite(v) && v > 0 ? v : 0;
  }

  function safeElapsedSec(last, now) {
    const ts = nowMs(now);
    const prev = last == null ? ts : last;
    if (ts < prev) return 0;
    return (ts - prev) / 1000;
  }

  function fmt(n) {
    const sign = n < 0 ? "-" : "";
    let a = Math.abs(Number(n) || 0);
    const units = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];
    if (a >= 999.5) {
      if (a < 1000) return sign + "$1.00K";
      for (let i = 0; i < units.length; i++) {
        if (a + 1e-9 < units[i][0]) continue;
        const x = a / units[i][0];
        const d = x >= 100 ? 0 : x >= 10 ? 1 : 2;
        const rounded = Number(x.toFixed(d));
        if (rounded >= 1000 && i > 0) {
          a = units[i - 1][0];
          i = -1;
          continue;
        }
        return sign + "$" + rounded.toFixed(d) + units[i][1];
      }
    }
    if (a >= 100) return sign + "$" + a.toFixed(0);
    return sign + "$" + a.toFixed(2);
  }

  // Exact whole-dollar price. fmt() shortens from $1,000 up, which is too vague for a sale.
  function fmtPrice(n) {
    return "$" + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+$)/g, ",");
  }

  function fmtWait(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ":" + String(r).padStart(2, "0");
  }

  function defaultBoost() {
    return { incomeMult: 1, discount: 0, customers: 1, price: 1, flat: 0, catCd: 1, catReward: 1 };
  }

  function defaultSettings() {
    return { music: 55, sfx: 80, bright: 100, buyMode: "1" };
  }

  function clampSettings(input) {
    const base = defaultSettings();
    const s = Object.assign({}, base, input || {});
    s.music = Math.max(0, Math.min(100, Number(s.music) || 0));
    s.sfx = Math.max(0, Math.min(100, Number(s.sfx) || 0));
    s.bright = Math.max(70, Math.min(125, Number(s.bright) || 100));
    if (s.buyMode !== "10" && s.buyMode !== "max") s.buyMode = "1";
    return s;
  }

  function fresh(now) {
    const ts = nowMs(now);
    return {
      v: CONFIG.schema, muted: false, money: 8, stage: 1, stars: 0,
      owned: [], runEarn: 0, lifeEarn: 0, last: ts, speed: 1, prestigeCount: 0,
      pendingBoost: true, stageBoost: defaultBoost(),
      catBonus: 0, catCdLeft: 0, catReadyAt: 0, catShoots: 0,
      followers: 0, infBonus: 0, infMet: 0, infAllBonus: 0,
      viralLeft: 0, infPlayMs: 0, infWaitMs: 0, infPityMs: 0, infDueAt: 0,
      ups: defaultUps(), tut: 0, pendingOffline: 0, pendingOfflineSec: 0,
      pickCdLeft: 0, pickReadyAt: 0, swaps: 0, soldValue: 0, clearedBoutique: false,
      freed: null, fullMoment: 0,
      clockAt: ts,
    };
  }

  function looksLikeSave(s) {
    return !!(s && typeof s === "object" && (s.money != null || s.stage != null || Array.isArray(s.owned)));
  }

  function itemIncome(it) {
    if (it && it.income != null) return it.income;
    if (it && it.val != null && it.boost === "flat") return it.val;
    if (it && it.val != null) return Math.max(0.04, Number(it.val) * 0.08);
    return 0.06;
  }

  function itemValue(it) {
    if (it && it.value != null) return it.value;
    if (it && it.cost) return Math.max(8, Math.round(it.cost * 1.25));
    return 16;
  }

  function normalizeItem(it) {
    const cat = CATS[it.cat] ? it.cat : "socks";
    // Gifts and very old items carry no price, so they take the catalog one.
    const cost = it.cost > 0 ? it.cost : CATS[cat].cost;
    return {
      id: it.id || cat + "-mig-" + Math.random().toString(36).slice(2, 8),
      cat,
      name: it.name || (NAMES[cat] && NAMES[cat][0]) || CATS[cat].name,
      cost,
      value: itemValue(it),
      income: +itemIncome(it).toFixed(3),
      rarity: it.rarity || 0,
      hue: it.hue != null ? it.hue : CATS[cat].hue,
    };
  }

  function checksum(text) {
    let h = 2166136261;
    const s = String(text);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }

  function migrateSave(input, now) {
    let s = input;
    if (typeof input === "string") {
      if (!input) return null;
      try { s = JSON.parse(input); } catch { return null; }
    }
    if (!looksLikeSave(s)) return null;
    const ver = s.v == null ? 1 : Number(s.v);
    if (ver !== 1 && ver !== 2) return null;
    const out = Object.assign(fresh(now), s, { v: CONFIG.schema });
    if (s.pendingBoost == null) out.pendingBoost = !(s.owned && s.owned.length);
    if (!out.stageBoost) out.stageBoost = defaultBoost();
    if (out.catBonus == null) out.catBonus = 0;
    if (out.catCdLeft == null) out.catCdLeft = 0;
    if (out.catReadyAt == null) out.catReadyAt = 0;
    if (out.catShoots == null) out.catShoots = 0;
    if (out.followers == null) out.followers = 0;
    if (out.infBonus == null) out.infBonus = 0;
    if (out.infMet == null) out.infMet = 0;
    if (out.infAllBonus == null) out.infAllBonus = 0;
    if (out.viralLeft == null) out.viralLeft = 0;
    if (out.infPlayMs == null) out.infPlayMs = 0;
    if (out.infWaitMs == null) out.infWaitMs = 0;
    if (out.infPityMs == null) out.infPityMs = 0;
    if (out.infDueAt == null) out.infDueAt = 0;
    out.ups = Object.assign(defaultUps(), out.ups || {});
    if (s.tut == null) out.tut = out.owned && out.owned.length ? 4 : 0;
    if (out.pendingOffline == null) out.pendingOffline = 0;
    if (out.pendingOfflineSec == null) out.pendingOfflineSec = 0;
    if (out.pickCdLeft == null) out.pickCdLeft = 0;
    if (out.pickReadyAt == null) out.pickReadyAt = 0;
    if (out.swaps == null) out.swaps = 0;
    if (out.soldValue == null) out.soldValue = 0;
    if (out.clearedBoutique == null) out.clearedBoutique = false;
    if (out.clockAt == null) out.clockAt = nowMs(now);
    if (!Array.isArray(out.owned)) out.owned = [];
    out.money = finiteMoney(out.money);
    out.runEarn = finiteMoney(out.runEarn);
    out.lifeEarn = finiteMoney(out.lifeEarn);
    out.stars = Math.max(0, Math.floor(finiteCount(out.stars)));
    out.catBonus = finiteCount(out.catBonus);
    out.infBonus = finiteCount(out.infBonus);
    out.infAllBonus = finiteCount(out.infAllBonus);
    out.followers = Math.floor(finiteCount(out.followers));
    out.pendingOffline = finiteMoney(out.pendingOffline);
    out.viralLeft = finiteCount(out.viralLeft);
    out.speed = Number.isFinite(Number(out.speed)) && out.speed > 0 ? Math.min(10, Number(out.speed)) : 1;
    if (out.stage > 12) out.stage = MAX_STAGE;
    if (out.stage > MAX_STAGE) out.stage = MAX_STAGE;
    if (out.stage < 1) out.stage = 1;
    const st = STAGES[out.stage - 1];
    const items = [];
    out.owned.forEach((raw) => {
      if (!raw || !st.cats.includes(raw.cat)) return;
      let src = raw;
      // Items saved before store values existed were priced for a 12-level economy.
      if (raw.value == null && raw.cost > 0) {
        src = Object.assign({}, raw, { cost: Math.min(raw.cost, itemCost(raw.cat, st.slots[raw.cat], st.id, 0)) });
      }
      const it = normalizeItem(src);
      it.id = uniqueId(items, it.id);
      items.push(it);
    });
    // Each category keeps its best pieces. Any that no longer fit are sold at the usual price.
    const extra = new Set();
    st.cats.forEach((cat) => {
      catItems(items, cat).sort((a, b) => itemValue(b) - itemValue(a)).slice(st.slots[cat]).forEach((it) => extra.add(it));
    });
    out.owned = items.filter((it) => !extra.has(it));
    extra.forEach((it) => { out.money += resalePrice(out, it); });
    out.money = finiteMoney(out.money);
    syncFullMoment(out);
    syncCooldownLeft(out, now);
    return out;
  }

  function encodeSave(state) {
    const payload = JSON.stringify(state);
    const pack = JSON.stringify({ v: CONFIG.schema, c: checksum(payload), s: state });
    return "LIUUJOO2." + btoa(unescape(encodeURIComponent(pack)));
  }

  function decodeSave(raw, now) {
    const text = String(raw || "").trim();
    if (!text) return null;
    try {
      if (text.indexOf("LIUUJOO2.") === 0) {
        const pack = JSON.parse(decodeURIComponent(escape(atob(text.slice(9)))));
        if (!pack || pack.v !== CONFIG.schema || !pack.s) return null;
        const payload = JSON.stringify(pack.s);
        if (pack.c !== checksum(payload)) return null;
        return migrateSave(pack.s, now);
      }
      if (text.indexOf("LIUUJOO1.") === 0) {
        const json = decodeURIComponent(escape(atob(text.slice(9))));
        return migrateSave(json, now);
      }
      return null;
    } catch {
      return null;
    }
  }

  function prestigeMult(stars) { return 1 + (stars || 0) * 0.16; }

  function offlineRate(state) {
    return Math.min(0.75, 0.4 + (state.stars || 0) * 0.02);
  }

  function upLevel(state, id) { return (state.ups && state.ups[id]) || 0; }

  function upgradeCost(state, up, level) {
    const raw = up.base * Math.pow(up.growth, level) * (1 + (state.stage - 1) * 0.45);
    return Math.max(4, Math.round(raw));
  }

  function upgradeBundle(state, up, mode) {
    const level = upLevel(state, up.id);
    let n = mode === "10" ? 10 : mode === "max" ? 0 : 1;
    let cost = 0;
    if (mode === "max") {
      while (n < 200) {
        const next = upgradeCost(state, up, level + n);
        if (state.money < cost + next) break;
        cost += next;
        n += 1;
      }
      if (!n) { n = 1; cost = upgradeCost(state, up, level); }
    } else {
      for (let i = 0; i < n; i++) cost += upgradeCost(state, up, level + i);
    }
    return { n, cost, next: upgradeCost(state, up, level) };
  }

  function upgradeBonus(state) {
    const lights = upLevel(state, "lights") * 0.035 * (1 + (state.stage - 1) * 0.18);
    const hangers = 1 + upLevel(state, "hangers") * 0.03;
    return { flat: lights, mult: hangers };
  }

  function slotCap(state, cat) {
    const st = STAGES[(state.stage || 1) - 1];
    return (st && st.slots[cat]) || 0;
  }

  function catItems(owned, cat) {
    return (owned || []).filter((it) => it.cat === cat);
  }

  function slotCount(state, cat) {
    return catItems(state.owned, cat).length;
  }

  function slotsFilled(state) {
    const st = STAGES[state.stage - 1];
    return st.cats.reduce((n, cat) => n + slotCount(state, cat), 0);
  }

  function slotsTotal(state) {
    const st = STAGES[state.stage - 1];
    return st.cats.reduce((n, cat) => n + (st.slots[cat] || 0), 0);
  }

  function fillRatio(state) {
    const total = slotsTotal(state);
    return total ? slotsFilled(state) / total : 0;
  }

  function fillPercent(state) {
    return Math.floor(fillRatio(state) * 100 + 1e-9);
  }

  function sellUnlocked(state) {
    return fillRatio(state) + 1e-9 >= CONFIG.sellFill;
  }

  function isCatFull(state, cat) {
    return slotCount(state, cat) >= slotCap(state, cat);
  }

  function isStoreFull(state) {
    return STAGES[state.stage - 1].cats.every((cat) => isCatFull(state, cat));
  }

  // fullMoment: 0 = room left, 1 = full and not celebrated yet, 2 = celebrated.
  function syncFullMoment(state) {
    if (!isStoreFull(state)) state.fullMoment = 0;
    else if (!state.fullMoment) state.fullMoment = 1;
    return state.fullMoment;
  }

  function markFullSeen(state) {
    if (state.fullMoment === 1) state.fullMoment = 2;
  }

  function uniqueId(owned, id) {
    let out = id;
    for (let n = 2; owned.some((it) => it.id === out); n++) out = id + "." + n;
    return out;
  }

  // Slots opened by manual sales on this level: { n, owed } per category.
  // The next piece for such a slot keeps the price level of the old one and also costs
  // restockRate times what the sold piece cost. A cheaper restock let selling and
  // rebuying beat ordinary play, because the replacement could be the better piece.
  function freedIn(state, cat) {
    const f = state.freed;
    return (f && f.stage === state.stage && f[cat]) || { n: 0, owed: 0 };
  }

  function setFreed(state, cat, n, owed) {
    if (!state.freed || state.freed.stage !== state.stage) state.freed = { stage: state.stage };
    state.freed[cat] = { n: Math.max(0, n), owed: Math.max(0, owed) };
  }

  function restockCost(state, cat) {
    const f = freedIn(state, cat);
    return Math.ceil(f.owed / Math.max(1, f.n));
  }

  function pieceCost(it) { return it.cost > 0 ? it.cost : CATS[it.cat].cost; }

  function resalePrice(state, it) {
    return it ? Math.max(1, Math.round(pieceCost(it) * CONFIG.resaleRate)) : 0;
  }

  function itemSalePrice(it) { return resalePrice(null, it); }

  // Returns { item, cash }, or null when the item is not in the store.
  function sellItem(state, id) {
    if (state.pendingBoost) return null;
    const i = (state.owned || []).findIndex((it) => it.id === id);
    if (i < 0) return null;
    const it = state.owned[i];
    const cash = resalePrice(state, it);
    state.owned.splice(i, 1);
    state.money = finiteMoney(state.money) + cash;
    const f = freedIn(state, it.cat);
    setFreed(state, it.cat, f.n + 1, f.owed + pieceCost(it) * CONFIG.restockRate);
    syncFullMoment(state);
    return { item: it, cash };
  }

  function lowestInCat(state, cat) {
    const items = catItems(state.owned, cat).slice().sort((a, b) => itemValue(a) - itemValue(b) || (a.cost || 0) - (b.cost || 0));
    return items[0] || null;
  }

  function storeValue(state) {
    let v = 0;
    for (const it of state.owned || []) v += itemValue(it);
    return v;
  }

  function incomeOf(owned, stg, stars) {
    const st = STAGES[Math.max(1, Math.min(MAX_STAGE, stg)) - 1];
    let n = st.base;
    for (const it of owned || []) n += itemIncome(it);
    return n * prestigeMult(stars);
  }

  function incomeNow(state, owned) {
    const b = state.stageBoost || defaultBoost();
    const u = upgradeBonus(state);
    return (incomeOf(owned, state.stage, state.stars) + (b.flat || 0) + (state.catBonus || 0) + (state.infBonus || 0) + (state.infAllBonus || 0) + u.flat) * (b.incomeMult || 1) * (b.customers || 1) * (b.price || 1) * u.mult;
  }

  function income(state) {
    const n = incomeNow(state, state.owned);
    const rate = state.viralLeft > 0 ? n * 2 : n;
    return Number.isFinite(rate) && rate > 0 ? rate : 0;
  }

  function itemCost(cat, ownedN, stg, discount) {
    const st = STAGES[stg - 1];
    const info = CATS[cat];
    const base = (info.cost + stg * 1.4) * st.scale;
    const raw = Math.round(base * Math.pow(st.growth, ownedN));
    const disc = discount || 0;
    return Math.max(3, Math.round(raw * (1 - disc)));
  }

  function makeItem(cat, idx, stg, ownedN, discount) {
    const names = NAMES[cat];
    const rarity = idx % 3;
    const cost = itemCost(cat, ownedN, stg, discount);
    const bump = 1 + rarity * 0.18 + (idx % 5) * 0.04;
    const incomeVal = +(CATS[cat].income * (1 + (stg - 1) * 0.22) * bump).toFixed(3);
    const value = Math.max(cost + 2, Math.round(Math.max(CATS[cat].value, cost) * (1.12 + rarity * 0.16)));
    return {
      id: cat + "-" + stg + "-" + idx + "-" + ownedN + "-" + rarity,
      cat, name: names[idx % names.length], rarity,
      cost, value, income: incomeVal,
      hue: CATS[cat].hue + idx * 17,
      level: CATS[cat].level,
    };
  }

  function giftShirt(name, hue, n) {
    return {
      id: "dad-shirt-" + n, cat: "shirts", name, rarity: 1,
      cost: CATS.shirts.cost, value: 28, income: 0.32, hue, level: 1,
    };
  }

  function boostEffect(b) {
    if (b.kind === "cash") return "Instant +" + fmt(b.cash);
    if (b.kind === "shirts") return "Adds 2 shirts, about +" + fmt(0.64) + "/s";
    if (b.kind === "discount") return "Items cost " + Math.round(b.discount * 100) + "% less this stage";
    if (b.kind === "customers") return "More customers ×" + b.customers;
    if (b.kind === "flat") return "+" + fmt(b.flat).slice(1) + "/s this stage";
    if (b.kind === "incomeMult") return "Income ×" + b.incomeMult + " this stage";
    if (b.kind === "price") return "Higher prices ×" + b.price;
    return "";
  }

  function applyStageBoost(state, b) {
    if (b.kind === "cash") {
      const cash = finiteMoney(b.cash);
      state.money = finiteMoney(state.money) + cash;
      state.runEarn = finiteMoney(state.runEarn) + cash;
      state.lifeEarn = finiteMoney(state.lifeEarn) + cash;
    } else if (b.kind === "shirts") {
      const cap = slotCap(state, "shirts");
      if (slotCount(state, "shirts") < cap) state.owned.push(giftShirt("Dad's striped shirt", 200, 1));
      if (slotCount(state, "shirts") < cap) state.owned.push(giftShirt("Dad's cozy shirt", 18, 2));
    } else {
      const next = defaultBoost();
      if (b.discount) next.discount = b.discount;
      if (b.customers) next.customers = b.customers;
      if (b.flat) next.flat = b.flat;
      if (b.incomeMult) next.incomeMult = b.incomeMult;
      if (b.price) next.price = b.price;
      if (b.catCd) next.catCd = b.catCd;
      if (b.catReward) next.catReward = b.catReward;
      state.stageBoost = next;
    }
    state.pendingBoost = false;
    state.freed = null;
    syncFullMoment(state);
    if (state.tut === 0) state.tut = 1;
    return state;
  }

  function tapGain(state) {
    const st = STAGES[Math.max(0, Math.min(MAX_STAGE - 1, (state.stage || 1) - 1))];
    const tap = (st && st.tap) || 0.35;
    return Math.max(0.12, income(state) * (tap + upLevel(state, "clerk") * 0.06));
  }

  function applyTap(state) {
    const gain = tapGain(state);
    if (!Number.isFinite(gain) || gain <= 0) return 0;
    if (state.tut === 2) state.tut = 3;
    state.money = finiteMoney(state.money) + gain;
    state.runEarn = finiteMoney(state.runEarn) + gain;
    state.lifeEarn = finiteMoney(state.lifeEarn) + gain;
    return gain;
  }

  function pickCooldownMs(state) {
    const st = STAGES[state.stage - 1];
    if (st && st.pickCd) return st.pickCd;
    const i = Math.max(0, (state.stage || 1) - 1);
    return 10000 + 3000 * i;
  }

  function socialScale(state) {
    const st = STAGES[(state.stage || 1) - 1];
    return (st && st.social) || 1;
  }
  function socialMult(state, key) {
    const n = upLevel(state, "social");
    if (!n) return 1;
    const step = CONFIG.socialAd[key] || 1;
    return Math.max(CONFIG.socialAd.floor, Math.pow(step, n * socialScale(state)));
  }

  function syncCooldownLeft(state, now) {
    const ts = nowMs(now);
    // Older saves kept only the remaining wait. Rebuild the timestamp so a reload cannot skip it.
    if (!(state.pickReadyAt > 0) && state.pickCdLeft > 0) state.pickReadyAt = (state.clockAt || ts) + state.pickCdLeft;
    if (!(state.catReadyAt > 0) && state.catCdLeft > 0) state.catReadyAt = (state.clockAt || ts) + state.catCdLeft;
    if (state.clockAt && ts < state.clockAt) {
      const pickLeft = Math.max(0, (state.pickReadyAt || 0) - state.clockAt);
      const catLeft = Math.max(0, (state.catReadyAt || 0) - state.clockAt);
      const infLeft = Math.max(0, (state.infDueAt || 0) - state.clockAt);
      if (state.pickReadyAt) state.pickReadyAt = ts + pickLeft;
      if (state.catReadyAt) state.catReadyAt = ts + catLeft;
      if (state.infDueAt) state.infDueAt = ts + infLeft;
    }
    state.clockAt = ts;
    state.pickCdLeft = Math.max(0, (state.pickReadyAt || 0) - ts);
    state.catCdLeft = Math.max(0, (state.catReadyAt || 0) - ts);
    if (state.pickCdLeft < 1) state.pickCdLeft = 0;
    if (state.catCdLeft < 1) state.catCdLeft = 0;
  }

  function tickPickCd(state, sec, now) {
    if (now != null || state.pickReadyAt) {
      syncCooldownLeft(state, now);
      return;
    }
    if (!(state.pickCdLeft > 0)) { state.pickCdLeft = 0; return; }
    state.pickCdLeft = Math.max(0, state.pickCdLeft - sec * 1000 * (state.speed || 1));
    if (state.pickCdLeft < 1) state.pickCdLeft = 0;
  }

  function pickReady(state, now) {
    syncCooldownLeft(state, now);
    return !(state.pickCdLeft >= 1);
  }

  function startPickCd(state, now) {
    const ts = nowMs(now);
    const wait = pickCooldownMs(state) / (state.speed || 1);
    state.pickReadyAt = ts + wait;
    state.pickCdLeft = wait;
    state.clockAt = ts;
  }

  function canPlace(state, it) {
    if (!it || !CATS[it.cat]) return false;
    if (!isCatFull(state, it.cat)) return true;
    const low = lowestInCat(state, it.cat);
    return !!(low && itemValue(it) > itemValue(low));
  }

  function place(state, it) {
    const piece = normalizeItem(it);
    piece.id = uniqueId(state.owned, piece.id);
    state.owned.push(piece);
    syncFullMoment(state);
  }

  function buyItem(state, it, now) {
    if (!it || state.pendingBoost || !pickReady(state, now)) return false;
    if (!Number.isFinite(it.cost) || it.cost <= 0) return false;
    state.money = finiteMoney(state.money);
    // A listing rolled before a sale does not include the restock yet. Charge it anyway.
    const extra = it.restock ? 0 : restockCost(state, it.cat);
    const price = it.cost + extra;
    if (!Number.isFinite(price) || price <= 0 || state.money < price) return false;
    const freed = freedIn(state, it.cat);
    const owed = freed.owed - (it.restock || extra);
    if (!isCatFull(state, it.cat)) {
      state.money -= price;
      if (freed.n && slotCount(state, it.cat) + freed.n >= slotCap(state, it.cat)) state.swaps = (state.swaps || 0) + 1;
      setFreed(state, it.cat, freed.n - 1, owed);
      place(state, it);
      if (state.tut < 2) state.tut = 2;
      startPickCd(state, now);
      return "buy";
    }
    const low = lowestInCat(state, it.cat);
    if (!low || itemValue(it) <= itemValue(low)) return false;
    state.money -= price;
    state.owned.splice(state.owned.indexOf(low), 1);
    setFreed(state, it.cat, 0, owed);
    place(state, it);
    state.swaps = (state.swaps || 0) + 1;
    if (state.tut < 2) state.tut = 2;
    startPickCd(state, now);
    return "swap";
  }

  function canSell(state) {
    return !state.pendingBoost && sellUnlocked(state) && (state.owned || []).length > 0;
  }

  function sellProceeds(state) {
    const value = storeValue(state);
    const filled = slotsFilled(state);
    const bonus = 1 + filled * 0.02;
    return Math.round(value * bonus);
  }

  function prestigeGain(state) {
    const sold = sellProceeds(state);
    return 1 + Math.floor(state.stage * 0.5) + Math.floor(Math.sqrt(Math.max(0, sold) / 20));
  }

  // Sale price is the next shop's starting cash. Cash on hand stays with the sold
  // store: carrying leftover too made later opening wallets larger than the next
  // stock, unless prices jumped far past a light retune.
  function carryCash(state) {
    return finiteMoney(sellProceeds(state));
  }

  // What selling the whole store gives: the sale price sets the stars and the cash
  // the next store opens with. A finished flagship run starts the bedroom again
  // with the usual grant, so replay stays a real first shop.
  function salePreview(state) {
    const proceeds = sellProceeds(state);
    const stars = prestigeGain(state);
    const ending = state.stage >= MAX_STAGE;
    const next = STAGES[ending ? 0 : state.stage];
    return {
      proceeds, stars, ending, next: next.name,
      cash: ending ? next.grant : carryCash(state),
      hand: finiteMoney(state.money) + finiteMoney(state.pendingOffline),
    };
  }

  function applyPrestige(state) {
    if (!canSell(state)) return 0;
    state.money = finiteMoney(state.money);
    const sale = salePreview(state);
    const sold = sale.proceeds;
    const gained = sale.stars;
    if (state.tut < 4) state.tut = 4;
    state.stars += gained;
    state.prestigeCount += 1;
    state.soldValue = sold;
    if (state.stage >= MAX_STAGE) {
      state.clearedBoutique = true;
      state.stage = 1;
    } else {
      state.stage += 1;
    }
    state.owned = [];
    state.runEarn = 0;
    state.swaps = 0;
    state.freed = null;
    state.fullMoment = 0;
    state.pickCdLeft = 0;
    state.pickReadyAt = 0;
    state.money = sale.cash;
    state.pendingOffline = 0;
    state.pendingOfflineSec = 0;
    state.ups = defaultUps();
    state.pendingBoost = true;
    state.stageBoost = defaultBoost();
    state.viralLeft = 0;
    return gained;
  }

  function tickCatCd(state, sec, now) {
    if (now != null || state.catReadyAt) {
      syncCooldownLeft(state, now);
      return;
    }
    if (!(state.catCdLeft > 0)) { state.catCdLeft = 0; return; }
    state.catCdLeft = Math.max(0, state.catCdLeft - sec * 1000 * (state.speed || 1));
    if (state.catCdLeft < 1) state.catCdLeft = 0;
  }

  function catCooldownMs(state) {
    const b = state.stageBoost || defaultBoost();
    return CONFIG.catCdMs * (b.catCd || 1) * socialMult(state, "catCd");
  }

  function catShootReward(state) {
    const st = STAGES[Math.max(0, Math.min(MAX_STAGE - 1, (state.stage || 1) - 1))];
    const b = state.stageBoost || defaultBoost();
    const fill = 1 + Math.min(0.28, (state.owned || []).length * 0.006);
    const stars = 1 + Math.min(0.2, (state.stars || 0) * 0.01);
    const raw = (st.catReward || 0.22) * fill * stars * (b.catReward || 1);
    return +Math.max(0, raw).toFixed(2);
  }

  function influencerReward(state, together) {
    const st = STAGES[Math.max(0, Math.min(MAX_STAGE - 1, (state.stage || 1) - 1))];
    const bonus = (st.infReward || 0.08) + (together ? (st.infReward || 0.08) * 0.35 : 0);
    return {
      fans: Math.round(18 + state.stage * 14 + state.stars * 2),
      bonus: +bonus.toFixed(2),
      viralMs: Math.round((st.infViralSec || 180) * 1000),
      catBonus: together ? +((st.catReward || 0.22) * 0.12).toFixed(2) : 0,
    };
  }

  function applyInfluencerPost(state, together) {
    const reward = influencerReward(state, together);
    state.followers = Math.floor(finiteCount(state.followers)) + reward.fans;
    state.infBonus = +(finiteCount(state.infBonus) + reward.bonus).toFixed(2);
    state.viralLeft = reward.viralMs;
    state.infMet |= 1 << (state.stage - 1);
    if (!state.infAllBonus && (state.infMet & ((1 << MAX_STAGE) - 1)) === ((1 << MAX_STAGE) - 1)) {
      state.infAllBonus = +(0.35 + state.stage * 0.08).toFixed(2);
    }
    if (reward.catBonus) state.catBonus = +((state.catBonus || 0) + reward.catBonus).toFixed(2);
    return reward;
  }

  function catReadyNow(state, now) {
    syncCooldownLeft(state, now);
    return !(state.catCdLeft > 0);
  }

  function applyCatShoot(state, now) {
    if (!catReadyNow(state, now)) return 0;
    const ts = nowMs(now);
    const gain = catShootReward(state);
    if (!Number.isFinite(gain) || gain <= 0) return 0;
    state.catBonus = +(finiteCount(state.catBonus) + gain).toFixed(2);
    state.catShoots = (state.catShoots || 0) + 1;
    const wait = catCooldownMs(state) / (state.speed || 1);
    state.catReadyAt = ts + wait;
    state.catCdLeft = wait;
    state.clockAt = ts;
    return gain;
  }

  function nextVisitWait(rand, stage, state) {
    const r = typeof rand === "function" ? rand() : Math.random();
    const base = CONFIG.infWaitMs[Math.max(0, Math.min(MAX_STAGE - 1, (stage || 1) - 1))];
    const social = state ? socialMult(state, "infWait") : 1;
    return Math.round(base * social * (0.85 + r * 0.3));
  }

  function influencerDue(state, now) {
    const ts = nowMs(now);
    if (!state.infDueAt) return false;
    return ts >= state.infDueAt;
  }

  function scheduleVisit(state, now, rand) {
    const ts = nowMs(now);
    const wait = Math.min(CONFIG.infPityMs, nextVisitWait(rand, state.stage, state));
    state.infWaitMs = wait;
    state.infDueAt = ts + wait;
    state.infPlayMs = 0;
    state.infPityMs = 0;
    state.clockAt = ts;
    return wait;
  }

  function offlinePreview(state, now) {
    const ts = nowMs(now);
    const elapsed = safeElapsedSec(state.last, ts);
    if (elapsed < CONFIG.offlineMinSec) return { elapsed, capped: 0, gain: 0 };
    const capped = Math.min(elapsed, OFFLINE_CAP_SEC);
    const gain = income(state) * capped * offlineRate(state);
    return { elapsed, capped, gain: gain < 0.05 ? 0 : gain };
  }

  function applyOffline(state, now) {
    const ts = nowMs(now);
    if (state.last != null && ts < state.last) {
      state.last = ts;
      syncCooldownLeft(state, ts);
      return { elapsed: 0, capped: 0, gain: 0 };
    }
    syncCooldownLeft(state, ts);
    const preview = offlinePreview(state, ts);
    if (preview.gain) {
      state.pendingOffline = finiteMoney(state.pendingOffline) + preview.gain;
      state.pendingOfflineSec = Math.max(state.pendingOfflineSec || 0, preview.elapsed);
    }
    // Stamp the absence now so a second apply cannot pay the same hours again.
    state.last = ts;
    return preview;
  }

  function collectOffline(state) {
    const gain = finiteMoney(state.pendingOffline);
    if (gain >= 0.05) {
      state.money = finiteMoney(state.money) + gain;
      state.runEarn = finiteMoney(state.runEarn) + gain;
      state.lifeEarn = finiteMoney(state.lifeEarn) + gain;
    }
    state.pendingOffline = 0;
    state.pendingOfflineSec = 0;
    return gain;
  }

  function offerPriceN(state, cat) {
    const n = slotCount(state, cat) + freedIn(state, cat).n;
    return n + (n >= slotCap(state, cat) ? (state.swaps || 0) : 0);
  }

  function stageOffers(state) {
    const st = STAGES[state.stage - 1];
    const disc = (state.stageBoost && state.stageBoost.discount) || 0;
    const pool = [];
    st.cats.forEach((cat, ci) => {
      if (CATS[cat].level > state.stage) return;
      const n = offerPriceN(state, cat);
      const restock = restockCost(state, cat);
      for (let i = 0; i < 4; i++) {
        const it = makeItem(cat, n + i + ci + (state.swaps || 0), st.id, n, disc);
        if (restock) { it.cost += restock; it.restock = restock; }
        if (canPlace(state, it) || !isCatFull(state, cat)) pool.push(it);
      }
    });
    return pool;
  }

  function nextGoal(state) {
    if (state.pendingBoost) return "Pick a starting boost";
    if (!pickReady(state)) return "Wait for the next marketplace pick";
    const st = STAGES[state.stage - 1];
    if (typicalReady(state)) return "Sell the store when you are ready";
    if (!sellUnlocked(state)) return "Fill the store to 80% to sell";
    const open = (!isCatFull(state, st.goal) && st.goal) || st.cats.find((cat) => !isCatFull(state, cat));
    if (open) return "Fill " + CATS[open].name + " slots";
    if (storeValue(state) < st.readyValue) return "Swap in better pieces";
    return "Sell the store when you are ready";
  }

  function typicalReady(state) {
    return canSell(state);
  }

  function simulateStage(opts) {
    const options = opts || {};
    const boostId = options.boostId || "mom";
    const stars = options.stars || 0;
    const stage = options.stage || 1;
    const dt = options.dt || 0.25;
    const tapEvery = options.tapEvery == null ? 6 : options.tapEvery;
    const maxSec = options.maxSec || 60 * 40;
    // options.state continues a run, options.turn(state, clock) plays extra moves such as sales.
    const state = options.state || startSimState(stage, stars, options.money);
    if (options.state) {
      state.stage = stage;
      if (options.money != null) state.money = options.money;
    }
    const boosts = STAGE_BOOSTS[stage] || STAGE_BOOSTS[1];
    if (boostId === "none") {
      state.pendingBoost = false;
      state.stageBoost = defaultBoost();
    } else {
      const boost = boosts.find((b) => b.id === boostId) || boosts[0];
      applyStageBoost(state, boost);
    }
    let t = 0;
    let lastTap = -tapEvery;
    let buys = 0;
    let swaps = 0;
    let clock = 0;
    while (!typicalReady(state) && t < maxSec) {
      clock += dt * 1000;
      const inc = income(state);
      state.money += inc * dt;
      state.runEarn += inc * dt;
      state.lifeEarn += inc * dt;
      tickPickCd(state, dt, clock);
      if (t - lastTap >= tapEvery) {
        applyTap(state);
        lastTap = t;
      }
      if (options.turn) options.turn(state, clock);
      if (pickReady(state, clock)) {
        const pool = stageOffers(state).filter((it) => canPlace(state, it) && state.money >= it.cost);
        pool.sort((a, b) => {
          const aFull = isCatFull(state, a.cat) ? 1 : 0;
          const bFull = isCatFull(state, b.cat) ? 1 : 0;
          if (aFull !== bFull) return aFull - bFull;
          return a.cost - b.cost || a.id.localeCompare(b.id);
        });
        const pick = pool[0];
        if (pick) {
          const kind = buyItem(state, pick, clock);
          if (kind === "buy") buys += 1;
          if (kind === "swap") swaps += 1;
        }
      }
      t += dt;
    }
    return {
      boostId, stars, stage, sec: t, min: t / 60,
      owned: state.owned.length, money: state.money, income: income(state),
      buys, swaps, filled: slotsFilled(state) >= slotsTotal(state),
      value: storeValue(state), proceeds: sellProceeds(state),
      ready: typicalReady(state), runEarn: state.runEarn,
    };
  }

  function startSimState(stage, stars, money) {
    const state = fresh(0);
    state.stars = stars || 0;
    if (stage > 1) {
      for (let s = 1; s < stage; s++) {
        simulateStage({ state, stage: s, boostId: (STAGE_BOOSTS[s][0] || {}).id, stars: state.stars });
        applyPrestige(state);
      }
    }
    state.stage = stage;
    if (money != null) state.money = money;
    else if (stage === 1) state.money = STAGES[0].grant + (stars || 0) * 10;
    return state;
  }

  function simulateRun(opts) {
    const options = opts || {};
    const boosts = options.boosts || LEVELS.map((level) => level.boosts[0].id);
    const state = fresh(0);
    state.stars = options.stars || 0;
    const levels = [];
    for (let i = 0; i < LEVELS.length; i++) {
      const result = simulateStage({
        state, stage: LEVELS[i].id, boostId: boosts[i], stars: state.stars, turn: options.turn,
      });
      levels.push(result);
      if (!result.ready) break;
      applyPrestige(state);
    }
    const totalMin = levels.reduce((n, lv) => n + lv.min, 0);
    return { levels, totalMin, ready: levels.length === LEVELS.length && levels.every((lv) => lv.ready) };
  }

  function simulateStageFill(opts) {
    return simulateStage(opts);
  }

  return {
    CONFIG, CATS, STAGES, UPGRADES, STAGE_BOOSTS, NAMES, OFFLINE_CAP_SEC, INF_PITY_MS, MAX_STAGE,
    fmt, fmtPrice, fmtWait, defaultBoost, defaultSettings, clampSettings, fresh, migrateSave, encodeSave, decodeSave, checksum,
    prestigeMult, offlineRate, upLevel, upgradeCost, upgradeBundle, upgradeBonus,
    slotCap, catItems, slotCount, slotsFilled, slotsTotal, fillRatio, fillPercent, sellUnlocked, isCatFull, isStoreFull, lowestInCat,
    resalePrice, itemSalePrice, sellItem, salePreview, carryCash, markFullSeen, syncFullMoment, restockCost,
    storeValue, sellProceeds, itemIncome, itemValue, normalizeItem,
    incomeOf, incomeNow, income, itemCost, makeItem, giftShirt,
    boostEffect, applyStageBoost, tapGain, applyTap, buyItem, canPlace, canSell,
    prestigeGain, applyPrestige, pickCooldownMs, tickPickCd, pickReady, startPickCd, syncCooldownLeft,
    tickCatCd, catCooldownMs, catShootReward, catReadyNow, applyCatShoot,
    influencerReward, applyInfluencerPost,
    nextVisitWait, influencerDue, scheduleVisit, offlinePreview, applyOffline, collectOffline,
    stageOffers, typicalReady, nextGoal, simulateStage, simulateRun, simulateStageFill, safeElapsedSec,
  };
});
