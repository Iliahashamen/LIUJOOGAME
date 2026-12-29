(() => {
  const SAVE = "liuuj-oo-save-v1";
  const SETTINGS = "liuuj-oo-settings-v1";
  const ADMIN_STORE = "liuuj-oo-admin-v1";
  const ADMIN_HASH = "397c527b61e10df5ab2ae88bcc3df758bbe3fe94d07341f39c73d0185eda5a77";
  const TICK_MS = 100;

  const TXT = {
    sold: "Store sold!",
    soldBody: "You earned prestige stars. The next location is ready.",
    prestigeLoop: "New empire",
    prestigeLoopBody: "The store sold again. Your bonus stays and luxury grows.",
    mute: "Mute", unmute: "Sound", admin: "Testing tools",
    add100: "+$100", add1k: "+$1,000", add10k: "+$10,000",
    spd1: "Speed ×1", spd3: "Speed ×3", spd10: "Speed ×10",
    jump: "Jump stage", reset: "Reset save", fillNow: "Fill stage", adminOff: "Turn admin off",
    offline: "Earnings while you were away", needCash: "Not enough cash",
    owned: "Items", pick: "Pick an item", boost: "Pick a boost",
    startHelp: "A little help to start", pickItem: "Pick one item for the store",
  };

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
  };

  const SPOTS = {
    socks: { x: 3.15, y: 5.75, cap: 6, kind: "basket" },
    shirts: { x: 4.35, y: 1.35, cap: 6, kind: "closet" },
    jeans: { x: 0.7, y: 2.15, cap: 5, kind: "shelf" },
    underwear: { x: 3.7, y: 5.7, cap: 5, kind: "drawer" },
    earrings: { x: 2.15, y: 0.7, cap: 4, kind: "display" },
    jewelry: { x: 3.15, y: 0.7, cap: 4, kind: "display" },
    jackets: { x: 6.15, y: 2.35, cap: 5, kind: "hang" },
    dresses: { x: 1.55, y: 4.35, cap: 4, kind: "hang" },
    bags: { x: 1.2, y: 0.7, cap: 4, kind: "shelf" },
    shoes: { x: 6.2, y: 4.7, cap: 5, kind: "cubby" },
    coats: { x: 6.2, y: 3.45, cap: 4, kind: "hang" },
    luxury: { x: 3.35, y: 1.55, cap: 4, kind: "case" },
  };

  const STAGES = [
    { id: 1, name: "Broken bedroom", cats: ["socks", "shirts"], fill: 8, grant: 12, base: 0.22 },
    { id: 2, name: "Corner stall", cats: ["socks", "shirts", "jeans"], fill: 10, grant: 28, base: 0.4 },
    { id: 3, name: "Neighborhood shop", cats: ["socks", "shirts", "jeans", "underwear", "earrings"], fill: 12, grant: 70, base: 0.7 },
    { id: 4, name: "Street boutique", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets"], fill: 14, grant: 180, base: 1.2 },
    { id: 5, name: "Mall store", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags"], fill: 16, grant: 420, base: 2.1 },
    { id: 6, name: "Flagship store", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags", "shoes", "coats"], fill: 18, grant: 900, base: 3.4 },
    { id: 7, name: "Luxury empire", cats: Object.keys(CATS), fill: 20, grant: 1800, base: 5.2 },
  ];

  const PAL = [
    null,
    { sky0: "#f8dccb", sky1: "#efc2a8", wall: "#f3d0be", wall2: "#e4b8a4", floor: "#e2b888", floor2: "#d2a474", trim: "#c48468", wood: "#d7a06e", rug: "#e8a0ae" },
    { sky0: "#d7f0ff", sky1: "#f3d4b6", wall: "#f6dcc4", wall2: "#e6c4a6", floor: "#e0bc90", floor2: "#d0a878", trim: "#c48a58", wood: "#d29a62", rug: "#f0c070" },
    { sky0: "#ffe9d6", sky1: "#f3d0b8", wall: "#f8e0d0", wall2: "#ebc8b4", floor: "#e8c8a0", floor2: "#d6b288", trim: "#c89070", wood: "#d4a070", rug: "#f0b8c4" },
    { sky0: "#fbe6f0", sky1: "#f4d4c8", wall: "#f8e4ee", wall2: "#ebcddc", floor: "#f0d4b8", floor2: "#debc9c", trim: "#d09888", wood: "#d8a888", rug: "#e8b0d0" },
    { sky0: "#eaf5ff", sky1: "#f7e6d6", wall: "#f7efe8", wall2: "#e8d8cc", floor: "#f2e4d0", floor2: "#e0ccb4", trim: "#c8b090", wood: "#d8c0a0", rug: "#c8e0f0" },
    { sky0: "#fff4e6", sky1: "#f3e0c4", wall: "#fbeedd", wall2: "#edd8b8", floor: "#f0dcb4", floor2: "#dec498", trim: "#d0b060", wood: "#e0c080", rug: "#f0d080" },
    { sky0: "#fff8ee", sky1: "#f6e4c8", wall: "#fff6ec", wall2: "#f2e0c4", floor: "#f4e6c4", floor2: "#e6d0a0", trim: "#d8b868", wood: "#ead090", rug: "#f4d890" },
  ];

  const STAGE_BOOSTS = {
    1: [
      { id: "mom", title: "$100 from Mom", flavor: "A warm envelope for the new shop.", kind: "cash", cash: 100, icon: "💌" },
      { id: "dad", title: "2 shirts from Dad", flavor: "He folded them himself. Twice.", kind: "shirts", icon: "👕" },
    ],
    2: [
      { id: "loan", title: "Aunt's small loan", flavor: "Pay her back in smiles, mostly.", kind: "cash", cash: 90, icon: "🪙" },
      { id: "supplier", title: "Supplier discount", flavor: "Boxes arrive a little cheaper.", kind: "discount", discount: 0.16, icon: "📦" },
    ],
    3: [
      { id: "shout", title: "Influencer shout-out", flavor: "One cute post, more footsteps.", kind: "customers", customers: 1.18, icon: "📣" },
      { id: "window", title: "Window display", flavor: "The street can see the new looks.", kind: "flat", flat: 0.55, icon: "🪟" },
    ],
    4: [
      { id: "grant", title: "Boutique grant", flavor: "A tidy check for nicer hangers.", kind: "cash", cash: 220, icon: "✉️" },
      { id: "stylist", title: "Stylist retainer", flavor: "Every category sells a bit better.", kind: "incomeMult", incomeMult: 1.14, icon: "✨" },
    ],
    5: [
      { id: "promo", title: "Mall promo budget", flavor: "Balloons today, rent tomorrow.", kind: "cash", cash: 480, icon: "🎈" },
      { id: "traffic", title: "Foot-traffic deal", flavor: "The mall sends shoppers your way.", kind: "customers", customers: 1.2, icon: "🛍️" },
    ],
    6: [
      { id: "investor", title: "Investor check", flavor: "They liked the window lights.", kind: "cash", cash: 1100, icon: "💼" },
      { id: "brand", title: "Brand partnership", flavor: "Your prices can stand a little taller.", kind: "price", price: 1.16, icon: "🏷️" },
    ],
    7: [
      { id: "gala", title: "Gala night fund", flavor: "One sparkling evening of sales.", kind: "cash", cash: 2200, icon: "🥂" },
      { id: "atelier", title: "Couture atelier", flavor: "The whole store earns like luxury.", kind: "incomeMult", incomeMult: 1.18, icon: "👑" },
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
  };

  const BOOSTS = ["flat", "cat", "customers", "price", "combo", "offline"];
  const $ = (id) => document.getElementById(id);
  const els = {
    boot: $("boot"), app: $("app"), money: $("moneyVal"), income: $("incomeVal"),
    stage: $("stageName"), starsLbl: $("starsLbl"), fillBar: $("fillBar"),
    cards: $("cards"), sellBtn: $("sellBtn"), tapSell: $("tapSell"), offerTitle: $("offerTitle"),
    room: $("room"), floats: $("floats"), fx: $("fx"),
    mute: $("muteBtn"), settingsBtn: $("settingsBtn"),
    settingsModal: $("settingsModal"), settingsClose: $("settingsClose"),
    musicVol: $("musicVol"), sfxVol: $("sfxVol"), brightVol: $("brightVol"),
    adminModal: $("adminModal"), adminGrid: $("adminGrid"), adminClose: $("adminClose"),
    cele: $("celeModal"), celeTitle: $("celeTitle"), celeBody: $("celeBody"), celeOk: $("celeOk"),
    toast: $("toast"), brand: $("brandBtn"),
    choiceModal: $("choiceModal"), choiceClose: $("choiceClose"), choiceBadge: $("choiceBadge"),
  };

  let settings = loadSettings();
  let state = load() || fresh();
  let offer = [];
  let lastTs = performance.now();
  let acc = 0, saveAcc = 0, roomAcc = 0, walkT = 0;
  let particles = [];
  let fxOn = false;
  let brandTaps = 0, brandTimer = 0;
  let adminOn = false;
  let audioCtx = null, masterGain = null, musicGain = null, sfxGain = null;
  let musicTimer = 0, musicStep = 0, musicStarted = false;
  const WORLD_W = 1600, WORLD_H = 1200;
  let world = null;
  let cam = { x: 0, y: 0, z: 1 };
  let drag = null;
  let pinch = null;
  let worldDirty = true;
  let choiceOpen = false;
  let drop = null;
  let lastSpot = {};
  let choiceSeq = 0;
  let boostOffer = [];

  function t(key) { return TXT[key]; }
  function stage() { return STAGES[state.stage - 1]; }
  function fmt(n) {
    const a = Math.abs(n);
    if (a >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
    if (a >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
    if (a >= 1e4) return "$" + (n / 1e3).toFixed(1) + "K";
    if (a >= 100) return "$" + n.toFixed(0);
    return "$" + n.toFixed(2);
  }

  function defaultSettings() { return { music: 55, sfx: 80, bright: 100 }; }
  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS);
      if (!raw) return defaultSettings();
      return Object.assign(defaultSettings(), JSON.parse(raw));
    } catch { return defaultSettings(); }
  }
  function saveSettings() {
    try { localStorage.setItem(SETTINGS, JSON.stringify(settings)); } catch {}
  }

  function fresh() {
    return {
      v: 1, muted: false, money: 12, stage: 1, stars: 0,
      owned: [], runEarn: 0, lifeEarn: 0, last: Date.now(), speed: 1, prestigeCount: 0,
      pendingBoost: true, stageBoost: defaultBoost(),
    };
  }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || s.v !== 1) return null;
      const out = Object.assign(fresh(), s);
      if (s.pendingBoost == null) out.pendingBoost = !(s.owned && s.owned.length);
      if (!out.stageBoost) out.stageBoost = defaultBoost();
      return out;
    } catch { return null; }
  }
  function save() {
    state.last = Date.now();
    try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch {}
  }

  function defaultBoost() { return { incomeMult: 1, discount: 0, customers: 1, price: 1, flat: 0 }; }
  function prestigeMult() { return 1 + state.stars * 0.12; }
  function offlineRate() {
    let extra = 0;
    for (const it of state.owned) if (it.boost === "offline") extra += it.val;
    return Math.min(0.9, 0.45 + state.stars * 0.03 + extra);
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
    return (flat + catBonus) * price * customers * sets * (1 + stars * 0.12);
  }
  function incomeNow(owned) {
    const b = state.stageBoost || defaultBoost();
    return (incomeOf(owned, state.stage, state.stars) + (b.flat || 0)) * (b.incomeMult || 1) * (b.customers || 1) * (b.price || 1);
  }
  function income() { return incomeNow(state.owned); }

  function itemCost(cat, ownedN, stg) {
    const base = 6 + CATS[cat].value * 40 + stg * 3;
    const raw = Math.round(base * Math.pow(1.16, ownedN) * (1 + (stg - 1) * 0.35));
    const disc = (state.stageBoost && state.stageBoost.discount) || 0;
    return Math.max(3, Math.round(raw * (1 - disc)));
  }
  function boostVal(type, stg, rarity) {
    const r = 1 + rarity * 0.12;
    if (type === "flat") return +(0.18 * stg * r).toFixed(2);
    if (type === "cat") return +(1.1 + 0.03 * stg + rarity * 0.03).toFixed(2);
    if (type === "customers") return +(1.06 + rarity * 0.02).toFixed(2);
    if (type === "price") return +(1.05 + rarity * 0.02).toFixed(2);
    if (type === "combo") return 1.1;
    return +(0.04 + rarity * 0.02).toFixed(2);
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
  function makeItem(cat, idx, stg, ownedN) {
    const names = NAMES[cat];
    const boost = BOOSTS[(idx + stg + cat.length) % BOOSTS.length];
    const rarity = idx % 3;
    return {
      id: cat + "-" + stg + "-" + idx + "-" + ownedN,
      cat, name: names[idx % names.length], boost, rarity,
      val: boostVal(boost, stg, rarity),
      cost: itemCost(cat, ownedN, stg),
      hue: CATS[cat].hue + idx * 17,
    };
  }

  function rollOffer() {
    const st = stage();
    const ownedN = state.owned.length;
    const pool = [];
    st.cats.forEach((cat, ci) => {
      for (let i = 0; i < 4; i++) pool.push(makeItem(cat, ownedN + i + ci, st.id, ownedN));
    });
    pool.sort(() => Math.random() - 0.5);
    const a = pool[0];
    let b = pool.find((x) => x.cat !== a.cat || x.boost !== a.boost) || pool[1];
    if (a.boost === b.boost) b = pool.find((x) => x.boost !== a.boost) || b;
    if (state.money < Math.min(a.cost, b.cost) && income() * 12 < Math.min(a.cost, b.cost)) {
      a.cost = Math.max(4, Math.round(state.money + income() * 6));
    }
    offer = [a, b];
    renderOffer();
    openChoice();
  }

  function giftShirt(name, hue, n) {
    return {
      id: "dad-shirt-" + n, cat: "shirts", name, boost: "flat", rarity: 1,
      val: 0.38, cost: 0, hue,
    };
  }
  function boostEffect(b) {
    if (b.kind === "cash") return "Instant +" + fmt(b.cash);
    if (b.kind === "shirts") return "Adds 2 shirts, about +$1/s";
    if (b.kind === "discount") return "Items cost " + Math.round(b.discount * 100) + "% less this stage";
    if (b.kind === "customers") return "More customers ×" + b.customers;
    if (b.kind === "flat") return "+" + fmt(b.flat).slice(1) + "/s this stage";
    if (b.kind === "incomeMult") return "Income ×" + b.incomeMult + " this stage";
    if (b.kind === "price") return "Higher prices ×" + b.price;
    return "";
  }
  function startStageChoice() {
    offer = [];
    boostOffer = (STAGE_BOOSTS[state.stage] || STAGE_BOOSTS[1]).slice();
    state.pendingBoost = true;
    renderBoost();
    openChoice();
  }
  function renderBoost() {
    els.offerTitle.textContent = t("startHelp");
    els.cards.innerHTML = "";
    boostOffer.forEach((b) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card boost";
      btn.innerHTML = `<span class="art">${b.icon}</span>
        <span class="meta">
          <span class="nm">${b.title}</span>
          <span class="flavor">${b.flavor}</span>
          <span class="boost">${boostEffect(b)}</span>
        </span>`;
      btn.addEventListener("click", () => pickBoost(b));
      els.cards.appendChild(btn);
    });
  }
  function pickBoost(b) {
    unlockAudio();
    sfx("click");
    if (b.kind === "cash") {
      state.money += b.cash; state.runEarn += b.cash; state.lifeEarn += b.cash;
    } else if (b.kind === "shirts") {
      state.owned.push(giftShirt("Dad's striped shirt", 200, 1));
      state.owned.push(giftShirt("Dad's cozy shirt", 18, 2));
      startDrop(state.owned[state.owned.length - 1]);
    } else {
      const next = defaultBoost();
      if (b.discount) next.discount = b.discount;
      if (b.customers) next.customers = b.customers;
      if (b.flat) next.flat = b.flat;
      if (b.incomeMult) next.incomeMult = b.incomeMult;
      if (b.price) next.price = b.price;
      state.stageBoost = next;
    }
    state.pendingBoost = false;
    boostOffer = [];
    closeChoice(true);
    renderStore();
    if (b.kind === "shirts") sparkleSpot(state.owned[state.owned.length - 1]);
    save();
    ui();
    setTimeout(() => rollOffer(), 280);
  }

  function applyOffline() {
    const elapsed = Math.max(0, (Date.now() - (state.last || Date.now())) / 1000);
    if (elapsed < 8) return;
    const gain = income() * Math.min(elapsed, 8 * 3600) * offlineRate();
    if (gain < 0.05) return;
    state.money += gain; state.runEarn += gain; state.lifeEarn += gain;
    toast(t("offline") + " " + fmt(gain));
  }

  function buy(it) {
    unlockAudio();
    sfx("click");
    if (state.money < it.cost) { toast(t("needCash")); sfx("deny"); return; }
    state.money -= it.cost;
    state.owned.push(it);
    startDrop(it);
    sfx("buy");
    floatNum("+" + CATS[it.cat].name);
    closeChoice(true);
    renderStore();
    sparkleSpot(it);
    save();
    ui();
    setTimeout(() => rollOffer(), 280);
  }

  function canSell() { return state.owned.length >= stage().fill; }
  function sellStore() {
    if (!canSell()) return;
    unlockAudio();
    const gained = 1 + Math.floor(state.stage * 0.5) + Math.floor(Math.sqrt(Math.max(0, state.runEarn) / 25));
    state.stars += gained;
    state.prestigeCount += 1;
    const loop = state.stage === 7;
    state.stage = Math.min(7, state.stage + 1);
    state.owned = [];
    state.runEarn = 0;
    state.money = stage().grant + state.stars * 6;
    sfx("prestige");
    burst(0.5, 0.4, 42, 40);
    showCele(loop, gained);
    closeChoice(false);
    state.pendingBoost = true;
    state.stageBoost = defaultBoost();
    offer = [];
    renderStore();
    save();
    ui();
  }
  function showCele(loop, gained) {
    els.cele.hidden = false;
    els.celeTitle.textContent = loop ? t("prestigeLoop") : t("sold");
    els.celeBody.textContent = (loop ? t("prestigeLoopBody") : t("soldBody")) + " +" + gained + " ★";
  }

  function tapSale() {
    unlockAudio();
    const gain = Math.max(0.15, income() * 0.8);
    state.money += gain; state.runEarn += gain; state.lifeEarn += gain;
    sfx("coin");
    floatNum("+" + fmt(gain));
    burst(0.5, 0.7, 36, 8);
    ui();
  }

  function applySettingsLive() {
    document.documentElement.style.setProperty("--bri", String(settings.bright / 100));
    els.musicVol.value = String(settings.music);
    els.sfxVol.value = String(settings.sfx);
    els.brightVol.value = String(settings.bright);
    if (musicGain) musicGain.gain.value = (settings.music / 100) * 0.22;
    if (sfxGain) sfxGain.gain.value = settings.sfx / 100;
    if (masterGain) masterGain.gain.value = state.muted ? 0 : 1;
  }

  function ui() {
    els.money.textContent = fmt(state.money);
    els.income.textContent = fmt(income()) + "/s";
    els.stage.textContent = stage().name + " · " + state.owned.length + "/" + stage().fill;
    els.starsLbl.textContent = "Stars " + state.stars + " · ×" + prestigeMult().toFixed(2);
    els.fillBar.style.width = Math.min(100, (state.owned.length / stage().fill) * 100) + "%";
    els.sellBtn.hidden = !canSell();
    els.mute.textContent = state.muted ? "🔇" : "🔊";
    els.mute.setAttribute("aria-pressed", state.muted ? "true" : "false");
    els.mute.setAttribute("aria-label", state.muted ? t("unmute") : t("mute"));
    els.choiceBadge.hidden = choiceOpen || !(state.pendingBoost || offer.length);
    els.choiceBadge.textContent = state.pendingBoost ? t("boost") : t("pick");
    applySettingsLive();
    if (choiceOpen) {
      if (state.pendingBoost) renderBoost();
      else renderOffer();
    }
  }

  function renderOffer() {
    els.offerTitle.textContent = t("pickItem");
    els.cards.innerHTML = "";
    const now = income();
    offer.forEach((it) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card";
      btn.disabled = state.money < it.cost;
      const next = incomeNow(state.owned.concat([it]));
      btn.innerHTML = `<span class="art">${clothSvg(it)}</span>
        <span class="meta">
          <span class="cat">${CATS[it.cat].name}</span>
          <span class="nm">${it.name}</span>
          <span class="boost">${boostText(it)}</span>
          <span class="cost">${fmt(it.cost)}</span>
          <span class="delta">After buy: ${fmt(next)}/s</span>
        </span>`;
      btn.addEventListener("click", () => buy(it));
      els.cards.appendChild(btn);
    });
  }

  function dpr() { return Math.min(2, window.devicePixelRatio || 1); }
  function fitCanvas(c) {
    const w = Math.max(1, Math.floor(window.innerWidth * dpr()));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr()));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    c.style.width = window.innerWidth + "px";
    c.style.height = window.innerHeight + "px";
  }
  function ensureWorld() {
    if (!world) world = document.createElement("canvas");
    const w = Math.floor(WORLD_W * dpr());
    const h = Math.floor(WORLD_H * dpr());
    if (world.width !== w || world.height !== h) { world.width = w; world.height = h; worldDirty = true; }
  }
  function coverZoom() {
    return Math.max(window.innerWidth / WORLD_W, window.innerHeight / WORLD_H) * 1.04;
  }
  function clampCam() {
    const minZ = coverZoom() * 0.92;
    const maxZ = coverZoom() * 1.85;
    cam.z = Math.min(maxZ, Math.max(minZ, cam.z));
    const vw = window.innerWidth / cam.z;
    const vh = window.innerHeight / cam.z;
    cam.x = Math.min(WORLD_W - vw, Math.max(0, cam.x));
    cam.y = Math.min(WORLD_H - vh, Math.max(0, cam.y));
    if (WORLD_W * cam.z < window.innerWidth) cam.x = (WORLD_W - window.innerWidth / cam.z) / 2;
    if (WORLD_H * cam.z < window.innerHeight) cam.y = (WORLD_H - window.innerHeight / cam.z) / 2;
  }
  function resetCam() {
    cam.z = coverZoom();
    cam.x = (WORLD_W - window.innerWidth / cam.z) / 2;
    cam.y = (WORLD_H - window.innerHeight / cam.z) / 2;
    clampCam();
  }
  function blitView() {
    fitCanvas(els.room);
    ensureWorld();
    if (worldDirty) { paintWorld(); worldDirty = false; }
    const ctx = els.room.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, els.room.width, els.room.height);
    ctx.setTransform(cam.z * dpr(), 0, 0, cam.z * dpr(), -cam.x * cam.z * dpr(), -cam.y * cam.z * dpr());
    ctx.drawImage(world, 0, 0, WORLD_W, WORLD_H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function iso(ox, oy, tw, th, x, y, z) {
    return [ox + (x - y) * tw, oy + (x + y) * th - z];
  }
  function poly(ctx, pts, fill) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function box(ctx, ox, oy, tw, th, x, y, w, d, h, top, left, right) {
    const z = h;
    const a = iso(ox, oy, tw, th, x, y, z);
    const b = iso(ox, oy, tw, th, x + w, y, z);
    const c = iso(ox, oy, tw, th, x + w, y + d, z);
    const d0 = iso(ox, oy, tw, th, x, y + d, z);
    const b2 = iso(ox, oy, tw, th, x + w, y, 0);
    const c2 = iso(ox, oy, tw, th, x + w, y + d, 0);
    const d2 = iso(ox, oy, tw, th, x, y + d, 0);
    poly(ctx, [d0, c, c2, d2], left);
    poly(ctx, [b, c, c2, b2], right);
    poly(ctx, [a, b, c, d0], top);
  }

  function clothSvg(it) {
    const c = `hsl(${it.hue} 58% 64%)`;
    const d = `hsl(${it.hue} 42% 42%)`;
    const hi = `hsl(${it.hue} 70% 82%)`;
    if (it.cat === "socks") return `<svg viewBox="0 0 64 64"><path d="M18 10h12v24l14 8v12H16V40l8-6V10z" fill="${c}" stroke="${d}" stroke-width="2"/><path d="M18 10h12v8H18z" fill="${hi}"/><path d="M34 12h10v22l12 8v10H36V40l6-5V12z" fill="${c}" stroke="${d}" stroke-width="2"/></svg>`;
    if (it.cat === "shirts" || it.cat === "jackets" || it.cat === "coats") return `<svg viewBox="0 0 64 64"><path d="M16 20l16-10 16 10 8 8-8 5v21H16V33l-8-5z" fill="${c}" stroke="${d}" stroke-width="2"/><path d="M32 10l-6 10h12z" fill="${hi}"/><path d="M24 34h16" stroke="${d}" stroke-width="2"/></svg>`;
    if (it.cat === "jeans") return `<svg viewBox="0 0 64 64"><path d="M18 12h28l2 40H36l-4-22-4 22H16z" fill="${c}" stroke="${d}" stroke-width="2"/><path d="M18 12h28v8H18z" fill="${hi}"/><circle cx="40" cy="24" r="2" fill="${d}"/></svg>`;
    if (it.cat === "underwear") return `<svg viewBox="0 0 64 64"><path d="M14 22h36l-4 10H18z" fill="${c}" stroke="${d}" stroke-width="2"/><path d="M18 32h12v16H20zm16 0h12v16H34z" fill="${c}" stroke="${d}" stroke-width="2"/></svg>`;
    if (it.cat === "dresses") return `<svg viewBox="0 0 64 64"><path d="M24 12h16l4 12 12 28H8l12-28z" fill="${c}" stroke="${d}" stroke-width="2"/><path d="M24 12h16v8H24z" fill="${hi}"/></svg>`;
    if (it.cat === "bags") return `<svg viewBox="0 0 64 64"><rect x="14" y="24" width="36" height="26" rx="6" fill="${c}" stroke="${d}" stroke-width="2"/><path d="M24 24c0-10 16-10 16 0" fill="none" stroke="${d}" stroke-width="3"/></svg>`;
    if (it.cat === "shoes") return `<svg viewBox="0 0 64 64"><path d="M10 34h28l16 10v10H10z" fill="${c}" stroke="${d}" stroke-width="2"/><path d="M12 28h18v8H12z" fill="${hi}"/></svg>`;
    if (it.cat === "earrings") return `<svg viewBox="0 0 64 64"><circle cx="22" cy="36" r="10" fill="${c}" stroke="${d}" stroke-width="2"/><circle cx="42" cy="36" r="10" fill="${c}" stroke="${d}" stroke-width="2"/><circle cx="22" cy="18" r="3" fill="${d}"/><circle cx="42" cy="18" r="3" fill="${d}"/></svg>`;
    if (it.cat === "jewelry" || it.cat === "luxury") return `<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="14" fill="${c}" stroke="${d}" stroke-width="2"/><circle cx="32" cy="16" r="4" fill="${hi}" stroke="${d}" stroke-width="2"/><path d="M32 20v4" stroke="${d}" stroke-width="2"/></svg>`;
    return `<svg viewBox="0 0 64 64"><rect x="16" y="16" width="32" height="32" rx="8" fill="${c}" stroke="${d}" stroke-width="2"/></svg>`;
  }

  function drawCloth(ctx, x, y, it, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const c = `hsl(${it.hue} 58% 64%)`;
    const d = `hsl(${it.hue} 40% 40%)`;
    const hi = `hsl(${it.hue} 70% 82%)`;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = d;
    ctx.fillStyle = c;
    const fillStroke = () => { ctx.fill(); ctx.stroke(); };
    if (it.cat === "socks") {
      ctx.beginPath();
      ctx.moveTo(-10, -14); ctx.lineTo(-3, -14); ctx.lineTo(-3, -3); ctx.quadraticCurveTo(-3, 2, 2, 4);
      ctx.lineTo(8, 4); ctx.quadraticCurveTo(11, 4, 11, 7); ctx.lineTo(11, 10); ctx.lineTo(-10, 10); ctx.closePath();
      fillStroke();
      ctx.fillStyle = hi; ctx.fillRect(-10, -14, 7, 3.4);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(0, -12); ctx.lineTo(6, -12); ctx.lineTo(6, -2); ctx.quadraticCurveTo(6, 2, 10, 4);
      ctx.lineTo(15, 4); ctx.quadraticCurveTo(17, 4, 17, 7); ctx.lineTo(17, 9); ctx.lineTo(0, 9); ctx.closePath();
      fillStroke();
    } else if (it.cat === "jeans") {
      ctx.beginPath(); ctx.moveTo(-8, -13); ctx.lineTo(8, -13); ctx.lineTo(9, 12); ctx.lineTo(2, 12); ctx.lineTo(0, -2); ctx.lineTo(-2, 12); ctx.lineTo(-9, 12); ctx.closePath(); fillStroke();
      ctx.fillStyle = hi; ctx.fillRect(-8, -13, 16, 3.5);
    } else if (it.cat === "dresses") {
      ctx.beginPath(); ctx.moveTo(-5, -13); ctx.lineTo(5, -13); ctx.lineTo(7, -6); ctx.lineTo(12, 12); ctx.lineTo(-12, 12); ctx.lineTo(-7, -6); ctx.closePath(); fillStroke();
      ctx.fillStyle = hi; ctx.fillRect(-5, -13, 10, 3);
    } else if (it.cat === "bags") {
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-9, -4, 18, 14, 3) : ctx.rect(-9, -4, 18, 14); fillStroke();
      ctx.beginPath(); ctx.arc(0, -4, 6, Math.PI, 0); ctx.stroke();
    } else if (it.cat === "shoes") {
      ctx.beginPath(); ctx.moveTo(-11, 1); ctx.lineTo(4, 1); ctx.lineTo(12, 6); ctx.lineTo(12, 10); ctx.lineTo(-11, 10); ctx.closePath(); fillStroke();
      ctx.fillStyle = hi; ctx.fillRect(-10, -4, 10, 6); ctx.strokeRect(-10, -4, 10, 6);
    } else if (it.cat === "earrings") {
      ctx.beginPath(); ctx.arc(-6, 3, 5, 0, Math.PI * 2); fillStroke();
      ctx.beginPath(); ctx.arc(6, 3, 5, 0, Math.PI * 2); fillStroke();
      ctx.fillStyle = d; ctx.beginPath(); ctx.arc(-6, -6, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -6, 1.6, 0, Math.PI * 2); ctx.fill();
    } else if (it.cat === "jewelry" || it.cat === "luxury") {
      ctx.beginPath(); ctx.arc(0, 3, 7, 0, Math.PI * 2); fillStroke();
      ctx.fillStyle = hi; ctx.beginPath(); ctx.arc(0, -8, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (it.cat === "underwear") {
      ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(10, -6); ctx.lineTo(8, 0); ctx.lineTo(-8, 0); ctx.closePath(); fillStroke();
      ctx.beginPath(); ctx.rect(-8, 0, 6, 9); fillStroke();
      ctx.beginPath(); ctx.rect(2, 0, 6, 9); fillStroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(-5, -13); ctx.lineTo(5, -13); ctx.lineTo(11, -6); ctx.lineTo(8, -3); ctx.lineTo(8, 11); ctx.lineTo(-8, 11); ctx.lineTo(-8, -3); ctx.closePath(); fillStroke();
      ctx.fillStyle = hi; ctx.beginPath(); ctx.moveTo(-4, -13); ctx.lineTo(0, -8); ctx.lineTo(4, -13); ctx.fill();
    }
    ctx.restore();
  }

  function shadow(ctx, x, y, rx, ry) {
    ctx.fillStyle = "rgba(90,50,40,.16)";
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawPlant(ctx, x, y, s) {
    ctx.fillStyle = "#c98468";
    ctx.beginPath(); ctx.moveTo(x - 6 * s, y); ctx.lineTo(x + 6 * s, y); ctx.lineTo(x + 4 * s, y + 8 * s); ctx.lineTo(x - 4 * s, y + 8 * s); ctx.fill();
    ctx.fillStyle = "#7dbe78";
    ctx.beginPath(); ctx.ellipse(x, y - 6 * s, 8 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#9ad48a";
    ctx.beginPath(); ctx.ellipse(x - 5 * s, y - 4 * s, 5 * s, 4 * s, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 5 * s, y - 5 * s, 5 * s, 4 * s, 0.5, 0, Math.PI * 2); ctx.fill();
  }

  function drawCustomer(ctx, x, y, hue, s) {
    shadow(ctx, x, y + 2 * s, 8 * s, 3.2 * s);
    ctx.fillStyle = `hsl(${hue} 48% 62%)`;
    ctx.beginPath(); ctx.ellipse(x, y - 11 * s, 7 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f6d7c6";
    ctx.beginPath(); ctx.arc(x, y - 24 * s, 6.2 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `hsl(${hue} 35% 32%)`;
    ctx.beginPath(); ctx.arc(x, y - 27 * s, 6.2 * s, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#4a3340";
    ctx.beginPath(); ctx.arc(x - 2 * s, y - 24 * s, 0.8 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 2 * s, y - 24 * s, 0.8 * s, 0, Math.PI * 2); ctx.fill();
  }

  function startDrop(it) {
    drop = { cat: it.cat, hue: it.hue, start: performance.now() };
    sfx("drop");
  }
  function sparkleSpot(it) {
    const p = lastSpot[it.cat];
    if (!p) { burst(0.5, 0.55, it.hue, 16); return; }
    burst(p.x / window.innerWidth, p.y / window.innerHeight, it.hue, 18);
  }
  function dropLift() {
    if (!drop) return 0;
    const t = Math.min(1, (performance.now() - drop.start) / 420);
    return (1 - t) * (1 - t) * 22 * dpr();
  }
  function catOwned(cat) { return state.owned.filter((it) => it.cat === cat); }
  function drawCount(ctx, x, y, n, extra) {
    ctx.fillStyle = "#fff8f2";
    ctx.beginPath(); ctx.arc(x, y, 8 * dpr(), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6a4050";
    ctx.font = `800 ${9 * dpr()}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(extra ? n + "+" : String(n), x, y + 3 * dpr());
  }
  function drawSpot(ctx, ox, oy, tw, th, cat) {
    const spot = SPOTS[cat];
    const items = catOwned(cat);
    const shown = Math.min(items.length, spot.cap);
    const extra = Math.max(0, items.length - spot.cap);
    const base = iso(ox, oy, tw, th, spot.x, spot.y, 0);
    const s = Math.max(dpr(), tw / 34);
    shadow(ctx, base[0], base[1] + 4 * s, 22 * s, 8 * s);
    if (spot.kind === "basket") {
      ctx.fillStyle = "#c99668";
      ctx.beginPath(); ctx.moveTo(base[0] - 18 * s, base[1] - 16 * s); ctx.lineTo(base[0] + 18 * s, base[1] - 16 * s); ctx.lineTo(base[0] + 14 * s, base[1] + 2 * s); ctx.lineTo(base[0] - 14 * s, base[1] + 2 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e0b888";
      ctx.beginPath(); ctx.ellipse(base[0], base[1] - 16 * s, 18 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
    } else if (spot.kind === "closet") {
      box(ctx, ox, oy, tw, th, spot.x - 0.45, spot.y - 0.15, 1.15, 1.85, tw * 1.35, "#efd0a4", "#d0a070", "#bc8c5c");
      for (let sh = 0; sh < 3; sh++) {
        const a = iso(ox, oy, tw, th, spot.x - 0.4, spot.y - 0.05, tw * (0.28 + sh * 0.38));
        const b = iso(ox, oy, tw, th, spot.x - 0.4, spot.y + 1.55, tw * (0.28 + sh * 0.38));
        ctx.strokeStyle = "rgba(120,80,50,.45)"; ctx.lineWidth = 1.4 * s;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
    } else if (spot.kind === "drawer") {
      box(ctx, ox, oy, tw, th, spot.x - 0.5, spot.y - 0.3, 1.3, 0.95, tw * 0.48, "#e4bc8c", "#c89868", "#b88858");
      ctx.fillStyle = "#f3d7b0";
      ctx.fillRect(base[0] - 14 * s, base[1] - 14 * s, 26 * s, 10 * s);
    } else if (spot.kind === "display" || spot.kind === "case") {
      box(ctx, ox, oy, tw, th, spot.x - 0.35, spot.y - 0.22, 0.85, 0.7, tw * 0.34, spot.kind === "case" ? "#f6e2b4" : "#f4e4d6", "#d8b8a0", "#c8a890");
    } else if (spot.kind === "hang") {
      const a = iso(ox, oy, tw, th, spot.x - 0.2, spot.y, tw * 1.2);
      const b = iso(ox, oy, tw, th, spot.x - 0.2, spot.y + 1.45, tw * 1.2);
      ctx.strokeStyle = "#8a6a50"; ctx.lineWidth = 2.4 * s;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    } else if (spot.kind === "cubby") {
      box(ctx, ox, oy, tw, th, spot.x - 0.4, spot.y - 0.2, 1.05, 1.25, tw * 0.82, "#ead4b4", "#c8a880", "#b89870");
    } else {
      box(ctx, ox, oy, tw, th, spot.x - 0.4, spot.y - 0.15, 1.05, 1.5, tw * 0.7, "#e8c89c", "#c8a070", "#b89060");
    }
    for (let i = 0; i < shown; i++) {
      const it = items[i];
      const newest = drop && drop.cat === cat && i === items.length - 1;
      const lift = newest ? dropLift() : 0;
      let p;
      if (spot.kind === "basket") p = [base[0] - 8 * s + (i % 3) * 8 * s, base[1] - 18 * s - Math.floor(i / 3) * 7 * s - lift];
      else if (spot.kind === "closet") p = iso(ox, oy, tw, th, spot.x - 0.05, spot.y + 0.25 + (i % 2) * 0.55, tw * (0.38 + Math.floor(i / 2) * 0.36));
      else if (spot.kind === "shelf") p = iso(ox, oy, tw, th, spot.x, spot.y + 0.2 + (i % 3) * 0.32, tw * (0.42 + Math.floor(i / 3) * 0.28));
      else if (spot.kind === "drawer") p = [base[0] - 8 * s + (i % 3) * 8 * s, base[1] - 12 * s - Math.floor(i / 3) * 6 * s - lift];
      else if (spot.kind === "hang") p = iso(ox, oy, tw, th, spot.x - 0.12, spot.y + 0.18 + i * 0.26, tw * 0.95);
      else if (spot.kind === "cubby") p = iso(ox, oy, tw, th, spot.x, spot.y + (i % 3) * 0.3, tw * (0.28 + Math.floor(i / 3) * 0.3));
      else p = [base[0] - 8 * s + (i % 2) * 12 * s, base[1] - 16 * s - Math.floor(i / 2) * 8 * s - lift];
      if (spot.kind !== "basket" && spot.kind !== "drawer" && spot.kind !== "display" && spot.kind !== "case") p = [p[0], p[1] - lift];
      ctx.fillStyle = `hsl(${it.hue} 58% 62%)`;
      ctx.strokeStyle = `hsl(${it.hue} 40% 38%)`;
      ctx.lineWidth = 1.3 * s;
      if (spot.kind === "hang") {
        ctx.beginPath();
        ctx.moveTo(p[0] - 8 * s, p[1] + 3 * s); ctx.lineTo(p[0] - 4 * s, p[1]); ctx.lineTo(p[0] + 4 * s, p[1]); ctx.lineTo(p[0] + 8 * s, p[1] + 3 * s);
        ctx.lineTo(p[0] + 6 * s, p[1] + 18 * s); ctx.lineTo(p[0] - 6 * s, p[1] + 18 * s); ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (cat === "socks") {
        ctx.beginPath();
        ctx.moveTo(p[0] - 3 * s, p[1] - 7 * s); ctx.lineTo(p[0] + 2 * s, p[1] - 7 * s); ctx.lineTo(p[0] + 2 * s, p[1] - 1 * s);
        ctx.lineTo(p[0] + 7 * s, p[1] + 2 * s); ctx.lineTo(p[0] + 7 * s, p[1] + 5 * s); ctx.lineTo(p[0] - 3 * s, p[1] + 5 * s); ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (cat === "earrings" || cat === "jewelry" || cat === "luxury") {
        ctx.beginPath(); ctx.arc(p[0], p[1], 5.4 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (cat === "shirts") {
        ctx.fillRect(p[0] - 10 * s, p[1] - 5 * s, 20 * s, 10 * s);
        ctx.strokeRect(p[0] - 10 * s, p[1] - 5 * s, 20 * s, 10 * s);
        ctx.fillRect(p[0] - 14 * s, p[1] - 3 * s, 4 * s, 5 * s);
        ctx.fillRect(p[0] + 10 * s, p[1] - 3 * s, 4 * s, 5 * s);
        ctx.fillStyle = `hsl(${it.hue} 42% 40%)`;
        ctx.fillRect(p[0] - 10 * s, p[1] - 5 * s, 20 * s, 2.2 * s);
      } else {
        ctx.fillRect(p[0] - 11 * s, p[1] - 5 * s, 22 * s, 9 * s);
        ctx.strokeRect(p[0] - 11 * s, p[1] - 5 * s, 22 * s, 9 * s);
        ctx.fillStyle = `hsl(${it.hue} 42% 40%)`;
        ctx.fillRect(p[0] - 11 * s, p[1] - 5 * s, 22 * s, 2.2 * s);
      }
    }
    const tagZ = spot.kind === "closet" || spot.kind === "hang" ? tw * 1.45 : tw * 0.95;
    const tag = iso(ox, oy, tw, th, spot.x + 0.45, spot.y + 0.15, tagZ);
    drawCount(ctx, tag[0], tag[1], items.length, extra > 0);
    lastSpot[cat] = {
      x: (base[0] / dpr() - cam.x) * cam.z,
      y: (base[1] / dpr() - cam.y) * cam.z,
    };
  }

  function paintWorld() {
    ensureWorld();
    const ctx = world.getContext("2d");
    const W = world.width, H = world.height;
    const pal = PAL[state.stage] || PAL[1];
    const st = state.stage;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, pal.sky0); g.addColorStop(1, pal.sky1);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    const tiles = 8;
    const tw = Math.max(28, Math.min(W / 13.2, H / 11.4));
    const th = tw * 0.5;
    const wallH = tw * 2.45;
    const thick = tw * 0.3;
    const roomH = tiles * th * 2 + wallH + thick;
    const ox = W * 0.5;
    const oy = Math.max(wallH + 16 * dpr(), (H - roomH) * 0.42 + wallH);

    const fl = iso(ox, oy, tw, th, 0, 0, 0);
    const fr = iso(ox, oy, tw, th, tiles, 0, 0);
    const br = iso(ox, oy, tw, th, tiles, tiles, 0);
    const bl = iso(ox, oy, tw, th, 0, tiles, 0);

    shadow(ctx, ox, br[1] + thick * 1.6, tiles * tw * 0.72, tiles * th * 0.28);

    poly(ctx, [bl, br, [br[0], br[1] + thick], [bl[0], bl[1] + thick]], pal.wood);
    poly(ctx, [fr, br, [br[0], br[1] + thick], [fr[0], fr[1] + thick]], "#c48a58");
    poly(ctx, [fl, bl, [bl[0], bl[1] + thick], [fl[0], fl[1] + thick]], "#d8a070");

    poly(ctx, [
      iso(ox, oy, tw, th, 0, 0, wallH), iso(ox, oy, tw, th, tiles, 0, wallH), fr, fl,
    ], pal.wall);
    poly(ctx, [
      iso(ox, oy, tw, th, 0, 0, wallH), iso(ox, oy, tw, th, 0, tiles, wallH), bl, fl,
    ], pal.wall2);

    ctx.strokeStyle = "rgba(255,255,255,.28)";
    ctx.lineWidth = 2 * dpr();
    ctx.beginPath();
    ctx.moveTo(iso(ox, oy, tw, th, 0, 0, wallH)[0], iso(ox, oy, tw, th, 0, 0, wallH)[1]);
    ctx.lineTo(iso(ox, oy, tw, th, tiles, 0, wallH)[0], iso(ox, oy, tw, th, tiles, 0, wallH)[1]);
    ctx.stroke();

    poly(ctx, [iso(ox, oy, tw, th, 0, 0, tw * 0.22), iso(ox, oy, tw, th, tiles, 0, tw * 0.22), fr, fl], pal.trim);
    poly(ctx, [iso(ox, oy, tw, th, 0, 0, tw * 0.22), iso(ox, oy, tw, th, 0, tiles, tw * 0.22), bl, fl], "#b88870");

    for (let y = 0; y < tiles; y++) {
      for (let x = 0; x < tiles; x++) {
        const p0 = iso(ox, oy, tw, th, x, y, 0);
        const p1 = iso(ox, oy, tw, th, x + 1, y, 0);
        const p2 = iso(ox, oy, tw, th, x + 1, y + 1, 0);
        const p3 = iso(ox, oy, tw, th, x, y + 1, 0);
        poly(ctx, [p0, p1, p2, p3], (x + y) % 2 ? pal.floor : pal.floor2);
      }
    }

    const rugA = iso(ox, oy, tw, th, 1.6, 2.1, 0.4);
    const rugB = iso(ox, oy, tw, th, 5.2, 2.1, 0.4);
    const rugC = iso(ox, oy, tw, th, 5.2, 5.1, 0.4);
    const rugD = iso(ox, oy, tw, th, 1.6, 5.1, 0.4);
    poly(ctx, [rugA, rugB, rugC, rugD], pal.rug);

    const win = iso(ox, oy, tw, th, 1.7, 0.02, wallH * 0.7);
    ctx.fillStyle = st === 1 ? "#d5e6ef" : "#c8ecfb";
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(win[0] - tw * 0.85, win[1] - th * 1.7, tw * 1.7, th * 2.5, 8 * dpr()) : ctx.rect(win[0] - tw * 0.85, win[1] - th * 1.7, tw * 1.7, th * 2.5);
    ctx.fill();
    ctx.strokeStyle = "#fff6ee"; ctx.lineWidth = 4 * dpr(); ctx.stroke();
    ctx.fillStyle = st >= 4 ? "#f4b8c8" : "#f0c8b0";
    ctx.fillRect(win[0] - tw * 0.95, win[1] - th * 1.85, tw * 0.28, th * 2.8);
    ctx.fillRect(win[0] + tw * 0.67, win[1] - th * 1.85, tw * 0.28, th * 2.8);

    if (st === 1) {
      ctx.strokeStyle = "rgba(140,90,80,.45)"; ctx.lineWidth = 1.6 * dpr();
      const crack = iso(ox, oy, tw, th, 4.6, 0.02, wallH * 0.78);
      ctx.beginPath(); ctx.moveTo(crack[0], crack[1]); ctx.lineTo(crack[0] + 8 * dpr(), crack[1] + 16 * dpr()); ctx.lineTo(crack[0] - 4 * dpr(), crack[1] + 28 * dpr()); ctx.stroke();
    }

    const sign = iso(ox, oy, tw, th, 3.55, 0.04, wallH * 0.58);
    ctx.fillStyle = st >= 6 ? "#2f2432" : "#fff7f0";
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(sign[0] - tw * 1.2, sign[1] - 11 * dpr(), tw * 2.4, 20 * dpr(), 8 * dpr()) : ctx.rect(sign[0] - tw * 1.2, sign[1] - 11 * dpr(), tw * 2.4, 20 * dpr());
    ctx.fill();
    ctx.fillStyle = st >= 6 ? "#f3d48a" : "#a14d68";
    ctx.font = `800 ${11 * dpr()}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("LIUU JOO", sign[0], sign[1] + 3 * dpr());

    if (st === 1) {
      const bed = iso(ox, oy, tw, th, 1.5, 4.3, 0);
      shadow(ctx, bed[0], bed[1] + 4 * dpr(), tw * 1.3, th * 0.7);
      box(ctx, ox, oy, tw, th, 0.45, 3.55, 2.3, 1.7, tw * 0.42, "#e8a8b4", "#d48c9a", "#c67c8c");
      box(ctx, ox, oy, tw, th, 0.55, 3.65, 0.7, 0.7, tw * 0.58, "#fff4ee", "#f0ddd4", "#e4ccc2");
      box(ctx, ox, oy, tw, th, 4.7, 5.0, 1.15, 0.95, tw * 0.38, "#e0b888", "#c89868", "#b88858");
      ctx.strokeStyle = "#a87850"; ctx.lineWidth = 1.4 * dpr();
      const bx = iso(ox, oy, tw, th, 5.25, 5.4, tw * 0.38);
      ctx.strokeRect(bx[0] - 8 * dpr(), bx[1] - 6 * dpr(), 16 * dpr(), 10 * dpr());
      const bulb = iso(ox, oy, tw, th, 3.2, 2.4, wallH * 0.92);
      ctx.strokeStyle = "#8a6a50"; ctx.lineWidth = 1.4 * dpr();
      ctx.beginPath(); ctx.moveTo(bulb[0], iso(ox, oy, tw, th, 3.2, 2.4, wallH)[1]); ctx.lineTo(bulb[0], bulb[1]); ctx.stroke();
      ctx.fillStyle = "#ffe08a";
      ctx.beginPath(); ctx.arc(bulb[0], bulb[1] + 4 * dpr(), 5 * dpr(), 0, Math.PI * 2); ctx.fill();
    } else if (st === 2) {
      box(ctx, ox, oy, tw, th, 0.4, 4.5, 2.0, 1.3, tw * 0.5, "#f0d0a0", "#d8b078", "#c89c64");
      poly(ctx, [
        iso(ox, oy, tw, th, 0.2, 4.3, tw * 1.15), iso(ox, oy, tw, th, 2.6, 4.3, tw * 1.15),
        iso(ox, oy, tw, th, 2.6, 5.9, tw * 0.85), iso(ox, oy, tw, th, 0.2, 5.9, tw * 0.85),
      ], "#f0a0a8");
    } else {
      box(ctx, ox, oy, tw, th, 0.4, 4.55, 1.9, 1.2, tw * 0.52, st >= 6 ? "#f4e0b0" : "#f0d2a8", "#d8b488", "#c8a070");
    }

    box(ctx, ox, oy, tw, th, 4.7, 4.55, 1.7, 1.15, tw * 0.5, st >= 6 ? "#f6e2b4" : pal.trim, "#c09070", "#b08060");

    if (st >= 2) {
      const p = iso(ox, oy, tw, th, 0.7, 0.7, 0);
      drawPlant(ctx, p[0], p[1] - 4 * dpr(), dpr());
    }
    if (st >= 3) {
      box(ctx, ox, oy, tw, th, 2.5, 0.4, 1.7, 0.38, tw * 0.95, "#f3d7b0", "#d8b888", "#c8a878");
    }
    if (st >= 4) {
      const m = iso(ox, oy, tw, th, 3.3, 1.1, 0);
      shadow(ctx, m[0], m[1], 8 * dpr(), 3 * dpr());
      ctx.fillStyle = "#f0c8d0";
      ctx.beginPath(); ctx.ellipse(m[0], m[1] - 16 * dpr(), 7 * dpr(), 14 * dpr(), 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f6d7c6";
      ctx.beginPath(); ctx.arc(m[0], m[1] - 32 * dpr(), 5 * dpr(), 0, Math.PI * 2); ctx.fill();
    }
    if (st >= 5) {
      box(ctx, ox, oy, tw, th, 0.45, 2.3, 0.9, 0.9, tw * 0.7, "#e8f4ff", "#c8dce8", "#b8ccd8");
    }
    if (st >= 6) {
      const lamp = iso(ox, oy, tw, th, 3.4, 3.3, tw * 2.35);
      ctx.fillStyle = "rgba(255, 220, 130, .35)";
      ctx.beginPath(); ctx.arc(lamp[0], lamp[1], tw * 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffe7a0";
      ctx.beginPath(); ctx.arc(lamp[0], lamp[1], tw * 0.26, 0, Math.PI * 2); ctx.fill();
    }

    lastSpot = {};
    stage().cats.forEach((cat) => drawSpot(ctx, ox, oy, tw, th, cat));

    const nCust = Math.min(4, 1 + Math.floor(state.owned.length / 4) + Math.floor(st / 3));
    for (let i = 0; i < nCust; i++) {
      const u = (walkT * 0.15 + i * 0.27) % 1;
      const x = 2.4 + Math.sin(u * Math.PI * 2) * 1.5;
      const y = 3.3 + Math.cos(u * Math.PI * 2) * 1.2;
      const p = iso(ox, oy, tw, th, x, y, 0);
      drawCustomer(ctx, p[0], p[1], 18 + i * 38, dpr());
    }
  }

  function renderStore() { worldDirty = true; blitView(); }

  function openChoice() {
    if (!state.pendingBoost && !offer.length) return;
    choiceSeq++;
    choiceOpen = true;
    els.choiceModal.hidden = false;
    els.choiceModal.classList.remove("leaving");
    els.choiceModal.classList.add("popping");
    els.choiceBadge.hidden = true;
    unlockAudio();
    sfx("pop");
    if (state.pendingBoost) renderBoost();
    else renderOffer();
  }
  function closeChoice(celebrate) {
    if (!choiceOpen && els.choiceModal.hidden) {
      els.choiceBadge.hidden = !(state.pendingBoost || offer.length);
      return;
    }
    choiceOpen = false;
    const seq = ++choiceSeq;
    els.choiceModal.classList.remove("popping");
    els.choiceModal.classList.add("leaving");
    if (celebrate) { burst(0.5, 0.48, 42, 22); sfx("buy"); }
    setTimeout(() => {
      if (seq !== choiceSeq) return;
      els.choiceModal.hidden = true;
      els.choiceModal.classList.remove("leaving");
      els.choiceBadge.hidden = !(state.pendingBoost || offer.length);
      els.choiceBadge.textContent = state.pendingBoost ? t("boost") : t("pick");
    }, 200);
  }

  function floatNum(text) {
    const n = document.createElement("div");
    n.className = "float-num";
    n.textContent = text;
    n.style.left = 40 + Math.random() * 20 + "%";
    n.style.top = 42 + Math.random() * 10 + "%";
    els.floats.appendChild(n);
    setTimeout(() => n.remove(), 900);
  }
  function toast(msg) {
    els.toast.hidden = false;
    els.toast.textContent = msg;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { els.toast.hidden = true; }, 2400);
  }

  function resizeFx() {
    fitCanvas(els.fx);
    resetCam();
    worldDirty = true;
    blitView();
  }
  function burst(nx, ny, hue, count) {
    fitCanvas(els.fx);
    const n = count || 16;
    for (let i = 0; i < n; i++) {
      particles.push({
        x: nx * els.fx.width, y: ny * els.fx.height,
        vx: (Math.random() - 0.5) * 6 * dpr(),
        vy: (-2 - Math.random() * 4) * dpr(),
        life: 1, hue: hue + Math.random() * 30,
      });
    }
    if (!fxOn) { fxOn = true; requestAnimationFrame(drawFx); }
  }
  function drawFx() {
    const ctx = els.fx.getContext("2d");
    ctx.clearRect(0, 0, els.fx.width, els.fx.height);
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.12 * dpr(); p.life -= 0.03;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = `hsl(${p.hue} 70% 60%)`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 3 * dpr(), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (particles.length) requestAnimationFrame(drawFx);
    else fxOn = false;
  }

  function unlockAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) {
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      musicGain = audioCtx.createGain();
      sfxGain = audioCtx.createGain();
      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(audioCtx.destination);
      applySettingsLive();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    if (!musicStarted && !state.muted) startMusic();
  }

  function envGain(dest, peak, dur, when) {
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    g.connect(dest);
    return g;
  }
  function osc(type, freq, dest, when, dur) {
    const o = audioCtx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, when);
    o.connect(dest); o.start(when); o.stop(when + dur + 0.03);
    return o;
  }
  function sfx(kind) {
    if (!audioCtx || state.muted) return;
    const t0 = audioCtx.currentTime;
    if (kind === "click") {
      const g = envGain(sfxGain, 0.08, 0.05, t0);
      osc("triangle", 740, g, t0, 0.05);
    } else if (kind === "coin") {
      osc("triangle", 980, envGain(sfxGain, 0.12, 0.09, t0), t0, 0.09);
      osc("sine", 1480, envGain(sfxGain, 0.08, 0.1, t0 + 0.04), t0 + 0.04, 0.1);
    } else if (kind === "buy") {
      osc("sine", 523, envGain(sfxGain, 0.1, 0.12, t0), t0, 0.12);
      osc("triangle", 784, envGain(sfxGain, 0.09, 0.16, t0 + 0.07), t0 + 0.07, 0.16);
    } else if (kind === "cust") {
      osc("sine", 880, envGain(sfxGain, 0.07, 0.18, t0), t0, 0.18);
      osc("sine", 1320, envGain(sfxGain, 0.04, 0.22, t0 + 0.05), t0 + 0.05, 0.22);
    } else if (kind === "deny") {
      osc("square", 160, envGain(sfxGain, 0.05, 0.12, t0), t0, 0.12);
    } else if (kind === "pop") {
      osc("sine", 620, envGain(sfxGain, 0.08, 0.1, t0), t0, 0.1);
      osc("triangle", 930, envGain(sfxGain, 0.07, 0.14, t0 + 0.05), t0 + 0.05, 0.14);
    } else if (kind === "drop") {
      osc("triangle", 240, envGain(sfxGain, 0.08, 0.08, t0), t0, 0.08);
      osc("sine", 880, envGain(sfxGain, 0.06, 0.12, t0 + 0.05), t0 + 0.05, 0.12);
      osc("sine", 1320, envGain(sfxGain, 0.04, 0.1, t0 + 0.1), t0 + 0.1, 0.1);
    } else if (kind === "prestige") {
      [523, 659, 784, 1046, 1318].forEach((f, i) => {
        osc("triangle", f, envGain(sfxGain, 0.1, 0.28, t0 + i * 0.11), t0 + i * 0.11, 0.28);
      });
    }
  }

  function startMusic() {
    if (musicStarted || !audioCtx) return;
    musicStarted = true;
    const chords = [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ];
    const melody = [392, 440, 392, 349.23, 329.63, 349.23, 392, 440, 523.25, 440, 392, 349.23, 329.63, 293.66, 329.63, 392];
    const tick = () => {
      if (!audioCtx) return;
      if (!state.muted && settings.music > 0) {
        const t0 = audioCtx.currentTime;
        const bar = Math.floor(musicStep / 4) % chords.length;
        if (musicStep % 4 === 0) {
          chords[bar].forEach((f) => osc("sine", f, envGain(musicGain, 0.18, 1.7, t0), t0, 1.7));
          osc("triangle", chords[bar][0] / 2, envGain(musicGain, 0.16, 1.5, t0), t0, 1.5);
        }
        const mf = melody[musicStep % melody.length];
        osc("sine", mf, envGain(musicGain, 0.09, 0.38, t0), t0, 0.38);
      }
      musicStep++;
      musicTimer = setTimeout(tick, 420);
    };
    tick();
  }

  function openSettings() {
    unlockAudio();
    sfx("click");
    els.settingsModal.hidden = false;
    ui();
  }
  async function sha256Hex(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function stripAdminFragment() {
    if (!location.hash) return;
    history.replaceState(null, "", location.pathname + location.search);
  }
  async function resolveAdmin() {
    const raw = location.hash || "";
    const match = raw.match(/^#admin=([^&]+)$/);
    if (match) {
      let token = match[1];
      try { token = decodeURIComponent(token); } catch {}
      stripAdminFragment();
      try {
        if (crypto.subtle && (await sha256Hex(token)) === ADMIN_HASH) {
          adminOn = true;
          try { localStorage.setItem(ADMIN_STORE, "1"); } catch {}
          return;
        }
      } catch {}
      adminOn = false;
      try { localStorage.removeItem(ADMIN_STORE); } catch {}
      return;
    }
    try { adminOn = localStorage.getItem(ADMIN_STORE) === "1"; } catch { adminOn = false; }
  }
  function disableAdmin() {
    adminOn = false;
    try { localStorage.removeItem(ADMIN_STORE); } catch {}
    els.adminModal.hidden = true;
  }
  function openAdmin() {
    if (!adminOn) return;
    els.adminModal.hidden = false;
    const jumpLabel = t("jump") + " " + (state.stage % 7 + 1);
    els.adminGrid.innerHTML = "";
    const acts = [
      [t("add100"), () => { state.money += 100; }],
      [t("add1k"), () => { state.money += 1000; }],
      [t("add10k"), () => { state.money += 10000; }],
      [t("spd1"), () => { state.speed = 1; }],
      [t("spd3"), () => { state.speed = 3; }],
      [t("spd10"), () => { state.speed = 10; }],
      [jumpLabel, () => { state.stage = state.stage % 7 + 1; state.owned = []; state.money += stage().grant; state.stageBoost = defaultBoost(); offer = []; closeChoice(false); renderStore(); startStageChoice(); }],
      [t("fillNow"), () => {
        while (state.owned.length < stage().fill) {
          state.owned.push(makeItem(stage().cats[state.owned.length % stage().cats.length], state.owned.length, state.stage, state.owned.length));
        }
        renderStore();
        ui();
      }],
      [t("reset"), () => { localStorage.removeItem(SAVE); state = fresh(); offer = []; closeChoice(false); renderStore(); startStageChoice(); }],
      [t("adminOff"), () => { disableAdmin(); }],
    ];
    acts.forEach(([label, fn]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", () => { fn(); save(); ui(); sfx("coin"); });
      els.adminGrid.appendChild(b);
    });
  }

  function loop(ts) {
    const dt = Math.min(0.25, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!document.hidden) {
      acc += dt * (state.speed || 1);
      roomAcc += dt;
      walkT += dt;
      while (acc >= TICK_MS / 1000) {
        const step = TICK_MS / 1000;
        const gain = income() * step;
        state.money += gain; state.runEarn += gain; state.lifeEarn += gain;
        acc -= step; saveAcc += step;
      }
      if (saveAcc > 2) { save(); saveAcc = 0; }
      if (drop && performance.now() - drop.start < 520) worldDirty = true;
      else if (drop) drop = null;
      if (roomAcc > 0.08) { worldDirty = true; roomAcc = 0; }
      blitView();
      els.money.textContent = fmt(state.money);
      els.income.textContent = fmt(income()) + "/s";
      if (!state.pendingBoost && offer.length) [...els.cards.children].forEach((btn, i) => { if (offer[i]) btn.disabled = state.money < offer[i].cost; });
      if (Math.random() < 0.008 * (state.speed || 1) && state.owned.length) sfx("cust");
    }
    requestAnimationFrame(loop);
  }

  function bindPan() {
    const el = els.room;
    el.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false };
    });
    el.addEventListener("pointermove", (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 7) drag.moved = true;
      if (!drag.moved) return;
      el.classList.add("dragging");
      cam.x = drag.cx - dx / cam.z;
      cam.y = drag.cy - dy / cam.z;
      clampCam();
      blitView();
    });
    const endDrag = (e) => {
      if (!drag || (e && drag.id !== e.pointerId)) return;
      el.classList.remove("dragging");
      drag = null;
    };
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
    el.addEventListener("wheel", (e) => {
      e.preventDefault();
      const prev = cam.z;
      cam.z *= e.deltaY < 0 ? 1.08 : 0.92;
      const mx = e.clientX, my = e.clientY;
      cam.x += mx / prev - mx / cam.z;
      cam.y += my / prev - my / cam.z;
      clampCam();
      blitView();
    }, { passive: false });
    el.addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) {
        const a = e.touches[0], b = e.touches[1];
        pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: cam.z };
      }
    }, { passive: true });
    el.addEventListener("touchmove", (e) => {
      if (e.touches.length === 2 && pinch) {
        const a = e.touches[0], b = e.touches[1];
        const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        cam.z = pinch.z * (d / pinch.d);
        clampCam();
        blitView();
      }
    }, { passive: true });
    el.addEventListener("touchend", () => { if (!eventTouches()) pinch = null; });
  }
  function eventTouches() { return false; }

  function bind() {
    els.mute.addEventListener("click", () => {
      unlockAudio();
      state.muted = !state.muted;
      applySettingsLive();
      if (!state.muted) startMusic();
      sfx("click");
      save(); ui();
    });
    els.settingsBtn.addEventListener("click", openSettings);
    els.choiceClose.addEventListener("click", () => { sfx("click"); closeChoice(false); });
    els.choiceModal.addEventListener("click", (e) => { if (e.target === els.choiceModal) closeChoice(false); });
    els.choiceBadge.addEventListener("click", () => { if (state.pendingBoost) startStageChoice(); else openChoice(); });
    bindPan();
    els.settingsClose.addEventListener("click", () => { sfx("click"); els.settingsModal.hidden = true; });
    els.settingsModal.addEventListener("click", (e) => { if (e.target === els.settingsModal) els.settingsModal.hidden = true; });
    const onSlide = () => {
      settings.music = +els.musicVol.value;
      settings.sfx = +els.sfxVol.value;
      settings.bright = +els.brightVol.value;
      applySettingsLive();
      saveSettings();
    };
    els.musicVol.addEventListener("input", onSlide);
    els.sfxVol.addEventListener("input", onSlide);
    els.brightVol.addEventListener("input", onSlide);
    els.adminClose.addEventListener("click", () => { els.adminModal.hidden = true; });
    els.adminModal.addEventListener("click", (e) => { if (e.target === els.adminModal) els.adminModal.hidden = true; });
    els.sellBtn.addEventListener("click", sellStore);
    els.celeOk.addEventListener("click", () => { sfx("click"); els.cele.hidden = true; startStageChoice(); });
    els.tapSell.addEventListener("click", tapSale);
    els.brand.addEventListener("click", () => {
      if (!adminOn) return;
      brandTaps++;
      clearTimeout(brandTimer);
      brandTimer = setTimeout(() => { brandTaps = 0; }, 800);
      if (brandTaps >= 5) { brandTaps = 0; openAdmin(); }
    });
    let stagePress = 0;
    els.stage.addEventListener("pointerdown", () => { stagePress = Date.now(); });
    els.stage.addEventListener("pointerup", () => { if (adminOn && Date.now() - stagePress > 900) openAdmin(); });
    window.addEventListener("keydown", (e) => {
      if (!adminOn) return;
      if (e.key === "`" || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a")) openAdmin();
    });
    window.addEventListener("pointerdown", unlockAudio, { once: true });
    window.addEventListener("resize", resizeFx);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) save();
      else { lastTs = performance.now(); applyOffline(); ui(); }
    });
    window.addEventListener("pagehide", save);
  }

  async function boot() {
    await resolveAdmin();
    applySettingsLive();
    applyOffline();
    if (!state.owned.length && state.money < 1) state.money = stage().grant;
    bind();
    els.boot.hidden = true;
    els.app.hidden = false;
    resetCam();
    if (state.pendingBoost) startStageChoice();
    else rollOffer();
    ui();
    resizeFx();
    requestAnimationFrame(loop);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
