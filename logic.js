// Every rule of the game, with no drawing and no browser calls.
// The shop is simulated person by person: somebody walks in wanting one thing, takes it from the rack, queues at the
// till and pays. All money comes from those sales, so nothing is earned while the shop is empty.
(function (root, factory) {
  const data = root.LIUULevels || (typeof require === "function" ? require("./levels.js") : null);
  const api = factory(data);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LIUULogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (D) {
  const { LEVELS, CATS, STAFF, THEMES } = D;
  const MAX_LEVEL = LEVELS.length;
  const CONFIG = {
    placeGrowth: 1.2, tourScale: 3, tier: [1, 1.5, 2.2, 3.2], shelf: [6, 10, 16, 24], wholesale: 0.4,
    visitors: 15, maxVisitors: 48, patience: 15, fastSec: 5, tip: 0.2, staffMax: 5,
    photoSec: 70, photoBuzz: 30, filmSec: 110, filmBuzz: 40, showSec: 240, showBuzz: 45, showLevel: 4, thiefSec: 100, vipEvery: 18,
    offlineCapSec: 4 * 3600, offlineMinSec: 60, offlineRate: 0.4,
  };
  const DESIGNS = [];
  Object.entries(CATS).forEach(([cat, c]) => c.designs.forEach(([name, art], r) => DESIGNS.push({ id: cat + r, cat, name, art, r })));
  const DESIGN = Object.fromEntries(DESIGNS.map((d) => [d.id, d]));
  const BOOSTS = Object.fromEntries(LEVELS.flatMap((l) => l.boosts.map((b) => [b.id, b])));

  const num = (v, d) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : d);
  const pos = (v) => Math.max(0, num(v, 0));
  const ts = (now) => (now == null ? Date.now() : now);

  // ---------------------------------------------------------------- numbers

  const UNITS = ["", "K", "M", "B", "T", "Qa", "Qi"];
  function fmt(n) {
    const a = Math.round(Math.abs(num(n, 0))), sign = n < 0 ? "-$" : "$";
    if (a < 10000) return sign + String(a).replace(/\B(?=(\d{3})+$)/, ",");
    let u = Math.floor(Math.log10(a) / 3 + 1e-9), x = a / Math.pow(1000, u);
    if (x >= 999.5) { u += 1; x = 1; }
    return sign + (x >= 100 ? x.toFixed(0) : x.toFixed(1).replace(/\.0$/, "")) + (UNITS[u] || "e" + u * 3);
  }
  // Prices in the shop are rounded to numbers people would write on a tag.
  function neat(n) {
    if (n < 20) return Math.max(1, Math.round(n));
    const step = Math.pow(10, Math.floor(Math.log10(n)) - 1);
    return Math.round(n / step) * step;
  }
  function fmtWait(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

  // ---------------------------------------------------------------- state

  function fresh(now) {
    const s = {
      v: 4, tour: 0, level: 1, money: 0, racks: {}, designs: {}, staff: {}, boosts: [], gift: true, story: true,
      pop: 30, muted: false, speed: 1, tip: 0, outfit: null, spot: null, buzz: 0, buzzMax: 1, helped: false,
      photoIn: 25, filmIn: 75, showIn: 0, thiefIn: 60, theme: 0,
      stats: { sales: 0, pieces: 0, earned: 0, photos: 0, films: 0, shows: 0, thieves: 0, lost: 0 }, here: {},
      away: 0, awaySec: 0, levelSec: 0, last: ts(now), people: [], spawnIn: 1, till: 0, order: 0, seq: 0, recent: [],
    };
    enter(s);
    return s;
  }
  const levelOf = (s) => LEVELS[s.level - 1];
  // Opens the current place: one filled rack, the rest still closed.
  function enter(s) {
    s.racks = {};
    levelOf(s).cats.forEach((c, i) => { s.racks[c] = { open: i === 0, stock: i === 0 ? CONFIG.shelf[0] : 0, size: 0 }; });
    Object.assign(s, { here: {}, gift: true, story: true, buzz: 0, spot: null, people: [], spawnIn: 1, till: 0, order: 0, recent: [], levelSec: 0, helped: false });
    s.pop = Math.max(25, s.pop * 0.7);
    if (s.level === 1 && !s.tour) s.money = 12;
  }
  const staff = (s, id) => s.staff[id] || 0;
  const boostSum = (s, kind) => s.boosts.reduce((n, id) => n + (BOOSTS[id] && BOOSTS[id].kind === kind ? BOOSTS[id].n : 0), 0);
  const openCats = (s) => levelOf(s).cats.filter((c) => s.racks[c].open);
  const count = (s, key, n) => { s.stats[key] = (s.stats[key] || 0) + (n || 1); s.here[key] = (s.here[key] || 0) + (n || 1); };
  const addPop = (s, n) => { s.pop = Math.max(0, Math.min(100, s.pop + n)); };

  // ---------------------------------------------------------------- prices

  const scaleAt = (s) => Math.pow(CONFIG.placeGrowth, s.level - 1) * Math.pow(CONFIG.tourScale, s.tour);
  const tier = (s, cat) => Math.min(3, s.designs[cat] || 0);
  const basePrice = (s, cat) => CATS[cat].price * scaleAt(s);
  const priceAt = (s, cat, t) => neat(basePrice(s, cat) * CONFIG.tier[t] * (1 + boostSum(s, "price")));
  const price = (s, cat) => priceAt(s, cat, tier(s, cat));
  const unitCost = (s, cat) => Math.max(1, basePrice(s, cat) * CONFIG.tier[tier(s, cat)] * CONFIG.wholesale * (1 - Math.min(0.6, boostSum(s, "stock"))));
  const capacity = (s, cat) => CONFIG.shelf[s.racks[cat].size];

  // How many pieces a box order brings (as many as fit and the cash allows) and what it costs.
  function restockDeal(s, cat) {
    const r = s.racks[cat], room = r.open ? capacity(s, cat) - r.stock : 0, each = unitCost(s, cat);
    const n = Math.max(0, Math.min(room, Math.floor(s.money / each + 1e-9)));
    return { n, room, cost: Math.round(each * n), full: Math.round(each * room) };
  }
  function restock(s, cat) {
    const d = restockDeal(s, cat);
    if (s.gift || d.n < 1) return 0;
    s.money = Math.max(0, s.money - d.cost);
    s.racks[cat].stock += d.n;
    return d.n;
  }
  const openCost = (s, cat) => neat(basePrice(s, cat) * 7 * Math.sqrt(levelOf(s).cats.indexOf(cat)));
  const nextRack = (s) => levelOf(s).cats.find((c) => !s.racks[c].open) || null;
  // A new rack comes with its first box already on it.
  function openRack(s, cat) {
    const cost = openCost(s, cat);
    if (s.gift || cat !== nextRack(s) || s.money < cost) return false;
    s.money -= cost;
    Object.assign(s.racks[cat], { open: true, stock: CONFIG.shelf[0] });
    return true;
  }
  const shelfCost = (s, cat) => neat(basePrice(s, cat) * [14, 32, 70][s.racks[cat].size]);
  function growShelf(s, cat) {
    const r = s.racks[cat];
    if (s.gift || !r.open || r.size >= 3 || s.money < shelfCost(s, cat)) return false;
    s.money -= shelfCost(s, cat);
    r.size += 1;
    return true;
  }
  // A new design is drawn once and kept for good. Customers pay more for it in every place that sells it.
  const designCost = (s, cat) => neat(basePrice(s, cat) * [18, 45, 110][tier(s, cat)]);
  function drawDesign(s, cat) {
    if (s.gift || !s.racks[cat] || !s.racks[cat].open || tier(s, cat) >= 3 || s.money < designCost(s, cat)) return false;
    s.money -= designCost(s, cat);
    s.designs[cat] = tier(s, cat) + 1;
    count(s, "designs");
    return true;
  }

  // ---------------------------------------------------------------- team

  const staffOf = (id) => STAFF.find((x) => x.id === id);
  function staffCost(s, id) {
    const l = LEVELS[staffOf(id).from - 1], avg = l.cats.reduce((n, c) => n + CATS[c].price, 0) / l.cats.length;
    return neat(avg * Math.pow(CONFIG.placeGrowth, l.id - 1) * 11 * Math.pow(4, staff(s, id)) * Math.pow(CONFIG.tourScale, s.tour));
  }
  const staffOpen = (s, id) => s.level >= staffOf(id).from || s.tour > 0;
  function hire(s, id) {
    const cost = staffCost(s, id);
    if (s.gift || !staffOpen(s, id) || staff(s, id) >= CONFIG.staffMax || s.money < cost) return false;
    s.money -= cost;
    s.staff[id] = staff(s, id) + 1;
    return true;
  }
  const staffTotal = (s) => Object.values(s.staff).reduce((a, b) => a + b, 0);

  // ---------------------------------------------------------------- customers

  // Popularity decides how many people come: half as many at 0, half as many again at 100.
  const visitors = (s) => Math.min(CONFIG.maxVisitors, CONFIG.visitors * (0.5 + s.pop / 100) * (1 + boostSum(s, "crowd")) * (1 + (s.level - 1) * 0.02) * (s.buzz > 0 ? 1.8 : 1));
  const patience = (s) => CONFIG.patience * (1 + boostSum(s, "patience") + staff(s, "greeter") * 0.25);
  const buzzMult = (s) => 1 + boostSum(s, "buzz") + staff(s, "photographer") * 0.2;
  const tillSec = (s) => (staff(s, "cashier") ? 4.2 * Math.pow(0.78, staff(s, "cashier") - 1) : Infinity);
  const clerkSec = (s) => (staff(s, "stocker") ? 7 * Math.pow(0.7, staff(s, "stocker") - 1) : Infinity);
  const roomFor = (s) => Math.min(9, 5 + Math.floor(s.level / 4));
  const queue = (s) => s.people.filter((q) => q.phase === "queue").sort((a, b) => a.turn - b.turn);

  function wish(s, rnd) {
    const open = openCats(s), shut = nextRack(s);
    if (s.buzz > 0 && open.includes(s.spot) && rnd() < 0.65) return s.spot;
    if (shut && rnd() < 0.1) return shut;
    return open[Math.floor(rnd() * open.length)];
  }
  function walkIn(s, rnd) {
    s.seq += 1;
    const vip = s.level > 1 && s.seq % CONFIG.vipEvery === 0, two = 0.08 + staff(s, "stylist") * 0.14;
    const q = { id: s.seq, want: vip ? openCats(s)[Math.floor(rnd() * openCats(s).length)] : wish(s, rnd), n: vip ? 4 : 1 + (rnd() < two ? 1 : 0) + (rnd() < two / 2 ? 1 : 0), vip, got: 0, phase: "in", t: 0, dur: 1.5 + rnd() * 0.9, turn: 0, mood: "" };
    s.people.push(q);
    return q;
  }
  const go = (q, phase, dur) => { q.phase = phase; q.t = 0; q.dur = dur; };
  function pay(s, q, byHand) {
    const fast = byHand && q.t < CONFIG.fastSec, each = price(s, q.want), tip = fast ? CONFIG.tip + boostSum(s, "tips") * 0.25 : boostSum(s, "tips") * 0.08;
    const cash = Math.round(each * q.got * (1 + tip));
    s.money += cash;
    s.recent.push([s.levelSec, cash - unitCost(s, q.want) * q.got]);
    count(s, "sales"); count(s, "pieces", q.got); s.stats.earned += cash;
    addPop(s, q.vip ? 5 : fast ? 0.9 : 0.5);
    q.mood = "happy"; go(q, "out", 2);
    return { q, cash, fast, pieces: q.got, byHand: !!byHand };
  }
  // The person at the front of the queue pays. Returns null when nobody is waiting.
  function serve(s) { const q = queue(s)[0]; return s.gift || !q ? null : pay(s, q, true); }

  // Runs the shop for `sec` seconds and returns what happened: sales, people who left empty-handed, orders, thefts.
  function step(s, sec, rand) {
    const rnd = rand || Math.random, dt = Math.max(0, sec) * (s.speed || 1), news = [];
    if (s.gift) return news;
    s.levelSec += dt;
    ["photoIn", "filmIn", "showIn", "thiefIn", "buzz"].forEach((k) => { s[k] = Math.max(0, s[k] - dt); });
    if (s.pop > 45) s.pop = Math.max(45, s.pop - dt * 0.06);
    s.spawnIn -= dt;
    if (s.spawnIn <= 0) {
      s.spawnIn = (60 / visitors(s)) * (0.7 + rnd() * 0.6);
      if (s.people.filter((q) => q.phase !== "out").length < roomFor(s)) walkIn(s, rnd);
    }
    for (const q of s.people) {
      q.t += dt;
      if (q.phase === "queue") {
        if (q.t > patience(s) * (q.vip ? 1.3 : 1)) { s.racks[q.want].stock = Math.min(capacity(s, q.want), s.racks[q.want].stock + q.got); q.got = 0; q.mood = "angry"; addPop(s, -3); count(s, "lost"); go(q, "out", 2); news.push({ type: "left", q, why: "wait" }); }
      } else if (q.t >= q.dur) {
        if (q.phase === "in") {
          const r = s.racks[q.want];
          if (r.open && r.stock > 0) { q.got = Math.min(q.n, r.stock); r.stock -= q.got; go(q, "look", 0.9); news.push({ type: "take", q }); }
          else { q.mood = "sad"; go(q, "sad", 1.3); if (r.open) { addPop(s, -2); count(s, "lost"); } news.push({ type: "left", q, why: r.open ? "empty" : "closed" }); }
        } else if (q.phase === "look") go(q, "line", 1.1);
        else if (q.phase === "line") { q.turn = ++s.order; go(q, "queue", 0); }
        else if (q.phase === "sad") go(q, "out", 2);
        else q.gone = true;
      }
    }
    s.people = s.people.filter((q) => !q.gone);
    // The cashier serves whoever is first, one at a time.
    if (staff(s, "cashier")) {
      s.till = Math.min(s.till + dt, tillSec(s));
      const q = queue(s)[0];
      if (q && s.till >= tillSec(s) && q.t > 0.4) { s.till = 0; news.push(Object.assign({ type: "sale" }, pay(s, q, false))); }
    }
    // The stock clerk orders for the emptiest rack once it is down to a third.
    if (staff(s, "stocker")) {
      s.order2 = (s.order2 || 0) + dt;
      if (s.order2 >= clerkSec(s)) {
        const low = openCats(s).map((c) => [c, s.racks[c].stock / capacity(s, c)]).filter((x) => x[1] <= 0.4).sort((a, b) => a[1] - b[1])[0];
        if (low) { const n = restock(s, low[0]); if (n) { s.order2 = 0; news.push({ type: "order", cat: low[0], n }); } }
      }
    }
    if (broke(s)) { const c = levelOf(s).cats[0]; s.racks[c].stock = 3; s.helped = true; news.push({ type: "help", cat: c }); }
    return news;
  }
  // Empty racks, nobody inside holding anything, and not enough cash for a single piece: a neighbour helps out.
  const broke = (s) => openCats(s).every((c) => s.racks[c].stock < 1 && s.money < unitCost(s, c)) && !s.people.some((q) => q.got > 0 && q.phase !== "out");
  // Profit per minute over the last minute of real sales.
  function perMinute(s) {
    s.recent = s.recent.filter((x) => s.levelSec - x[0] < 60);
    return s.recent.reduce((n, x) => n + x[1], 0) * (60 / Math.max(15, Math.min(60, s.levelSec)));
  }

  // ---------------------------------------------------------------- cat photos, influencers, shows, the sock thief

  // Buzz: more people come in, and most of them want what they saw.
  function startBuzz(s, cat, sec) { s.spot = cat; s.buzz = s.buzzMax = sec * buzzMult(s); }
  const inStock = (s) => openCats(s).filter((c) => s.racks[c].stock > 0);
  // The cat wears one thing from the shop. People who see the photo come in for it.
  function photo(s, cat) {
    if (s.gift || s.photoIn > 0 || !s.racks[cat] || !s.racks[cat].open) return false;
    s.photoIn = CONFIG.photoSec;
    s.outfit = cat + tier(s, cat);
    startBuzz(s, cat, CONFIG.photoBuzz);
    addPop(s, 6);
    count(s, "photos");
    return true;
  }
  // An influencer gets one piece as a gift and posts it.
  function film(s, cat) {
    if (s.gift || !s.racks[cat] || s.racks[cat].stock < 1) return false;
    s.racks[cat].stock -= 1;
    s.filmIn = CONFIG.filmSec;
    startBuzz(s, cat, CONFIG.filmBuzz);
    addPop(s, 14);
    count(s, "films");
    return true;
  }
  const showReady = (s) => s.level >= CONFIG.showLevel && s.showIn <= 0 && inStock(s).length >= 3;
  const themeOf = (s) => THEMES[s.theme % THEMES.length];
  // Each of the three looks: up to 4 points for the design and 3 for matching tonight's theme.
  function showScore(s, cats) {
    const set = [...new Set(cats)].filter((c) => s.racks[c] && s.racks[c].stock > 0);
    if (set.length !== 3) return 0;
    const pts = set.reduce((n, c) => n + 1 + tier(s, c) + (CATS[c].style === themeOf(s).style ? 3 : 0), 0);
    return Math.max(1, Math.min(10, Math.round(1 + (pts / 21) * 9)));
  }
  function show(s, cats) {
    const score = !s.gift && showReady(s) ? showScore(s, cats) : 0;
    if (!score) return null;
    const cash = Math.round(cats.reduce((n, c) => n + price(s, c), 0) * score * 0.5), best = cats.slice().sort((a, b) => price(s, b) - price(s, a))[0];
    cats.forEach((c) => { s.racks[c].stock -= 1; });
    s.money += cash;
    s.showIn = CONFIG.showSec;
    s.theme += 1;
    startBuzz(s, best, CONFIG.showBuzz);
    addPop(s, score * 2);
    count(s, "shows");
    return { score, cash, best };
  }
  // A mouse goes for the fullest rack. If nobody stops it, those pieces are gone.
  function thiefTarget(s) { return inStock(s).sort((a, b) => s.racks[b].stock - s.racks[a].stock)[0] || null; }
  function thief(s, cat, caught) {
    s.thiefIn = CONFIG.thiefSec;
    if (caught) { addPop(s, 3); count(s, "thieves"); return 0; }
    const r = s.racks[cat], n = r ? Math.min(2, r.stock) : 0;
    if (r) r.stock -= n;
    return n;
  }

  // ---------------------------------------------------------------- goals and moving up

  const rent = (s) => levelOf(s).rent * Math.pow(CONFIG.tourScale, s.tour);
  function goals(s) {
    const l = levelOf(s), [kind, n] = l.extra, next = LEVELS[s.level];
    const text = { serve: `Serve ${n} people`, photo: `Take ${n > 1 ? n + " cat photos" : "a cat photo"}`, film: `Get ${n > 1 ? n + " influencer posts" : "an influencer post"}`, design: `Draw ${n} new designs`, staff: `Reach ${n} team levels`, show: `Hold ${n} fashion shows` }[kind];
    // Somebody who already owns every design here cannot draw more.
    const left = l.cats.reduce((a, c) => a + 3 - tier(s, c), 0), have = { serve: s.here.sales, photo: s.here.photos, film: s.here.films, design: left ? s.here.designs : n, staff: staffTotal(s), show: s.here.shows }[kind] || 0;
    return [
      { id: "open", text: "Open all " + l.cats.length + " racks", have: openCats(s).length, need: l.cats.length },
      { id: kind, text, have: Math.min(n, have), need: n },
      { id: "save", text: next ? "Save up for the " + next.name.replace(/^(LIUU|House)/, "$1") : "Save up for the world tour", have: Math.min(s.money, rent(s)), need: rent(s), cash: true },
    ].map((g) => Object.assign(g, { done: g.have >= g.need, p: Math.min(1, g.have / g.need) }));
  }
  const canMove = (s) => !s.gift && goals(s).every((g) => g.done);
  function move(s) {
    if (!canMove(s)) return null;
    const out = { ending: s.level === MAX_LEVEL, from: s.level, paid: rent(s) };
    // The stock that is left is sold off at cost, so nothing is lost by moving.
    out.sold = Math.round(openCats(s).reduce((n, c) => n + unitCost(s, c) * s.racks[c].stock, 0));
    s.money = s.money - out.paid + out.sold;
    if (out.ending) { s.tour += 1; s.level = 1; } else s.level += 1;
    enter(s);
    // The first box in the new place is paid for; after that the cash on hand has to do.
    s.money = Math.max(s.money, neat(basePrice(s, levelOf(s).cats[0]) * 3));
    out.left = s.money;
    s.filmIn = Math.max(s.filmIn, 40); s.thiefIn = Math.max(s.thiefIn, 45); s.photoIn = Math.min(s.photoIn, 20);
    return out;
  }
  const boostCash = (s, b) => neat(levelOf(s).cats.reduce((n, c) => n + basePrice(s, c), 0) / levelOf(s).cats.length * 6 * b.n);
  function takeBoost(s, id) {
    const b = levelOf(s).boosts.find((x) => x.id === id);
    if (!s.gift || !b) return false;
    s.gift = false;
    if (b.kind === "cash") s.money += boostCash(s, b); else if (!s.boosts.includes(id)) s.boosts.push(id);
    return true;
  }
  function boostText(s, b) {
    const n = Math.round(b.n * 100) + "%";
    return { cash: fmt(boostCash(s, b)) + " right now", price: "Everything sells for +" + n, crowd: "+" + n + " visitors", patience: "Customers wait +" + n + " longer", tips: "+" + n + " tips", stock: "Boxes cost " + n + " less", buzz: "Buzz lasts +" + n + " longer" }[b.kind];
  }

  // ---------------------------------------------------------------- away

  // With a cashier the shop stays open while you are away: a share of what a well-stocked shop would make.
  const offlineCap = (s) => CONFIG.offlineCapSec + staff(s, "manager") * 3600;
  function awayRate(s) {
    if (!staff(s, "cashier") || s.gift) return 0;
    const open = openCats(s), profit = open.reduce((n, c) => n + price(s, c) - unitCost(s, c), 0) / open.length;
    return (Math.min(visitors(s), 60 / tillSec(s)) / 60) * profit * (CONFIG.offlineRate * (staff(s, "stocker") ? 1 : 0.5) + staff(s, "manager") * 0.1);
  }
  function applyAway(s, now) {
    const t = ts(now), sec = Math.max(0, (t - s.last) / 1000);
    s.last = t;
    if (sec < CONFIG.offlineMinSec) return 0;
    s.buzz = 0;
    ["photoIn", "filmIn", "showIn", "thiefIn"].forEach((k) => { s[k] = Math.max(0, s[k] - sec); });
    const cash = awayRate(s) * Math.min(sec, offlineCap(s));
    s.away = pos(s.away) + cash;
    s.awaySec = pos(s.awaySec) + sec;
    return cash;
  }
  function collectAway(s) { const n = Math.round(s.away); s.money += n; s.away = s.awaySec = 0; return n; }

  // ---------------------------------------------------------------- saving

  // What goes to disk: people are left out, and anything they were holding goes back on its rack.
  function pack(s) {
    const out = JSON.parse(JSON.stringify(Object.assign({}, s, { people: [], recent: [] })));
    s.people.forEach((q) => { if (q.got && q.phase !== "out" && out.racks[q.want]) out.racks[q.want].stock += q.got; });
    return out;
  }
  // Any saved object in, a safe state out. Returns null when it is not a save of this game.
  function load(input, now) {
    let s = input;
    if (typeof s === "string") { try { s = JSON.parse(s); } catch { return null; } }
    if (!s || typeof s !== "object" || s.v !== 4) return null;
    const out = fresh(now), t = ts(now);
    out.level = Math.min(MAX_LEVEL, Math.max(1, Math.floor(num(s.level, 1))));
    out.tour = Math.min(20, Math.floor(pos(s.tour)));
    enter(out);
    LEVELS[out.level - 1].cats.forEach((c, i) => {
      const r = (s.racks || {})[c] || {}, size = Math.min(3, Math.floor(pos(r.size)));
      out.racks[c] = { open: i === 0 || !!r.open, size, stock: Math.min(CONFIG.shelf[size], Math.floor(pos(r.stock))) };
    });
    ["money", "buzz", "away", "awaySec", "levelSec"].forEach((k) => { out[k] = pos(s[k]); });
    Object.entries({ photoIn: CONFIG.photoSec, filmIn: CONFIG.filmSec, showIn: CONFIG.showSec, thiefIn: CONFIG.thiefSec }).forEach(([k, max]) => { out[k] = Math.min(max, pos(s[k])); });
    out.buzzMax = Math.max(1, num(s.buzzMax, 1));
    out.pop = Math.min(100, num(s.pop, 30) < 0 ? 0 : num(s.pop, 30));
    out.tip = Math.floor(pos(s.tip)); out.seq = Math.floor(pos(s.seq)); out.theme = Math.floor(pos(s.theme));
    out.gift = !!s.gift; out.story = !!s.story; out.muted = !!s.muted;
    out.boosts = Array.isArray(s.boosts) ? [...new Set(s.boosts.filter((id) => BOOSTS[id]))] : [];
    out.spot = out.racks[s.spot] ? s.spot : null;
    out.outfit = DESIGN[s.outfit] ? s.outfit : null;
    const ints = (src, keys, cap) => Object.fromEntries(keys.map((k) => [k, Math.min(cap, Math.floor(pos((src || {})[k])))]).filter((x) => x[1] > 0));
    out.staff = ints(s.staff, STAFF.map((p) => p.id), CONFIG.staffMax);
    out.designs = ints(s.designs, Object.keys(CATS), 3);
    Object.keys(out.stats).forEach((k) => { out.stats[k] = pos((s.stats || {})[k]); });
    ["sales", "photos", "films", "shows", "designs"].forEach((k) => { if (s.here && s.here[k]) out.here[k] = Math.floor(pos(s.here[k])); });
    out.last = Math.min(t, num(s.last, t));
    return out;
  }
  // Saves of earlier versions sold things by other rules. Their owners start the new story with some extra cash.
  function fromOld(input, now) {
    let s = input;
    if (typeof s === "string") { try { s = JSON.parse(s); } catch { return null; } }
    if (!s || typeof s !== "object" || s.v === 4 || s.money == null) return null;
    const out = fresh(now);
    out.money += 40;
    return out;
  }
  function checksum(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16).padStart(8, "0");
  }
  function encode(s) { const body = JSON.stringify(pack(s)); return "LIUUJOO4." + checksum(body) + "." + btoa(unescape(encodeURIComponent(body))); }
  function decode(raw, now) {
    const m = /^LIUUJOO4\.([0-9a-f]{8})\.([A-Za-z0-9+/=]+)$/.exec(String(raw || "").trim());
    if (!m) return null;
    try { const body = decodeURIComponent(escape(atob(m[2]))); return checksum(body) === m[1] ? load(body, now) : null; } catch { return null; }
  }

  return Object.assign({}, D, {
    CONFIG, MAX_LEVEL, DESIGNS, DESIGN, BOOSTS, fmt, neat, fmtWait, fresh, levelOf, enter, staff, openCats, inStock, tier, price, priceAt, unitCost, capacity,
    restockDeal, restock, openCost, nextRack, openRack, shelfCost, growShelf, designCost, drawDesign, staffCost, staffOpen, staffTotal, hire,
    visitors, patience, tillSec, queue, serve, step, perMinute, photo, film, showReady, themeOf, showScore, show, thiefTarget, thief,
    rent, goals, canMove, move, takeBoost, boostText, offlineCap, awayRate, applyAway, collectAway, pack, load, fromOld, encode, decode,
  });
});
