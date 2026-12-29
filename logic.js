(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LIUULogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const CATS = {
    socks: { name: "Socks", value: 0.08, hue: 18 },
    shirts: { name: "Shirts", value: 0.12, hue: 200 },
    jeans: { name: "Jeans", value: 0.18, hue: 220 },
    underwear: { name: "Underwear", value: 0.14, hue: 330 },
    earrings: { name: "Earrings", value: 0.16, hue: 48 },
    jewelry: { name: "Jewelry", value: 0.24, hue: 42 },
    jackets: { name: "Jackets", value: 0.22, hue: 12 },
    dresses: { name: "Dresses", value: 0.26, hue: 310 },
    bags: { name: "Bags", value: 0.28, hue: 28 },
    shoes: { name: "Shoes", value: 0.3, hue: 8 },
    coats: { name: "Coats", value: 0.32, hue: 250 },
    luxury: { name: "Luxury", value: 0.42, hue: 46 },
    hats: { name: "Hats", value: 0.34, hue: 24 },
  };

  const STAGES = [
    { id: 1, name: "Broken bedroom", cats: ["socks", "shirts"], fill: 26, grant: 8, base: 0.52, growth: 1.2, scale: 1.8 },
    { id: 2, name: "Corner stall", cats: ["socks", "shirts", "jeans"], fill: 26, grant: 14, base: 0.18, growth: 1.21, scale: 1.7 },
    { id: 3, name: "Neighborhood shop", cats: ["socks", "shirts", "jeans", "underwear"], fill: 27, grant: 22, base: 0.28, growth: 1.22, scale: 2.25 },
    { id: 4, name: "Charm counter", cats: ["socks", "shirts", "jeans", "underwear", "earrings"], fill: 27, grant: 32, base: 0.4, growth: 1.22, scale: 2.8 },
    { id: 5, name: "Street boutique", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry"], fill: 28, grant: 46, base: 0.55, growth: 1.21, scale: 2.75 },
    { id: 6, name: "Atelier", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets"], fill: 28, grant: 64, base: 0.72, growth: 1.19, scale: 7.0 },
    { id: 7, name: "Mall store", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses"], fill: 29, grant: 88, base: 0.92, growth: 1.22, scale: 5.0 },
    { id: 8, name: "Mall promenade", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags"], fill: 29, grant: 118, base: 1.15, growth: 1.2, scale: 7.0 },
    { id: 9, name: "Flagship store", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags", "shoes"], fill: 30, grant: 156, base: 1.42, growth: 1.22, scale: 6.0 },
    { id: 10, name: "Coat gallery", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags", "shoes", "coats"], fill: 30, grant: 204, base: 1.72, growth: 1.22, scale: 6.8 },
    { id: 11, name: "Couture loft", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags", "shoes", "coats", "hats"], fill: 31, grant: 264, base: 2.08, growth: 1.21, scale: 6.7 },
    { id: 12, name: "Luxury empire", cats: Object.keys(CATS), fill: 32, grant: 340, base: 2.5, growth: 1.22, scale: 6.8 },
  ];

  const UPGRADES = [
    { id: "lights", name: "Window lights", desc: "Adds a little income every second.", base: 16, growth: 1.16, kind: "flat", val: 0.035 },
    { id: "hangers", name: "Better hangers", desc: "Every sale pays a bit more.", base: 22, growth: 1.17, kind: "mult", val: 0.03 },
    { id: "clerk", name: "Shop helper", desc: "Manual sales earn more cash.", base: 18, growth: 1.155, kind: "tap", val: 0.06 },
  ];

  const STAGE_BOOSTS = {
    1: [
      { id: "mom", title: "$100 from Mom", flavor: "A warm envelope for the new shop.", kind: "cash", cash: 100, icon: "💌" },
      { id: "dad", title: "2 shirts from Dad", flavor: "He folded them himself. Twice.", kind: "shirts", icon: "👕" },
    ],
    2: [
      { id: "loan", title: "Aunt's small loan", flavor: "Pay her back in smiles, mostly.", kind: "cash", cash: 48, icon: "🪙" },
      { id: "supplier", title: "Supplier discount", flavor: "Boxes arrive a little cheaper.", kind: "discount", discount: 0.16, icon: "📦" },
    ],
    3: [
      { id: "shout", title: "Influencer shout-out", flavor: "One cute post, more footsteps.", kind: "customers", customers: 1.18, catReward: 1.2, icon: "📣" },
      { id: "window", title: "Window display", flavor: "The street can see the new looks.", kind: "flat", flat: 0.55, catCd: 0.9, icon: "🪟" },
    ],
    4: [
      { id: "grant", title: "Boutique grant", flavor: "A tidy check for nicer hangers.", kind: "cash", cash: 90, catReward: 1.15, icon: "✉️" },
      { id: "stylist", title: "Stylist retainer", flavor: "Every category sells a bit better.", kind: "incomeMult", incomeMult: 1.14, catCd: 0.85, icon: "✨" },
    ],
    5: [
      { id: "promo", title: "Mall promo budget", flavor: "Balloons today, rent tomorrow.", kind: "cash", cash: 140, catReward: 1.2, icon: "🎈" },
      { id: "traffic", title: "Foot-traffic deal", flavor: "The mall sends shoppers your way.", kind: "customers", customers: 1.2, catCd: 0.82, icon: "🛍️" },
    ],
    6: [
      { id: "investor", title: "Investor check", flavor: "They liked the window lights.", kind: "cash", cash: 210, catReward: 1.25, icon: "💼" },
      { id: "brand", title: "Brand partnership", flavor: "Your prices can stand a little taller.", kind: "price", price: 1.16, catCd: 0.78, icon: "🏷️" },
    ],
    7: [
      { id: "gala", title: "Gala night fund", flavor: "One sparkling evening of sales.", kind: "cash", cash: 280, catReward: 1.22, icon: "🥂" },
      { id: "atelier", title: "Couture atelier", flavor: "The whole store earns like luxury.", kind: "incomeMult", incomeMult: 1.16, catCd: 0.8, catReward: 1.15, icon: "👑" },
    ],
    8: [
      { id: "weekend", title: "Weekend market cash", flavor: "A busy Saturday in a paper cup.", kind: "cash", cash: 360, catReward: 1.24, icon: "🧺" },
      { id: "playlist", title: "Store playlist deal", flavor: "The right song keeps shoppers longer.", kind: "customers", customers: 1.18, catCd: 0.8, icon: "🎧" },
    ],
    9: [
      { id: "flagship", title: "Flagship opening gift", flavor: "Ribbon, cake, and a tidy check.", kind: "cash", cash: 460, catReward: 1.26, icon: "🎀" },
      { id: "windows", title: "Night window lights", flavor: "The street stops to look in.", kind: "flat", flat: 1.4, catCd: 0.76, icon: "💡" },
    ],
    10: [
      { id: "collector", title: "Collector deposit", flavor: "They paid ahead for the new coats.", kind: "cash", cash: 580, catReward: 1.28, icon: "🧥" },
      { id: "tailor", title: "Master tailor", flavor: "Every price tag stands a little taller.", kind: "price", price: 1.16, catCd: 0.74, icon: "✂️" },
    ],
    11: [
      { id: "loft", title: "Loft sponsor", flavor: "A quiet check for a louder room.", kind: "cash", cash: 720, catReward: 1.3, icon: "🏙️" },
      { id: "editor", title: "Magazine editor", flavor: "The whole loft sells like a cover story.", kind: "incomeMult", incomeMult: 1.18, catCd: 0.72, catReward: 1.18, icon: "📰" },
    ],
    12: [
      { id: "empire", title: "Empire reserve", flavor: "One last velvet envelope.", kind: "cash", cash: 900, catReward: 1.35, icon: "💎" },
      { id: "house", title: "House of LIUU JOO", flavor: "Luxury income, all day long.", kind: "incomeMult", incomeMult: 1.2, catCd: 0.68, catReward: 1.22, icon: "👑" },
    ],
  };

  const NAMES = {
    socks: ["Striped socks", "Wool socks", "Sport socks", "Glow socks", "Sock set", "Lace socks"],
    shirts: ["House tee", "Stripe shirt", "Cotton shirt", "Logo tee", "Linen shirt", "Evening shirt"],
    jeans: ["Straight jeans", "Light jeans", "Wide jeans", "Dark jeans", "Washed jeans"],
    underwear: ["Cotton set", "Lace set", "Daily set", "Silk set"],
    earrings: ["Hoop earrings", "Pearl earrings", "Star earrings", "Drop earrings"],
    jewelry: ["Fine chain", "Gold bracelet", "Soft ring", "Jewelry set"],
    jackets: ["Denim jacket", "Soft blazer", "Leather jacket", "Evening jacket"],
    dresses: ["Summer dress", "Evening dress", "Linen dress", "Silk dress"],
    bags: ["Cloth bag", "Side bag", "Evening bag", "Leather bag"],
    shoes: ["Sneakers", "Loafers", "Heels", "Boots"],
    coats: ["Wool coat", "Rain coat", "Evening coat", "Faux fur"],
    luxury: ["Gold set", "Couture gown", "Luxury bag", "LIUU JOO watch"],
    hats: ["Soft beret", "Sun hat", "Wool cap", "Ribbon hat"],
  };

  const BOOSTS = ["flat", "cat", "customers", "price", "combo", "offline"];
  const OFFLINE_CAP_SEC = 4 * 3600;
  const INF_PITY_MS = 60 * 60 * 1000;

  function fmt(n) {
    const sign = n < 0 ? "-" : "";
    const a = Math.abs(n);
    const units = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];
    for (let i = 0; i < units.length; i++) {
      if (a >= units[i][0]) {
        const x = a / units[i][0];
        const d = x >= 100 ? 0 : x >= 10 ? 1 : 2;
        return sign + "$" + x.toFixed(d) + units[i][1];
      }
    }
    if (a >= 100) return sign + "$" + a.toFixed(0);
    return sign + "$" + a.toFixed(2);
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

  function fresh(now) {
    return {
      v: 1, muted: false, money: 8, stage: 1, stars: 0,
      owned: [], runEarn: 0, lifeEarn: 0, last: now == null ? Date.now() : now, speed: 1, prestigeCount: 0,
      pendingBoost: true, stageBoost: defaultBoost(),
      catBonus: 0, catCdLeft: 0, catShoots: 0,
      followers: 0, infBonus: 0, infMet: 0, infAllBonus: 0,
      viralLeft: 0, infPlayMs: 0, infWaitMs: 0, infPityMs: 0,
      ups: { lights: 0, hangers: 0, clerk: 0 }, tut: 0, pendingOffline: 0, pendingOfflineSec: 0,
    };
  }

  function looksLikeSave(s) {
    return !!(s && typeof s === "object" && (s.v === 1 || s.v == null) && (s.money != null || s.stage != null || Array.isArray(s.owned)));
  }

  function migrateSave(input, now) {
    let s = input;
    if (typeof input === "string") {
      if (!input) return null;
      try { s = JSON.parse(input); } catch { return null; }
    }
    if (!looksLikeSave(s)) return null;
    if (s.v != null && Number(s.v) !== 1) return null;
    const out = Object.assign(fresh(now), s, { v: 1 });
    if (s.pendingBoost == null) out.pendingBoost = !(s.owned && s.owned.length);
    if (!out.stageBoost) out.stageBoost = defaultBoost();
    if (out.catBonus == null) out.catBonus = 0;
    if (out.catCdLeft == null) out.catCdLeft = 0;
    if (out.catShoots == null) out.catShoots = 0;
    if (out.followers == null) out.followers = 0;
    if (out.infBonus == null) out.infBonus = 0;
    if (out.infMet == null) out.infMet = 0;
    if (out.infAllBonus == null) out.infAllBonus = 0;
    if (out.viralLeft == null) out.viralLeft = 0;
    if (out.infPlayMs == null) out.infPlayMs = 0;
    if (out.infWaitMs == null) out.infWaitMs = 0;
    if (out.infPityMs == null) out.infPityMs = 0;
    if (!out.ups) out.ups = { lights: 0, hangers: 0, clerk: 0 };
    if (s.tut == null) out.tut = out.owned && out.owned.length ? 4 : 0;
    if (out.pendingOffline == null) out.pendingOffline = 0;
    if (out.pendingOfflineSec == null) out.pendingOfflineSec = 0;
    if (!Array.isArray(out.owned)) out.owned = [];
    if (out.stage > 12) out.stage = 12;
    if (out.stage < 1) out.stage = 1;
    return out;
  }

  function encodeSave(state) {
    return "LIUUJOO1." + btoa(unescape(encodeURIComponent(JSON.stringify(state))));
  }

  function decodeSave(raw, now) {
    const text = String(raw || "").trim();
    if (!text) return null;
    let json = text;
    if (text.indexOf("LIUUJOO1.") === 0) {
      json = decodeURIComponent(escape(atob(text.slice(9))));
    }
    return migrateSave(json, now);
  }

  function prestigeMult(stars) { return 1 + (stars || 0) * 0.16; }

  function offlineRate(state) {
    let extra = 0;
    for (const it of state.owned || []) if (it.boost === "offline") extra += it.val;
    return Math.min(0.75, 0.4 + (state.stars || 0) * 0.02 + extra);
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

  function incomeOf(owned, stg, stars) {
    const st = STAGES[stg - 1];
    let flat = st.base, price = 1, customers = 1;
    const catCount = {}, catMult = {}, comboNeed = {};
    for (const it of owned) {
      catCount[it.cat] = (catCount[it.cat] || 0) + 1;
      if (it.boost === "flat") flat += it.val;
      else if (it.boost === "price") price *= it.val;
      else if (it.boost === "customers") customers *= it.val;
      else if (it.boost === "cat") catMult[it.cat] = (catMult[it.cat] || 1) * it.val;
      else if (it.boost === "combo") comboNeed[it.cat] = (comboNeed[it.cat] || 0) + 1;
    }
    let catBonus = 0;
    for (const c of Object.keys(catCount)) catBonus += catCount[c] * CATS[c].value * (catMult[c] || 1);
    let sets = 1;
    for (const c of Object.keys(catCount)) {
      if (catCount[c] >= 3) sets *= 1.08;
      if (comboNeed[c] && catCount[c] >= 3) sets *= 1.1;
    }
    if ((catCount.shirts || 0) && (catCount.jeans || 0)) sets *= 1.06;
    if ((catCount.earrings || 0) && (catCount.jewelry || 0)) sets *= 1.07;
    if ((catCount.dresses || 0) && (catCount.shoes || 0)) sets *= 1.07;
    return (flat + catBonus) * price * customers * sets * prestigeMult(stars);
  }

  function incomeNow(state, owned) {
    const b = state.stageBoost || defaultBoost();
    const u = upgradeBonus(state);
    return (incomeOf(owned, state.stage, state.stars) + (b.flat || 0) + (state.catBonus || 0) + (state.infBonus || 0) + (state.infAllBonus || 0) + u.flat) * (b.incomeMult || 1) * (b.customers || 1) * (b.price || 1) * u.mult;
  }

  function income(state) {
    const n = incomeNow(state, state.owned);
    return state.viralLeft > 0 ? n * 2 : n;
  }

  function itemCost(cat, ownedN, stg, discount) {
    const st = STAGES[stg - 1];
    const base = 4 + CATS[cat].value * 12 + stg * 1.4;
    const raw = Math.round(base * Math.pow(st.growth, ownedN) * st.scale);
    const disc = discount || 0;
    return Math.max(3, Math.round(raw * (1 - disc)));
  }

  function boostVal(type, stg, rarity) {
    const r = 1 + rarity * 0.1;
    if (type === "flat") return +((0.055 + 0.03 * stg) * r).toFixed(2);
    if (type === "cat") return +(1.05 + 0.015 * stg + rarity * 0.015).toFixed(2);
    if (type === "customers") return +(1.03 + rarity * 0.01).toFixed(2);
    if (type === "price") return +(1.028 + rarity * 0.01).toFixed(2);
    if (type === "combo") return 1.055;
    return +(0.02 + rarity * 0.01).toFixed(2);
  }

  function boostText(it) {
    const cat = CATS[it.cat].name;
    if (it.boost === "flat") return "+" + fmt(it.val).slice(1) + "/s";
    if (it.boost === "cat") return cat + " ×" + it.val;
    if (it.boost === "customers") return "More customers ×" + it.val;
    if (it.boost === "price") return "Higher prices ×" + it.val;
    if (it.boost === "combo") return "Set bonus: 3 of this category";
    return "Offline earnings +" + Math.round(it.val * 100) + "%";
  }

  function makeItem(cat, idx, stg, ownedN, discount) {
    const names = NAMES[cat];
    const boost = BOOSTS[(idx + stg + cat.length) % BOOSTS.length];
    const rarity = idx % 3;
    return {
      id: cat + "-" + stg + "-" + idx + "-" + ownedN,
      cat, name: names[idx % names.length], boost, rarity,
      val: boostVal(boost, stg, rarity),
      cost: itemCost(cat, ownedN, stg, discount),
      hue: CATS[cat].hue + idx * 17,
    };
  }

  function giftShirt(name, hue, n) {
    return {
      id: "dad-shirt-" + n, cat: "shirts", name, boost: "flat", rarity: 1,
      val: 0.20, cost: 0, hue,
    };
  }

  function boostEffect(b) {
    if (b.kind === "cash") return "Instant +" + fmt(b.cash);
    if (b.kind === "shirts") return "Adds 2 shirts, about +" + fmt(0.40) + "/s";
    if (b.kind === "discount") return "Items cost " + Math.round(b.discount * 100) + "% less this stage";
    if (b.kind === "customers") return "More customers ×" + b.customers;
    if (b.kind === "flat") return "+" + fmt(b.flat).slice(1) + "/s this stage";
    if (b.kind === "incomeMult") return "Income ×" + b.incomeMult + " this stage";
    if (b.kind === "price") return "Higher prices ×" + b.price;
    return "";
  }

  function applyStageBoost(state, b) {
    if (b.kind === "cash") {
      state.money += b.cash; state.runEarn += b.cash; state.lifeEarn += b.cash;
    } else if (b.kind === "shirts") {
      state.owned.push(giftShirt("Dad's striped shirt", 200, 1));
      state.owned.push(giftShirt("Dad's cozy shirt", 18, 2));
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
    if (state.tut === 0) state.tut = 1;
    return state;
  }

  function tapGain(state) {
    return Math.max(0.12, income(state) * (0.35 + upLevel(state, "clerk") * 0.06));
  }

  function applyTap(state) {
    const gain = tapGain(state);
    if (state.tut === 2) state.tut = 3;
    state.money += gain; state.runEarn += gain; state.lifeEarn += gain;
    return gain;
  }

  function buyItem(state, it) {
    if (state.money < it.cost) return false;
    state.money -= it.cost;
    state.owned.push(it);
    if (state.tut < 2) state.tut = 2;
    return true;
  }

  function canSell(state) {
    const st = STAGES[state.stage - 1];
    return state.owned.length >= st.fill;
  }

  function prestigeGain(state) {
    return 1 + Math.floor(state.stage * 0.5) + Math.floor(Math.sqrt(Math.max(0, state.runEarn) / 25));
  }

  function applyPrestige(state) {
    if (!canSell(state)) return 0;
    const gained = prestigeGain(state);
    if (state.tut < 4) state.tut = 4;
    state.stars += gained;
    state.prestigeCount += 1;
    state.stage = Math.min(12, state.stage + 1);
    state.owned = [];
    state.runEarn = 0;
    const st = STAGES[state.stage - 1];
    state.money = st.grant + state.stars * 10;
    state.ups = { lights: 0, hangers: 0, clerk: 0 };
    state.pendingBoost = true;
    state.stageBoost = defaultBoost();
    return gained;
  }

  function tickCatCd(state, sec) {
    if (!(state.catCdLeft > 0)) { state.catCdLeft = 0; return; }
    state.catCdLeft = Math.max(0, state.catCdLeft - sec * 1000 * (state.speed || 1));
  }

  function catCooldownMs(state) {
    const b = state.stageBoost || defaultBoost();
    const stageCut = Math.max(0.7, 1 - (state.stage - 1) * 0.04);
    return 20 * 60 * 1000 * stageCut * (b.catCd || 1);
  }

  function catShootReward(state) {
    const b = state.stageBoost || defaultBoost();
    const raw = (0.06 + state.stage * 0.05 + state.owned.length * 0.012 + state.stars * 0.02) * (b.catReward || 1);
    return +raw.toFixed(2);
  }

  function catReadyNow(state) { return !(state.catCdLeft > 0); }

  function applyCatShoot(state) {
    if (!catReadyNow(state)) return 0;
    const gain = catShootReward(state);
    state.catBonus = +((state.catBonus || 0) + gain).toFixed(2);
    state.catShoots = (state.catShoots || 0) + 1;
    state.catCdLeft = catCooldownMs(state);
    return gain;
  }

  function nextVisitWait(rand) {
    const r = typeof rand === "function" ? rand() : Math.random();
    return (25 + r * 15) * 60 * 1000;
  }

  function influencerDue(state) {
    return state.infPlayMs >= state.infWaitMs || state.infPityMs >= INF_PITY_MS;
  }

  function offlinePreview(state, now) {
    const ts = now == null ? Date.now() : now;
    const last = state.last == null ? ts : state.last;
    const elapsed = Math.max(0, (ts - last) / 1000);
    if (elapsed < 20) return { elapsed, capped: 0, gain: 0 };
    const capped = Math.min(elapsed, OFFLINE_CAP_SEC);
    const gain = income(state) * capped * offlineRate(state);
    return { elapsed, capped, gain: gain < 0.05 ? 0 : gain };
  }

  function applyOffline(state, now) {
    const ts = now == null ? Date.now() : now;
    const last = state.last == null ? ts : state.last;
    const elapsed = Math.max(0, (ts - last) / 1000);
    tickCatCd(state, elapsed);
    const preview = offlinePreview(state, now);
    if (preview.gain) {
      state.pendingOffline = (state.pendingOffline || 0) + preview.gain;
      state.pendingOfflineSec = Math.max(state.pendingOfflineSec || 0, preview.elapsed);
    }
    return preview;
  }

  function collectOffline(state) {
    const gain = state.pendingOffline || 0;
    if (gain >= 0.05) {
      state.money += gain; state.runEarn += gain; state.lifeEarn += gain;
    }
    state.pendingOffline = 0;
    state.pendingOfflineSec = 0;
    return gain;
  }

  function stageOffers(state) {
    const st = STAGES[state.stage - 1];
    const ownedN = state.owned.length;
    const disc = (state.stageBoost && state.stageBoost.discount) || 0;
    const pool = [];
    st.cats.forEach((cat, ci) => {
      for (let i = 0; i < 4; i++) pool.push(makeItem(cat, ownedN + i + ci, st.id, ownedN, disc));
    });
    return pool;
  }

  function simulateStageFill(opts) {
    const options = opts || {};
    const boostId = options.boostId || "mom";
    const stars = options.stars || 0;
    const dt = options.dt || 0.5;
    const tapEvery = options.tapEvery == null ? 8 : options.tapEvery;
    const maxSec = options.maxSec || 60 * 40;
    const state = fresh(0);
    state.stars = stars;
    if (stars) state.money = STAGES[0].grant + stars * 10;
    const boost = (STAGE_BOOSTS[1] || []).find((b) => b.id === boostId) || STAGE_BOOSTS[1][0];
    applyStageBoost(state, boost);
    let t = 0;
    let lastTap = -tapEvery;
    let buys = 0;
    while (!canSell(state) && t < maxSec) {
      const inc = income(state);
      state.money += inc * dt;
      state.runEarn += inc * dt;
      state.lifeEarn += inc * dt;
      if (t - lastTap >= tapEvery) {
        applyTap(state);
        lastTap = t;
      }
      const pool = stageOffers(state).slice().sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id));
      const pick = pool.find((it) => state.money >= it.cost);
      if (pick && buyItem(state, pick)) buys += 1;
      t += dt;
    }
    return {
      boostId,
      stars,
      sec: t,
      min: t / 60,
      owned: state.owned.length,
      money: state.money,
      income: income(state),
      buys,
      filled: canSell(state),
      runEarn: state.runEarn,
    };
  }

  return {
    CATS, STAGES, UPGRADES, STAGE_BOOSTS, NAMES, BOOSTS, OFFLINE_CAP_SEC, INF_PITY_MS,
    fmt, fmtWait, defaultBoost, fresh, migrateSave, encodeSave, decodeSave,
    prestigeMult, offlineRate, upLevel, upgradeCost, upgradeBundle, upgradeBonus,
    incomeOf, incomeNow, income, itemCost, boostVal, boostText, makeItem, giftShirt,
    boostEffect, applyStageBoost, tapGain, applyTap, buyItem, canSell, prestigeGain, applyPrestige,
    tickCatCd, catCooldownMs, catShootReward, catReadyNow, applyCatShoot,
    nextVisitWait, influencerDue, offlinePreview, applyOffline, collectOffline,
    stageOffers, simulateStageFill,
  };
});
