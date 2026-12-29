(() => {
  const SAVE = "liuuj-oo-save-v1";
  const SETTINGS = "liuuj-oo-settings-v1";
  const TICK_MS = 100;

  const I18N = {
    he: {
      money: "כסף", income: "הכנסה", fill: "מילוי החנות", stars: "כוכבים",
      offer: "בחרו פריט אחד לחנות", tap: "מכירה ידנית",
      sell: "מכרו את החנות ועברו לשלב הבא", sold: "החנות נמכרה!",
      soldBody: "קיבלתם כוכבי יוקרה. המיקום הבא מחכה.",
      prestigeLoop: "אימפריה חדשה", prestigeLoopBody: "החנות נמכרה שוב. הבונוס נשאר, והיוקרה עולה.",
      continue: "המשך", mute: "השתקה", unmute: "צליל", admin: "כלי בדיקה", close: "סגור",
      add100: "+$100", add1k: "+$1,000", add10k: "+$10,000",
      spd1: "מהירות ×1", spd3: "מהירות ×3", spd10: "מהירות ×10",
      jump: "קפיצה לשלב", reset: "איפוס שמירה", fillNow: "מלא שלב",
      offline: "הכנסה בזמן שלא הייתם", needCash: "אין מספיק כסף", lang: "EN",
      perSec: "/שנ׳", delta: "אחרי קנייה", owned: "פריטים",
      settings: "הגדרות", music: "עוצמת מוזיקה", sfx: "עוצמת אפקטים", bright: "בהירות",
      gear: "הגדרות",
    },
    en: {
      money: "Cash", income: "Income", fill: "Store fill", stars: "Stars",
      offer: "Pick one item for the store", tap: "Manual sale",
      sell: "Sell the store and move up", sold: "Store sold!",
      soldBody: "You earned prestige stars. The next location is ready.",
      prestigeLoop: "New empire", prestigeLoopBody: "The store sold again. Your bonus stays and luxury grows.",
      continue: "Continue", mute: "Mute", unmute: "Sound", admin: "Testing tools", close: "Close",
      add100: "+$100", add1k: "+$1,000", add10k: "+$10,000",
      spd1: "Speed ×1", spd3: "Speed ×3", spd10: "Speed ×10",
      jump: "Jump stage", reset: "Reset save", fillNow: "Fill stage",
      offline: "Earnings while you were away", needCash: "Not enough cash", lang: "עב",
      perSec: "/s", delta: "After buy", owned: "Items",
      settings: "Settings", music: "Music volume", sfx: "SFX volume", bright: "Brightness",
      gear: "Settings",
    },
  };

  const CATS = {
    socks: { he: "גרביים", en: "Socks", value: 0.08, hue: 18 },
    shirts: { he: "חולצות", en: "Shirts", value: 0.12, hue: 200 },
    jeans: { he: "ג׳ינס", en: "Jeans", value: 0.18, hue: 220 },
    underwear: { he: "הלבשה תחתונה", en: "Underwear", value: 0.14, hue: 330 },
    earrings: { he: "עגילים", en: "Earrings", value: 0.16, hue: 48 },
    jewelry: { he: "תכשיטים", en: "Jewelry", value: 0.24, hue: 42 },
    jackets: { he: "ז׳קטים", en: "Jackets", value: 0.22, hue: 12 },
    dresses: { he: "שמלות", en: "Dresses", value: 0.26, hue: 310 },
    bags: { he: "תיקים", en: "Bags", value: 0.28, hue: 28 },
    shoes: { he: "נעליים", en: "Shoes", value: 0.3, hue: 8 },
    coats: { he: "מעילים", en: "Coats", value: 0.32, hue: 250 },
    luxury: { he: "יוקרה", en: "Luxury", value: 0.42, hue: 46 },
  };

  const STAGES = [
    { id: 1, he: "חדר שינה שבור", en: "Broken bedroom", cats: ["socks", "shirts"], fill: 8, grant: 12, base: 0.22 },
    { id: 2, he: "דוכן בפינה", en: "Corner stall", cats: ["socks", "shirts", "jeans"], fill: 10, grant: 28, base: 0.4 },
    { id: 3, he: "חנות שכונתית", en: "Neighborhood shop", cats: ["socks", "shirts", "jeans", "underwear", "earrings"], fill: 12, grant: 70, base: 0.7 },
    { id: 4, he: "בוטיק רחוב", en: "Street boutique", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets"], fill: 14, grant: 180, base: 1.2 },
    { id: 5, he: "חנות בקניון", en: "Mall store", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags"], fill: 16, grant: 420, base: 2.1 },
    { id: 6, he: "חנות הדגל", en: "Flagship store", cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "jackets", "dresses", "bags", "shoes", "coats"], fill: 18, grant: 900, base: 3.4 },
    { id: 7, he: "אימפריית היוקרה", en: "Luxury empire", cats: Object.keys(CATS), fill: 20, grant: 1800, base: 5.2 },
  ];

  const PAL = [
    null,
    { sky0: "#f4d2c4", sky1: "#e7b49c", wall: "#e8c2b0", wall2: "#d4a894", floor: "#c9a07c", floor2: "#b88c68", trim: "#a06e58" },
    { sky0: "#d4efff", sky1: "#f0d0b4", wall: "#f0d2b8", wall2: "#ddb898", floor: "#d2b08a", floor2: "#c09a74", trim: "#b07a52" },
    { sky0: "#ffe8d8", sky1: "#f0cbb4", wall: "#f6d8c8", wall2: "#e6c0ac", floor: "#e0c09a", floor2: "#cba882", trim: "#c48a68" },
    { sky0: "#f8e4ee", sky1: "#f0d0c4", wall: "#f7e0ea", wall2: "#e8c8d6", floor: "#ead0b4", floor2: "#d4b494", trim: "#c89888" },
    { sky0: "#e8f4ff", sky1: "#f6e4d4", wall: "#f4ebe4", wall2: "#e4d4c8", floor: "#efe0cc", floor2: "#dcc8b0", trim: "#c8b090" },
    { sky0: "#fff4e8", sky1: "#f0dcc4", wall: "#f8ead8", wall2: "#e8d0b4", floor: "#ead4b0", floor2: "#d4bc94", trim: "#c4a060" },
    { sky0: "#fff8ee", sky1: "#f4e0c4", wall: "#fff4ea", wall2: "#f0dcc0", floor: "#f0e0c0", floor2: "#e0c898", trim: "#d4b060" },
  ];

  const NAMES = {
    socks: [["גרביים מפוספסים", "Striped socks"], ["גרבי צמר", "Wool socks"], ["גרבי ספורט", "Sport socks"], ["גרביים זוהרים", "Glow socks"], ["סט גרביים", "Sock set"], ["גרבי תחרה", "Lace socks"]],
    shirts: [["חולצת בית", "House tee"], ["חולצת פסים", "Stripe shirt"], ["חולצת כותנה", "Cotton shirt"], ["חולצת לוגו", "Logo tee"], ["חולצת פשתן", "Linen shirt"], ["חולצת ערב", "Evening shirt"]],
    jeans: [["ג׳ינס ישר", "Straight jeans"], ["ג׳ינס בהיר", "Light jeans"], ["ג׳ינס רחב", "Wide jeans"], ["ג׳ינס כהה", "Dark jeans"], ["ג׳ינס משופשף", "Washed jeans"]],
    underwear: [["סט כותנה", "Cotton set"], ["סט תחרה", "Lace set"], ["סט יומי", "Daily set"], ["סט משי", "Silk set"]],
    earrings: [["עגילי חישוק", "Hoop earrings"], ["עגילי פנינה", "Pearl earrings"], ["עגילי כוכב", "Star earrings"], ["עגילי טיפה", "Drop earrings"]],
    jewelry: [["שרשרת דקה", "Fine chain"], ["צמיד זהב", "Gold bracelet"], ["טבעת עדינה", "Soft ring"], ["סט תכשיטים", "Jewelry set"]],
    jackets: [["ז׳קט ג׳ינס", "Denim jacket"], ["בלייזר רך", "Soft blazer"], ["ז׳קט עור", "Leather jacket"], ["ז׳קט ערב", "Evening jacket"]],
    dresses: [["שמלת קיץ", "Summer dress"], ["שמלת ערב", "Evening dress"], ["שמלת פשתן", "Linen dress"], ["שמלת משי", "Silk dress"]],
    bags: [["תיק בד", "Cloth bag"], ["תיק צד", "Side bag"], ["תיק ערב", "Evening bag"], ["תיק עור", "Leather bag"]],
    shoes: [["סניקרס", "Sneakers"], ["נעלי בית", "Loafers"], ["עקבים", "Heels"], ["מגפיים", "Boots"]],
    coats: [["מעיל צמר", "Wool coat"], ["מעיל גשם", "Rain coat"], ["מעיל ערב", "Evening coat"], ["פרווה מלאכותית", "Faux fur"]],
    luxury: [["סט זהב", "Gold set"], ["שמלת קוטור", "Couture gown"], ["תיק יוקרה", "Luxury bag"], ["שעון LIUU JOO", "LIUU JOO watch"]],
  };

  const BOOSTS = ["flat", "cat", "customers", "price", "combo", "offline"];
  const $ = (id) => document.getElementById(id);
  const els = {
    boot: $("boot"), app: $("app"), money: $("moneyVal"), income: $("incomeVal"),
    stage: $("stageName"), fillLbl: $("fillLbl"), starsLbl: $("starsLbl"), fillBar: $("fillBar"),
    cards: $("cards"), offerTitle: $("offerTitle"), sellBtn: $("sellBtn"), tapSell: $("tapSell"),
    scene: $("scene"), room: $("room"), floats: $("floats"), fx: $("fx"),
    mute: $("muteBtn"), lang: $("langBtn"), settingsBtn: $("settingsBtn"),
    settingsModal: $("settingsModal"), settingsTitle: $("settingsTitle"), settingsClose: $("settingsClose"),
    musicVol: $("musicVol"), sfxVol: $("sfxVol"), brightVol: $("brightVol"),
    lblMusic: $("lblMusic"), lblSfx: $("lblSfx"), lblBright: $("lblBright"),
    adminModal: $("adminModal"), adminGrid: $("adminGrid"), adminTitle: $("adminTitle"), adminClose: $("adminClose"),
    cele: $("celeModal"), celeTitle: $("celeTitle"), celeBody: $("celeBody"), celeOk: $("celeOk"),
    toast: $("toast"), lblMoney: $("lblMoney"), lblIncome: $("lblIncome"), brand: $("brandBtn"),
  };

  let settings = loadSettings();
  let state = load() || fresh();
  let offer = [];
  let lastTs = performance.now();
  let acc = 0, saveAcc = 0, roomAcc = 0, walkT = 0;
  let particles = [];
  let fxOn = false;
  let brandTaps = 0, brandTimer = 0;
  let audioCtx = null, masterGain = null, musicGain = null, sfxGain = null;
  let musicTimer = 0, musicStep = 0, musicStarted = false;

  function t(key) { return I18N[state.lang][key]; }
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
      v: 1, lang: "he", muted: false, money: 12, stage: 1, stars: 0,
      owned: [], runEarn: 0, lifeEarn: 0, last: Date.now(), speed: 1, prestigeCount: 0,
    };
  }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || s.v !== 1) return null;
      return Object.assign(fresh(), s);
    } catch { return null; }
  }
  function save() {
    state.last = Date.now();
    try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch {}
  }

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
  function income() { return incomeOf(state.owned, state.stage, state.stars); }

  function itemCost(cat, ownedN, stg) {
    const base = 6 + CATS[cat].value * 40 + stg * 3;
    return Math.round(base * Math.pow(1.16, ownedN) * (1 + (stg - 1) * 0.35));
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
    const he = state.lang === "he";
    const cat = CATS[it.cat][state.lang];
    if (it.boost === "flat") return "+" + fmt(it.val).slice(1) + (he ? " לשנייה" : "/s");
    if (it.boost === "cat") return (he ? "מכפיל " : "") + cat + " ×" + it.val;
    if (it.boost === "customers") return (he ? "יותר לקוחות ×" : "More customers ×") + it.val;
    if (it.boost === "price") return (he ? "מחירים גבוהים ×" : "Higher prices ×") + it.val;
    if (it.boost === "combo") return he ? "בונוס סט: 3 מאותה קטגוריה" : "Set bonus: 3 of this category";
    return he ? "הכנסה לא מקוונת +" + Math.round(it.val * 100) + "%" : "Offline earnings +" + Math.round(it.val * 100) + "%";
  }
  function makeItem(cat, idx, stg, ownedN) {
    const names = NAMES[cat];
    const nm = names[idx % names.length];
    const boost = BOOSTS[(idx + stg + cat.length) % BOOSTS.length];
    const rarity = idx % 3;
    return {
      id: cat + "-" + stg + "-" + idx + "-" + ownedN,
      cat, he: nm[0], en: nm[1], boost, rarity,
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
    sfx("buy");
    burst(0.5, 0.55, it.hue);
    floatNum("+" + CATS[it.cat][state.lang]);
    renderStore();
    rollOffer();
    save();
    ui();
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
    rollOffer();
    renderStore();
    save();
    ui();
  }
  function showCele(loop, gained) {
    els.cele.hidden = false;
    els.celeTitle.textContent = loop ? t("prestigeLoop") : t("sold");
    els.celeBody.textContent = (loop ? t("prestigeLoopBody") : t("soldBody")) + " +" + gained + " ★";
    els.celeOk.textContent = t("continue");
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
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "he" ? "rtl" : "ltr";
    els.lblMoney.textContent = t("money");
    els.lblIncome.textContent = t("income");
    els.money.textContent = fmt(state.money);
    els.income.textContent = fmt(income()) + t("perSec");
    els.stage.textContent = stage()[state.lang] + " · " + t("owned") + " " + state.owned.length + "/" + stage().fill;
    els.fillLbl.textContent = t("fill");
    els.starsLbl.textContent = t("stars") + " " + state.stars + " · ×" + prestigeMult().toFixed(2);
    els.fillBar.style.width = Math.min(100, (state.owned.length / stage().fill) * 100) + "%";
    els.offerTitle.textContent = t("offer");
    els.tapSell.textContent = t("tap");
    els.sellBtn.hidden = !canSell();
    els.sellBtn.textContent = t("sell");
    els.mute.textContent = state.muted ? "🔇" : "🔊";
    els.mute.setAttribute("aria-pressed", state.muted ? "true" : "false");
    els.mute.setAttribute("aria-label", state.muted ? t("unmute") : t("mute"));
    els.lang.textContent = t("lang");
    els.settingsBtn.setAttribute("aria-label", t("gear"));
    els.settingsBtn.title = t("gear");
    els.settingsTitle.textContent = t("settings");
    els.lblMusic.textContent = t("music");
    els.lblSfx.textContent = t("sfx");
    els.lblBright.textContent = t("bright");
    els.settingsClose.textContent = t("close");
    els.scene.dataset.stage = String(state.stage);
    applySettingsLive();
    renderOffer();
  }

  function renderOffer() {
    els.cards.innerHTML = "";
    const now = income();
    offer.forEach((it) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card";
      btn.disabled = state.money < it.cost;
      const next = incomeOf(state.owned.concat([it]), state.stage, state.stars);
      btn.innerHTML = `<span class="cat">${CATS[it.cat][state.lang]}</span>
        <span class="nm">${it[state.lang]}</span>
        <span class="boost">${boostText(it)}</span>
        <span class="cost">${fmt(it.cost)}</span>
        <span class="delta">${t("delta")}: ${fmt(next)}${t("perSec")}</span>`;
      btn.addEventListener("click", () => buy(it));
      els.cards.appendChild(btn);
    });
  }

  function dpr() { return Math.min(2, window.devicePixelRatio || 1); }
  function fitCanvas(c) {
    const r = els.scene.getBoundingClientRect();
    const w = Math.max(1, Math.floor(r.width * dpr()));
    const h = Math.max(1, Math.floor(r.height * dpr()));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    c.style.width = r.width + "px";
    c.style.height = r.height + "px";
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

  function drawCloth(ctx, x, y, it, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const c = `hsl(${it.hue} 52% 62%)`;
    const d = `hsl(${it.hue} 42% 42%)`;
    ctx.fillStyle = c;
    if (it.cat === "socks") {
      ctx.fillRect(-4, -14, 6, 12); ctx.fillRect(-4, -4, 12, 5);
    } else if (it.cat === "jeans") {
      ctx.fillRect(-6, -14, 12, 6); ctx.fillRect(-6, -8, 5, 14); ctx.fillRect(1, -8, 5, 14);
    } else if (it.cat === "dresses") {
      ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(4, -14); ctx.lineTo(9, 8); ctx.lineTo(-9, 8); ctx.fill();
    } else if (it.cat === "bags") {
      ctx.fillRect(-7, -6, 14, 12); ctx.strokeStyle = d; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -6, 5, Math.PI, 0); ctx.stroke();
    } else if (it.cat === "shoes") {
      ctx.fillRect(-8, -2, 12, 6); ctx.fillRect(2, 0, 8, 4);
    } else if (it.cat === "earrings" || it.cat === "jewelry" || it.cat === "luxury") {
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = d; ctx.beginPath(); ctx.arc(0, -8, 2.2, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(0, -14); ctx.lineTo(8, -8); ctx.lineTo(6, 8); ctx.lineTo(-6, 8); ctx.fill();
    }
    ctx.restore();
  }

  function drawRoom() {
    fitCanvas(els.room);
    const ctx = els.room.getContext("2d");
    const W = els.room.width, H = els.room.height;
    const pal = PAL[state.stage] || PAL[1];
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, pal.sky0); g.addColorStop(1, pal.sky1);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    const tiles = 7;
    const tw = Math.max(16, Math.min(W / 15.2, H / 13.2));
    const th = tw * 0.5;
    const wallH = tw * 2.15;
    const roomH = tiles * th * 2 + wallH;
    const ox = W * 0.5;
    const oy = Math.max(wallH + 8 * dpr(), (H - roomH) * 0.38 + wallH);

    const fl = iso(ox, oy, tw, th, 0, 0, 0);
    const fr = iso(ox, oy, tw, th, tiles, 0, 0);
    const br = iso(ox, oy, tw, th, tiles, tiles, 0);
    const bl = iso(ox, oy, tw, th, 0, tiles, 0);
    poly(ctx, [
      iso(ox, oy, tw, th, 0, 0, wallH), iso(ox, oy, tw, th, tiles, 0, wallH), fr, fl,
    ], pal.wall);
    poly(ctx, [
      iso(ox, oy, tw, th, 0, 0, wallH), iso(ox, oy, tw, th, 0, tiles, wallH), bl, fl,
    ], pal.wall2);

    for (let y = 0; y < tiles; y++) {
      for (let x = 0; x < tiles; x++) {
        const p0 = iso(ox, oy, tw, th, x, y, 0);
        const p1 = iso(ox, oy, tw, th, x + 1, y, 0);
        const p2 = iso(ox, oy, tw, th, x + 1, y + 1, 0);
        const p3 = iso(ox, oy, tw, th, x, y + 1, 0);
        poly(ctx, [p0, p1, p2, p3], (x + y) % 2 ? pal.floor : pal.floor2);
      }
    }

    const win = iso(ox, oy, tw, th, 2.1, 0.05, wallH * 0.72);
    ctx.fillStyle = state.stage === 1 ? "#c9dce8" : "#bfe6f7";
    ctx.fillRect(win[0] - tw * 0.7, win[1] - th * 1.4, tw * 1.5, th * 2.2);
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 3 * dpr();
    ctx.strokeRect(win[0] - tw * 0.7, win[1] - th * 1.4, tw * 1.5, th * 2.2);

    if (state.stage === 1) {
      box(ctx, ox, oy, tw, th, 0.6, 3.6, 2.1, 1.5, tw * 0.45, "#c98996", "#b57482", "#a86876");
      box(ctx, ox, oy, tw, th, 4.6, 4.8, 1.1, 1.0, tw * 0.4, "#d8b48a", "#c49a70", "#b88a60");
    } else {
      box(ctx, ox, oy, tw, th, 0.5, 4.6, 1.8, 1.2, tw * 0.55, "#f0d2a8", "#d8b488", "#c8a070");
    }
    box(ctx, ox, oy, tw, th, 4.8, 0.6, 0.35, 2.4, tw * (1.1 + state.stage * 0.08), "#d8b48a", "#c09668", "#b08458");
    box(ctx, ox, oy, tw, th, 4.7, 4.5, 1.6, 1.1, tw * 0.5, pal.trim, "#b88868", "#a87858");
    if (state.stage >= 3) box(ctx, ox, oy, tw, th, 0.5, 0.6, 0.7, 0.7, tw * 0.7, "#8dca90", "#6eaa74", "#5e9864");
    if (state.stage >= 5) box(ctx, ox, oy, tw, th, 2.6, 0.5, 1.6, 0.4, tw * 0.9, "#f4e0b0", "#d8c090", "#c8b080");
    if (state.stage >= 6) {
      const lamp = iso(ox, oy, tw, th, 3.4, 3.2, tw * 2.2);
      ctx.fillStyle = "#ffe7a0";
      ctx.beginPath(); ctx.arc(lamp[0], lamp[1], tw * 0.28, 0, Math.PI * 2); ctx.fill();
    }

    const sign = iso(ox, oy, tw, th, 3.3, 0.08, wallH * 0.55);
    ctx.fillStyle = state.stage >= 6 ? "#2d2430" : "#fff6ee";
    ctx.fillRect(sign[0] - tw * 1.15, sign[1] - 10 * dpr(), tw * 2.3, 18 * dpr());
    ctx.fillStyle = state.stage >= 6 ? "#f3d48a" : "#a14d68";
    ctx.font = `700 ${11 * dpr()}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("LIUU JOO", sign[0], sign[1] + 3 * dpr());

    state.owned.forEach((it, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const p = iso(ox, oy, tw, th, 1.3 + col * 0.85, 1.5 + row * 0.85, tw * 0.35);
      drawCloth(ctx, p[0], p[1], it, dpr() * 0.95);
    });

    const nCust = Math.min(4, 1 + Math.floor(state.owned.length / 4) + Math.floor(state.stage / 3));
    for (let i = 0; i < nCust; i++) {
      const u = (walkT * 0.15 + i * 0.27) % 1;
      const x = 1.2 + Math.sin(u * Math.PI * 2) * 1.8 + 2.2;
      const y = 2.4 + Math.cos(u * Math.PI * 2) * 1.5 + 1.4;
      const p = iso(ox, oy, tw, th, x, y, 0);
      ctx.fillStyle = `hsl(${18 + i * 38} 42% 58%)`;
      ctx.beginPath(); ctx.ellipse(p[0], p[1] - 10 * dpr(), 6 * dpr(), 10 * dpr(), 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f3d2c0";
      ctx.beginPath(); ctx.arc(p[0], p[1] - 22 * dpr(), 5 * dpr(), 0, Math.PI * 2); ctx.fill();
    }
  }

  function renderStore() { drawRoom(); }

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
    fitCanvas(els.room);
    drawRoom();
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
  function openAdmin() {
    els.adminModal.hidden = false;
    els.adminTitle.textContent = t("admin");
    els.adminClose.textContent = t("close");
    const jumpLabel = t("jump") + " " + (state.stage % 7 + 1);
    els.adminGrid.innerHTML = "";
    const acts = [
      [t("add100"), () => { state.money += 100; }],
      [t("add1k"), () => { state.money += 1000; }],
      [t("add10k"), () => { state.money += 10000; }],
      [t("spd1"), () => { state.speed = 1; }],
      [t("spd3"), () => { state.speed = 3; }],
      [t("spd10"), () => { state.speed = 10; }],
      [jumpLabel, () => { state.stage = state.stage % 7 + 1; state.owned = []; state.money += stage().grant; rollOffer(); renderStore(); }],
      [t("fillNow"), () => {
        while (state.owned.length < stage().fill) {
          state.owned.push(makeItem(stage().cats[state.owned.length % stage().cats.length], state.owned.length, state.stage, state.owned.length));
        }
        renderStore();
      }],
      [t("reset"), () => { localStorage.removeItem(SAVE); state = fresh(); rollOffer(); renderStore(); }],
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
      if (roomAcc > 0.08) { drawRoom(); roomAcc = 0; }
      els.money.textContent = fmt(state.money);
      els.income.textContent = fmt(income()) + t("perSec");
      if (offer.length) [...els.cards.children].forEach((btn, i) => { if (offer[i]) btn.disabled = state.money < offer[i].cost; });
      if (Math.random() < 0.008 * (state.speed || 1) && state.owned.length) sfx("cust");
    }
    requestAnimationFrame(loop);
  }

  function bind() {
    els.mute.addEventListener("click", () => {
      unlockAudio();
      state.muted = !state.muted;
      applySettingsLive();
      if (!state.muted) startMusic();
      sfx("click");
      save(); ui();
    });
    els.lang.addEventListener("click", () => {
      unlockAudio(); sfx("click");
      state.lang = state.lang === "he" ? "en" : "he";
      save(); ui(); renderStore();
    });
    els.settingsBtn.addEventListener("click", openSettings);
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
    els.celeOk.addEventListener("click", () => { sfx("click"); els.cele.hidden = true; });
    els.tapSell.addEventListener("click", tapSale);
    els.brand.addEventListener("click", () => {
      brandTaps++;
      clearTimeout(brandTimer);
      brandTimer = setTimeout(() => { brandTaps = 0; }, 800);
      if (brandTaps >= 5) { brandTaps = 0; openAdmin(); }
    });
    let stagePress = 0;
    els.stage.addEventListener("pointerdown", () => { stagePress = Date.now(); });
    els.stage.addEventListener("pointerup", () => { if (Date.now() - stagePress > 900) openAdmin(); });
    window.addEventListener("keydown", (e) => {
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

  function boot() {
    applySettingsLive();
    applyOffline();
    if (!state.owned.length && state.money < 1) state.money = stage().grant;
    bind();
    rollOffer();
    ui();
    els.boot.hidden = true;
    els.app.hidden = false;
    resizeFx();
    requestAnimationFrame(loop);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
