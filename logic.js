// Every rule of the game, with no drawing and no browser calls. Works on a plain state object.
(function (root, factory) {
  const data = root.LIUULevels || (typeof require === "function" ? require("./levels.js") : null);
  const api = factory(data);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LIUULogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (D) {
  const { LEVELS, CATS, RARITY, STAFF, PERKS, AWARDS, DAILY } = D;
  const MAX_LEVEL = LEVELS.length;
  const CONFIG = {
    schema: 3, unit: 25, scale: 12, growth: 1.11, tourScale: 60,
    milestones: [10, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500],
    pickMs: 75000, pickStore: 3, catMs: 80000, visitMs: 100000, viralMs: 60000, rushMs: 25000, rushEvery: 210000, giftEvery: 130000,
    customerMs: 4200, trendMs: 180000, popDrain: 0.14, showMs: 300000, showLevel: 4, thiefEvery: 95000,
    tipSec: 3, tapSec: 0.35, comboStep: 0.05, comboMax: 3,
    offlineCapSec: 4 * 3600, offlineMinSec: 30, offlineRate: 0.5, maxDept: 999,
  };
  const DESIGNS = [];
  Object.entries(CATS).forEach(([cat, c]) => c.designs.forEach(([name, art], r) => DESIGNS.push({ id: cat + r, cat, name, art, r })));
  const DESIGN = Object.fromEntries(DESIGNS.map((d) => [d.id, d]));
  const BOOSTS = Object.fromEntries(LEVELS.flatMap((l) => l.boosts.map((b) => [b.id, b])));

  const num = (v, d) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : d);
  const pos = (v) => Math.max(0, num(v, 0));
  const ts = (now) => (now == null ? Date.now() : now);

  // ---------------------------------------------------------------- numbers

  const UNITS = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
  function short(n) {
    const a = Math.abs(num(n, 0)), sign = n < 0 ? "-" : "";
    if (a < 1000) return sign + (a >= 100 || Number.isInteger(a) ? String(Math.floor(a)) : a >= 10 ? a.toFixed(1) : a.toFixed(2));
    let u = Math.floor(Math.log10(a) / 3 + 1e-9), x = a / Math.pow(1000, u);
    if (x >= 999.5) { u += 1; x = 1; }
    const text = x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2);
    // Past the named units: aa, ab, ac ...
    const k = u - UNITS.length;
    return sign + text + (k < 0 ? UNITS[u] : String.fromCharCode(97 + Math.floor(k / 26) % 26, 97 + (k % 26)));
  }
  const fmt = (n) => (n < 0 ? "-$" : "$") + short(Math.abs(num(n, 0)));
  function fmtWait(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600);
    return (h ? h + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") : Math.floor(s / 60)) + ":" + String(s % 60).padStart(2, "0");
  }

  // ---------------------------------------------------------------- state

  function fresh(now) {
    const t = ts(now);
    const s = {
      v: 3, tour: 0, level: 1, money: 0, levelEarn: 0, lifeEarn: 0, depts: {}, boosts: [], gift: true, story: true,
      stars: 0, perks: {}, staff: {}, designs: {}, fans: 0, muted: false, speed: 1,
      stats: { serves: 0, photos: 0, films: 0, picks: 0, gifts: 0, buys: 0, moves: 0, combo: 0, tours: 0, shows: 0, thieves: 0, vips: 0 }, here: {}, awards: {},
      picks: 1, pickAt: t + CONFIG.pickMs, catAt: t + 20000, visitAt: t + 60000, rushAt: t + CONFIG.rushEvery, giftAt: t + CONFIG.giftEvery,
      viralLeft: 0, rushLeft: 0, pop: 0, spot: null, outfit: null, showAt: t, thiefAt: t + CONFIG.thiefEvery, daily: { day: "", n: 0 }, tip: 0, away: 0, awaySec: 0, last: t, clockAt: t,
    };
    enter(s);
    return s;
  }
  const levelOf = (s) => LEVELS[s.level - 1];
  const unit = (s) => CONFIG.unit * Math.pow(CONFIG.scale, s.level - 1) * Math.pow(CONFIG.tourScale, s.tour);

  // Opens the current level: empty rooms, the first department running, a little cash.
  function enter(s) {
    const l = levelOf(s);
    s.depts = {};
    l.cats.forEach((c) => { s.depts[c] = 0; });
    s.depts[l.cats[0]] = 1 + perk(s, "start") * 3;
    s.money = 5 * unit(s);
    s.levelEarn = 0;
    s.levelSec = 0;
    s.here = {};
    s.gift = true;
    s.story = true;
    s.viralLeft = s.rushLeft = 0;
    s.spot = null;
    s.pop *= 0.5;
    s.tune = tuning(s);
  }
  // Each level expects a certain brand strength. Somebody who arrives weaker earns a bit more here, so nobody
  // gets stuck, and a second world tour stays a challenge.
  const strength = (s) => brandMult(s) * Math.exp(levelOf(s).cats.reduce((n, c) => n + Math.log(designMult(s, c)), 0) / levelOf(s).cats.length);
  function tuning(s) {
    const r = strength(s) / levelOf(s).brand;
    return r < 1 ? Math.pow(r, -0.95) : s.tour ? Math.pow(r, -0.85) : 1;
  }

  const perk = (s, id) => s.perks[id] || 0;
  const staff = (s, id) => s.staff[id] || 0;
  const boostSum = (s, kind) => s.boosts.reduce((n, id) => n + (BOOSTS[id] && BOOSTS[id].kind === kind ? BOOSTS[id].n : 0), 0);
  const boostMult = (s, kind) => s.boosts.reduce((n, id) => n * (BOOSTS[id] && BOOSTS[id].kind === kind ? 1 + BOOSTS[id].n : 1), 1);

  // ---------------------------------------------------------------- income

  const reached = (n) => CONFIG.milestones.filter((m) => n >= m).length;
  const nextMilestone = (n) => CONFIG.milestones.find((m) => m > n) || null;
  const lastMilestone = (n) => CONFIG.milestones.filter((m) => m <= n).pop() || 0;

  function designMult(s, cat) {
    let bonus = 0, owned = 0;
    for (let r = 0; r < 4; r++) { const n = s.designs[cat + r] || 0; bonus += n * RARITY[r].bonus; if (n) owned++; }
    return (1 + bonus) * (owned === 4 ? 1.5 : 1);
  }
  const fansMult = (s) => 1 + Math.log10(1 + s.fans / 200) * 0.3;
  // Everything that carries over between levels, as one number.
  function brandMult(s) {
    return boostMult(s, "income") * (1 + perk(s, "fabric") * 0.25) * (1 + staff(s, "stylist") * 0.15) * (1 + staff(s, "manager") * 0.2)
      * fansMult(s) * Math.pow(3, s.tour);
  }
  function deptBase(s, i) { return (unit(s) / levelOf(s).hard) * (s.tune || 1) * 0.6 * Math.pow(5.5, i); }
  function deptIncome(s, cat, lvl) {
    const i = levelOf(s).cats.indexOf(cat), n = lvl == null ? s.depts[cat] || 0 : lvl;
    if (i < 0 || n <= 0) return 0;
    return deptBase(s, i) * n * Math.pow(2, reached(n)) * designMult(s, cat) * brandMult(s) * regulars(s);
  }
  // Popularity runs from 0 to 100, fills from photos, posts, shows and good service, and slowly fades.
  const popMult = (s) => 1 + Math.min(100, s.pop) / 100;
  // Regulars: staying longer than a level is meant to last slowly raises its income, so a relaxed player always gets through.
  const regulars = (s) => 1 + Math.min(300, Math.max(0, s.levelSec / 60 - levelOf(s).min * 1.3)) * 0.04;
  const addPop = (s, n) => { s.pop = Math.max(0, Math.min(100, s.pop + n)); };
  // The department everybody wants right now. It changes every three minutes and earns half as much again.
  function trend(s) { const c = levelOf(s).cats, k = Math.floor(s.clockAt / CONFIG.trendMs); return c[(k * 7 + (k >> 2) + s.level) % c.length]; }
  const trendLeft = (s) => CONFIG.trendMs - (s.clockAt % CONFIG.trendMs);
  const hotMult = (s, cat) => (s.viralLeft > 0 && s.spot === cat ? 3 : 1) * (trend(s) === cat ? 1.5 : 1);
  function baseIncome(s) { return levelOf(s).cats.reduce((n, c) => n + deptIncome(s, c), 0); }
  function income(s) { return levelOf(s).cats.reduce((n, c) => n + deptIncome(s, c) * hotMult(s, c), 0) * popMult(s) * (s.viralLeft > 0 ? 1.5 : 1) * (s.rushLeft > 0 ? 2 : 1); }
  function earn(s, n) {
    const v = pos(n);
    s.money = pos(s.money) + v; s.levelEarn = pos(s.levelEarn) + v; s.lifeEarn = pos(s.lifeEarn) + v;
    return v;
  }

  // ---------------------------------------------------------------- departments

  const costMult = (s) => (1 - perk(s, "bargain") * 0.03) * (1 - Math.min(0.5, boostSum(s, "cost")));
  function deptCost(s, cat, lvl) {
    const i = levelOf(s).cats.indexOf(cat);
    return Math.max(1, unit(s) * 4 * Math.pow(7.5, i) * Math.pow(CONFIG.growth, lvl)) * costMult(s);
  }
  // mode: "1", "10", "next" (up to the next doubling) or "max". Returns the count and the price.
  function deptBuy(s, cat, mode) {
    const have = s.depts[cat] || 0, room = CONFIG.maxDept - have;
    let want = have === 0 ? 1 : mode === "10" ? 10 : mode === "next" ? (nextMilestone(have) || have + 10) - have : mode === "max" ? room : 1;
    want = Math.min(want, room);
    let n = 0, cost = 0;
    while (n < want) {
      const c = deptCost(s, cat, have + n);
      if (mode === "max" && have > 0 && n > 0 && cost + c > s.money) break;
      cost += c; n++;
    }
    return { n, cost, ok: n > 0 && s.money >= cost };
  }
  function isOpen(s, cat) {
    const cats = levelOf(s).cats, i = cats.indexOf(cat);
    return i === 0 || (i > 0 && (s.depts[cats[i - 1]] || 0) > 0);
  }
  function buyDept(s, cat, mode) {
    if (s.gift || !isOpen(s, cat)) return 0;
    const b = deptBuy(s, cat, mode);
    if (!b.ok) return 0;
    s.money -= b.cost;
    s.depts[cat] += b.n;
    s.stats.buys += b.n;
    return b.n;
  }

  // ---------------------------------------------------------------- team and perks

  const staffCost = (s, id) => 60 * CONFIG.unit * Math.pow(7, staff(s, id)) * (1 + STAFF.findIndex((x) => x.id === id) * 0.8) * Math.pow(CONFIG.tourScale, s.tour);
  const staffOpen = (s, id) => s.level >= STAFF.find((x) => x.id === id).from;
  function hire(s, id) {
    const cost = staffCost(s, id);
    if (!staffOpen(s, id) || s.money < cost) return false;
    s.money -= cost;
    s.staff[id] = staff(s, id) + 1;
    return true;
  }
  const staffTotal = (s) => Object.values(s.staff).reduce((a, b) => a + b, 0);
  const perkCost = (s, id) => 1 + Math.floor(perk(s, id) * 0.75);
  function buyPerk(s, id) {
    const p = PERKS.find((x) => x.id === id), cost = perkCost(s, id);
    if (!p || perk(s, id) >= p.max || s.stars < cost) return false;
    s.stars -= cost;
    s.perks[id] = perk(s, id) + 1;
    return true;
  }

  // ---------------------------------------------------------------- serving

  const serviceMult = (s) => (1 + perk(s, "service") * 0.3) * boostMult(s, "tap");
  const tipMult = (s) => (1 + perk(s, "service") * 0.3) * (1 + staff(s, "host") * 0.2) * boostMult(s, "tips");
  const floorCash = (s) => unit(s) * 0.3; // serving always pays something worth a tap, even in an empty new place
  const tapCash = (s, combo) => Math.max(floorCash(s) * 0.12, income(s) * CONFIG.tapSec) * serviceMult(s) * (combo || 1);
  const tipCash = (s) => Math.max(floorCash(s), income(s) * CONFIG.tipSec) * tipMult(s);
  const clerkMs = (s) => (staff(s, "clerk") ? 9000 * Math.pow(0.88, staff(s, "clerk")) + 1200 : Infinity);
  const customerMs = (s) => CONFIG.customerMs / (s.rushLeft > 0 ? 4 : s.viralLeft > 0 ? 2 : 1) / popMult(s);
  function count(s, key, n) { s.stats[key] = (s.stats[key] || 0) + (n || 1); s.here[key] = (s.here[key] || 0) + (n || 1); }
  function serve(s, waiting, combo) {
    if (combo > (s.stats.combo || 0)) s.stats.combo = Math.floor(combo * 100) / 100;
    if (waiting) { count(s, "serves"); addPop(s, 0.5); }
    return earn(s, tapCash(s, combo) + (waiting ? tipCash(s) : 0));
  }

  // ---------------------------------------------------------------- deliveries and the lookbook

  const pickWait = (s) => CONFIG.pickMs * (1 - Math.min(0.7, 1 - Math.pow(0.94, perk(s, "express")) * Math.pow(0.95, staff(s, "buyer")) * (1 - Math.min(0.5, boostSum(s, "speed")))));
  function rarityRoll(s, rand) {
    const luck = 1 + perk(s, "radar") * 0.15 + boostSum(s, "luck"), w = [62, 27 * luck, 9 * luck * luck, 2 * luck * luck];
    let x = rand() * w.reduce((a, b) => a + b, 0), r = 0;
    while (r < 3 && x >= w[r]) { x -= w[r]; r++; }
    return r;
  }
  function rollPicks(s, rand) {
    const rnd = rand || Math.random, cats = levelOf(s).cats, out = [];
    for (let guard = 0; out.length < 3 && guard < 200; guard++) {
      const id = cats[Math.floor(rnd() * cats.length)] + rarityRoll(s, rnd);
      if (!out.includes(id)) out.push(id);
    }
    return out;
  }
  function takePick(s, id, now) {
    if (s.picks < 1 || !DESIGN[id]) return false;
    if (s.picks >= CONFIG.pickStore) s.pickAt = ts(now) + pickWait(s);
    s.picks -= 1;
    s.designs[id] = (s.designs[id] || 0) + 1;
    count(s, "picks");
    return true;
  }
  const designCount = (s) => DESIGNS.filter((d) => s.designs[d.id]).length;

  // ---------------------------------------------------------------- cat, influencers, rush hour, balloons

  const photoMult = (s) => (1 + staff(s, "photographer") * 0.2);
  const catCash = (s) => Math.max(floorCash(s) * 5, income(s) * 25) * photoMult(s) * (1 + perk(s, "famous") * 0.4) * boostMult(s, "cat");
  // The cat can wear any design you own. On trend: double pay and a big popularity jump. Rarer looks pay more.
  function photoLooks(s, rand) {
    const rnd = rand || Math.random, hot = trend(s), own = DESIGNS.filter((d) => s.designs[d.id]);
    const pool = own.map((d) => [d, rnd()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
    const on = pool.find((d) => d.cat === hot), rest = pool.filter((d) => d !== on).slice(0, on ? 2 : 3);
    return rest.concat(on ? [on] : []).sort(() => rnd() - 0.5).map((d) => d.id);
  }
  function photo(s, now, look) {
    if (ts(now) < s.catAt) return null;
    const d = look && s.designs[look] ? DESIGN[look] : null, hit = !!d && d.cat === trend(s);
    s.catAt = ts(now) + CONFIG.catMs / (s.speed || 1);
    s.fans += 5 + s.level * 2;
    if (d) s.outfit = d.id;
    addPop(s, hit ? 30 : d ? 14 + d.r * 3 : 10);
    count(s, "photos");
    return { hit, cash: earn(s, catCash(s) * (d ? 1 + d.r * 0.25 : 1) * (hit ? 2 : 1)) };
  }
  // An influencer post: everything earns more for a while, and the chosen department earns three times as much.
  function film(s, now, cat) {
    const fans = Math.round((40 + s.level * 30) * (1 + boostSum(s, "fans")) * photoMult(s));
    s.fans += fans;
    s.spot = levelOf(s).cats.includes(cat) ? cat : trend(s);
    addPop(s, 25);
    s.viralLeft = Math.min(5 * 60000, s.viralLeft + CONFIG.viralMs * photoMult(s));
    s.visitAt = ts(now) + CONFIG.visitMs / (s.speed || 1);
    count(s, "films");
    return fans;
  }
  // Fashion show: three owned designs, judged on rarity, trend, variety and how often you have sewn them.
  const showReady = (s, now) => s.level >= CONFIG.showLevel && ts(now) >= s.showAt && designCount(s) >= 3;
  function showScore(s, ids) {
    const set = [...new Set(ids)].map((id) => DESIGN[id]).filter((d) => d && s.designs[d.id]);
    if (set.length !== 3) return 0;
    const pts = set.reduce((n, d) => n + 10 + d.r * 6 + Math.min(6, s.designs[d.id]) + (d.cat === trend(s) ? 14 : 0), 0) + (new Set(set.map((d) => d.cat)).size === 3 ? 12 : 0);
    return Math.max(1, Math.min(10, Math.round(pts / 11)));
  }
  function show(s, ids, now) {
    const score = showReady(s, now) ? showScore(s, ids) : 0;
    if (!score) return null;
    s.showAt = ts(now) + CONFIG.showMs / (s.speed || 1);
    const fans = Math.round(score * (20 + s.level * 12));
    s.fans += fans;
    addPop(s, score * 5);
    count(s, "shows");
    const stars = score >= 9 ? 2 : score >= 7 ? 1 : 0;
    s.stars += stars;
    return { score, fans, stars, cash: earn(s, Math.max(floorCash(s) * 10, baseIncome(s) * 10 * score)) };
  }
  // A mouse runs off with a sock. Catch it for a reward; if it gets away you only lose a little popularity.
  function thief(s, caught, now) {
    s.thiefAt = ts(now) + CONFIG.thiefEvery * 1.6;
    if (!caught) { addPop(s, -4); return 0; }
    count(s, "thieves");
    addPop(s, 4);
    return earn(s, Math.max(floorCash(s) * 4, baseIncome(s) * 15));
  }
  function vip(s) { count(s, "vips"); addPop(s, 6); return earn(s, tipCash(s) * 12); }
  function catchGift(s, rand) {
    const x = (rand || Math.random)();
    count(s, "gifts");
    if (x < 0.15) { s.stars += 1; return { stars: 1 }; }
    if (x < 0.4) { s.picks += 1; return { picks: 1 }; }
    return { cash: earn(s, Math.max(floorCash(s) * 8, baseIncome(s) * 45)) };
  }
  function startRush(s, now) { s.rushLeft = CONFIG.rushMs; s.rushAt = ts(now) + CONFIG.rushEvery; }

  // ---------------------------------------------------------------- goals and moving up

  const EXTRA = {
    serve: (s) => s.here.serves, photo: (s) => s.here.photos, film: (s) => s.here.films, pick: (s) => s.here.picks, staff: (s) => staffTotal(s),
  };
  function deposit(s) {
    const cats = levelOf(s).cats;
    return deptCost(s, cats[cats.length - 1], levelOf(s).goal) / costMult(s) * 3;
  }
  function goals(s) {
    const l = levelOf(s), [kind, n] = l.extra, ok = l.cats.filter((c) => (s.depts[c] || 0) >= l.goal).length;
    const text = { serve: `Serve ${n} customers`, photo: `Take ${n} cat photo${n > 1 ? "s" : ""}`, film: `Film ${n} influencer${n > 1 ? "s" : ""}`, pick: `Open ${n} deliveries`, staff: `Reach ${n} team levels` }[kind];
    return [
      { id: "open", text: "Open all departments", have: l.cats.filter((c) => s.depts[c] > 0).length, need: l.cats.length },
      { id: "grow", text: `Every department to level ${l.goal}`, have: ok, need: l.cats.length },
      { id: kind, text, have: Math.min(n, EXTRA[kind](s) || 0), need: n },
      { id: "save", text: s.level < MAX_LEVEL ? `Save ${fmt(deposit(s))} for the next place` : `Save ${fmt(deposit(s))} for the world tour`, have: Math.min(s.money, deposit(s)), need: deposit(s), cash: true },
    ].map((g) => Object.assign(g, { done: g.have >= g.need, p: Math.min(1, g.have / g.need) }));
  }
  const canMove = (s) => !s.gift && goals(s).every((g) => g.done);
  const moveStars = (s) => 3 + Math.floor(s.level / 2) + s.tour * 2;
  function move(s, now) {
    if (!canMove(s)) return null;
    const out = { stars: moveStars(s), ending: s.level === MAX_LEVEL, from: s.level };
    s.stars += out.stars;
    s.money -= Math.min(s.money, deposit(s));
    count(s, "moves");
    if (out.ending) {
      s.stars += 10;
      out.stars += 10;
      s.stats.tours += 1;
      s.tour += 1;
      s.level = 1;
      s.boosts = [];
      s.staff = {};
    } else s.level += 1;
    const left = s.money;
    enter(s);
    // What is left after the deposit comes along, up to a fair head start.
    out.carry = out.ending ? 0 : Math.min(Math.max(0, left), unit(s) * 30);
    s.money += out.carry;
    s.visitAt = Math.max(s.visitAt, ts(now) + 40000);
    return out;
  }
  function takeBoost(s, id) {
    const b = levelOf(s).boosts.find((x) => x.id === id);
    if (!s.gift || !b) return false;
    s.gift = false;
    if (b.kind === "cash") earn(s, boostCash(s, b));
    s.boosts.push(id);
    return true;
  }
  const boostCash = (s, b) => unit(s) * 10 * b.n * Math.sqrt(s.level);
  function boostText(s, b) {
    const pct = "+" + Math.round(b.n * 100) + "%";
    return { cash: fmt(boostCash(s, b)) + " right now", income: pct + " income, for good", tap: pct + " from serving, for good", tips: pct + " tips, for good", cat: pct + " cat photo cash, for good",
      cost: Math.round(b.n * 100) + "% off every department, for good", speed: "Deliveries " + Math.round(b.n * 100) + "% sooner, for good", luck: pct + " luck on designs, for good", fans: pct + " new followers, for good" }[b.kind];
  }

  // ---------------------------------------------------------------- awards and the daily gift

  const statOf = (s, a) => (a.stat === "designs" ? designCount(s) : s.stats[a.stat] || 0);
  function awardList(s) {
    return AWARDS.map((a) => {
      const got = s.awards[a.id] || 0, have = statOf(s, a), done = got >= a.steps.length, need = a.steps[Math.min(got, a.steps.length - 1)];
      return { a, got, have: Math.min(have, need), need, done, ready: !done && have >= need, stars: 1 + got, text: need === 1 ? a.text.replace("#", "a").replace(/ies$/, "y").replace("a times", "once").replace(/s$/, "") : a.text.replace("#", String(need)) };
    });
  }
  function claimAward(s, id) {
    const w = awardList(s).find((x) => x.a.id === id);
    if (!w || !w.ready) return 0;
    s.awards[id] = w.got + 1;
    s.stars += w.stars;
    return w.stars;
  }
  function dayKey(now) { const d = new Date(ts(now)); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  const dailyReady = (s, now) => s.daily.day !== dayKey(now);
  function claimDaily(s, now) {
    if (!dailyReady(s, now)) return null;
    const streak = s.daily.day === dayKey(ts(now) - 86400000), n = streak ? s.daily.n % 7 : 0, d = DAILY[n], out = { d, n };
    if (d.cash) out.cash = earn(s, Math.max(floorCash(s) * 20, baseIncome(s) * 60 * d.cash));
    if (d.stars) s.stars += d.stars;
    if (d.picks) s.picks += d.picks;
    s.daily = { day: dayKey(now), n: n + 1 };
    return out;
  }

  // ---------------------------------------------------------------- time

  // A clock moved backwards must not freeze the timers, so they keep the time they had left.
  function syncClock(s, now) {
    const t = ts(now);
    if (t < s.clockAt) ["pickAt", "catAt", "visitAt", "rushAt", "giftAt", "showAt", "thiefAt"].forEach((k) => { s[k] = t + Math.max(0, s[k] - s.clockAt); });
    s.clockAt = t;
  }
  function tick(s, sec, now) {
    const t = ts(now), dt = Math.max(0, sec) * (s.speed || 1);
    syncClock(s, t);
    if (!s.gift) earn(s, income(s) * dt);
    s.levelSec += dt;
    s.pop = Math.max(0, s.pop - dt * CONFIG.popDrain);
    s.viralLeft = Math.max(0, s.viralLeft - dt * 1000);
    s.rushLeft = Math.max(0, s.rushLeft - dt * 1000);
    refill(s, t);
  }
  function refill(s, t) {
    let news = false;
    while (s.picks < CONFIG.pickStore && t >= s.pickAt) { s.picks += 1; s.pickAt += pickWait(s) / (s.speed || 1); news = true; }
    if (s.picks >= CONFIG.pickStore && s.pickAt < t) s.pickAt = t;
    return news;
  }
  const offlineCap = (s) => CONFIG.offlineCapSec + perk(s, "night") * 3600;
  function applyAway(s, now) {
    const t = ts(now), sec = Math.max(0, (t - s.last) / 1000);
    syncClock(s, t);
    s.last = t;
    if (sec < CONFIG.offlineMinSec) { if (!s.gift) earn(s, baseIncome(s) * sec); return 0; }
    s.viralLeft = Math.max(0, s.viralLeft - sec * 1000);
    s.rushLeft = 0;
    s.levelSec += Math.min(sec, offlineCap(s));
    s.pop = Math.max(0, s.pop - sec * CONFIG.popDrain);
    refill(s, t);
    if (s.gift) return 0;
    const cash = baseIncome(s) * Math.min(sec, offlineCap(s)) * Math.min(1, CONFIG.offlineRate + perk(s, "night") * 0.05);
    s.away = pos(s.away) + cash;
    s.awaySec = pos(s.awaySec) + sec;
    return cash;
  }
  function collectAway(s) { const n = earn(s, s.away); s.away = s.awaySec = 0; return n; }

  // ---------------------------------------------------------------- saving

  // Any saved object in, a safe state out. Returns null when it is not a save of this game.
  function load(input, now) {
    let s = input;
    if (typeof s === "string") { try { s = JSON.parse(s); } catch { return null; } }
    if (!s || typeof s !== "object" || s.v !== 3) return null;
    const out = fresh(now), t = ts(now);
    out.tune = Math.min(1e6, Math.max(1e-6, num(s.tune, 1)));
    out.level = Math.min(MAX_LEVEL, Math.max(1, Math.floor(num(s.level, 1))));
    out.tour = Math.min(40, Math.floor(pos(s.tour)));
    const cats = LEVELS[out.level - 1].cats, d = s.depts || {};
    out.depts = {};
    cats.forEach((c, i) => { out.depts[c] = Math.min(CONFIG.maxDept, Math.max(i ? 0 : 1, Math.floor(pos(d[c])))); });
    ["money", "levelSec", "levelEarn", "lifeEarn", "fans", "viralLeft", "rushLeft", "away", "awaySec"].forEach((k) => { out[k] = pos(s[k]); });
    ["stars", "picks", "tip"].forEach((k) => { out[k] = Math.floor(pos(s[k])); });
    out.picks = Math.min(99, out.picks);
    out.gift = !!s.gift; out.story = !!s.story; out.muted = !!s.muted;
    out.speed = 1; // the owner's test speed never survives a reload
    out.boosts = Array.isArray(s.boosts) ? [...new Set(s.boosts.filter((id) => BOOSTS[id]))] : [];
    out.pop = Math.min(100, pos(s.pop));
    out.spot = cats.includes(s.spot) ? s.spot : null;
    out.outfit = DESIGN[s.outfit] ? s.outfit : null;
    const ints = (src, keys, cap) => Object.fromEntries(keys.map((k) => [k, Math.min(cap(k), Math.floor(pos((src || {})[k])))]).filter((x) => x[1] > 0));
    out.perks = ints(s.perks, PERKS.map((p) => p.id), (k) => PERKS.find((p) => p.id === k).max);
    out.staff = ints(s.staff, STAFF.map((p) => p.id), () => 99);
    out.designs = ints(s.designs, DESIGNS.map((p) => p.id), () => 999);
    out.awards = ints(s.awards, AWARDS.map((p) => p.id), (k) => AWARDS.find((a) => a.id === k).steps.length);
    Object.keys(out.stats).forEach((k) => { out.stats[k] = pos((s.stats || {})[k]); });
    ["serves", "photos", "films", "picks", "gifts"].forEach((k) => { if (s.here && s.here[k]) out.here[k] = Math.floor(pos(s.here[k])); });
    if (s.daily && typeof s.daily.day === "string") out.daily = { day: s.daily.day, n: Math.floor(pos(s.daily.n)) };
    out.clockAt = Math.max(1, num(s.clockAt, t));
    out.last = Math.min(t, num(s.last, t));
    const far = { pickAt: CONFIG.pickMs, catAt: CONFIG.catMs, visitAt: CONFIG.visitMs, rushAt: CONFIG.rushEvery, giftAt: CONFIG.giftEvery, showAt: CONFIG.showMs, thiefAt: CONFIG.thiefEvery * 2 };
    Object.keys(far).forEach((k) => { out[k] = Math.min(Math.max(out.clockAt, t) + far[k], num(s[k], t)); });
    syncClock(out, t);
    return out;
  }
  // The first version of the game had 5 levels and another economy. Its stars become a welcome gift.
  function fromOld(input, now) {
    let s = input;
    if (typeof s === "string") { try { s = JSON.parse(s); } catch { return null; } }
    if (!s || typeof s !== "object" || s.v === 3 || (s.stage == null && s.money == null)) return null;
    const out = fresh(now);
    out.stars = Math.min(15, 3 + Math.floor(pos(s.stars) / 4) + Math.floor(pos(s.stage)));
    out.fans = Math.min(2000, Math.floor(pos(s.followers)));
    return out;
  }
  function checksum(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16).padStart(8, "0");
  }
  function encode(s) { const body = JSON.stringify(s); return "LIUUJOO3." + checksum(body) + "." + btoa(unescape(encodeURIComponent(body))); }
  function decode(raw, now) {
    const m = /^LIUUJOO3\.([0-9a-f]{8})\.([A-Za-z0-9+/=]+)$/.exec(String(raw || "").trim());
    if (!m) return null;
    try { const body = decodeURIComponent(escape(atob(m[2]))); return checksum(body) === m[1] ? load(body, now) : null; } catch { return null; }
  }

  return Object.assign({}, D, {
    CONFIG, MAX_LEVEL, DESIGNS, DESIGN, BOOSTS, short, fmt, fmtWait, fresh, levelOf, unit, perk, staff, reached, nextMilestone, lastMilestone,
    designMult, fansMult, brandMult, strength, deptIncome, baseIncome, income, earn, deptCost, deptBuy, isOpen, buyDept, staffCost, staffOpen, staffTotal, hire, perkCost, buyPerk,
    tapCash, tipCash, clerkMs, customerMs, serve, pickWait, rollPicks, takePick, designCount, catCash, photo, photoLooks, film, popMult, regulars, trend, trendLeft, hotMult, showReady, showScore, show, thief, vip, catchGift, startRush,
    deposit, goals, canMove, moveStars, move, takeBoost, boostText, awardList, claimAward, dailyReady, claimDaily, tick, offlineCap, applyAway, collectAway,
    load, fromOld, encode, decode, enter,
  });
});
