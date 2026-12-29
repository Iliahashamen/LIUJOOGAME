(() => {
  const SAVE = "liuuj-oo-save-v1";
  const SETTINGS = "liuuj-oo-settings-v1";
  const ADMIN_STORE = "liuuj-oo-admin-v1";
  const ADMIN_HASH = "397c527b61e10df5ab2ae88bcc3df758bbe3fe94d07341f39c73d0185eda5a77";
  const TICK_MS = 100;

  const TXT = {
    posted: "Posted! 📸", resting: "Mascot is resting",
    sold: "Store sold!",
    soldBody: "You earned prestige stars. The next location is ready.",
    prestigeLoop: "New empire",
    prestigeLoopBody: "The store sold again. Your bonus stays and luxury grows.",
    mute: "Mute", unmute: "Sound", admin: "Testing tools",
    add100: "+$100", add1k: "+$1,000", add10k: "+$10,000",
    spd1: "Speed ×1", spd3: "Speed ×3", spd10: "Speed ×10",
    jump: "Jump stage", reset: "Reset save", fillNow: "Fill stage", adminOff: "Turn admin off",
    spawnInf: "Spawn influencer", album: "Album", viral: "Viral",
    walkedIn: "An influencer just walked in! ⭐", left: "They left...",
    postedVideo: "posted a video of LIUU JOO!", followers: "followers",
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
    hats: { name: "Hats", value: 0.34, hue: 24 },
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
    hats: { x: 5.55, y: 0.72, cap: 4, kind: "shelf" },
  };

  const STAGES = [
    { id: 1, name: "Broken bedroom", cats: ["socks", "shirts"], fill: 8, grant: 12, base: 0.22 },
    { id: 2, name: "Corner stall", cats: ["socks", "shirts", "jeans"], fill: 9, grant: 24, base: 0.34 },
    { id: 3, name: "Neighborhood shop", cats: ["socks", "shirts", "jeans", "underwear"], fill: 10, grant: 48, base: 0.5 },
    { id: 4, name: "Charm counter", cats: ["socks", "shirts", "jeans", "underwear", "earrings"], fill: 11, grant: 80, base: 0.72 },
    { id: 5, name: "Street boutique", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry"], fill: 12, grant: 130, base: 1.0 },
    { id: 6, name: "Atelier", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets"], fill: 13, grant: 210, base: 1.35 },
    { id: 7, name: "Mall store", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses"], fill: 14, grant: 340, base: 1.8 },
    { id: 8, name: "Mall promenade", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags"], fill: 15, grant: 520, base: 2.3 },
    { id: 9, name: "Flagship store", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags", "shoes"], fill: 16, grant: 780, base: 2.9 },
    { id: 10, name: "Coat gallery", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags", "shoes", "coats"], fill: 17, grant: 1100, base: 3.6 },
    { id: 11, name: "Couture loft", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags", "shoes", "coats", "hats"], fill: 18, grant: 1500, base: 4.4 },
    { id: 12, name: "Luxury empire", cats: Object.keys(CATS), fill: 20, grant: 2100, base: 5.4 },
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
    { sky0: "#f4f0ff", sky1: "#f6e4d4", wall: "#f7f0ea", wall2: "#eadcd0", floor: "#f0e0c8", floor2: "#e0ccb0", trim: "#c8a878", wood: "#dcc098", rug: "#d8c8f0" },
    { sky0: "#eef8ff", sky1: "#f8ead8", wall: "#f8f2ea", wall2: "#eadfd2", floor: "#f2e6d0", floor2: "#e2d0b4", trim: "#c8b090", wood: "#e0c8a0", rug: "#c8e4f4" },
    { sky0: "#fff6ea", sky1: "#f4e0c0", wall: "#fff4e4", wall2: "#f0e0c4", floor: "#f4e4c0", floor2: "#e6d0a4", trim: "#d4b46a", wood: "#e8cc90", rug: "#f0d8a0" },
    { sky0: "#fff8f0", sky1: "#f6e6c8", wall: "#fff8ee", wall2: "#f2e4c8", floor: "#f6e8c4", floor2: "#ead4a4", trim: "#d8b868", wood: "#ecd090", rug: "#f4dc98" },
    { sky0: "#fffaf2", sky1: "#f8ead0", wall: "#fffaf4", wall2: "#f4e8d0", floor: "#f8ecc8", floor2: "#ecd8a8", trim: "#dcc070", wood: "#f0d898", rug: "#f8e0a0" },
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
      { id: "shout", title: "Influencer shout-out", flavor: "One cute post, more footsteps.", kind: "customers", customers: 1.18, catReward: 1.2, icon: "📣" },
      { id: "window", title: "Window display", flavor: "The street can see the new looks.", kind: "flat", flat: 0.55, catCd: 0.9, icon: "🪟" },
    ],
    4: [
      { id: "grant", title: "Boutique grant", flavor: "A tidy check for nicer hangers.", kind: "cash", cash: 220, catReward: 1.15, icon: "✉️" },
      { id: "stylist", title: "Stylist retainer", flavor: "Every category sells a bit better.", kind: "incomeMult", incomeMult: 1.14, catCd: 0.85, icon: "✨" },
    ],
    5: [
      { id: "promo", title: "Mall promo budget", flavor: "Balloons today, rent tomorrow.", kind: "cash", cash: 480, catReward: 1.2, icon: "🎈" },
      { id: "traffic", title: "Foot-traffic deal", flavor: "The mall sends shoppers your way.", kind: "customers", customers: 1.2, catCd: 0.82, icon: "🛍️" },
    ],
    6: [
      { id: "investor", title: "Investor check", flavor: "They liked the window lights.", kind: "cash", cash: 1100, catReward: 1.25, icon: "💼" },
      { id: "brand", title: "Brand partnership", flavor: "Your prices can stand a little taller.", kind: "price", price: 1.16, catCd: 0.78, icon: "🏷️" },
    ],
    7: [
      { id: "gala", title: "Gala night fund", flavor: "One sparkling evening of sales.", kind: "cash", cash: 700, catReward: 1.22, icon: "🥂" },
      { id: "atelier", title: "Couture atelier", flavor: "The whole store earns like luxury.", kind: "incomeMult", incomeMult: 1.16, catCd: 0.8, catReward: 1.15, icon: "👑" },
    ],
    8: [
      { id: "weekend", title: "Weekend market cash", flavor: "A busy Saturday in a paper cup.", kind: "cash", cash: 980, catReward: 1.24, icon: "🧺" },
      { id: "playlist", title: "Store playlist deal", flavor: "The right song keeps shoppers longer.", kind: "customers", customers: 1.18, catCd: 0.8, icon: "🎧" },
    ],
    9: [
      { id: "flagship", title: "Flagship opening gift", flavor: "Ribbon, cake, and a tidy check.", kind: "cash", cash: 1400, catReward: 1.26, icon: "🎀" },
      { id: "windows", title: "Night window lights", flavor: "The street stops to look in.", kind: "flat", flat: 1.4, catCd: 0.76, icon: "💡" },
    ],
    10: [
      { id: "collector", title: "Collector deposit", flavor: "They paid ahead for the new coats.", kind: "cash", cash: 1900, catReward: 1.28, icon: "🧥" },
      { id: "tailor", title: "Master tailor", flavor: "Every price tag stands a little taller.", kind: "price", price: 1.16, catCd: 0.74, icon: "✂️" },
    ],
    11: [
      { id: "loft", title: "Loft sponsor", flavor: "A quiet check for a louder room.", kind: "cash", cash: 2500, catReward: 1.3, icon: "🏙️" },
      { id: "editor", title: "Magazine editor", flavor: "The whole loft sells like a cover story.", kind: "incomeMult", incomeMult: 1.18, catCd: 0.72, catReward: 1.18, icon: "📰" },
    ],
    12: [
      { id: "empire", title: "Empire reserve", flavor: "One last velvet envelope.", kind: "cash", cash: 3400, catReward: 1.35, icon: "💎" },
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

  const INFLUENCERS = [
    { id: 1, handle: "@tinyhanger", walk: true, special: true, frames: { Idle: 6, Walk: 6, Special: 6 } },
    { id: 2, handle: "@stallstar", walk: true, special: true, frames: { Idle: 4, Walk: 6, Special: 4 } },
    { id: 3, handle: "@blockpartyfit", walk: true, special: true, frames: { Idle: 4, Walk: 6, Special: 6 } },
    { id: 4, handle: "@hoopdreams", walk: true, special: true, frames: { Idle: 4, Walk: 6, Special: 4 } },
    { id: 5, handle: "@goldenhour", walk: true, special: false, frames: { Idle: 4, Walk: 6 } },
    { id: 6, handle: "@denimdiary", walk: true, special: true, frames: { Idle: 4, Walk: 6, Special: 6 } },
    { id: 7, handle: "@mallmuse", walk: false, special: true, frames: { Idle: 4, Special: 6 } },
    { id: 8, handle: "@totebae", walk: false, special: true, frames: { Idle: 4, Special: 4 } },
    { id: 9, handle: "@solemate", walk: true, special: false, frames: { Idle: 4, Walk: 6 } },
    { id: 10, handle: "@cozycoat", walk: true, special: true, frames: { Idle: 4, Walk: 4, Special: 6 } },
    { id: 11, handle: "@hatsoff", walk: true, special: false, frames: { Idle: 4, Walk: 6 } },
    { id: 12, handle: "@liuujroyal", walk: true, special: false, frames: { Idle: 4, Walk: 6 } },
  ];

  const BOOSTS = ["flat", "cat", "customers", "price", "combo", "offline"];
  const $ = (id) => document.getElementById(id);
  const els = {
    boot: $("boot"), app: $("app"), money: $("moneyVal"), income: $("incomeVal"),
    stage: $("stageName"), starsLbl: $("starsLbl"), fillBar: $("fillBar"),
    cards: $("cards"), sellBtn: $("sellBtn"), tapSell: $("tapSell"), offerTitle: $("offerTitle"),
    room: $("room"), floats: $("floats"), fx: $("fx"),
    mute: $("muteBtn"), settingsBtn: $("settingsBtn"), cat: $("cat"), flash: $("flash"),
    albumBtn: $("albumBtn"), albumModal: $("albumModal"), albumGrid: $("albumGrid"), albumClose: $("albumClose"),
    viralBadge: $("viralBadge"), postModal: $("postModal"), postBody: $("postBody"), postOk: $("postOk"),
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
  let roomView = { ox: 800, oy: 280, tw: 80, th: 40 };
  let catImgs = null;
  let catReady = false;
  let mascot = { x: 3.5, y: 3.7, tx: 3.5, ty: 3.7, mode: "idle", wait: 1.6, face: 1, frame: 0, anim: 0, pose: 0 };
  let infImgs = {};
  let albumImgs = {};
  let visit = null;
  let infMinute = 0;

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
      catBonus: 0, catCdLeft: 0, catShoots: 0,
      followers: 0, infBonus: 0, infMet: 0, infAllBonus: 0,
      viralLeft: 0, infPlayMs: 0, infWaitMs: 0, infPityMs: 0,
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
      if (out.stage > 12) out.stage = 12;
      return out;
    } catch { return null; }
  }
  function save() {
    state.last = Date.now();
    try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch {}
  }

  function defaultBoost() { return { incomeMult: 1, discount: 0, customers: 1, price: 1, flat: 0, catCd: 1, catReward: 1 }; }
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
    return (incomeOf(owned, state.stage, state.stars) + (b.flat || 0) + (state.catBonus || 0) + (state.infBonus || 0) + (state.infAllBonus || 0)) * (b.incomeMult || 1) * (b.customers || 1) * (b.price || 1);
  }
  function income() {
    const n = incomeNow(state.owned);
    return state.viralLeft > 0 ? n * 2 : n;
  }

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
      if (b.catCd) next.catCd = b.catCd;
      if (b.catReward) next.catReward = b.catReward;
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
    tickCatCd(elapsed);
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
    const loop = state.stage === 12;
    state.stage = Math.min(12, state.stage + 1);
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
    visit = null;
    loadStageInfluencer();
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
    if (it.cat === "hats") return `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="40" rx="20" ry="6" fill="${c}" stroke="${d}" stroke-width="2"/><path d="M18 38c2-16 26-16 28 0" fill="${c}" stroke="${d}" stroke-width="2"/><path d="M22 28h20" stroke="${hi}" stroke-width="3"/></svg>`;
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
    } else if (it.cat === "hats") {
      ctx.beginPath(); ctx.ellipse(0, 6, 12, 3.4, 0, 0, Math.PI * 2); fillStroke();
      ctx.beginPath(); ctx.ellipse(0, 1, 8, 7, 0, Math.PI, 0); fillStroke();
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
        drawFoldedShirt(ctx, p[0], p[1], it, s);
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

  function drawFoldedShirt(ctx, x, y, it, s) {
    const k = s * 1.35;
    const c = `hsl(${it.hue} 58% 64%)`;
    const d = `hsl(${it.hue} 40% 38%)`;
    const hi = `hsl(${it.hue} 70% 82%)`;
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = 1.5 * s;
    ctx.fillStyle = c;
    ctx.strokeStyle = d;
    ctx.beginPath();
    ctx.moveTo(x - 7 * k, y - 7 * k);
    ctx.lineTo(x - 3.2 * k, y - 7 * k);
    ctx.lineTo(x - 2.2 * k, y - 4.6 * k);
    ctx.lineTo(x + 2.2 * k, y - 4.6 * k);
    ctx.lineTo(x + 3.2 * k, y - 7 * k);
    ctx.lineTo(x + 7 * k, y - 7 * k);
    ctx.lineTo(x + 9.2 * k, y - 3.4 * k);
    ctx.lineTo(x + 6.4 * k, y - 2.2 * k);
    ctx.lineTo(x + 6.4 * k, y + 6.2 * k);
    ctx.lineTo(x - 6.4 * k, y + 6.2 * k);
    ctx.lineTo(x - 6.4 * k, y - 2.2 * k);
    ctx.lineTo(x - 9.2 * k, y - 3.4 * k);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.moveTo(x - 2.4 * k, y - 6.6 * k);
    ctx.lineTo(x, y - 3.6 * k);
    ctx.lineTo(x + 2.4 * k, y - 6.6 * k);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 5.4 * k, y + 1.6 * k);
    ctx.lineTo(x + 5.4 * k, y + 1.6 * k);
    ctx.stroke();
    ctx.restore();
  }

  function wallPanel(ctx, ox, oy, tw, th, wall, a0, a1, z0, z1, fill) {
    const pts = wall === "back"
      ? [iso(ox, oy, tw, th, a0, 0.03, z1), iso(ox, oy, tw, th, a1, 0.03, z1), iso(ox, oy, tw, th, a1, 0.03, z0), iso(ox, oy, tw, th, a0, 0.03, z0)]
      : [iso(ox, oy, tw, th, 0.03, a0, z1), iso(ox, oy, tw, th, 0.03, a1, z1), iso(ox, oy, tw, th, 0.03, a1, z0), iso(ox, oy, tw, th, 0.03, a0, z0)];
    poly(ctx, pts, fill);
  }

  function drawChair(ctx, ox, oy, tw, th, x, y) {
    box(ctx, ox, oy, tw, th, x, y, 0.52, 0.48, tw * 0.26, "#d7a06e", "#c08a58", "#b07a4c");
    box(ctx, ox, oy, tw, th, x, y, 0.12, 0.48, tw * 0.58, "#c99668", "#b08050", "#a07048");
  }

  function drawRoomDecor(ctx, ox, oy, tw, th, wallH, pal, st) {
    wallPanel(ctx, ox, oy, tw, th, "left", 2.4, 3.5, wallH * 0.42, wallH * 0.78, st >= 4 ? "#f4c8d4" : "#f0d0b8");
    wallPanel(ctx, ox, oy, tw, th, "left", 2.55, 3.35, wallH * 0.48, wallH * 0.72, st >= 6 ? "#f6e2b4" : "#fff4ea");
    wallPanel(ctx, ox, oy, tw, th, "back", 5.7, 6.7, wallH * 0.46, wallH * 0.74, "#f7e0c8");
    const clock = iso(ox, oy, tw, th, 6.2, 0.04, wallH * 0.6);
    ctx.fillStyle = "#fff8f0";
    ctx.beginPath(); ctx.arc(clock[0], clock[1], 7 * dpr(), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a6a50"; ctx.lineWidth = 1.4 * dpr(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(clock[0], clock[1]); ctx.lineTo(clock[0], clock[1] - 4 * dpr()); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(clock[0], clock[1]); ctx.lineTo(clock[0] + 3 * dpr(), clock[1] + 1 * dpr()); ctx.stroke();

    if (st === 1) {
      box(ctx, ox, oy, tw, th, 2.35, 0.35, 1.35, 0.7, tw * 0.42, "#e0b888", "#c89868", "#b88858");
      drawChair(ctx, ox, oy, tw, th, 2.7, 1.15);
      box(ctx, ox, oy, tw, th, 2.5, 0.42, 0.28, 0.22, tw * 0.5, "#f0a8b8", "#d48898", "#c47888");
      box(ctx, ox, oy, tw, th, 2.85, 0.42, 0.28, 0.22, tw * 0.54, "#8eb8d8", "#6a98b8", "#5a88a8");
      const deskPlant = iso(ox, oy, tw, th, 3.4, 0.55, tw * 0.42);
      drawPlant(ctx, deskPlant[0], deskPlant[1] - 2 * dpr(), dpr() * 0.85);
      box(ctx, ox, oy, tw, th, 0.35, 3.35, 0.55, 0.5, tw * 0.38, "#e4bc8c", "#c89868", "#b88858");
      const lamp = iso(ox, oy, tw, th, 0.62, 3.55, tw * 0.38);
      ctx.fillStyle = "#ffe08a";
      ctx.beginPath(); ctx.arc(lamp[0], lamp[1] - 8 * dpr(), 5 * dpr(), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c99668";
      ctx.fillRect(lamp[0] - 1.4 * dpr(), lamp[1] - 8 * dpr(), 2.8 * dpr(), 10 * dpr());
      const bed = iso(ox, oy, tw, th, 1.5, 4.3, 0);
      shadow(ctx, bed[0], bed[1] + 4 * dpr(), tw * 1.3, th * 0.7);
      box(ctx, ox, oy, tw, th, 0.45, 3.55, 2.3, 1.7, tw * 0.42, "#e8a8b4", "#d48c9a", "#c67c8c");
      box(ctx, ox, oy, tw, th, 0.55, 3.65, 0.7, 0.7, tw * 0.58, "#fff4ee", "#f0ddd4", "#e4ccc2");
      box(ctx, ox, oy, tw, th, 1.3, 3.7, 0.55, 0.55, tw * 0.56, "#f7e6dc", "#ead4c8", "#dcc4b8");
      box(ctx, ox, oy, tw, th, 0.55, 4.35, 2.05, 0.8, tw * 0.5, "#f0b8c4", "#d898a6", "#c88896");
      const bear = iso(ox, oy, tw, th, 2.35, 4.55, tw * 0.5);
      ctx.fillStyle = "#c99668";
      ctx.beginPath(); ctx.arc(bear[0], bear[1] - 6 * dpr(), 5 * dpr(), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bear[0] - 4 * dpr(), bear[1] - 10 * dpr(), 2.2 * dpr(), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bear[0] + 4 * dpr(), bear[1] - 10 * dpr(), 2.2 * dpr(), 0, Math.PI * 2); ctx.fill();
      box(ctx, ox, oy, tw, th, 6.35, 5.55, 0.85, 0.7, tw * 0.34, "#d8b080", "#c09868", "#b08858");
      box(ctx, ox, oy, tw, th, 6.55, 4.85, 0.7, 0.55, tw * 0.28, "#e8c898", "#d0b078", "#c0a068");
      const pile = iso(ox, oy, tw, th, 2.55, 6.15, 0);
      ctx.fillStyle = "#d8a0b0";
      ctx.beginPath(); ctx.ellipse(pile[0], pile[1] - 4 * dpr(), 12 * dpr(), 6 * dpr(), 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8eb8d8";
      ctx.beginPath(); ctx.ellipse(pile[0] + 6 * dpr(), pile[1] - 7 * dpr(), 9 * dpr(), 5 * dpr(), 0.3, 0, Math.PI * 2); ctx.fill();
      const floorPlant = iso(ox, oy, tw, th, 6.7, 0.85, 0);
      drawPlant(ctx, floorPlant[0], floorPlant[1] - 4 * dpr(), dpr());
      const plant2 = iso(ox, oy, tw, th, 0.7, 6.6, 0);
      drawPlant(ctx, plant2[0], plant2[1] - 4 * dpr(), dpr() * 0.9);
      box(ctx, ox, oy, tw, th, 6.15, 0.45, 0.7, 0.55, tw * 0.3, "#e8c898", "#d0b078", "#c0a068");
      box(ctx, ox, oy, tw, th, 5.55, 6.35, 0.9, 0.7, tw * 0.26, "#f0c8b0", "#d8a888", "#c89878");
      const yarn = iso(ox, oy, tw, th, 2.2, 6.7, 0);
      ctx.fillStyle = "#e8a0b0";
      ctx.beginPath(); ctx.arc(yarn[0], yarn[1] - 5 * dpr(), 6 * dpr(), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8eb8d8";
      ctx.beginPath(); ctx.arc(yarn[0] + 10 * dpr(), yarn[1] - 3 * dpr(), 5 * dpr(), 0, Math.PI * 2); ctx.fill();
      box(ctx, ox, oy, tw, th, 0.4, 1.55, 0.85, 0.28, tw * 0.72, "#f3d7b0", "#d8b888", "#c8a878");
      box(ctx, ox, oy, tw, th, 0.5, 1.58, 0.22, 0.18, tw * 0.86, "#f0a8b8", "#d48898", "#c47888");
      box(ctx, ox, oy, tw, th, 0.78, 1.58, 0.22, 0.18, tw * 0.9, "#8eb8d8", "#6a98b8", "#5a88a8");
      const bulb = iso(ox, oy, tw, th, 3.2, 2.4, wallH * 0.92);
      ctx.strokeStyle = "#8a6a50"; ctx.lineWidth = 1.4 * dpr();
      ctx.beginPath(); ctx.moveTo(bulb[0], iso(ox, oy, tw, th, 3.2, 2.4, wallH)[1]); ctx.lineTo(bulb[0], bulb[1]); ctx.stroke();
      ctx.fillStyle = "#ffe08a";
      ctx.beginPath(); ctx.arc(bulb[0], bulb[1] + 4 * dpr(), 5 * dpr(), 0, Math.PI * 2); ctx.fill();
    } else {
      box(ctx, ox, oy, tw, th, 0.35, 4.55, 2.05, 1.25, tw * 0.5, st >= 6 ? "#f4e0b0" : "#f0d2a8", "#d8b488", "#c8a070");
      if (st === 2) {
        poly(ctx, [
          iso(ox, oy, tw, th, 0.2, 4.3, tw * 1.15), iso(ox, oy, tw, th, 2.6, 4.3, tw * 1.15),
          iso(ox, oy, tw, th, 2.6, 5.9, tw * 0.85), iso(ox, oy, tw, th, 0.2, 5.9, tw * 0.85),
        ], "#f0a0a8");
        box(ctx, ox, oy, tw, th, 6.3, 5.4, 0.8, 0.65, tw * 0.32, "#e0b888", "#c89868", "#b88858");
      }
      box(ctx, ox, oy, tw, th, 2.4, 0.35, 1.5, 0.55, tw * 0.4, "#e8c89c", "#d0a878", "#c09868");
      drawChair(ctx, ox, oy, tw, th, 2.75, 1.05);
      const p1 = iso(ox, oy, tw, th, 0.7, 0.7, 0);
      drawPlant(ctx, p1[0], p1[1] - 4 * dpr(), dpr());
      const p2 = iso(ox, oy, tw, th, 6.7, 0.8, 0);
      drawPlant(ctx, p2[0], p2[1] - 4 * dpr(), dpr() * 1.05);
      const p3 = iso(ox, oy, tw, th, 0.75, 6.55, 0);
      drawPlant(ctx, p3[0], p3[1] - 4 * dpr(), dpr());
      box(ctx, ox, oy, tw, th, 6.2, 6.2, 0.85, 0.65, tw * 0.3, "#e8c898", "#d0b078", "#c0a068");
      box(ctx, ox, oy, tw, th, 5.5, 0.4, 0.7, 0.5, tw * 0.28, "#f0d0b0", "#d8b088", "#c8a078");
    }

    box(ctx, ox, oy, tw, th, 4.7, 4.55, 1.7, 1.15, tw * 0.5, st >= 6 ? "#f6e2b4" : pal.trim, "#c09070", "#b08060");
    box(ctx, ox, oy, tw, th, 4.95, 4.7, 0.35, 0.28, tw * 0.62, "#f0a8b8", "#d48898", "#c47888");
    box(ctx, ox, oy, tw, th, 5.4, 4.7, 0.35, 0.28, tw * 0.66, "#8eb8d8", "#6a98b8", "#5a88a8");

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
      box(ctx, ox, oy, tw, th, 6.25, 5.35, 0.85, 0.7, tw * 0.36, "#f4d0dc", "#e0b0c0", "#d0a0b0");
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
    if (st >= 8) {
      box(ctx, ox, oy, tw, th, 6.15, 2.9, 0.7, 0.55, tw * 0.55, "#f4e0c8", "#d8b898", "#c8a888");
      drawPlant(ctx, iso(ox, oy, tw, th, 6.6, 3.2, 0)[0], iso(ox, oy, tw, th, 6.6, 3.2, 0)[1] - 4 * dpr(), dpr());
    }
    if (st >= 10) {
      box(ctx, ox, oy, tw, th, 0.4, 5.7, 1.1, 0.7, tw * 0.42, "#f6e2b4", "#e0c890", "#d0b880");
    }
    if (st >= 12) {
      const glow = iso(ox, oy, tw, th, 3.4, 3.3, tw * 1.8);
      ctx.fillStyle = "rgba(255, 230, 160, .28)";
      ctx.beginPath(); ctx.arc(glow[0], glow[1], tw * 0.9, 0, Math.PI * 2); ctx.fill();
    }
    const door = iso(ox, oy, tw, th, 7.15, 6.55, 0);
    ctx.fillStyle = st >= 8 ? "#c89868" : "#b88858";
    ctx.fillRect(door[0] - 10 * dpr(), door[1] - 28 * dpr(), 20 * dpr(), 28 * dpr());
    ctx.fillStyle = "#f0d080";
    ctx.beginPath(); ctx.arc(door[0] + 6 * dpr(), door[1] - 14 * dpr(), 1.6 * dpr(), 0, Math.PI * 2); ctx.fill();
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
    roomView = { ox, oy, tw, th };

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

    drawRoomDecor(ctx, ox, oy, tw, th, wallH, pal, st);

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
    fitCanvas(els.cat);
    resetCam();
    worldDirty = true;
    blitView();
    drawMascot();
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
    } else if (kind === "ding") {
      osc("sine", 988, envGain(sfxGain, 0.08, 0.18, t0), t0, 0.18);
      osc("sine", 1318, envGain(sfxGain, 0.05, 0.22, t0 + 0.06), t0 + 0.06, 0.22);
    } else if (kind === "viral") {
      [659, 784, 988, 1318].forEach((f, i) => {
        osc("triangle", f, envGain(sfxGain, 0.09, 0.16, t0 + i * 0.08), t0 + i * 0.08, 0.16);
      });
    } else if (kind === "shutter") {
      osc("square", 180, envGain(sfxGain, 0.06, 0.04, t0), t0, 0.04);
      osc("triangle", 920, envGain(sfxGain, 0.08, 0.06, t0 + 0.03), t0 + 0.03, 0.06);
      osc("sine", 1400, envGain(sfxGain, 0.05, 0.08, t0 + 0.05), t0 + 0.05, 0.08);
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
    const jumpLabel = t("jump") + " " + (state.stage % 12 + 1);
    els.adminGrid.innerHTML = "";
    const acts = [
      [t("add100"), () => { state.money += 100; }],
      [t("add1k"), () => { state.money += 1000; }],
      [t("add10k"), () => { state.money += 10000; }],
      [t("spd1"), () => { state.speed = 1; }],
      [t("spd3"), () => { state.speed = 3; }],
      [t("spd10"), () => { state.speed = 10; }],
      [jumpLabel, () => { state.stage = state.stage % 12 + 1; state.owned = []; state.money += stage().grant; state.stageBoost = defaultBoost(); offer = []; visit = null; loadStageInfluencer(); closeChoice(false); renderStore(); startStageChoice(); }],
      [t("spawnInf"), () => { spawnInfluencer(true); }],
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

  function catCooldownMs() {
    const b = state.stageBoost || defaultBoost();
    const stageCut = Math.max(0.7, 1 - (state.stage - 1) * 0.04);
    return 20 * 60 * 1000 * stageCut * (b.catCd || 1);
  }
  function catShootReward() {
    const b = state.stageBoost || defaultBoost();
    const raw = (0.06 + state.stage * 0.05 + state.owned.length * 0.012 + state.stars * 0.02) * (b.catReward || 1);
    return +raw.toFixed(2);
  }
  function tickCatCd(sec) {
    if (!(state.catCdLeft > 0)) { state.catCdLeft = 0; return; }
    state.catCdLeft = Math.max(0, state.catCdLeft - sec * 1000 * (state.speed || 1));
  }
  function catReadyNow() { return !(state.catCdLeft > 0); }
  function fmtWait(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ":" + String(r).padStart(2, "0");
  }
  function loadCatSprites() {
    if (catImgs) return;
    const names = ["Idle", "Walk", "Attack", "Hurt"];
    catImgs = {};
    let left = names.length;
    names.forEach((name) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => { left -= 1; if (!left) catReady = true; };
      img.src = "./cat/" + name + ".png";
      catImgs[name] = img;
    });
  }
  function catWorldPos() {
    const p = iso(roomView.ox, roomView.oy, roomView.tw, roomView.th, mascot.x, mascot.y, 0);
    return [p[0] / dpr(), p[1] / dpr()];
  }
  function catScreenPos() {
    const w = catWorldPos();
    return [(w[0] - cam.x) * cam.z, (w[1] - cam.y) * cam.z];
  }
  function hitCat(cx, cy) {
    if (!catReady) return false;
    const p = catScreenPos();
    const s = 48 * Math.max(1.6, cam.z * 1.15);
    return cx >= p[0] - s * 0.45 && cx <= p[0] + s * 0.45 && cy >= p[1] - s * 0.95 && cy <= p[1] + s * 0.12;
  }
  function flashCam() {
    els.flash.hidden = false;
    clearTimeout(flashCam._t);
    flashCam._t = setTimeout(() => { els.flash.hidden = true; }, 280);
  }
  function tapCat() {
    unlockAudio();
    if (catReadyNow()) {
      const gain = catShootReward();
      state.catBonus = +((state.catBonus || 0) + gain).toFixed(2);
      state.catShoots = (state.catShoots || 0) + 1;
      state.catCdLeft = catCooldownMs();
      mascot.mode = "pose";
      mascot.pose = 0.7;
      mascot.frame = 0;
      sfx("shutter");
      flashCam();
      floatNum(t("posted") + " +" + fmt(gain).slice(1) + "/s");
      burst(catScreenPos()[0] / window.innerWidth, catScreenPos()[1] / window.innerHeight, 48, 18);
      save();
      ui();
      return;
    }
    mascot.mode = "hurt";
    mascot.pose = 0.55;
    mascot.frame = 0;
    sfx("deny");
    toast(t("resting") + " · " + fmtWait(state.catCdLeft));
  }
  function updateMascot(dt) {
    mascot.anim += dt;
    if (mascot.pose > 0) {
      mascot.pose -= dt;
      if (mascot.pose <= 0) mascot.mode = "idle";
    } else if (mascot.mode === "walk") {
      const dx = mascot.tx - mascot.x;
      const dy = mascot.ty - mascot.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.04) {
        mascot.mode = "idle";
        mascot.wait = 1.8 + Math.random() * 2.4;
      } else {
        const step = Math.min(dist, dt * 0.55);
        mascot.x += dx / dist * step;
        mascot.y += dy / dist * step;
        mascot.face = dx - dy >= 0 ? 1 : -1;
      }
    } else {
      mascot.wait -= dt;
      if (mascot.wait <= 0) {
        mascot.tx = 2.1 + Math.random() * 3.4;
        mascot.ty = 2.4 + Math.random() * 2.8;
        mascot.mode = "walk";
      }
    }
    const fps = mascot.mode === "walk" ? 8 : 5;
    if (mascot.anim > 1 / fps) {
      mascot.anim = 0;
      mascot.frame += 1;
    }
  }
  function drawMascot() {
    fitCanvas(els.cat);
    const ctx = els.cat.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, els.cat.width, els.cat.height);
    drawInfluencer(ctx);
    if (!catReady) return;
    const sheet = mascot.mode === "walk" ? catImgs.Walk
      : mascot.mode === "pose" ? catImgs.Attack
      : mascot.mode === "hurt" ? catImgs.Hurt
      : catImgs.Idle;
    const frames = mascot.mode === "walk" ? 6 : mascot.mode === "hurt" ? 2 : 4;
    const fi = mascot.frame % frames;
    const p = catScreenPos();
    const scale = Math.max(2, Math.round(2.4 * cam.z));
    const dw = 48 * scale * dpr();
    const dh = 48 * scale * dpr();
    const dx = p[0] * dpr() - dw / 2;
    const dy = p[1] * dpr() - dh + 4 * dpr();
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    if (mascot.face < 0) {
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(sheet, fi * 48, 0, 48, 48, 0, 0, dw, dh);
    } else {
      ctx.drawImage(sheet, fi * 48, 0, 48, 48, dx, dy, dw, dh);
    }
    ctx.restore();
    if (catReadyNow()) {
      const ix = p[0] * dpr();
      const iy = dy - 10 * dpr();
      ctx.fillStyle = "#fff8f2";
      ctx.beginPath(); ctx.arc(ix, iy, 9 * dpr(), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#6a4050";
      ctx.fillRect(ix - 5 * dpr(), iy - 3 * dpr(), 10 * dpr(), 7 * dpr());
      ctx.fillStyle = "#f0d080";
      ctx.beginPath(); ctx.arc(ix, iy + 0.4 * dpr(), 2.2 * dpr(), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffe08a";
      ctx.fillRect(ix + 6 * dpr(), iy - 8 * dpr(), 2 * dpr(), 2 * dpr());
      ctx.fillRect(ix - 8 * dpr(), iy - 7 * dpr(), 2 * dpr(), 2 * dpr());
    }
  }

  function influencerOf(id) { return INFLUENCERS[(id || state.stage) - 1]; }
  function metHas(id) { return !!(state.infMet & (1 << (id - 1))); }
  function markMet(id) {
    state.infMet |= 1 << (id - 1);
    if (!state.infAllBonus && state.infMet === 0xfff) state.infAllBonus = 0.35 + state.stage * 0.04;
  }
  function nextVisitWait() { return (25 + Math.random() * 15) * 60 * 1000; }
  function loadSheet(id, kind) {
    const key = id + ":" + kind;
    if (infImgs[key]) return infImgs[key];
    const img = new Image();
    img.decoding = "async";
    img.src = "./influencers/" + id + "/" + kind + ".png";
    infImgs[key] = img;
    return img;
  }
  function loadStageInfluencer() {
    const inf = influencerOf(state.stage);
    loadSheet(inf.id, "Idle");
    if (inf.walk) loadSheet(inf.id, "Walk");
    if (inf.special) loadSheet(inf.id, "Special");
  }
  function infWorldPos() {
    if (!visit) return [0, 0];
    const p = iso(roomView.ox, roomView.oy, roomView.tw, roomView.th, visit.x, visit.y, 0);
    return [p[0] / dpr(), p[1] / dpr()];
  }
  function infScreenPos() {
    const w = infWorldPos();
    return [(w[0] - cam.x) * cam.z, (w[1] - cam.y) * cam.z];
  }
  function hitInfluencer(cx, cy) {
    if (!visit || visit.phase === "leave" || visit.phase === "film") return false;
    const p = infScreenPos();
    const s = 48 * Math.max(1.6, cam.z * 1.15);
    return cx >= p[0] - s * 0.45 && cx <= p[0] + s * 0.45 && cy >= p[1] - s * 0.95 && cy <= p[1] + s * 0.12;
  }
  function spawnInfluencer(force) {
    if (visit && !force) return;
    loadStageInfluencer();
    const inf = influencerOf(state.stage);
    visit = {
      id: inf.id, phase: inf.walk ? "enter" : "fade", t: 0, fade: inf.walk ? 1 : 0,
      x: 7.05, y: 6.45, tx: 4.4, ty: 3.6, face: -1, frame: 0, anim: 0,
      browse: 60, likes: 0, hearts: 0,
    };
    state.infPlayMs = 0;
    state.infPityMs = 0;
    state.infWaitMs = nextVisitWait();
    unlockAudio();
    sfx("ding");
    toast(t("walkedIn"));
    burst(0.82, 0.72, 48, 14);
  }
  function missVisit() {
    if (!visit) return;
    visit.phase = "leave";
    visit.tx = 7.05;
    visit.ty = 6.45;
    visit.t = 0;
    toast(t("left"));
  }
  function finishFilm() {
    const inf = influencerOf(visit.id);
    const fans = Math.round(18 + visit.id * 14 + state.stage * 6 + state.stars * 2);
    const perm = +(0.04 + visit.id * 0.018 + state.stage * 0.012).toFixed(2);
    const together = catReadyNow();
    state.followers = (state.followers || 0) + fans;
    state.infBonus = +((state.infBonus || 0) + perm + (together ? 0.04 : 0)).toFixed(2);
    state.viralLeft = (180 + Math.min(120, visit.id * 8)) * 1000;
    markMet(visit.id);
    if (together) {
      state.catBonus = +((state.catBonus || 0) + 0.03).toFixed(2);
    }
    els.postBody.textContent = inf.handle + " " + t("postedVideo") + " +" + fans + " " + t("followers")
      + (together ? " The mascot joined the shoot!" : "");
    els.postModal.hidden = false;
    visit.phase = "leave";
    visit.tx = 7.05;
    visit.ty = 6.45;
    save();
    ui();
  }
  function tapInfluencer() {
    if (!visit || (visit.phase !== "browse" && visit.phase !== "enter" && visit.phase !== "fade")) return;
    unlockAudio();
    visit.phase = "film";
    visit.t = 0;
    visit.likes = 0;
    visit.hearts = 0;
    sfx("viral");
    flashCam();
    burst(infScreenPos()[0] / window.innerWidth, infScreenPos()[1] / window.innerHeight, 330, 20);
  }
  function updateVisit(dt) {
    const spd = state.speed || 1;
    if (state.viralLeft > 0) state.viralLeft = Math.max(0, state.viralLeft - dt * 1000 * spd);
    if (!visit) {
      if (!state.infWaitMs) state.infWaitMs = nextVisitWait();
      state.infPlayMs += dt * 1000 * spd;
      state.infPityMs += dt * 1000 * spd;
      infMinute += dt * spd;
      if (infMinute >= 60) {
        infMinute -= 60;
        const due = state.infPlayMs >= state.infWaitMs || state.infPityMs >= 60 * 60 * 1000;
        if (due || Math.random() < 0.03) spawnInfluencer(false);
      }
      return;
    }
    visit.anim += dt;
    visit.t += dt;
    const inf = influencerOf(visit.id);
    if (visit.phase === "fade") {
      visit.fade = Math.min(1, visit.fade + dt * 1.6);
      if (visit.fade >= 1) visit.phase = "browse";
    } else if (visit.phase === "enter" || visit.phase === "leave" || visit.phase === "browse") {
      if (visit.phase === "browse") {
        visit.browse -= dt * spd;
        if (visit.browse <= 0) missVisit();
      }
      const dx = visit.tx - visit.x;
      const dy = visit.ty - visit.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.05 && (visit.phase !== "browse" || inf.walk)) {
        const step = Math.min(dist, dt * 0.7);
        visit.x += dx / dist * step;
        visit.y += dy / dist * step;
        visit.face = dx - dy >= 0 ? 1 : -1;
      } else if (visit.phase === "enter") {
        visit.phase = "browse";
        visit.tx = 3.6 + Math.random() * 1.6;
        visit.ty = 3.1 + Math.random() * 1.4;
      } else if (visit.phase === "leave" && dist <= 0.08) {
        if (!inf.walk) visit.fade = Math.max(0, visit.fade - dt * 1.8);
        if (inf.walk || visit.fade <= 0) visit = null;
      } else if (visit.phase === "browse" && inf.walk && dist <= 0.08) {
        visit.tx = 3.2 + Math.random() * 2.2;
        visit.ty = 2.8 + Math.random() * 1.8;
      }
    } else if (visit.phase === "film") {
      visit.likes += dt * (12 + visit.id * 3);
      visit.hearts += dt * (8 + visit.id * 2);
      if (visit.t > 1.35) finishFilm();
    }
    const fps = visit && visit.phase === "film" ? 8 : 6;
    if (visit && visit.anim > 1 / fps) { visit.anim = 0; visit.frame += 1; }
  }
  function drawInfluencer(ctx) {
    if (!visit) return;
    const inf = influencerOf(visit.id);
    let kind = "Idle";
    if (visit.phase === "film") kind = inf.special ? "Special" : "Idle";
    else if (inf.walk && (visit.phase === "enter" || visit.phase === "leave" || Math.hypot(visit.tx - visit.x, visit.ty - visit.y) > 0.08)) kind = "Walk";
    const img = loadSheet(inf.id, kind);
    if (!img.complete || !img.naturalWidth) return;
    const frames = inf.frames[kind] || 4;
    const fi = visit.frame % frames;
    const p = infScreenPos();
    const scale = Math.max(2, Math.round(2.4 * cam.z));
    let dw = 48 * scale * dpr();
    let dh = 48 * scale * dpr();
    if (visit.phase === "film" && !inf.special) {
      const squash = 1 + Math.sin(visit.t * 14) * 0.12;
      dw *= squash;
      dh *= 2 - squash;
    }
    const dx = p[0] * dpr() - dw / 2;
    const dy = p[1] * dpr() - dh + 4 * dpr();
    ctx.save();
    ctx.globalAlpha = visit.fade == null ? 1 : visit.fade;
    ctx.imageSmoothingEnabled = false;
    if (visit.face < 0) {
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, fi * 48, 0, 48, 48, 0, 0, dw, dh);
    } else {
      ctx.drawImage(img, fi * 48, 0, 48, 48, dx, dy, dw, dh);
    }
    ctx.restore();
    const ix = p[0] * dpr();
    const iy = dy - 12 * dpr();
    ctx.strokeStyle = "#ffe08a";
    ctx.lineWidth = 2.4 * dpr();
    ctx.beginPath();
    ctx.arc(ix, iy, 10 * dpr(), -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (visit.phase === "browse" ? visit.browse / 60 : 1));
    ctx.stroke();
    ctx.fillStyle = "#fff8f2";
    ctx.beginPath(); ctx.arc(ix, iy, 7 * dpr(), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e2b15a";
    ctx.font = `800 ${10 * dpr()}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("★", ix, iy + 3.4 * dpr());
    if (visit.phase === "film") {
      ctx.fillStyle = "#6a4050";
      ctx.fillRect(ix + 12 * dpr(), iy - 4 * dpr(), 8 * dpr(), 12 * dpr());
      ctx.fillStyle = "#fff";
      ctx.font = `800 ${11 * dpr()}px sans-serif`;
      ctx.fillText("♥ " + Math.floor(visit.hearts) + "  +" + Math.floor(visit.likes), ix, iy - 16 * dpr());
    }
  }
  function openAlbum() {
    sfx("click");
    els.albumGrid.innerHTML = "";
    INFLUENCERS.forEach((inf) => {
      const cell = document.createElement("div");
      cell.className = "album-cell" + (metHas(inf.id) ? " met" : "");
      const img = albumImgs[inf.id] || new Image();
      img.decoding = "async";
      img.src = "./influencers/" + inf.id + "/Idle.png";
      albumImgs[inf.id] = img;
      const pic = document.createElement("canvas");
      pic.width = 48; pic.height = 48;
      pic.className = "album-pic";
      const paint = () => {
        const c = pic.getContext("2d");
        c.imageSmoothingEnabled = false;
        c.clearRect(0, 0, 48, 48);
        if (!(img.complete && img.naturalWidth)) return;
        c.drawImage(img, 0, 0, 48, 48, 0, 0, 48, 48);
        if (!metHas(inf.id)) {
          c.globalCompositeOperation = "source-atop";
          c.fillStyle = "#5a4050";
          c.fillRect(0, 0, 48, 48);
          c.globalCompositeOperation = "source-over";
        }
      };
      img.onload = paint;
      if (img.decode) img.decode().then(paint).catch(paint);
      else paint();
      const label = document.createElement("small");
      label.textContent = metHas(inf.id) ? inf.handle : "Stage " + inf.id;
      cell.appendChild(pic);
      cell.appendChild(label);
      els.albumGrid.appendChild(cell);
    });
    els.albumModal.hidden = false;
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
      tickCatCd(dt);
      updateMascot(dt);
      updateVisit(dt);
      blitView();
      drawMascot();
      if (els.viralBadge) {
        els.viralBadge.hidden = !(state.viralLeft > 0);
        if (state.viralLeft > 0) els.viralBadge.textContent = t("viral") + " ×2 · " + fmtWait(state.viralLeft);
      }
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
      const tapped = !drag.moved;
      const tx = e ? e.clientX : drag.x;
      const ty = e ? e.clientY : drag.y;
      el.classList.remove("dragging");
      drag = null;
      if (tapped && hitInfluencer(tx, ty)) tapInfluencer();
      else if (tapped && hitCat(tx, ty)) tapCat();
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
    els.albumBtn.addEventListener("click", openAlbum);
    els.albumClose.addEventListener("click", () => { sfx("click"); els.albumModal.hidden = true; });
    els.albumModal.addEventListener("click", (e) => { if (e.target === els.albumModal) els.albumModal.hidden = true; });
    els.postOk.addEventListener("click", () => { sfx("click"); els.postModal.hidden = true; });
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
    requestAnimationFrame(() => { requestAnimationFrame(() => { loadCatSprites(); loadStageInfluencer(); }); });
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
