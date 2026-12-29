(() => {
  const SAVE = "liuuj-oo-save-v1";
  const SETTINGS = "liuuj-oo-settings-v1";
  const GATE_STORE = "liuuj-oo-k2";
  const GATE_HASH = "397c527b61e10df5ab2ae88bcc3df758bbe3fe94d07341f39c73d0185eda5a77";
  const TICK_MS = 100;

  const TXT = {
    posted: "Posted! 📸", resting: "Mascot is resting",
    sold: "Store sold!",
    soldBody: "You earned prestige stars. The next location is ready.",
    prestigeLoop: "New empire",
    prestigeLoopBody: "The store sold again. Your bonus stays and luxury grows.",
    mute: "Mute", unmute: "Sound",
    album: "Album", viral: "Viral",
    walkedIn: "An influencer just walked in! ⭐", left: "They left...",
    postedVideo: "posted a video of LIUU JOO!", followers: "followers",
    offline: "Earnings while you were away", needCash: "Not enough cash",
    owned: "Items", pick: "Pick an item", boost: "Pick a boost",
    startHelp: "A little help to start", pickItem: "Pick one item for the store",
    welcome: "Welcome back", collect: "Collect", upgrades: "Upgrades",
    exported: "Save copied", imported: "Save imported", badSave: "That save string did not work",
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
  const TUTS = [
    "Pick one starting boost. Mom's cash or Dad's shirts both work.",
    "Choose one clothing item. Cheap pieces show up every few seconds at the start.",
    "Tap Manual sale whenever you want a little extra cash.",
    "Fill the store, then sell it to earn prestige stars. Stars make the next run faster.",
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
    starsVal: $("starsVal"),
    albumBtn: $("albumBtn"), albumModal: $("albumModal"), albumGrid: $("albumGrid"), albumClose: $("albumClose"),
    viralBadge: $("viralBadge"), postModal: $("postModal"), postBody: $("postBody"), postOk: $("postOk"),
    settingsModal: $("settingsModal"), settingsClose: $("settingsClose"),
    musicVol: $("musicVol"), sfxVol: $("sfxVol"), brightVol: $("brightVol"),
    cele: $("celeModal"), celeTitle: $("celeTitle"), celeBody: $("celeBody"), celeOk: $("celeOk"),
    toast: $("toast"), brand: $("brandBtn"),
    choiceModal: $("choiceModal"), choiceClose: $("choiceClose"), choiceBadge: $("choiceBadge"),
    upgradeBtn: $("upgradeBtn"), upgradeModal: $("upgradeModal"), upgradeList: $("upgradeList"),
    upgradeClose: $("upgradeClose"), buyModes: $("buyModes"),
    welcomeModal: $("welcomeModal"), welcomeBody: $("welcomeBody"), welcomeOk: $("welcomeOk"),
    saveStr: $("saveStr"), exportBtn: $("exportBtn"), importBtn: $("importBtn"),
    tut: $("tut"), tutText: $("tutText"), tutNext: $("tutNext"),
  };

  let settings = loadSettings();
  let state = load() || fresh();
  let offer = [];
  let lastTs = performance.now();
  let acc = 0, saveAcc = 0, roomAcc = 0, walkT = 0;
  let particles = [];
  let fxOn = false;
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

  function defaultSettings() { return { music: 55, sfx: 80, bright: 100, buyMode: "1" }; }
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
      v: 1, muted: false, money: 8, stage: 1, stars: 0,
      owned: [], runEarn: 0, lifeEarn: 0, last: Date.now(), speed: 1, prestigeCount: 0,
      pendingBoost: true, stageBoost: defaultBoost(),
      catBonus: 0, catCdLeft: 0, catShoots: 0,
      followers: 0, infBonus: 0, infMet: 0, infAllBonus: 0,
      viralLeft: 0, infPlayMs: 0, infWaitMs: 0, infPityMs: 0,
      ups: { lights: 0, hangers: 0, clerk: 0 }, tut: 0, pendingOffline: 0, pendingOfflineSec: 0,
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
      if (!out.ups) out.ups = { lights: 0, hangers: 0, clerk: 0 };
      if (out.tut == null) out.tut = out.owned && out.owned.length ? 4 : 0;
      if (out.pendingOffline == null) out.pendingOffline = 0;
      if (out.pendingOfflineSec == null) out.pendingOfflineSec = 0;
      if (out.stage > 12) out.stage = 12;
      return out;
    } catch { return null; }
  }
  function save() {
    state.last = Date.now();
    try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch {}
  }

  function defaultBoost() { return { incomeMult: 1, discount: 0, customers: 1, price: 1, flat: 0, catCd: 1, catReward: 1 }; }
  function prestigeMult() { return 1 + state.stars * 0.16; }
  function offlineRate() {
    let extra = 0;
    for (const it of state.owned) if (it.boost === "offline") extra += it.val;
    return Math.min(0.75, 0.4 + state.stars * 0.02 + extra);
  }
  function upLevel(id) { return (state.ups && state.ups[id]) || 0; }
  function upgradeCost(up, level) {
    const raw = up.base * Math.pow(up.growth, level) * (1 + (state.stage - 1) * 0.45);
    return Math.max(4, Math.round(raw));
  }
  function upgradeBundle(up, mode) {
    const level = upLevel(up.id);
    let n = mode === "10" ? 10 : mode === "max" ? 0 : 1;
    let cost = 0;
    if (mode === "max") {
      while (n < 200) {
        const next = upgradeCost(up, level + n);
        if (state.money < cost + next) break;
        cost += next;
        n += 1;
      }
      if (!n) { n = 1; cost = upgradeCost(up, level); }
    } else {
      for (let i = 0; i < n; i++) cost += upgradeCost(up, level + i);
    }
    return { n, cost, next: upgradeCost(up, level) };
  }
  function upgradeBonus() {
    const lights = upLevel("lights") * 0.035 * (1 + (state.stage - 1) * 0.18);
    const hangers = 1 + upLevel("hangers") * 0.03;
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
    return (flat + catBonus) * price * customers * sets * (1 + stars * 0.16);
  }
  function incomeNow(owned) {
    const b = state.stageBoost || defaultBoost();
    const u = upgradeBonus();
    return (incomeOf(owned, state.stage, state.stars) + (b.flat || 0) + (state.catBonus || 0) + (state.infBonus || 0) + (state.infAllBonus || 0) + u.flat) * (b.incomeMult || 1) * (b.customers || 1) * (b.price || 1) * u.mult;
  }
  function income() {
    const n = incomeNow(state.owned);
    return state.viralLeft > 0 ? n * 2 : n;
  }

  function itemCost(cat, ownedN, stg) {
    const st = STAGES[stg - 1];
    const base = 4 + CATS[cat].value * 12 + stg * 1.4;
    const raw = Math.round(base * Math.pow(st.growth, ownedN) * st.scale);
    const disc = (state.stageBoost && state.stageBoost.discount) || 0;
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
    if (state.money < Math.min(a.cost, b.cost) && income() * 180 < Math.min(a.cost, b.cost)) {
      a.cost = Math.max(4, Math.round(state.money + income() * 90));
    }
    offer = [a, b];
    renderOffer();
    openChoice();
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
      btn.className = "card boost item-card boost-" + (b.kind === "cash" ? "cash" : b.kind === "shirts" ? "shirts" : b.kind);
      btn.innerHTML = `<span class="meta">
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
    if (state.tut === 0) state.tut = 1;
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
    if (elapsed < 20) return;
    const capped = Math.min(elapsed, 4 * 3600);
    const gain = income() * capped * offlineRate();
    if (gain < 0.05) return;
    state.pendingOffline = (state.pendingOffline || 0) + gain;
    state.pendingOfflineSec = Math.max(state.pendingOfflineSec || 0, elapsed);
  }
  function showWelcome() {
    const gain = state.pendingOffline || 0;
    if (gain < 0.05) return;
    const away = state.pendingOfflineSec || 0;
    const mins = Math.max(1, Math.round(Math.min(away, 4 * 3600) / 60));
    const capNote = away > 4 * 3600 ? " Offline earnings stop after 4 hours." : "";
    els.welcomeBody.textContent = "The store earned " + fmt(gain) + " over about " + mins + " min." + capNote;
    els.welcomeModal.hidden = false;
  }
  function collectOffline() {
    const gain = state.pendingOffline || 0;
    if (gain >= 0.05) {
      state.money += gain; state.runEarn += gain; state.lifeEarn += gain;
    }
    state.pendingOffline = 0;
    state.pendingOfflineSec = 0;
    els.welcomeModal.hidden = true;
    save();
    ui();
    if (state.pendingBoost) startStageChoice();
    else if (!offer.length) rollOffer();
  }
  function renderUpgrades() {
    const mode = settings.buyMode || "1";
    [...els.buyModes.children].forEach((btn) => btn.classList.toggle("on", btn.dataset.mode === mode));
    els.upgradeList.innerHTML = "";
    UPGRADES.forEach((up) => {
      const pack = upgradeBundle(up, mode);
      const row = document.createElement("div");
      row.className = "upgrade-row";
      row.innerHTML = `<div>
          <div class="nm">${up.name} · ${upLevel(up.id)}</div>
          <div class="desc">${up.desc}</div>
          <div class="next">Next ${fmt(pack.next)} · ${pack.n} for ${fmt(pack.cost)}</div>
        </div>`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "upgrade-buy";
      btn.textContent = "Buy " + (mode === "max" ? "Max" : "×" + pack.n);
      btn.disabled = state.money < pack.cost;
      btn.addEventListener("click", () => buyUpgrade(up));
      row.appendChild(btn);
      els.upgradeList.appendChild(row);
    });
  }
  function buyUpgrade(up) {
    unlockAudio();
    const pack = upgradeBundle(up, settings.buyMode || "1");
    if (state.money < pack.cost || pack.n < 1) { toast(t("needCash")); sfx("deny"); return; }
    state.money -= pack.cost;
    state.ups[up.id] = upLevel(up.id) + pack.n;
    sfx("buy");
    floatNum("+" + up.name);
    save();
    ui();
    renderUpgrades();
  }
  function showTut() {
    if (!els.tut) return;
    const blocked = choiceOpen
      || (els.upgradeModal && !els.upgradeModal.hidden)
      || (els.settingsModal && !els.settingsModal.hidden)
      || (els.welcomeModal && !els.welcomeModal.hidden)
      || (els.cele && !els.cele.hidden)
      || (els.albumModal && !els.albumModal.hidden)
      || (els.postModal && !els.postModal.hidden);
    if (blocked || state.tut >= TUTS.length) { els.tut.hidden = true; return; }
    els.tut.hidden = false;
    els.tutText.textContent = TUTS[state.tut];
    els.tutNext.textContent = state.tut === TUTS.length - 1 ? "Got it" : "Next";
  }
  function advanceTut() {
    if (state.tut >= TUTS.length) return;
    state.tut += 1;
    save();
    showTut();
  }
  function encodeSave() {
    return "LIUUJOO1." + btoa(unescape(encodeURIComponent(JSON.stringify(state))));
  }
  function decodeSave(raw) {
    const text = String(raw || "").trim();
    if (!text) return null;
    let json = text;
    if (text.indexOf("LIUUJOO1.") === 0) {
      json = decodeURIComponent(escape(atob(text.slice(9))));
    }
    const s = JSON.parse(json);
    if (!s || s.v !== 1) return null;
    return s;
  }
  function exportSave() {
    save();
    const packed = encodeSave();
    els.saveStr.value = packed;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(packed).catch(() => {});
    toast(t("exported"));
  }
  function importSave() {
    try {
      const parsed = decodeSave(els.saveStr.value);
      if (!parsed) throw new Error("bad");
      localStorage.setItem(SAVE, JSON.stringify(parsed));
      state = load() || fresh();
      offer = [];
      visit = null;
      toast(t("imported"));
      els.settingsModal.hidden = true;
      renderStore();
      if (state.pendingBoost) startStageChoice();
      else rollOffer();
      ui();
      showTut();
    } catch {
      toast(t("badSave"));
      sfx("deny");
    }
  }

  function buy(it) {
    unlockAudio();
    sfx("click");
    if (state.money < it.cost) { toast(t("needCash")); sfx("deny"); return; }
    state.money -= it.cost;
    state.owned.push(it);
    if (state.tut < 2) state.tut = 2;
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
    if (state.tut < 4) state.tut = 4;
    state.stars += gained;
    state.prestigeCount += 1;
    const loop = state.stage === 12;
    state.stage = Math.min(12, state.stage + 1);
    state.owned = [];
    state.runEarn = 0;
    state.money = stage().grant + state.stars * 10;
    state.ups = { lights: 0, hangers: 0, clerk: 0 };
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
    const gain = Math.max(0.12, income() * (0.35 + upLevel("clerk") * 0.06));
    if (state.tut === 2) state.tut = 3;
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
    if (els.starsVal) els.starsVal.textContent = String(state.stars);
    els.fillBar.style.width = Math.min(100, (state.owned.length / stage().fill) * 100) + "%";
    els.sellBtn.hidden = !canSell();
    els.mute.setAttribute("aria-pressed", state.muted ? "true" : "false");
    els.mute.setAttribute("aria-label", state.muted ? t("unmute") : t("mute"));
    els.choiceBadge.hidden = choiceOpen || !(state.pendingBoost || offer.length);
    els.choiceBadge.textContent = state.pendingBoost ? t("boost") : t("pick");
    applySettingsLive();
    if (choiceOpen) {
      if (state.pendingBoost) renderBoost();
      else renderOffer();
    }
    if (els.upgradeModal && !els.upgradeModal.hidden) renderUpgrades();
    showTut();
  }

  function renderOffer() {
    els.offerTitle.textContent = t("pickItem");
    els.cards.innerHTML = "";
    const now = income();
    offer.forEach((it) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card item-card boost-" + it.boost;
      btn.disabled = state.money < it.cost;
      const next = incomeNow(state.owned.concat([it]));
      btn.innerHTML = `<span class="meta">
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
  function roomCssBounds() {
    const d = dpr();
    const tiles = 8;
    const left = (roomView.ox - tiles * roomView.tw) / d;
    const right = (roomView.ox + tiles * roomView.tw) / d;
    const top = (roomView.oy - (roomView.wallH || roomView.tw * 2.45)) / d;
    const bottom = (roomView.oy + tiles * roomView.th * 2 + (roomView.thick || roomView.tw * 0.32)) / d;
    return { left, right, top, bottom, cx: (left + right) / 2, cy: (top + bottom) / 2, w: right - left, h: bottom - top };
  }
  function framePads() {
    const phone = window.innerWidth < 520;
    return { x: Math.max(14, window.innerWidth * 0.035), top: phone ? 138 : 70, bot: 76 };
  }
  function frameZoom() {
    if (!roomView || !roomView.tw) return Math.min(window.innerWidth / WORLD_W, window.innerHeight / WORLD_H);
    const b = roomCssBounds();
    const pad = framePads();
    const availW = Math.max(140, window.innerWidth - pad.x * 2);
    const availH = Math.max(140, window.innerHeight - pad.top - pad.bot);
    return Math.min(availW / b.w, availH / b.h);
  }
  function clampCam() {
    const minZ = frameZoom();
    const maxZ = minZ * 2.15;
    cam.z = Math.min(maxZ, Math.max(minZ, cam.z));
    const b = roomCssBounds();
    const pad = framePads();
    const vw = window.innerWidth / cam.z;
    const vh = window.innerHeight / cam.z;
    const slack = 28;
    if (vw >= b.w + slack * 2) cam.x = b.cx - vw / 2;
    else cam.x = Math.min(b.right + slack - vw, Math.max(b.left - slack, cam.x));
    if (vh >= b.h + slack * 2) {
      const viewCy = pad.top + (window.innerHeight - pad.top - pad.bot) / 2;
      cam.y = b.cy - viewCy / cam.z;
    } else {
      cam.y = Math.min(b.bottom + slack - vh, Math.max(b.top - slack, cam.y));
    }
  }
  function resetCam() {
    cam.z = frameZoom();
    clampCam();
  }
  function blitView() {
    fitCanvas(els.room);
    ensureWorld();
    if (worldDirty) { paintWorld(); worldDirty = false; }
    const ctx = els.room.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const pal = PAL[state.stage] || PAL[1];
    const bg = ctx.createLinearGradient(0, 0, 0, els.room.height);
    bg.addColorStop(0, pal.sky0); bg.addColorStop(1, pal.sky1);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, els.room.width, els.room.height);
    const glow = ctx.createRadialGradient(els.room.width * 0.5, els.room.height * 0.42, Math.min(els.room.width, els.room.height) * 0.12, els.room.width * 0.5, els.room.height * 0.5, Math.max(els.room.width, els.room.height) * 0.62);
    glow.addColorStop(0, "rgba(255, 236, 214, 0.28)");
    glow.addColorStop(1, "rgba(180, 110, 80, 0.08)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, els.room.width, els.room.height);
    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 1.2 * dpr();
    const step = 46 * dpr();
    for (let y = -step; y < els.room.height + step; y += step) {
      for (let x = -step; x < els.room.width + step; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y + step * 0.5);
        ctx.lineTo(x + step * 0.5, y);
        ctx.lineTo(x + step, y + step * 0.5);
        ctx.lineTo(x + step * 0.5, y + step);
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.setTransform(cam.z * dpr(), 0, 0, cam.z * dpr(), -cam.x * cam.z * dpr(), -cam.y * cam.z * dpr());
    ctx.drawImage(world, 0, 0, WORLD_W, WORLD_H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    paintGrade(ctx);
  }
  function paintGrade(ctx) {
    const w = els.room.width, h = els.room.height;
    ctx.fillStyle = "rgba(255, 186, 120, 0.08)";
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    g.addColorStop(0, "rgba(70, 36, 28, 0)");
    g.addColorStop(1, "rgba(70, 36, 28, 0.22)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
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

  function boostIcon(b) {
    if (b.kind === "cash" || b.id === "mom") return `<svg viewBox="0 0 64 64"><rect x="12" y="18" width="40" height="28" rx="6" fill="#f6d48a" stroke="#c9922e" stroke-width="2"/><path d="M12 26h40" stroke="#c9922e" stroke-width="2"/><circle cx="32" cy="34" r="6" fill="#fff4d0" stroke="#c9922e" stroke-width="2"/></svg>`;
    if (b.kind === "shirts" || b.id === "dad") return `<svg viewBox="0 0 64 64"><path d="M16 22l16-10 16 10 8 8-8 5v19H16V35l-8-5z" fill="#8eb8d8" stroke="#5a88a8" stroke-width="2"/><path d="M32 12l-6 10h12z" fill="#d7ecf8"/></svg>`;
    if (b.kind === "discount") return `<svg viewBox="0 0 64 64"><rect x="14" y="20" width="36" height="26" rx="5" fill="#e8c898" stroke="#b88858" stroke-width="2"/><path d="M14 28h36" stroke="#b88858" stroke-width="2"/></svg>`;
    if (b.kind === "customers") return `<svg viewBox="0 0 64 64"><circle cx="24" cy="24" r="8" fill="#f6d7c6"/><circle cx="40" cy="26" r="7" fill="#f0c8b0"/><path d="M12 48c2-10 22-10 24 0M30 48c2-8 18-8 22 0" fill="#f0a8b8"/></svg>`;
    if (b.kind === "flat") return `<svg viewBox="0 0 64 64"><rect x="16" y="14" width="32" height="36" rx="4" fill="#d5e6ef" stroke="#fff6ee" stroke-width="3"/><path d="M32 14v36M16 32h32" stroke="#fff6ee" stroke-width="2"/></svg>`;
    if (b.kind === "incomeMult") return `<svg viewBox="0 0 64 64"><path d="M32 10l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z" fill="#f0c14a" stroke="#c9922e" stroke-width="2"/></svg>`;
    if (b.kind === "price") return `<svg viewBox="0 0 64 64"><path d="M14 30l20-16 16 16-20 20z" fill="#f0a8b8" stroke="#c46a86" stroke-width="2"/><circle cx="28" cy="26" r="3" fill="#fff"/></svg>`;
    return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="16" fill="#f0a8b8"/></svg>`;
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

  function drawPlant(ctx, x, y, s, sway) {
    const k = sway || 0;
    ctx.fillStyle = "rgba(90,50,40,.16)";
    ctx.beginPath(); ctx.ellipse(x, y + 8 * s, 8 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d08968";
    ctx.beginPath(); ctx.moveTo(x - 6 * s, y); ctx.lineTo(x + 6 * s, y); ctx.lineTo(x + 4.2 * s, y + 9 * s); ctx.lineTo(x - 4.2 * s, y + 9 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8b090";
    ctx.fillRect(x - 5.2 * s, y, 10.4 * s, 2.2 * s);
    ctx.fillStyle = "#6fb56c";
    ctx.beginPath(); ctx.ellipse(x + k, y - 7 * s, 8.4 * s, 7.2 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8fd086";
    ctx.beginPath(); ctx.ellipse(x - 5.4 * s + k, y - 4.4 * s, 5.4 * s, 4.2 * s, -0.55, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 5.4 * s + k, y - 5.2 * s, 5.4 * s, 4.2 * s, 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#b6e3a4";
    ctx.beginPath(); ctx.ellipse(x + k * 0.6, y - 10 * s, 3.4 * s, 2.6 * s, 0, 0, Math.PI * 2); ctx.fill();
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
      box(ctx, ox, oy, tw, th, spot.x - 0.42, spot.y - 0.36, 0.84, 0.72, tw * 0.3, "#e0b888", "#c99668", "#b88858");
      const rim = iso(ox, oy, tw, th, spot.x, spot.y, tw * 0.3);
      poly(ctx, [
        iso(ox, oy, tw, th, spot.x - 0.34, spot.y - 0.28, tw * 0.3),
        iso(ox, oy, tw, th, spot.x + 0.34, spot.y - 0.28, tw * 0.3),
        iso(ox, oy, tw, th, spot.x + 0.34, spot.y + 0.28, tw * 0.3),
        iso(ox, oy, tw, th, spot.x - 0.34, spot.y + 0.28, tw * 0.3),
      ], "#f0d0a8");
      ctx.fillStyle = "rgba(120,70,40,.18)";
      ctx.beginPath(); ctx.ellipse(rim[0], rim[1], tw * 0.22, th * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    } else     if (spot.kind === "closet") {
      drawIsoWardrobe(ctx, ox, oy, tw, th, spot.x, spot.y);
    } else if (spot.kind === "drawer") {
      box(ctx, ox, oy, tw, th, spot.x - 0.5, spot.y - 0.3, 1.3, 0.95, tw * 0.48, "#e4bc8c", "#c89868", "#b88858");
      const knob = iso(ox, oy, tw, th, spot.x + 0.55, spot.y + 0.62, tw * 0.24);
      ctx.fillStyle = "#f0d080";
      ctx.beginPath(); ctx.arc(knob[0], knob[1], 2.1 * dpr(), 0, Math.PI * 2); ctx.fill();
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

  function drawIsoWardrobe(ctx, ox, oy, tw, th, x, y) {
    const h = tw * 1.55;
    const foot = iso(ox, oy, tw, th, x + 0.05, y + 0.28, 0);
    shadow(ctx, foot[0], foot[1] + 4 * dpr(), tw * 0.72, th * 0.42);
    box(ctx, ox, oy, tw, th, x - 0.55, y - 0.15, 1.2, 0.72, h, "#e2b57e", "#c99562", "#b78452");
    const d1 = iso(ox, oy, tw, th, x - 0.5, y + 0.57, h * 0.82);
    const d2 = iso(ox, oy, tw, th, x + 0.05, y + 0.57, h * 0.82);
    const d3 = iso(ox, oy, tw, th, x + 0.05, y + 0.57, h * 0.12);
    const d4 = iso(ox, oy, tw, th, x - 0.5, y + 0.57, h * 0.12);
    poly(ctx, [d1, d2, d3, d4], "#d7a56c");
    const e1 = iso(ox, oy, tw, th, x + 0.08, y + 0.57, h * 0.82);
    const e2 = iso(ox, oy, tw, th, x + 0.6, y + 0.57, h * 0.82);
    const e3 = iso(ox, oy, tw, th, x + 0.6, y + 0.57, h * 0.12);
    const e4 = iso(ox, oy, tw, th, x + 0.08, y + 0.57, h * 0.12);
    poly(ctx, [e1, e2, e3, e4], "#d0a070");
    const h1 = iso(ox, oy, tw, th, x - 0.08, y + 0.58, h * 0.46);
    const h2 = iso(ox, oy, tw, th, x + 0.16, y + 0.58, h * 0.46);
    ctx.fillStyle = "#f0d080";
    ctx.beginPath(); ctx.arc(h1[0], h1[1], 2.2 * dpr(), 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(h2[0], h2[1], 2.2 * dpr(), 0, Math.PI * 2); ctx.fill();
  }

  function drawIsoBed(ctx, ox, oy, tw, th) {
    const foot = iso(ox, oy, tw, th, 1.6, 4.55, 0);
    shadow(ctx, foot[0], foot[1] + 5 * dpr(), tw * 1.35, th * 0.7);
    box(ctx, ox, oy, tw, th, 0.45, 3.7, 2.35, 1.7, tw * 0.28, "#c98468", "#b87458", "#a8684c");
    box(ctx, ox, oy, tw, th, 0.55, 3.8, 2.15, 1.5, tw * 0.42, "#f0b8c4", "#e0a0ae", "#d0909e");
    box(ctx, ox, oy, tw, th, 0.62, 3.88, 0.7, 0.62, tw * 0.56, "#fff6f0", "#f0ddd4", "#e4ccc2");
    box(ctx, ox, oy, tw, th, 1.35, 3.92, 0.62, 0.55, tw * 0.54, "#f7e6dc", "#ead4c8", "#dcc4b8");
    box(ctx, ox, oy, tw, th, 0.7, 4.55, 1.9, 0.7, tw * 0.5, "#f7d0d8", "#e8b8c2", "#d8a8b2");
    const foldA = iso(ox, oy, tw, th, 1.1, 4.7, tw * 0.52);
    const foldB = iso(ox, oy, tw, th, 2.2, 4.7, tw * 0.52);
    ctx.strokeStyle = "rgba(180,100,120,.4)"; ctx.lineWidth = 1.4 * dpr();
    ctx.beginPath(); ctx.moveTo(foldA[0], foldA[1]); ctx.quadraticCurveTo((foldA[0] + foldB[0]) / 2, foldA[1] + 6 * dpr(), foldB[0], foldB[1]); ctx.stroke();
    const bear = iso(ox, oy, tw, th, 2.35, 4.85, tw * 0.52);
    ctx.fillStyle = "#c99668";
    ctx.beginPath(); ctx.arc(bear[0], bear[1] - 6 * dpr(), 5.5 * dpr(), 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(bear[0] - 4.2 * dpr(), bear[1] - 10.5 * dpr(), 2.3 * dpr(), 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(bear[0] + 4.2 * dpr(), bear[1] - 10.5 * dpr(), 2.3 * dpr(), 0, Math.PI * 2); ctx.fill();
  }

  function drawWardrobe(ctx, x, y, s) {
    ctx.fillStyle = "rgba(90,50,40,.18)";
    ctx.beginPath(); ctx.ellipse(x, y + 4 * s, 22 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c99562";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - 20 * s, y - 52 * s, 40 * s, 54 * s, 5 * s);
    else ctx.rect(x - 20 * s, y - 52 * s, 40 * s, 54 * s);
    ctx.fill();
    ctx.fillStyle = "#e2b57e";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - 18 * s, y - 50 * s, 36 * s, 8 * s, 3 * s);
    else ctx.rect(x - 18 * s, y - 50 * s, 36 * s, 8 * s);
    ctx.fill();
    ctx.fillStyle = "#d7a56c";
    ctx.fillRect(x - 16.5 * s, y - 40 * s, 15.5 * s, 38 * s);
    ctx.fillRect(x + 1 * s, y - 40 * s, 15.5 * s, 38 * s);
    ctx.strokeStyle = "#a87448"; ctx.lineWidth = 1.3 * s;
    ctx.strokeRect(x - 16.5 * s, y - 40 * s, 15.5 * s, 38 * s);
    ctx.strokeRect(x + 1 * s, y - 40 * s, 15.5 * s, 38 * s);
    ctx.fillStyle = "#f0d080";
    ctx.beginPath(); ctx.arc(x - 3.2 * s, y - 22 * s, 1.7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 3.2 * s, y - 22 * s, 1.7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.28)";
    ctx.fillRect(x - 15 * s, y - 38 * s, 4 * s, 16 * s);
  }

  function drawBed(ctx, x, y, s) {
    ctx.fillStyle = "rgba(90,50,40,.18)";
    ctx.beginPath(); ctx.ellipse(x + 6 * s, y + 8 * s, 46 * s, 14 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c98468";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - 40 * s, y - 18 * s, 86 * s, 28 * s, 8 * s);
    else ctx.rect(x - 40 * s, y - 18 * s, 86 * s, 28 * s);
    ctx.fill();
    ctx.fillStyle = "#f0b8c4";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - 36 * s, y - 28 * s, 80 * s, 30 * s, 10 * s);
    else ctx.rect(x - 36 * s, y - 28 * s, 80 * s, 30 * s);
    ctx.fill();
    ctx.fillStyle = "#f7d0d8";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - 8 * s, y - 24 * s, 50 * s, 24 * s, 8 * s);
    else ctx.rect(x - 8 * s, y - 24 * s, 50 * s, 24 * s);
    ctx.fill();
    ctx.strokeStyle = "rgba(180,100,120,.45)"; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.moveTo(x + 4 * s, y - 20 * s); ctx.quadraticCurveTo(x + 18 * s, y - 12 * s, x + 8 * s, y - 4 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 16 * s, y - 18 * s); ctx.quadraticCurveTo(x + 30 * s, y - 10 * s, x + 22 * s, y - 2 * s); ctx.stroke();
    ctx.fillStyle = "#fff6f0";
    ctx.beginPath(); ctx.ellipse(x - 22 * s, y - 26 * s, 14 * s, 8 * s, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f3e0d6";
    ctx.beginPath(); ctx.ellipse(x - 8 * s, y - 24 * s, 12 * s, 7 * s, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c99668";
    ctx.beginPath(); ctx.arc(x + 30 * s, y - 18 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 25.4 * s, y - 23 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 34.6 * s, y - 23 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4a3340";
    ctx.beginPath(); ctx.arc(x + 28.2 * s, y - 18.4 * s, 0.8 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 31.8 * s, y - 18.4 * s, 0.8 * s, 0, Math.PI * 2); ctx.fill();
  }

  function drawCardboard(ctx, x, y, s, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt || 0);
    ctx.fillStyle = "rgba(90,50,40,.16)";
    ctx.beginPath(); ctx.ellipse(0, 8 * s, 16 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d2a36a";
    ctx.fillRect(-14 * s, -16 * s, 28 * s, 22 * s);
    ctx.fillStyle = "#e8c089";
    ctx.fillRect(-14 * s, -16 * s, 28 * s, 6 * s);
    ctx.strokeStyle = "#b88850"; ctx.lineWidth = 1.2 * s;
    ctx.strokeRect(-14 * s, -16 * s, 28 * s, 22 * s);
    ctx.beginPath(); ctx.moveTo(0, -16 * s); ctx.lineTo(0, 6 * s); ctx.stroke();
    ctx.fillStyle = "#f0d8b0";
    ctx.fillRect(-5 * s, -8 * s, 10 * s, 4 * s);
    ctx.restore();
  }

  function drawStage1Room(ctx, ox, oy, tw, th, wallH) {
    const sway = Math.sin(walkT * 1.4) * 2.2 * dpr();
    const u = dpr() * 1.35;
    const blink = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(walkT * 3.2));
    const win = iso(ox, oy, tw, th, 1.7, 0.02, wallH * 0.7);

    ctx.fillStyle = "rgba(255, 214, 140, 0.16)";
    ctx.beginPath();
    ctx.moveTo(win[0] - tw * 0.7, win[1] + th * 0.4);
    ctx.lineTo(win[0] + tw * 0.55, win[1] + th * 0.2);
    ctx.lineTo(iso(ox, oy, tw, th, 3.4, 3.6, 0)[0], iso(ox, oy, tw, th, 3.4, 3.6, 0)[1]);
    ctx.lineTo(iso(ox, oy, tw, th, 1.5, 4.4, 0)[0], iso(ox, oy, tw, th, 1.5, 4.4, 0)[1]);
    ctx.closePath();
    ctx.fill();

    const poster = iso(ox, oy, tw, th, 4.55, 0.04, wallH * 0.62);
    ctx.save();
    ctx.translate(poster[0], poster[1]);
    ctx.rotate(-0.08);
    ctx.fillStyle = "#f7e2c8";
    ctx.fillRect(-20 * u, -24 * u, 40 * u, 46 * u);
    ctx.fillStyle = "#f0a8b8";
    ctx.fillRect(-15 * u, -17 * u, 30 * u, 22 * u);
    ctx.fillStyle = "#fff8f2";
    ctx.font = `800 ${8 * u}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("JOO", 0, -2 * u);
    ctx.fillStyle = "rgba(230, 210, 150, .9)";
    ctx.fillRect(-22 * u, -27 * u, 12 * u, 6 * u);
    ctx.fillRect(10 * u, 14 * u, 12 * u, 6 * u);
    ctx.restore();

    const fairyY = iso(ox, oy, tw, th, 0.4, 0.04, wallH * 0.88);
    const fairyX2 = iso(ox, oy, tw, th, 7.4, 0.04, wallH * 0.88);
    ctx.strokeStyle = "rgba(140,100,70,.45)"; ctx.lineWidth = 1.2 * dpr();
    ctx.beginPath(); ctx.moveTo(fairyY[0], fairyY[1]); ctx.quadraticCurveTo((fairyY[0] + fairyX2[0]) / 2, fairyY[1] + 10 * dpr(), fairyX2[0], fairyX2[1]); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const fx = fairyY[0] + (fairyX2[0] - fairyY[0]) * u;
      const fy = fairyY[1] + Math.sin(u * Math.PI) * 10 * dpr();
      const on = ((i + Math.floor(walkT * 2.4)) % 3) !== 0;
      ctx.fillStyle = on ? `rgba(255, 214, 110, ${0.55 + blink * 0.4})` : "rgba(255, 230, 170, .28)";
      ctx.beginPath(); ctx.arc(fx, fy + 3 * dpr(), 2.4 * dpr(), 0, Math.PI * 2); ctx.fill();
    }

    const mirror = iso(ox, oy, tw, th, 6.15, 0.05, wallH * 0.58);
    ctx.fillStyle = "#d8b080";
    ctx.beginPath(); ctx.ellipse(mirror[0], mirror[1], 14 * u, 20 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d7eef6";
    ctx.beginPath(); ctx.ellipse(mirror[0], mirror[1], 10 * u, 16 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.45)";
    ctx.beginPath(); ctx.ellipse(mirror[0] - 3 * u, mirror[1] - 5 * u, 3 * u, 6 * u, -0.4, 0, Math.PI * 2); ctx.fill();

    const shelf = iso(ox, oy, tw, th, 0.42, 1.55, tw * 0.78);
    ctx.fillStyle = "#d7a56c";
    ctx.fillRect(shelf[0] - 18 * dpr(), shelf[1], 40 * dpr(), 4 * dpr());
    ctx.fillStyle = "#f0a8b8";
    ctx.fillRect(shelf[0] - 14 * dpr(), shelf[1] - 8 * dpr(), 8 * dpr(), 8 * dpr());
    ctx.fillStyle = "#8eb8d8";
    ctx.fillRect(shelf[0] - 3 * dpr(), shelf[1] - 10 * dpr(), 7 * dpr(), 10 * dpr());
    ctx.fillStyle = "#e2b15a";
    ctx.beginPath(); ctx.arc(shelf[0] + 12 * dpr(), shelf[1] - 4 * dpr(), 4 * dpr(), 0, Math.PI * 2); ctx.fill();

    const deskFoot = iso(ox, oy, tw, th, 3.0, 0.7, 0);
    shadow(ctx, deskFoot[0], deskFoot[1] + 3 * dpr(), tw * 0.9, th * 0.4);
    box(ctx, ox, oy, tw, th, 2.25, 0.28, 1.55, 0.72, tw * 0.38, "#e0b888", "#c89868", "#b88858");
    box(ctx, ox, oy, tw, th, 2.4, 0.38, 0.32, 0.24, tw * 0.5, "#f0a8b8", "#d48898", "#c47888");
    box(ctx, ox, oy, tw, th, 2.8, 0.38, 0.3, 0.22, tw * 0.54, "#8eb8d8", "#6a98b8", "#5a88a8");
    const lamp = iso(ox, oy, tw, th, 3.5, 0.5, tw * 0.4);
    ctx.fillStyle = "rgba(255, 214, 120, .28)";
    ctx.beginPath(); ctx.arc(lamp[0], lamp[1] - 10 * dpr(), 14 * dpr(), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c99668";
    ctx.fillRect(lamp[0] - 1.5 * dpr(), lamp[1] - 8 * dpr(), 3 * dpr(), 12 * dpr());
    ctx.fillStyle = "#ffe08a";
    ctx.beginPath(); ctx.moveTo(lamp[0] - 7 * dpr(), lamp[1] - 8 * dpr()); ctx.lineTo(lamp[0] + 7 * dpr(), lamp[1] - 8 * dpr()); ctx.lineTo(lamp[0] + 4 * dpr(), lamp[1] - 16 * dpr()); ctx.lineTo(lamp[0] - 4 * dpr(), lamp[1] - 16 * dpr()); ctx.closePath(); ctx.fill();
    drawPlant(ctx, iso(ox, oy, tw, th, 3.55, 0.42, tw * 0.4)[0], iso(ox, oy, tw, th, 3.55, 0.42, tw * 0.4)[1] - 2 * dpr(), dpr() * 0.85, sway);

    drawIsoBed(ctx, ox, oy, tw, th);
    const night = iso(ox, oy, tw, th, 0.55, 3.6, 0);
    shadow(ctx, night[0], night[1] + 3 * dpr(), tw * 0.38, th * 0.22);
    box(ctx, ox, oy, tw, th, 0.28, 3.35, 0.55, 0.5, tw * 0.36, "#d7a06e", "#c08a58", "#b07a4c");

    const boxA = iso(ox, oy, tw, th, 6.6, 5.8, 0);
    shadow(ctx, boxA[0], boxA[1] + 3 * dpr(), tw * 0.5, th * 0.28);
    box(ctx, ox, oy, tw, th, 6.2, 5.45, 0.85, 0.7, tw * 0.38, "#e0b878", "#c89858", "#b88850");
    box(ctx, ox, oy, tw, th, 6.4, 4.85, 0.7, 0.55, tw * 0.3, "#e8c898", "#d0b078", "#c0a068");
    box(ctx, ox, oy, tw, th, 5.55, 6.45, 0.7, 0.55, tw * 0.22, "#d8b080", "#c09868", "#b08858");
    box(ctx, ox, oy, tw, th, 4.85, 6.55, 0.62, 0.5, tw * 0.2, "#e4bc88", "#c8a068", "#b89058");
    box(ctx, ox, oy, tw, th, 0.35, 5.55, 0.7, 0.55, tw * 0.26, "#d8b080", "#c09868", "#b08858");

    const pile = iso(ox, oy, tw, th, 2.55, 6.15, 0);
    ctx.fillStyle = "#d8a0b0";
    ctx.beginPath(); ctx.ellipse(pile[0], pile[1] - 4 * dpr(), 13 * dpr(), 6 * dpr(), 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8eb8d8";
    ctx.beginPath(); ctx.ellipse(pile[0] + 7 * dpr(), pile[1] - 8 * dpr(), 10 * dpr(), 5 * dpr(), 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f0d0a0";
    ctx.beginPath(); ctx.ellipse(pile[0] - 4 * dpr(), pile[1] - 9 * dpr(), 8 * dpr(), 4 * dpr(), -0.2, 0, Math.PI * 2); ctx.fill();

    drawPlant(ctx, iso(ox, oy, tw, th, 6.55, 1.05, 0)[0], iso(ox, oy, tw, th, 6.55, 1.05, 0)[1] - 4 * dpr(), dpr() * 1.45, sway);
    drawPlant(ctx, iso(ox, oy, tw, th, 0.95, 6.35, 0)[0], iso(ox, oy, tw, th, 0.95, 6.35, 0)[1] - 4 * dpr(), dpr() * 1.35, -sway);

    const yarn = iso(ox, oy, tw, th, 2.2, 6.7, 0);
    ctx.fillStyle = "#e8a0b0";
    ctx.beginPath(); ctx.arc(yarn[0], yarn[1] - 5 * dpr(), 6 * dpr(), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c46a86"; ctx.lineWidth = 1.1 * dpr();
    ctx.beginPath(); ctx.arc(yarn[0], yarn[1] - 5 * dpr(), 3.4 * dpr(), 0.2, 2.4); ctx.stroke();
    ctx.fillStyle = "#8eb8d8";
    ctx.beginPath(); ctx.arc(yarn[0] + 11 * dpr(), yarn[1] - 3 * dpr(), 5 * dpr(), 0, Math.PI * 2); ctx.fill();

    const book = iso(ox, oy, tw, th, 5.9, 2.4, 0);
    shadow(ctx, book[0], book[1] + 2 * dpr(), 10 * dpr(), 3.5 * dpr());
    ctx.fillStyle = "#8eb8d8";
    ctx.fillRect(book[0] - 8 * dpr(), book[1] - 5 * dpr(), 16 * dpr(), 6 * dpr());
    ctx.fillStyle = "#f0a8b8";
    ctx.fillRect(book[0] - 7 * dpr(), book[1] - 8 * dpr(), 14 * dpr(), 4 * dpr());
    const slip = iso(ox, oy, tw, th, 1.3, 6.5, 0);
    ctx.fillStyle = "#f0c8b0";
    ctx.beginPath(); ctx.ellipse(slip[0], slip[1] - 2 * dpr(), 8 * dpr(), 3.4 * dpr(), -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(slip[0] + 12 * dpr(), slip[1], 8 * dpr(), 3.4 * dpr(), 0.2, 0, Math.PI * 2); ctx.fill();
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
      drawStage1Room(ctx, ox, oy, tw, th, wallH);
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

    if (st !== 1) {
      box(ctx, ox, oy, tw, th, 4.7, 4.55, 1.7, 1.15, tw * 0.5, st >= 6 ? "#f6e2b4" : pal.trim, "#c09070", "#b08060");
      box(ctx, ox, oy, tw, th, 4.95, 4.7, 0.35, 0.28, tw * 0.62, "#f0a8b8", "#d48898", "#c47888");
      box(ctx, ox, oy, tw, th, 5.4, 4.7, 0.35, 0.28, tw * 0.66, "#8eb8d8", "#6a98b8", "#5a88a8");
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
    wallPanel(ctx, ox, oy, tw, th, "left", 6.15, 7.15, 0, wallH * 0.72, st >= 8 ? "#c89868" : "#b88858");
    wallPanel(ctx, ox, oy, tw, th, "left", 6.28, 7.02, wallH * 0.08, wallH * 0.64, st >= 8 ? "#d8a878" : "#c89868");
    const knob = iso(ox, oy, tw, th, 0.05, 6.88, wallH * 0.34);
    ctx.fillStyle = "#f0d080";
    ctx.beginPath(); ctx.arc(knob[0], knob[1], 2.2 * dpr(), 0, Math.PI * 2); ctx.fill();
  }

  function paintWorld() {
    ensureWorld();
    const ctx = world.getContext("2d");
    const W = world.width, H = world.height;
    const pal = PAL[state.stage] || PAL[1];
    const st = state.stage;
    ctx.clearRect(0, 0, W, H);

    const tiles = 8;
    const pad = 56 * dpr();
    const tw = Math.max(28, Math.min((W - pad * 2) / (tiles * 2), (H - pad * 2) / (tiles + 2.55 + 0.36)));
    const th = tw * 0.5;
    const wallH = tw * 2.45;
    const thick = tw * 0.32;
    const roomH = tiles * th * 2 + wallH + thick;
    const ox = W * 0.5;
    const oy = (H - roomH) * 0.5 + wallH;
    roomView = { ox, oy, tw, th, wallH, thick };

    const fl = iso(ox, oy, tw, th, 0, 0, 0);
    const fr = iso(ox, oy, tw, th, tiles, 0, 0);
    const br = iso(ox, oy, tw, th, tiles, tiles, 0);
    const bl = iso(ox, oy, tw, th, 0, tiles, 0);

    ctx.fillStyle = "rgba(120, 72, 48, 0.16)";
    ctx.beginPath();
    ctx.ellipse(ox, br[1] + thick * 1.8, tiles * tw * 0.92, tiles * th * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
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
    if (st === 1) {
      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.strokeStyle = "#c48468";
      ctx.lineWidth = 1.2 * dpr();
      for (let i = 1; i < 8; i++) {
        const a = iso(ox, oy, tw, th, i, 0.03, wallH * 0.18);
        const b = iso(ox, oy, tw, th, i, 0.03, wallH * 0.92);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        const c = iso(ox, oy, tw, th, 0.03, i, wallH * 0.18);
        const d = iso(ox, oy, tw, th, 0.03, i, wallH * 0.92);
        ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
      }
      ctx.restore();
    }

    poly(ctx, [
      iso(ox, oy, tw, th, 0, 0, wallH), iso(ox, oy, tw, th, tiles, 0, wallH),
      iso(ox, oy, tw, th, tiles, 0, wallH + tw * 0.12), iso(ox, oy, tw, th, 0, 0, wallH + tw * 0.12),
    ], "#f6e2d2");
    poly(ctx, [
      iso(ox, oy, tw, th, 0, 0, wallH), iso(ox, oy, tw, th, 0, tiles, wallH),
      iso(ox, oy, tw, th, 0, tiles, wallH + tw * 0.12), iso(ox, oy, tw, th, 0, 0, wallH + tw * 0.12),
    ], "#efd4c4");
    box(ctx, ox, oy, tw, th, -0.08, -0.08, 0.16, 0.16, wallH + tw * 0.12, "#f3d8c8", "#e0b8a4", "#d4a890");
    box(ctx, ox, oy, tw, th, tiles - 0.08, -0.08, 0.16, 0.16, wallH + tw * 0.12, "#f0d2c2", "#d8b09c", "#c8a08c");
    box(ctx, ox, oy, tw, th, -0.08, tiles - 0.08, 0.16, 0.16, wallH + tw * 0.12, "#edd0c0", "#d4ac98", "#c49c88");
    poly(ctx, [
      iso(ox, oy, tw, th, -0.08, -0.08, wallH + tw * 0.12),
      iso(ox, oy, tw, th, 0.08, -0.08, wallH + tw * 0.12),
      iso(ox, oy, tw, th, 0.08, 0.08, wallH + tw * 0.12),
      iso(ox, oy, tw, th, -0.08, 0.08, wallH + tw * 0.12),
    ], "#f8e6d8");

    poly(ctx, [iso(ox, oy, tw, th, 0, 0, tw * 0.28), iso(ox, oy, tw, th, tiles, 0, tw * 0.28), fr, fl], pal.trim);
    poly(ctx, [iso(ox, oy, tw, th, 0, 0, tw * 0.28), iso(ox, oy, tw, th, 0, tiles, tw * 0.28), bl, fl], "#b88870");
    poly(ctx, [iso(ox, oy, tw, th, 0, 0, tw * 0.36), iso(ox, oy, tw, th, tiles, 0, tw * 0.36), iso(ox, oy, tw, th, tiles, 0, tw * 0.28), iso(ox, oy, tw, th, 0, 0, tw * 0.28)], "#f0d2c0");
    poly(ctx, [iso(ox, oy, tw, th, 0, 0, tw * 0.36), iso(ox, oy, tw, th, 0, tiles, tw * 0.36), iso(ox, oy, tw, th, 0, tiles, tw * 0.28), iso(ox, oy, tw, th, 0, 0, tw * 0.28)], "#e4c0ae");

    for (let y = 0; y < tiles; y++) {
      for (let x = 0; x < tiles; x++) {
        const p0 = iso(ox, oy, tw, th, x, y, 0);
        const p1 = iso(ox, oy, tw, th, x + 1, y, 0);
        const p2 = iso(ox, oy, tw, th, x + 1, y + 1, 0);
        const p3 = iso(ox, oy, tw, th, x, y + 1, 0);
        const plank = st === 1 ? ((x + y * 2) % 3 === 0 ? "#e6bc8c" : (x + y) % 2 ? "#efc898" : "#e2b480") : ((x + y) % 2 ? pal.floor : pal.floor2);
        poly(ctx, [p0, p1, p2, p3], plank);
        ctx.strokeStyle = st === 1 ? "rgba(150, 100, 60, .18)" : "rgba(150, 110, 70, .1)";
        ctx.lineWidth = 1 * dpr();
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
        if (st === 1) {
          ctx.strokeStyle = "rgba(160, 110, 70, .12)";
          ctx.beginPath();
          ctx.moveTo((p0[0] + p3[0]) / 2, (p0[1] + p3[1]) / 2);
          ctx.lineTo((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2);
          ctx.stroke();
        }
      }
    }

    const rugA = iso(ox, oy, tw, th, 1.6, 2.1, 0.4);
    const rugB = iso(ox, oy, tw, th, 5.2, 2.1, 0.4);
    const rugC = iso(ox, oy, tw, th, 5.2, 5.1, 0.4);
    const rugD = iso(ox, oy, tw, th, 1.6, 5.1, 0.4);
    poly(ctx, [rugA, rugB, rugC, rugD], pal.rug);
    if (st === 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(rugA[0], rugA[1]); ctx.lineTo(rugB[0], rugB[1]); ctx.lineTo(rugC[0], rugC[1]); ctx.lineTo(rugD[0], rugD[1]); ctx.closePath();
      ctx.clip();
      ctx.strokeStyle = "rgba(255, 236, 230, .45)";
      ctx.lineWidth = 2 * dpr();
      for (let i = 0; i < 5; i++) {
        const a = iso(ox, oy, tw, th, 1.8, 2.4 + i * 0.5, 0.5);
        const b = iso(ox, oy, tw, th, 5.0, 2.4 + i * 0.5, 0.5);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(180, 100, 120, .35)";
      ctx.lineWidth = 3 * dpr();
      ctx.beginPath();
      ctx.moveTo(rugA[0], rugA[1]); ctx.lineTo(rugB[0], rugB[1]); ctx.lineTo(rugC[0], rugC[1]); ctx.lineTo(rugD[0], rugD[1]); ctx.closePath();
      ctx.stroke();
    }

    wallPanel(ctx, ox, oy, tw, th, "back", 1.05, 2.55, wallH * 0.4, wallH * 0.86, "#fff6ee");
    const sky = ctx.createLinearGradient(0, oy - wallH, 0, oy);
    sky.addColorStop(0, st === 1 ? "#ffe7b0" : "#c8ecfb");
    sky.addColorStop(1, st === 1 ? "#f7c98a" : "#e8f6ff");
    wallPanel(ctx, ox, oy, tw, th, "back", 1.16, 2.44, wallH * 0.46, wallH * 0.8, st === 1 ? "#f7c98a" : "#d7f0fb");
    ctx.fillStyle = sky;
    const wA = iso(ox, oy, tw, th, 1.16, 0.03, wallH * 0.8);
    const wB = iso(ox, oy, tw, th, 2.44, 0.03, wallH * 0.8);
    const wC = iso(ox, oy, tw, th, 2.44, 0.03, wallH * 0.46);
    const wD = iso(ox, oy, tw, th, 1.16, 0.03, wallH * 0.46);
    poly(ctx, [wA, wB, wC, wD], st === 1 ? "#f6c98a" : "#d7f0fb");
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2 * dpr();
    const midX = iso(ox, oy, tw, th, 1.8, 0.03, wallH * 0.8);
    const midXb = iso(ox, oy, tw, th, 1.8, 0.03, wallH * 0.46);
    const midY = iso(ox, oy, tw, th, 1.16, 0.03, wallH * 0.63);
    const midYb = iso(ox, oy, tw, th, 2.44, 0.03, wallH * 0.63);
    ctx.beginPath(); ctx.moveTo(midX[0], midX[1]); ctx.lineTo(midXb[0], midXb[1]); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(midY[0], midY[1]); ctx.lineTo(midYb[0], midYb[1]); ctx.stroke();
    wallPanel(ctx, ox, oy, tw, th, "back", 0.92, 1.14, wallH * 0.38, wallH * 0.88, st >= 4 ? "#f4b8c8" : "#f0c8b0");
    wallPanel(ctx, ox, oy, tw, th, "back", 2.46, 2.68, wallH * 0.38, wallH * 0.88, st >= 4 ? "#f4b8c8" : "#e8b8a0");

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
    ensureWorld();
    paintWorld();
    worldDirty = false;
    resetCam();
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
  function drawLife() {
    fitCanvas(els.fx);
    if (fxOn) return;
    const ctx = els.fx.getContext("2d");
    ctx.clearRect(0, 0, els.fx.width, els.fx.height);
    if (state.stage !== 1) return;
    const win = iso(roomView.ox, roomView.oy, roomView.tw, roomView.th, 1.7, 0.02, roomView.tw * 1.7);
    const sx = (win[0] / dpr() - cam.x) * cam.z * dpr();
    const sy = (win[1] / dpr() - cam.y) * cam.z * dpr();
    for (let i = 0; i < 14; i++) {
      const u = (walkT * 0.08 + i * 0.13) % 1;
      const x = sx + Math.sin(i * 1.7 + walkT) * 28 * dpr() + u * 70 * dpr();
      const y = sy + 20 * dpr() + u * 90 * dpr() + Math.cos(i + walkT * 0.7) * 8 * dpr();
      ctx.fillStyle = `rgba(255, 236, 190, ${0.18 + (i % 3) * 0.08})`;
      ctx.beginPath(); ctx.arc(x, y, (1.1 + (i % 3) * 0.4) * dpr(), 0, Math.PI * 2); ctx.fill();
    }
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
    if (els.saveStr) els.saveStr.value = encodeSave();
    ui();
    showTut();
  }
  async function sha256Hex(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function stripFragment() {
    if (!location.hash) return;
    history.replaceState(null, "", location.pathname + location.search);
  }
  async function tokenMatches(token) {
    if (!token || !crypto.subtle) return false;
    try { return (await sha256Hex(token)) === GATE_HASH; } catch { return false; }
  }
  function forgetGate() {
    try { localStorage.removeItem(GATE_STORE); } catch {}
  }
  async function resolveGate() {
    const raw = location.hash || "";
    const match = raw.match(/^#admin=([^&]+)$/);
    if (match) {
      let token = match[1];
      try { token = decodeURIComponent(token); } catch {}
      stripFragment();
      if (await tokenMatches(token)) {
        try { localStorage.setItem(GATE_STORE, token); } catch {}
        return token;
      }
      forgetGate();
      return null;
    }
    let stored = null;
    try { stored = localStorage.getItem(GATE_STORE); } catch { stored = null; }
    if (stored && await tokenMatches(stored)) return stored;
    if (stored) forgetGate();
    return null;
  }
  function kitApi() {
    return {
      SAVE, els, sfx, save, ui, stage, fresh, makeItem, defaultBoost,
      closeChoice, renderStore, startStageChoice, spawnInfluencer, loadStageInfluencer,
      getState: () => state,
      setState: (next) => { state = next; },
      setOffer: (next) => { offer = next; },
      setVisit: (next) => { visit = next; },
      forget: forgetGate,
    };
  }
  async function maybeLoadKit() {
    const token = await resolveGate();
    if (!token) return;
    try {
      const mod = await import(new URL("./shelf-n4.js", location.href).href);
      if (mod && typeof mod.start === "function") await mod.start(kitApi(), token, GATE_HASH);
    } catch {}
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
  function spriteScale() {
    const tilePx = ((roomView.tw || 80) / dpr()) * cam.z;
    return Math.max(1, Math.round(tilePx / 30));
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
    const s = 48 * spriteScale();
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
    const scale = spriteScale();
    const dw = 48 * scale * dpr();
    const dh = 48 * scale * dpr();
    const dx = p[0] * dpr() - dw / 2;
    const dy = p[1] * dpr() - dh + 4 * dpr();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "rgba(70, 40, 36, .28)";
    ctx.beginPath(); ctx.ellipse(p[0] * dpr(), p[1] * dpr() + 2 * dpr(), dw * 0.28, dh * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.shadowColor = "rgba(60, 32, 36, .55)";
    ctx.shadowBlur = 0;
    if (mascot.face < 0) {
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(sheet, fi * 48, 0, 48, 48, -1.2 * dpr(), 0, dw, dh);
      ctx.drawImage(sheet, fi * 48, 0, 48, 48, 1.2 * dpr(), 0, dw, dh);
      ctx.drawImage(sheet, fi * 48, 0, 48, 48, 0, -1.2 * dpr(), dw, dh);
      ctx.drawImage(sheet, fi * 48, 0, 48, 48, 0, 1.2 * dpr(), dw, dh);
      ctx.drawImage(sheet, fi * 48, 0, 48, 48, 0, 0, dw, dh);
    } else {
      ctx.drawImage(sheet, fi * 48, 0, 48, 48, dx - 1.2 * dpr(), dy, dw, dh);
      ctx.drawImage(sheet, fi * 48, 0, 48, 48, dx + 1.2 * dpr(), dy, dw, dh);
      ctx.drawImage(sheet, fi * 48, 0, 48, 48, dx, dy - 1.2 * dpr(), dw, dh);
      ctx.drawImage(sheet, fi * 48, 0, 48, 48, dx, dy + 1.2 * dpr(), dw, dh);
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
    const s = 48 * spriteScale();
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
    const scale = spriteScale();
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
    ctx.fillStyle = "rgba(70, 40, 36, .28)";
    ctx.beginPath(); ctx.ellipse(p[0] * dpr(), p[1] * dpr() + 2 * dpr(), dw * 0.28, dh * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    if (visit.face < 0) {
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, fi * 48, 0, 48, 48, -1.2 * dpr(), 0, dw, dh);
      ctx.drawImage(img, fi * 48, 0, 48, 48, 1.2 * dpr(), 0, dw, dh);
      ctx.drawImage(img, fi * 48, 0, 48, 48, 0, 0, dw, dh);
    } else {
      ctx.drawImage(img, fi * 48, 0, 48, 48, dx - 1.2 * dpr(), dy, dw, dh);
      ctx.drawImage(img, fi * 48, 0, 48, 48, dx + 1.2 * dpr(), dy, dw, dh);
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
      drawLife();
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
    els.upgradeBtn.addEventListener("click", () => { sfx("click"); els.upgradeModal.hidden = false; renderUpgrades(); showTut(); });
    els.upgradeClose.addEventListener("click", () => { sfx("click"); els.upgradeModal.hidden = true; showTut(); });
    els.upgradeModal.addEventListener("click", (e) => { if (e.target === els.upgradeModal) { els.upgradeModal.hidden = true; showTut(); } });
    els.buyModes.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mode]");
      if (!btn) return;
      settings.buyMode = btn.dataset.mode;
      saveSettings();
      renderUpgrades();
    });
    els.welcomeOk.addEventListener("click", () => { sfx("coin"); collectOffline(); });
    els.tutNext.addEventListener("click", () => { sfx("click"); advanceTut(); });
    els.exportBtn.addEventListener("click", () => { sfx("click"); exportSave(); });
    els.importBtn.addEventListener("click", () => { sfx("click"); importSave(); });
    els.albumClose.addEventListener("click", () => { sfx("click"); els.albumModal.hidden = true; });
    els.albumModal.addEventListener("click", (e) => { if (e.target === els.albumModal) els.albumModal.hidden = true; });
    els.postOk.addEventListener("click", () => { sfx("click"); els.postModal.hidden = true; });
    bindPan();
    els.settingsClose.addEventListener("click", () => { sfx("click"); els.settingsModal.hidden = true; showTut(); });
    els.settingsModal.addEventListener("click", (e) => { if (e.target === els.settingsModal) { els.settingsModal.hidden = true; showTut(); } });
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
    els.sellBtn.addEventListener("click", sellStore);
    els.celeOk.addEventListener("click", () => { sfx("click"); els.cele.hidden = true; startStageChoice(); });
    els.tapSell.addEventListener("click", tapSale);
    window.addEventListener("pointerdown", unlockAudio, { once: true });
    window.addEventListener("resize", resizeFx);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) save();
      else {
        lastTs = performance.now();
        applyOffline();
        if ((state.pendingOffline || 0) >= 0.05) {
          closeChoice(false);
          showWelcome();
        }
        ui();
      }
    });
    window.addEventListener("pagehide", save);
  }

  async function boot() {
    await maybeLoadKit();
    applySettingsLive();
    applyOffline();
    if (!state.owned.length && state.money < 1) state.money = stage().grant;
    bind();
    els.boot.hidden = true;
    els.app.hidden = false;
    resetCam();
    if ((state.pendingOffline || 0) >= 0.05) showWelcome();
    else if (state.pendingBoost) startStageChoice();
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
