(() => {
  const L = window.LIUULogic;
  const SAVE = "liuuj-oo-save-v1";
  const SETTINGS = "liuuj-oo-settings-v1";
  const GATE_STORE = "liuuj-oo-k2";
  const GATE_HASH = "397c527b61e10df5ab2ae88bcc3df758bbe3fe94d07341f39c73d0185eda5a77";
  const TICK_MS = 100;

  const TXT = {
    posted: "Posted!", resting: "Mascot is resting",
    sold: "Store sold!",
    soldBody: "The next location is ready.",
    prestigeLoop: "New shop",
    prestigeLoopBody: "The boutique sold. Your bonus stays and a new bedroom run begins.",
    mute: "Mute", unmute: "Sound",
    album: "Album", viral: "Viral",
    walkedIn: "An influencer just walked in!", left: "They left...",
    postedVideo: "posted a video of LIUU JOO!", followers: "followers",
    offline: "Earnings while you were away", needCash: "Not enough cash",
    owned: "Items", pick: "Pick an item", boost: "Pick a boost",
    startHelp: "A little help to start", pickItem: "Marketplace",
    welcome: "Welcome back", collect: "Collect", upgrades: "Upgrades",
    exported: "Save copied", imported: "Save imported", badSave: "That save string did not work",
    waitPick: "Next pick", swap: "Swap", buy: "Buy",
    sellAsk: "Sell this store?", sellYes: "Sell and move on", sellNo: "Keep playing",
    ending: "Boutique complete",
    endingBody: "You sold the LIUU JOO boutique. Replay from the bedroom with your stars, or keep the bonus and start again.",
  };

  const CATS = L.CATS;
  const STAGES = L.STAGES;
  const UPGRADES = L.UPGRADES;
  const TUTS = [
    "Pick one starting boost. Mom's cash or Dad's shirts both work.",
    "Open the marketplace and buy a listing. Slots fill as you buy.",
    "Tap Manual sale whenever you want a little extra cash.",
    "When a category is full, swap in a pricier piece. Sell whenever you are ready.",
  ];

  const STAGE_BOOSTS = L.STAGE_BOOSTS;
  const INFLUENCERS = [
    { id: 1, handle: "@tinyhanger", walk: true, special: true, frames: { Idle: 6, Walk: 6, Special: 6 } },
    { id: 2, handle: "@stallstar", walk: true, special: true, frames: { Idle: 4, Walk: 6, Special: 4 } },
    { id: 3, handle: "@blockpartyfit", walk: true, special: true, frames: { Idle: 4, Walk: 6, Special: 6 } },
  ];

  const $ = (id) => document.getElementById(id);
  const els = {
    boot: $("boot"), app: $("app"), money: $("moneyVal"), income: $("incomeVal"),
    stage: $("stageName"), cards: $("cards"), sellBtn: $("sellBtn"), tapSell: $("tapSell"),
    offerTitle: $("offerTitle"), marketLead: $("marketLead"),
    room: $("room"), floats: $("floats"), fx: $("fx"),
    mute: $("muteBtn"), settingsBtn: $("settingsBtn"), cat: $("cat"), flash: $("flash"),
    starsVal: $("starsVal"), slotRow: $("slotRow"), storeWorth: $("storeWorth"),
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
    nextGoal: $("nextGoal"), sellModal: $("sellModal"), sellYes: $("sellYes"), sellNo: $("sellNo"),
    sellAskBody: $("sellAskBody"), catHit: $("catHit"), infHit: $("infHit"),
  };

  let settings = loadSettings();
  let state = load() || fresh();
  let offer = [];
  let lastTs = Date.now();
  let acc = 0, saveAcc = 0, walkT = 0;
  let particles = [];
  let fxOn = false;
  let audioCtx = null, masterGain = null, musicGain = null, sfxGain = null;
  let musicTimer = 0, musicStep = 0, musicStarted = false;
  let choiceOpen = false;
  let choiceSeq = 0;
  let boostOffer = [];
  let catImgs = null;
  let catReady = false;
  let mascot = { x: 0.42, y: 0.78, tx: 0.42, ty: 0.78, mode: "idle", wait: 1.6, face: 1, frame: 0, anim: 0, pose: 0 };
  let infImgs = {};
  let albumImgs = {};
  let visit = null;
  let infMinute = 0;
  let roomBox = { x: 0, y: 0, w: 1, h: 1, floorY: 0 };
  let pickWasReady = true;
  let ringUntil = 0;

  function t(key) { return TXT[key]; }
  function stage() { return STAGES[state.stage - 1]; }
  function fmt(n) { return L.fmt(n); }

  function defaultSettings() { return L.defaultSettings(); }
  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS);
      if (!raw) return defaultSettings();
      return L.clampSettings(JSON.parse(raw));
    } catch { return defaultSettings(); }
  }
  function saveSettings() {
    try { localStorage.setItem(SETTINGS, JSON.stringify(settings)); } catch {}
  }

  function fresh() { return L.fresh(); }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE);
      if (!raw) return null;
      if (raw.indexOf("LIUUJOO") === 0) return L.decodeSave(raw);
      return L.migrateSave(raw);
    } catch { return null; }
  }
  function save() {
    state.last = Date.now();
    try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch {}
  }

  function defaultBoost() { return L.defaultBoost(); }
  function upLevel(id) { return L.upLevel(state, id); }
  function upgradeBundle(up, mode) { return L.upgradeBundle(state, up, mode); }
  function income() { return L.income(state); }
  function incomeNow(owned) { return L.incomeNow(state, owned); }

  function makeItem(cat, idx, stg, ownedN) {
    const disc = (state.stageBoost && state.stageBoost.discount) || 0;
    return L.makeItem(cat, idx, stg, ownedN, disc);
  }

  function rollOffer() {
    if (state.pendingBoost) return;
    const pool = L.stageOffers(state).filter((it) => L.canPlace(state, it));
    pool.sort(() => Math.random() - 0.5);
    const picked = [];
    const seen = {};
    for (const it of pool) {
      if (picked.length >= 4) break;
      const key = it.cat + ":" + it.name;
      if (seen[key] && picked.length < 3) continue;
      seen[key] = true;
      picked.push(it);
    }
    if (!picked.length && pool.length) picked.push(pool[0]);
    const swapPick = pool.find((it) => L.isCatFull(state, it.cat) && L.canPlace(state, it));
    if (swapPick && !picked.some((it) => it.cat === swapPick.cat && L.isCatFull(state, it.cat))) {
      if (picked.length >= 4) picked[picked.length - 1] = swapPick;
      else picked.push(swapPick);
    }
    if (picked.length && state.money < Math.min(...picked.map((it) => it.cost)) && income() * 180 < Math.min(...picked.map((it) => it.cost))) {
      picked[0].cost = Math.max(4, Math.round(state.money + income() * 90));
    }
    offer = picked;
    renderOffer();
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
    if (els.marketLead) els.marketLead.hidden = true;
    els.cards.innerHTML = "";
    boostOffer.forEach((b) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card boost boost-" + (b.kind === "cash" ? "cash" : b.kind === "shirts" ? "shirts" : b.kind);
      btn.innerHTML = `<span class="meta">
          <span class="nm">${b.title}</span>
          <span class="flavor">${b.flavor}</span>
          <span class="boost">${L.boostEffect(b)}</span>
        </span>`;
      btn.addEventListener("click", () => pickBoost(b));
      els.cards.appendChild(btn);
    });
  }
  function pickBoost(b) {
    unlockAudio();
    sfx("click");
    L.applyStageBoost(state, b);
    boostOffer = [];
    closeChoice(true);
    renderStore();
    save();
    ui();
    rollOffer();
  }

  function applyOffline() { L.applyOffline(state, Date.now()); }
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
    L.collectOffline(state);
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
  function encodeSave() { return L.encodeSave(state); }
  function decodeSave(raw) { return L.decodeSave(raw); }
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
    if (!L.pickReady(state)) { toast(t("waitPick") + " · " + L.fmtWait(state.pickCdLeft)); sfx("deny"); return; }
    if (state.money < it.cost) { toast(t("needCash")); sfx("deny"); return; }
    if (!L.canPlace(state, it)) { toast("That piece is not better than what you have"); sfx("deny"); return; }
    const before = income();
    const kind = L.buyItem(state, it);
    if (!kind) { toast(t("needCash")); sfx("deny"); return; }
    sfx("register");
    const delta = income() - before;
    floatNum((kind === "swap" ? "Swap " : "+") + fmt(delta) + "/s");
    closeChoice(true);
    offer = [];
    renderStore();
    save();
    ui();
  }

  function canSell() { return L.canSell(state); }
  function askSell() {
    if (!canSell()) return;
    unlockAudio();
    sfx("click");
    els.sellAskBody.textContent = "Sell for " + fmt(L.sellProceeds(state)) + "? The price follows what is in the shop.";
    els.sellModal.hidden = false;
  }
  let pendingLoop = null;
  function sellStore() {
    if (!canSell()) return;
    unlockAudio();
    els.sellModal.hidden = true;
    const loop = state.stage === 3;
    const proceeds = L.sellProceeds(state);
    const gained = loop ? L.prestigeGain(state) : L.applyPrestige(state);
    sfx("prestige");
    burst(0.5, 0.4, 42, 42);
    showCele(loop, gained, proceeds);
    closeChoice(false);
    offer = [];
    visit = null;
    if (loop) pendingLoop = { gained, proceeds };
    else {
      loadStageInfluencer();
      L.scheduleVisit(state);
      renderStore();
      save();
      ui();
    }
  }
  function finishLoop() {
    if (!pendingLoop) return;
    pendingLoop = null;
    L.applyPrestige(state);
    loadStageInfluencer();
    L.scheduleVisit(state);
    renderStore();
    save();
    ui();
  }
  function showCele(loop, gained, proceeds) {
    els.cele.hidden = false;
    els.celeTitle.textContent = loop ? t("ending") : t("sold");
    els.celeBody.textContent = "Sold for " + fmt(proceeds) + ". " + (loop ? t("endingBody") : t("soldBody")) + " +" + gained + " ★";
  }

  function tapSale() {
    unlockAudio();
    const gain = L.applyTap(state);
    sfx("register");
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

  function renderSlots() {
    const st = stage();
    els.slotRow.innerHTML = st.cats.map((cat) => {
      const n = L.slotCount(state, cat);
      const cap = st.slots[cat];
      return `<span class="slot-chip${n >= cap ? " full" : ""}">${CATS[cat].name} ${n}/${cap}</span>`;
    }).join("");
    const worth = L.storeValue(state);
    const sell = L.sellProceeds(state);
    els.storeWorth.textContent = sell === worth
      ? "Store value " + fmt(worth)
      : "Store value " + fmt(worth) + " · sell " + fmt(sell) + " with fill bonus";
    if (els.nextGoal) els.nextGoal.textContent = L.nextGoal(state);
  }

  function ui() {
    els.money.textContent = fmt(state.money);
    els.income.textContent = fmt(income()) + "/s";
    els.stage.textContent = stage().name;
    if (els.starsVal) els.starsVal.textContent = String(state.stars);
    renderSlots();
    els.sellBtn.hidden = !canSell();
    els.sellBtn.textContent = "Sell · " + fmt(L.sellProceeds(state));
    els.mute.setAttribute("aria-pressed", state.muted ? "true" : "false");
    els.mute.setAttribute("aria-label", state.muted ? t("unmute") : t("mute"));
    const ready = L.pickReady(state);
    const canPick = !state.pendingBoost && offer.length;
    els.choiceBadge.hidden = choiceOpen || !(state.pendingBoost || canPick || (!ready && !state.pendingBoost));
    if (state.pendingBoost) {
      els.choiceBadge.textContent = t("boost");
      els.choiceBadge.classList.remove("waiting");
    } else if (!ready) {
      els.choiceBadge.textContent = t("waitPick") + " " + L.fmtWait(state.pickCdLeft);
      els.choiceBadge.classList.add("waiting");
    } else {
      els.choiceBadge.textContent = t("pick");
      els.choiceBadge.classList.remove("waiting");
    }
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
    if (els.marketLead) els.marketLead.hidden = false;
    els.cards.innerHTML = "";
    offer.forEach((it) => {
      const full = L.isCatFull(state, it.cat);
      const low = full ? L.lowestInCat(state, it.cat) : null;
      const card = document.createElement("article");
      card.className = "market-card" + (state.money < it.cost ? " unaffordable" : "");
      const next = incomeNow(state.owned.concat([it]));
      card.innerHTML = `<div class="meta">
          <span class="cat">${CATS[it.cat].name}</span>
          <span class="nm">${it.name}</span>
          <div class="row"><span class="cost">${fmt(it.cost)}</span><span class="boost">Value ${fmt(it.value)}</span></div>
          <span class="delta">Income +${fmt(it.income)}/s · after ${fmt(next)}/s</span>
          ${full && low ? `<span class="flavor">Replaces ${low.name} (${fmt(low.value)})</span>` : `<span class="flavor">Fills a ${CATS[it.cat].name.toLowerCase()} slot</span>`}
        </div>`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "buy-btn";
      btn.textContent = full ? t("swap") : t("buy");
      btn.disabled = state.money < it.cost || !L.pickReady(state) || !L.canPlace(state, it);
      btn.addEventListener("click", () => buy(it));
      card.appendChild(btn);
      els.cards.appendChild(card);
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

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, rr);
    else {
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }
  }

  function layoutRoom() {
    const view = window.visualViewport;
    const vw = view ? view.width : window.innerWidth;
    const vh = view ? view.height : window.innerHeight;
    const phone = vw < 520;
    const hud = document.querySelector(".hud.panel");
    const top = (hud ? hud.getBoundingClientRect().bottom : (phone ? 168 : 124)) + 8;
    const bot = phone ? 124 : 118;
    const padX = phone ? 8 : 16;
    const maxW = vw - padX * 2;
    const maxH = Math.max(180, vh - top - bot);
    const fill = state.stage === 1 ? 0.9 : state.stage === 2 ? 0.96 : 1;
    const w = phone ? maxW * fill : maxW;
    const h = maxH * (state.stage === 1 ? 0.94 : 1);
    const x = (vw - w) / 2;
    const y = top + (maxH - h) / 2;
    roomBox = { x, y, w, h, floorY: y + h * 0.62 };
  }

  function paintSky(ctx, pal) {
    const g = ctx.createLinearGradient(0, 0, 0, els.room.height);
    g.addColorStop(0, pal.sky0);
    g.addColorStop(1, pal.sky1);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, els.room.width, els.room.height);
  }

  function paintWallTexture(ctx, x, y, w, h, kind) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    if (kind === "bedroom") {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, "#e8c4b0");
      g.addColorStop(1, "#d4a48c");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "rgba(168, 104, 88, .16)";
      for (let yy = y + 8; yy < y + h; yy += 18) {
        for (let xx = x + 8; xx < x + w; xx += 18) {
          ctx.beginPath(); ctx.arc(xx + ((yy / 18) % 2) * 9, yy, 2.4, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.strokeStyle = "rgba(140, 86, 70, .2)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 16; i++) {
        const yy = y + (i + 0.5) * (h / 16);
        ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy + 2); ctx.stroke();
      }
      ctx.fillStyle = "#c9a090";
      ctx.fillRect(x + w * 0.22, y + h * 0.38, 34, 22);
      ctx.strokeStyle = "#8a5a4a";
      ctx.strokeRect(x + w * 0.22, y + h * 0.38, 34, 22);
      ctx.fillStyle = "#e2c0ae";
      ctx.fillRect(x + w * 0.24, y + h * 0.41, 26, 14);
      ctx.fillStyle = "#b8907c";
      ctx.fillRect(x + w * 0.48, y + h * 0.62, 22, 16);
      ctx.strokeStyle = "#8a5a4a";
      ctx.strokeRect(x + w * 0.48, y + h * 0.62, 22, 16);
      ctx.strokeStyle = "rgba(110, 64, 52, .45)";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.78, y + h * 0.18);
      ctx.lineTo(x + w * 0.8, y + h * 0.28);
      ctx.lineTo(x + w * 0.76, y + h * 0.34);
      ctx.stroke();
    } else if (kind === "stall") {
      ctx.fillStyle = "#e8a24a";
      ctx.fillRect(x, y, w, h);
      const plank = 22;
      for (let i = 0; i < Math.ceil(w / plank); i++) {
        ctx.fillStyle = i % 2 ? "#f0b45c" : "#dc9440";
        ctx.fillRect(x + i * plank, y, plank - 2, h);
        ctx.strokeStyle = "rgba(120, 62, 24, .28)";
        ctx.beginPath(); ctx.moveTo(x + i * plank + plank - 2, y); ctx.lineTo(x + i * plank + plank - 2, y + h); ctx.stroke();
        ctx.strokeStyle = "rgba(255, 220, 150, .22)";
        ctx.beginPath(); ctx.moveTo(x + i * plank + 4, y + 6); ctx.quadraticCurveTo(x + i * plank + 10, y + h * 0.5, x + i * plank + 5, y + h - 6); ctx.stroke();
      }
    } else {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, "#f3c4d8");
      g.addColorStop(1, "#d98aaa");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "rgba(168, 72, 108, .32)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
      ctx.strokeRect(x + 20, y + 20, w - 40, h - 40);
      ctx.fillStyle = "rgba(255, 236, 244, .4)";
      for (let yy = y + 28; yy < y + h - 16; yy += 20) {
        for (let xx = x + 28; xx < x + w - 16; xx += 20) {
          ctx.beginPath();
          ctx.moveTo(xx, yy - 4);
          ctx.lineTo(xx + 4, yy);
          ctx.lineTo(xx, yy + 4);
          ctx.lineTo(xx - 4, yy);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function paintFloor(ctx, x, y, w, h, kind) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    if (kind === "bedroom") {
      const rows = 9;
      for (let i = 0; i < rows; i++) {
        ctx.fillStyle = i % 2 ? "#c48450" : "#d49860";
        ctx.fillRect(x, y + i * (h / rows), w, h / rows + 1);
        ctx.strokeStyle = "rgba(96, 52, 24, .32)";
        ctx.beginPath(); ctx.moveTo(x, y + i * (h / rows)); ctx.lineTo(x + w, y + i * (h / rows)); ctx.stroke();
        ctx.strokeStyle = "rgba(255, 220, 170, .2)";
        for (let xx = x + 12; xx < x + w; xx += 46) {
          ctx.beginPath(); ctx.moveTo(xx, y + i * (h / rows) + 4); ctx.lineTo(xx + 18, y + i * (h / rows) + h / rows - 4); ctx.stroke();
        }
      }
    } else if (kind === "stall") {
      ctx.fillStyle = "#b86a38";
      ctx.fillRect(x, y, w, h);
      const s = 16;
      for (let yy = y; yy < y + h; yy += s) {
        for (let xx = x; xx < x + w; xx += s) {
          ctx.fillStyle = ((Math.floor((xx - x) / s) + Math.floor((yy - y) / s)) % 2) ? "#d08a4c" : "#c4783c";
          ctx.fillRect(xx, yy, s - 1, s - 1);
          ctx.fillStyle = "rgba(255, 220, 170, .12)";
          ctx.fillRect(xx + 2, yy + 2, 4, 3);
        }
      }
    } else {
      ctx.fillStyle = "#e8c8a8";
      ctx.fillRect(x, y, w, h);
      const tw = 28, th = 18;
      for (let row = 0; row * th < h; row++) {
        for (let col = 0; col * tw < w + tw; col++) {
          const xx = x + col * tw + (row % 2) * (tw / 2);
          const yy = y + row * th;
          ctx.fillStyle = (row + col) % 2 ? "#f0d4b4" : "#e2c09c";
          ctx.fillRect(xx, yy, tw - 2, th - 2);
          ctx.strokeStyle = "rgba(160, 110, 70, .22)";
          ctx.strokeRect(xx, yy, tw - 2, th - 2);
        }
      }
    }
    ctx.restore();
  }

  function drawWindow(ctx, x, y, w, h, sky) {
    ctx.fillStyle = "#fff8f2";
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = "#c9a088";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = sky;
    ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 6); ctx.lineTo(x + w / 2, y + h - 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 6, y + h / 2); ctx.lineTo(x + w - 6, y + h / 2); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.fillRect(x + 8, y + 8, w * 0.28, h * 0.22);
  }

  function drawLetters(ctx, text, cx, cy, size, fill, stroke) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
    const chars = text.split("");
    const widths = chars.map((ch) => ctx.measureText(ch).width + 1);
    let x = cx - widths.reduce((a, b) => a + b, 0) / 2;
    chars.forEach((ch, i) => {
      const wobble = Math.sin(i * 1.7) * 1.4;
      ctx.save();
      ctx.translate(x + widths[i] / 2, cy + wobble);
      ctx.rotate((i % 2 ? -1 : 1) * 0.04);
      if (stroke) {
        ctx.lineWidth = 3;
        ctx.strokeStyle = stroke;
        ctx.strokeText(ch, 0, 0);
      }
      ctx.fillStyle = fill;
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      x += widths[i];
    });
    ctx.restore();
  }

  function drawSign(ctx, cx, top, kind) {
    const hang = 14;
    const cy = top + hang + 20;
    ctx.save();
    ctx.strokeStyle = kind === "boutique" ? "#e0b15a" : "#7a4a32";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 36, top);
    ctx.lineTo(cx - 28, top + hang);
    ctx.moveTo(cx + 36, top);
    ctx.lineTo(cx + 28, top + hang);
    ctx.stroke();
    if (kind === "bedroom") {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.05);
      ctx.fillStyle = "#d8b07a";
      ctx.beginPath();
      ctx.moveTo(-72, -18); ctx.lineTo(70, -22); ctx.lineTo(74, 20); ctx.lineTo(-68, 22); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#8a5a32";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "rgba(232, 196, 120, .95)";
      ctx.save(); ctx.rotate(-0.4); ctx.fillRect(-80, -28, 22, 10); ctx.restore();
      ctx.save(); ctx.rotate(0.35); ctx.fillRect(52, 12, 22, 10); ctx.restore();
      drawLetters(ctx, "LIUU JOO", 0, 1, 16, "#7a3048", "#f3dcc0");
      ctx.restore();
    } else if (kind === "stall") {
      ctx.fillStyle = "#5c2c1c";
      roundRect(ctx, cx - 90, cy - 24, 180, 48, 5);
      ctx.fill();
      ctx.strokeStyle = "#e8c070";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = "#8a4630";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx - 82, cy - 14); ctx.lineTo(cx + 82, cy - 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 82, cy + 14); ctx.lineTo(cx + 82, cy + 14); ctx.stroke();
      ctx.fillStyle = "#e8c070";
      ctx.beginPath(); ctx.arc(cx - 78, cy, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 78, cy, 3, 0, Math.PI * 2); ctx.fill();
      drawLetters(ctx, "LIUU JOO", cx, cy + 1, 18, "#ffe7b0", "#3a1c14");
    } else {
      ctx.shadowColor = "rgba(255, 90, 170, .95)";
      ctx.shadowBlur = 18;
      ctx.strokeStyle = "#ff7ec0";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 86, cy + 10);
      ctx.bezierCurveTo(cx - 50, cy - 28, cx - 10, cy + 18, cx + 8, cy - 8);
      ctx.bezierCurveTo(cx + 36, cy - 28, cx + 58, cy + 16, cx + 88, cy - 6);
      ctx.stroke();
      ctx.shadowBlur = 10;
      drawLetters(ctx, "LIUU JOO", cx, cy + 2, 20, "#fff6fc", "#ff5eae");
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  function drawPlant(ctx, x, y, s) {
    ctx.fillStyle = "rgba(70, 40, 30, .18)";
    ctx.beginPath(); ctx.ellipse(x, y + 13 * s, 10 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c47a58";
    ctx.beginPath(); ctx.moveTo(x - 8 * s, y); ctx.lineTo(x + 8 * s, y); ctx.lineTo(x + 5 * s, y + 12 * s); ctx.lineTo(x - 5 * s, y + 12 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#8a4e38";
    ctx.stroke();
    ctx.fillStyle = "#5ea35c";
    ctx.beginPath(); ctx.ellipse(x, y - 8 * s, 11 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#86c878";
    ctx.beginPath(); ctx.ellipse(x - 7 * s, y - 4 * s, 6 * s, 5 * s, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 7 * s, y - 5 * s, 6 * s, 5 * s, 0.4, 0, Math.PI * 2); ctx.fill();
  }

  function drawCloth(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.18, y);
    ctx.lineTo(x + w * 0.82, y);
    ctx.lineTo(x + w, y + h * 0.28);
    ctx.lineTo(x + w * 0.78, y + h);
    ctx.lineTo(x + w * 0.22, y + h);
    ctx.lineTo(x, y + h * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(80, 40, 50, .35)";
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.beginPath(); ctx.moveTo(x + w * 0.5, y + 2); ctx.lineTo(x + w * 0.5, y + h - 3); ctx.stroke();
  }

  function drawBedroom(ctx, r) {
    const wallH = r.h * 0.56;
    paintWallTexture(ctx, r.x, r.y, r.w, wallH, "bedroom");
    paintFloor(ctx, r.x, r.y + wallH, r.w, r.h - wallH, "bedroom");
    ctx.fillStyle = "#a87458";
    ctx.fillRect(r.x, r.y + wallH - 10, r.w, 10);
    ctx.fillStyle = "#8a5a42";
    ctx.fillRect(r.x, r.y + wallH - 2, r.w, 3);
    drawWindow(ctx, r.x + r.w * 0.05, r.y + r.h * 0.08, r.w * 0.2, r.h * 0.24, "#f6c98a");
    ctx.fillStyle = "#e8b8a0";
    ctx.fillRect(r.x + r.w * 0.04, r.y + r.h * 0.08, r.w * 0.04, r.h * 0.24);
    ctx.fillRect(r.x + r.w * 0.22, r.y + r.h * 0.08, r.w * 0.04, r.h * 0.24);
    ctx.fillStyle = "#f6e2c4";
    roundRect(ctx, r.x + r.w * 0.3, r.y + r.h * 0.1, r.w * 0.13, r.h * 0.18, 3);
    ctx.fill();
    ctx.strokeStyle = "#a87858";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#e8a0b0";
    ctx.beginPath(); ctx.arc(r.x + r.w * 0.365, r.y + r.h * 0.16, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2a2234";
    ctx.beginPath(); ctx.ellipse(r.x + r.w * 0.365, r.y + r.h * 0.22, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f6e6d8";
    ctx.beginPath(); ctx.ellipse(r.x + r.w * 0.372, r.y + r.h * 0.215, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
    drawSign(ctx, r.x + r.w * 0.64, r.y + 8, "bedroom");
    ctx.fillStyle = "#c9a078";
    ctx.beginPath(); ctx.ellipse(r.x + r.w * 0.28, r.y + r.h * 0.84, r.w * 0.2, r.h * 0.055, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#a87858";
    ctx.stroke();
    ctx.strokeStyle = "rgba(168, 96, 72, .45)";
    ctx.beginPath(); ctx.ellipse(r.x + r.w * 0.28, r.y + r.h * 0.84, r.w * 0.14, r.h * 0.035, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#8a5438";
    roundRect(ctx, r.x + r.w * 0.05, r.y + r.h * 0.48, r.w * 0.42, r.h * 0.3, 5);
    ctx.fill();
    ctx.fillStyle = "#c98468";
    ctx.fillRect(r.x + r.w * 0.05, r.y + r.h * 0.46, r.w * 0.42, r.h * 0.08);
    ctx.fillStyle = "#f4c4ce";
    roundRect(ctx, r.x + r.w * 0.07, r.y + r.h * 0.54, r.w * 0.38, r.h * 0.18, 5);
    ctx.fill();
    ctx.strokeStyle = "#d07088";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(r.x + r.w * 0.09, r.y + r.h * 0.6); ctx.quadraticCurveTo(r.x + r.w * 0.26, r.y + r.h * 0.68, r.x + r.w * 0.43, r.y + r.h * 0.59); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x + r.w * 0.1, r.y + r.h * 0.65); ctx.quadraticCurveTo(r.x + r.w * 0.26, r.y + r.h * 0.72, r.x + r.w * 0.42, r.y + r.h * 0.64); ctx.stroke();
    ctx.fillStyle = "#fff8f2";
    roundRect(ctx, r.x + r.w * 0.08, r.y + r.h * 0.5, r.w * 0.12, r.h * 0.08, 6);
    ctx.fill();
    ctx.fillStyle = "#6a4030";
    ctx.fillRect(r.x + r.w * 0.06, r.y + r.h * 0.74, 8, r.h * 0.06);
    ctx.fillRect(r.x + r.w * 0.43, r.y + r.h * 0.74, 8, r.h * 0.06);
    const wx = r.x + r.w * 0.68, wy = r.y + r.h * 0.3, ww = r.w * 0.24, wh = r.h * 0.4;
    ctx.fillStyle = "#9a6840";
    roundRect(ctx, wx, wy, ww, wh, 4);
    ctx.fill();
    ctx.strokeStyle = "#6a4028";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#b78458";
    ctx.fillRect(wx + 7, wy + 10, ww * 0.4, wh - 20);
    ctx.fillRect(wx + ww * 0.52, wy + 10, ww * 0.4, wh - 20);
    ctx.strokeStyle = "rgba(70, 40, 20, .35)";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(wx + 10, wy + 18 + i * 14); ctx.lineTo(wx + ww * 0.42, wy + 22 + i * 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wx + ww * 0.56, wy + 18 + i * 14); ctx.lineTo(wx + ww - 12, wy + 22 + i * 14); ctx.stroke();
    }
    ctx.fillStyle = "#e2b15a";
    ctx.beginPath(); ctx.arc(wx + ww * 0.42, wy + wh * 0.5, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(wx + ww * 0.58, wy + wh * 0.5, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c9a36a";
    ctx.fillRect(r.x + r.w * 0.7, r.y + r.h * 0.74, r.w * 0.18, r.h * 0.14);
    ctx.strokeStyle = "#8a6238";
    ctx.strokeRect(r.x + r.w * 0.7, r.y + r.h * 0.74, r.w * 0.18, r.h * 0.14);
    ctx.fillStyle = "#e8c890";
    ctx.fillRect(r.x + r.w * 0.72, r.y + r.h * 0.76, r.w * 0.14, 5);
    ctx.strokeStyle = "#f0d8a0";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(r.x + r.w * 0.72, r.y + r.h * 0.76); ctx.lineTo(r.x + r.w * 0.86, r.y + r.h * 0.86); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x + r.w * 0.86, r.y + r.h * 0.76); ctx.lineTo(r.x + r.w * 0.72, r.y + r.h * 0.86); ctx.stroke();
    ctx.fillStyle = "#d8b070";
    ctx.fillRect(r.x + r.w * 0.5, r.y + r.h * 0.62, r.w * 0.1, r.h * 0.1);
    ctx.strokeStyle = "#a87848";
    ctx.strokeRect(r.x + r.w * 0.5, r.y + r.h * 0.62, r.w * 0.1, r.h * 0.1);
    ctx.fillStyle = "#f4e0b0";
    ctx.beginPath();
    ctx.moveTo(r.x + r.w * 0.51, r.y + r.h * 0.5);
    ctx.lineTo(r.x + r.w * 0.59, r.y + r.h * 0.5);
    ctx.lineTo(r.x + r.w * 0.575, r.y + r.h * 0.58);
    ctx.lineTo(r.x + r.w * 0.525, r.y + r.h * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#c9a078";
    ctx.stroke();
    ctx.fillStyle = "#8a5a38";
    ctx.fillRect(r.x + r.w * 0.545, r.y + r.h * 0.58, 4, r.h * 0.05);
    ctx.fillStyle = "rgba(255, 220, 140, .28)";
    ctx.beginPath(); ctx.arc(r.x + r.w * 0.55, r.y + r.h * 0.54, 16, 0, Math.PI * 2); ctx.fill();
    drawPlant(ctx, r.x + r.w * 0.62, r.y + r.h * 0.78, 1);
  }

  function drawStall(ctx, r) {
    const wallH = r.h * 0.52;
    ctx.fillStyle = "#d4484e";
    ctx.beginPath();
    ctx.moveTo(r.x, r.y + 6);
    ctx.lineTo(r.x + r.w, r.y + 6);
    ctx.lineTo(r.x + r.w, r.y + 26);
    for (let i = 10; i >= 0; i--) {
      const sx = r.x + (r.w / 10) * i;
      ctx.quadraticCurveTo(sx + r.w / 20, r.y + 48, sx, r.y + 26);
    }
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 ? "#fff4ea" : "#f0c0b0";
      ctx.fillRect(r.x + i * (r.w / 10), r.y + 6, r.w / 10, 22);
    }
    ctx.strokeStyle = "#8a2e34";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r.x, r.y + 26);
    for (let i = 0; i < 10; i++) {
      const sx = r.x + (r.w / 10) * i;
      ctx.quadraticCurveTo(sx + r.w / 20, r.y + 48, sx + r.w / 10, r.y + 26);
    }
    ctx.stroke();
    paintWallTexture(ctx, r.x, r.y + 40, r.w, wallH - 40, "stall");
    paintFloor(ctx, r.x, r.y + wallH, r.w, r.h - wallH, "stall");
    ctx.strokeStyle = "#8a5a30";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(r.x + 12, r.y + 50); ctx.lineTo(r.x + r.w - 12, r.y + 50); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 ? "#f0c14a" : "#5eb0d8";
      ctx.beginPath();
      ctx.moveTo(r.x + 16 + i * (r.w / 10), r.y + 50);
      ctx.lineTo(r.x + 36 + i * (r.w / 10), r.y + 50);
      ctx.lineTo(r.x + 26 + i * (r.w / 10), r.y + 72);
      ctx.closePath();
      ctx.fill();
    }
    drawWindow(ctx, r.x + r.w * 0.04, r.y + r.h * 0.16, r.w * 0.16, r.h * 0.2, "#9fd4f0");
    drawSign(ctx, r.x + r.w * 0.5, r.y + 54, "stall");
    ctx.fillStyle = "#7a4428";
    roundRect(ctx, r.x + r.w * 0.06, r.y + r.h * 0.56, r.w * 0.46, r.h * 0.24, 4);
    ctx.fill();
    ctx.fillStyle = "#d7a066";
    ctx.fillRect(r.x + r.w * 0.06, r.y + r.h * 0.54, r.w * 0.46, 12);
    ctx.strokeStyle = "#5a3018";
    ctx.strokeRect(r.x + r.w * 0.09, r.y + r.h * 0.64, r.w * 0.18, r.h * 0.12);
    ctx.strokeRect(r.x + r.w * 0.3, r.y + r.h * 0.64, r.w * 0.18, r.h * 0.12);
    ctx.fillStyle = "#e2b15a";
    ctx.fillRect(r.x + r.w * 0.16, r.y + r.h * 0.69, 10, 3);
    ctx.fillRect(r.x + r.w * 0.37, r.y + r.h * 0.69, 10, 3);
    ctx.fillStyle = "#2f3a48";
    roundRect(ctx, r.x + r.w * 0.12, r.y + r.h * 0.42, Math.max(48, r.w * 0.08), Math.max(30, r.h * 0.08), 3);
    ctx.fill();
    ctx.fillStyle = "#8fd0bc";
    ctx.fillRect(r.x + r.w * 0.135, r.y + r.h * 0.44, Math.max(32, r.w * 0.05), 14);
    ctx.fillStyle = "#f0d080";
    for (let i = 0; i < 3; i++) ctx.fillRect(r.x + r.w * 0.145 + i * 10, r.y + r.h * 0.485, 6, 5);
    ctx.fillStyle = "#c9844a";
    ctx.fillRect(r.x + r.w * 0.56, r.y + r.h * 0.32, r.w * 0.36, 6);
    ctx.fillRect(r.x + r.w * 0.56, r.y + r.h * 0.44, r.w * 0.36, 6);
    drawCloth(ctx, r.x + r.w * 0.58, r.y + r.h * 0.33, 20, 26, "#f0a8b8");
    drawCloth(ctx, r.x + r.w * 0.68, r.y + r.h * 0.33, 20, 26, "#7eacd8");
    drawCloth(ctx, r.x + r.w * 0.78, r.y + r.h * 0.33, 20, 26, "#f0d080");
    drawCloth(ctx, r.x + r.w * 0.62, r.y + r.h * 0.45, 20, 24, "#c9b0e8");
    drawCloth(ctx, r.x + r.w * 0.74, r.y + r.h * 0.45, 20, 24, "#8fd0bc");
    ctx.fillStyle = "#fff6d8";
    ctx.fillRect(r.x + r.w * 0.6, r.y + r.h * 0.36, 16, 10);
    ctx.fillStyle = "#8a5a30";
    ctx.font = "700 8px sans-serif";
    ctx.fillText("$8", r.x + r.w * 0.615, r.y + r.h * 0.36 + 8);
    ctx.fillStyle = "#c9844a";
    ctx.fillRect(r.x + r.w * 0.68, r.y + r.h * 0.7, r.w * 0.14, r.h * 0.12);
    ctx.fillRect(r.x + r.w * 0.74, r.y + r.h * 0.62, r.w * 0.12, r.h * 0.1);
    ctx.strokeStyle = "#8a5a30";
    ctx.strokeRect(r.x + r.w * 0.68, r.y + r.h * 0.7, r.w * 0.14, r.h * 0.12);
    ctx.strokeRect(r.x + r.w * 0.74, r.y + r.h * 0.62, r.w * 0.12, r.h * 0.1);
    ctx.beginPath(); ctx.moveTo(r.x + r.w * 0.68, r.y + r.h * 0.76); ctx.lineTo(r.x + r.w * 0.82, r.y + r.h * 0.76); ctx.stroke();
    drawPlant(ctx, r.x + r.w * 0.06, r.y + r.h * 0.84, 1);
    drawPlant(ctx, r.x + r.w * 0.94, r.y + r.h * 0.84, 1.05);
  }

  function drawBoutique(ctx, r) {
    const wallH = r.h * 0.5;
    paintWallTexture(ctx, r.x, r.y, r.w, wallH, "boutique");
    paintFloor(ctx, r.x, r.y + wallH, r.w, r.h - wallH, "boutique");
    ctx.fillStyle = "#c87898";
    ctx.fillRect(r.x, r.y + wallH - 12, r.w, 12);
    ctx.fillStyle = "#f0c0d4";
    ctx.fillRect(r.x, r.y + wallH - 16, r.w, 4);
    ctx.fillStyle = "#f6d0e0";
    ctx.fillRect(r.x + 10, r.y + 10, 18, wallH - 28);
    ctx.fillRect(r.x + r.w - 28, r.y + 10, 18, wallH - 28);
    ctx.strokeStyle = "#e0b15a";
    ctx.strokeRect(r.x + 10, r.y + 10, 18, wallH - 28);
    ctx.strokeRect(r.x + r.w - 28, r.y + 10, 18, wallH - 28);
    drawWindow(ctx, r.x + r.w * 0.07, r.y + r.h * 0.1, r.w * 0.14, r.h * 0.22, "#c9e8f8");
    drawWindow(ctx, r.x + r.w * 0.79, r.y + r.h * 0.1, r.w * 0.14, r.h * 0.22, "#c9e8f8");
    function curtain(x0, x1) {
      ctx.fillStyle = "#e090b4";
      ctx.beginPath();
      ctx.moveTo(x0, r.y + r.h * 0.09);
      ctx.quadraticCurveTo((x0 + x1) / 2, r.y + r.h * 0.22, x0 + (x1 - x0) * 0.2, r.y + r.h * 0.35);
      ctx.lineTo(x1, r.y + r.h * 0.35);
      ctx.quadraticCurveTo((x0 + x1) / 2 + 6, r.y + r.h * 0.2, x1 - 4, r.y + r.h * 0.09);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#c07098";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    curtain(r.x + r.w * 0.05, r.x + r.w * 0.1);
    curtain(r.x + r.w * 0.18, r.x + r.w * 0.23);
    curtain(r.x + r.w * 0.77, r.x + r.w * 0.82);
    curtain(r.x + r.w * 0.9, r.x + r.w * 0.95);
    ctx.strokeStyle = "#e0b15a";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(r.x + r.w * 0.5, r.y + 2); ctx.lineTo(r.x + r.w * 0.5, r.y + 16); ctx.stroke();
    ctx.fillStyle = "#f0d080";
    ctx.beginPath(); ctx.arc(r.x + r.w * 0.5, r.y + 20, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e0b15a";
    ctx.beginPath(); ctx.moveTo(r.x + r.w * 0.42, r.y + 22); ctx.quadraticCurveTo(r.x + r.w * 0.5, r.y + 34, r.x + r.w * 0.58, r.y + 22); ctx.stroke();
    ctx.fillStyle = "#fff4c8";
    ctx.beginPath(); ctx.arc(r.x + r.w * 0.42, r.y + 24, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r.x + r.w * 0.58, r.y + 24, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r.x + r.w * 0.5, r.y + 32, 3.5, 0, Math.PI * 2); ctx.fill();
    drawSign(ctx, r.x + r.w * 0.5, r.y + 36, "boutique");
    ctx.strokeStyle = "#c9a078";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(r.x + r.w * 0.08, r.y + r.h * 0.38); ctx.lineTo(r.x + r.w * 0.36, r.y + r.h * 0.38); ctx.stroke();
    ctx.fillStyle = "#c9a078";
    ctx.fillRect(r.x + r.w * 0.08, r.y + r.h * 0.38, 4, r.h * 0.16);
    ctx.fillRect(r.x + r.w * 0.35, r.y + r.h * 0.38, 4, r.h * 0.16);
    drawCloth(ctx, r.x + r.w * 0.1, r.y + r.h * 0.39, 20, 32, "#f0a8b8");
    drawCloth(ctx, r.x + r.w * 0.18, r.y + r.h * 0.39, 20, 32, "#c9b0e8");
    drawCloth(ctx, r.x + r.w * 0.26, r.y + r.h * 0.39, 20, 32, "#f0d080");
    ctx.fillStyle = "#f7efe6";
    roundRect(ctx, r.x + r.w * 0.7, r.y + r.h * 0.36, r.w * 0.18, r.h * 0.3, 10);
    ctx.fill();
    ctx.strokeStyle = "#e0b15a";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "rgba(170, 214, 236, .55)";
    ctx.fillRect(r.x + r.w * 0.73, r.y + r.h * 0.4, r.w * 0.12, r.h * 0.22);
    ctx.fillStyle = "rgba(255,255,255,.45)";
    ctx.fillRect(r.x + r.w * 0.74, r.y + r.h * 0.42, r.w * 0.04, r.h * 0.1);
    const mx = r.x + r.w * 0.48, my = r.y + r.h * 0.46;
    ctx.fillStyle = "#c9a078";
    ctx.fillRect(mx - 3, my + 50, 6, 20);
    ctx.fillRect(mx - 14, my + 68, 28, 5);
    ctx.fillStyle = "#e8b0c0";
    ctx.beginPath();
    ctx.moveTo(mx - 16, my + 18);
    ctx.lineTo(mx + 16, my + 18);
    ctx.lineTo(mx + 12, my + 50);
    ctx.lineTo(mx - 12, my + 50);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f6d7c6";
    ctx.fillRect(mx - 4, my + 12, 8, 8);
    ctx.beginPath(); ctx.arc(mx, my + 6, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f4e0c8";
    roundRect(ctx, r.x + r.w * 0.08, r.y + r.h * 0.62, r.w * 0.28, r.h * 0.16, 6);
    ctx.fill();
    ctx.strokeStyle = "#d2b090";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#e8c8a0";
    ctx.fillRect(r.x + r.w * 0.1, r.y + r.h * 0.66, r.w * 0.1, r.h * 0.08);
    ctx.fillRect(r.x + r.w * 0.22, r.y + r.h * 0.66, r.w * 0.1, r.h * 0.08);
    ctx.fillStyle = "#e2b15a";
    ctx.beginPath(); ctx.arc(r.x + r.w * 0.15, r.y + r.h * 0.7, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f0a8b8";
    ctx.beginPath(); ctx.arc(r.x + r.w * 0.27, r.y + r.h * 0.7, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8a3d62";
    ctx.beginPath(); ctx.ellipse(r.x + r.w * 0.5, r.y + r.h * 0.84, r.w * 0.22, r.h * 0.06, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e0b15a";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x + r.w * 0.5, r.y + r.h * 0.84, r.w * 0.18, r.h * 0.045, 0, 0, Math.PI * 2); ctx.stroke();
    drawPlant(ctx, r.x + r.w * 0.06, r.y + r.h * 0.86, 1.05);
    drawPlant(ctx, r.x + r.w * 0.94, r.y + r.h * 0.86, 1.05);
  }

  function paintWorld() {
    fitCanvas(els.room);
    layoutRoom();
    const ctx = els.room.getContext("2d");
    ctx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
    const pal = state.stage === 1
      ? { sky0: "#f3d2c0", sky1: "#e2b49a" }
      : state.stage === 2
        ? { sky0: "#f6c56a", sky1: "#e08948" }
        : { sky0: "#f4c6dc", sky1: "#d9a0bc" };
    paintSky(ctx, pal);
    const r = roomBox;
    ctx.fillStyle = "rgba(90, 50, 40, .16)";
    ctx.beginPath();
    ctx.ellipse(r.x + r.w / 2, r.y + r.h + 8, r.w * 0.42, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff8f2";
    roundRect(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 18);
    ctx.fill();
    ctx.save();
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.clip();
    if (state.stage === 1) drawBedroom(ctx, r);
    else if (state.stage === 2) drawStall(ctx, r);
    else drawBoutique(ctx, r);
    ctx.restore();
    ctx.strokeStyle = "rgba(120, 70, 70, .18)";
    ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.stroke();
  }

  function blitView() { paintWorld(); }
  function renderStore() { paintWorld(); }

  function openChoice() {
    if (!state.pendingBoost && !offer.length) return;
    if (!state.pendingBoost && !L.pickReady(state)) return;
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
      els.choiceBadge.hidden = !(state.pendingBoost || offer.length || !L.pickReady(state));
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
      ui();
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
    paintWorld();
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
      osc("triangle", 740, envGain(sfxGain, 0.08, 0.05, t0), t0, 0.05);
    } else if (kind === "coin") {
      osc("triangle", 980, envGain(sfxGain, 0.12, 0.09, t0), t0, 0.09);
      osc("sine", 1480, envGain(sfxGain, 0.08, 0.1, t0 + 0.04), t0 + 0.04, 0.1);
    } else if (kind === "buy") {
      osc("sine", 523, envGain(sfxGain, 0.1, 0.12, t0), t0, 0.12);
      osc("triangle", 784, envGain(sfxGain, 0.09, 0.16, t0 + 0.07), t0 + 0.07, 0.16);
    } else if (kind === "cust") {
      osc("sine", 880, envGain(sfxGain, 0.07, 0.18, t0), t0, 0.18);
    } else if (kind === "deny") {
      osc("square", 160, envGain(sfxGain, 0.05, 0.12, t0), t0, 0.12);
    } else if (kind === "pop") {
      osc("sine", 620, envGain(sfxGain, 0.08, 0.1, t0), t0, 0.1);
      osc("triangle", 930, envGain(sfxGain, 0.07, 0.14, t0 + 0.05), t0 + 0.05, 0.14);
    } else if (kind === "ring") {
      osc("sine", 988, envGain(sfxGain, 0.1, 0.18, t0), t0, 0.18);
      osc("sine", 1318, envGain(sfxGain, 0.08, 0.22, t0 + 0.08), t0 + 0.08, 0.22);
      osc("triangle", 1568, envGain(sfxGain, 0.05, 0.16, t0 + 0.16), t0 + 0.16, 0.16);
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
    } else if (kind === "prestige") {
      [523, 659, 784, 1046, 1318].forEach((f, i) => {
        osc("triangle", f, envGain(sfxGain, 0.1, 0.28, t0 + i * 0.11), t0 + i * 0.11, 0.28);
      });
    } else if (kind === "register") {
      osc("square", 1240, envGain(sfxGain, 0.045, 0.07, t0), t0, 0.07);
      osc("triangle", 1660, envGain(sfxGain, 0.08, 0.16, t0 + 0.04), t0 + 0.04, 0.16);
      osc("sine", 2093, envGain(sfxGain, 0.05, 0.2, t0 + 0.09), t0 + 0.09, 0.2);
    }
  }

  function noiseBurst(dest, when, dur, peak, cutoff) {
    const buf = audioCtx.createBuffer(1, Math.max(1, Math.floor(audioCtx.sampleRate * dur)), audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff || 900, when);
    const g = envGain(dest, peak, dur, when);
    src.connect(filter);
    filter.connect(g);
    src.start(when);
    src.stop(when + dur + 0.02);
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
          chords[bar].forEach((f) => osc("sine", f * 0.5, envGain(musicGain, 0.16, 2.1, t0), t0, 2.1));
          osc("triangle", chords[bar][0] / 4, envGain(musicGain, 0.14, 1.8, t0), t0, 1.8);
          noiseBurst(musicGain, t0, 0.08, 0.05, 700);
        }
        if (musicStep % 2 === 0) noiseBurst(musicGain, t0, 0.04, 0.03, 1800);
        osc("sine", melody[musicStep % melody.length] * 0.5, envGain(musicGain, 0.08, 0.46, t0), t0, 0.46);
      }
      musicStep++;
      musicTimer = setTimeout(tick, 520);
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

  function catCooldownMs() { return L.catCooldownMs(state); }
  function tickCatCd(sec) { L.tickCatCd(state, sec); }
  function catReadyNow() { return L.catReadyNow(state); }
  function fmtWait(ms) { return L.fmtWait(ms); }
  function loadCatSprites() {
    catReady = true;
  }
  function spriteScale() {
    return Math.max(1, Math.round(Math.min(roomBox.w, roomBox.h) / 220));
  }
  function catScreenPos() {
    return [roomBox.x + mascot.x * roomBox.w, roomBox.y + mascot.y * roomBox.h];
  }
  function hitCat(cx, cy) {
    if (!catReady) return false;
    const p = catScreenPos();
    const s = 56 * spriteScale();
    return cx >= p[0] - s * 0.75 && cx <= p[0] + s * 0.75 && cy >= p[1] - s * 1.2 && cy <= p[1] + s * 0.32;
  }
  function clampWalker(ent) {
    ent.x = Math.max(0.18, Math.min(0.82, ent.x));
    ent.y = Math.max(0.68, Math.min(0.88, ent.y));
    if (ent.tx != null) ent.tx = Math.max(0.18, Math.min(0.82, ent.tx));
    if (ent.ty != null) ent.ty = Math.max(0.68, Math.min(0.88, ent.ty));
  }
  function placeActorHits() {
    if (els.catHit) {
      const p = catScreenPos();
      els.catHit.style.left = (p[0] - 38) + "px";
      els.catHit.style.top = (p[1] - 78) + "px";
      els.catHit.hidden = !catReady;
    }
    if (els.infHit) {
      if (!visit || visit.phase === "leave" || visit.phase === "film") els.infHit.hidden = true;
      else {
        const p = infScreenPos();
        els.infHit.hidden = false;
        els.infHit.style.left = (p[0] - 38) + "px";
        els.infHit.style.top = (p[1] - 78) + "px";
      }
    }
  }
  function flashCam() {
    els.flash.hidden = false;
    clearTimeout(flashCam._t);
    flashCam._t = setTimeout(() => { els.flash.hidden = true; }, 280);
  }
  function tapCat() {
    unlockAudio();
    if (catReadyNow()) {
      const gain = L.applyCatShoot(state);
      mascot.mode = "pose";
      mascot.pose = 0.7;
      mascot.frame = 0;
      sfx("shutter");
      flashCam();
      floatNum("+" + fmt(gain) + "/s");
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
      if (dist < 0.01) {
        mascot.mode = "idle";
        mascot.wait = 1.8 + Math.random() * 2.4;
      } else {
        const step = Math.min(dist, dt * 0.12);
        mascot.x += dx / dist * step;
        mascot.y += dy / dist * step;
        clampWalker(mascot);
        mascot.face = dx >= 0 ? 1 : -1;
      }
    } else {
      mascot.wait -= dt;
      if (mascot.wait <= 0) {
        mascot.tx = 0.22 + Math.random() * 0.56;
        mascot.ty = 0.7 + Math.random() * 0.16;
        clampWalker(mascot);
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
    ctx.save();
    ctx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
    ctx.beginPath();
    ctx.rect(roomBox.x, roomBox.y, roomBox.w, roomBox.h);
    ctx.clip();
    drawInfluencer(ctx);
    const p = catScreenPos();
    const scale = spriteScale();
    const s = 22 * scale;
    ctx.fillStyle = "rgba(70, 40, 36, .28)";
    ctx.beginPath(); ctx.ellipse(p[0], p[1] + 2, s * 0.7, s * 0.18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.scale(mascot.face, 1);
    const bob = mascot.mode === "walk" ? Math.sin(mascot.frame) * 1.5 : Math.sin(mascot.frame * 0.6) * 0.8;
    ctx.translate(0, bob);
    ctx.fillStyle = "#2a2234";
    ctx.beginPath(); ctx.ellipse(0, -s * 0.38, s * 0.78, s * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.4, -s * 0.88, s * 0.46, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.12, -s * 1.18); ctx.lineTo(s * 0.26, -s * 1.62); ctx.lineTo(s * 0.5, -s * 1.14); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.48, -s * 1.14); ctx.lineTo(s * 0.74, -s * 1.6); ctx.lineTo(s * 0.82, -s * 1.06); ctx.fill();
    ctx.fillStyle = "#f0a8b8";
    ctx.beginPath(); ctx.moveTo(s * 0.24, -s * 1.2); ctx.lineTo(s * 0.3, -s * 1.46); ctx.lineTo(s * 0.42, -s * 1.16); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.56, -s * 1.16); ctx.lineTo(s * 0.7, -s * 1.44); ctx.lineTo(s * 0.74, -s * 1.1); ctx.fill();
    ctx.fillStyle = "#f6e6d8";
    ctx.beginPath(); ctx.ellipse(s * 0.5, -s * 0.78, s * 0.24, s * 0.18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1a1420";
    ctx.beginPath(); ctx.ellipse(s * 0.38, -s * 0.92, 2.1, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.6, -s * 0.92, 2.1, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(s * 0.4, -s * 0.96, 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.62, -s * 0.96, 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f0a8b8";
    ctx.beginPath(); ctx.ellipse(s * 0.5, -s * 0.74, 2.2, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2a2234";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-s * 0.62, -s * 0.28); ctx.quadraticCurveTo(-s * 1.12, -s * 0.72, -s * 0.72, -s * 1.02); ctx.stroke();
    const step = mascot.mode === "walk" ? Math.sin(mascot.frame) * 4 : 0;
    ctx.fillStyle = "#2a2234";
    ctx.fillRect(-s * 0.38, -s * 0.12, 6, 9 + step);
    ctx.fillRect(s * 0.06, -s * 0.12, 6, 9 - step);
    if (mascot.mode === "pose") {
      ctx.fillStyle = "#f0d080";
      roundRect(ctx, s * 0.48, -s * 1.22, 16, 11, 2);
      ctx.fill();
      ctx.fillStyle = "#3a2a28";
      ctx.beginPath(); ctx.arc(s * 0.78, -s * 1.08, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    if (catReadyNow()) {
      ctx.fillStyle = "#fff8f2";
      ctx.beginPath(); ctx.arc(p[0], p[1] - s * 1.7, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#6a4050";
      ctx.fillRect(p[0] - 5, p[1] - s * 1.7 - 3, 10, 7);
    }
    ctx.restore();
    placeActorHits();
  }

  function influencerOf(id) { return INFLUENCERS[(id || state.stage) - 1] || INFLUENCERS[0]; }
  function metHas(id) { return !!(state.infMet & (1 << (id - 1))); }
  function markMet(id) {
    state.infMet |= 1 << (id - 1);
    if (!state.infAllBonus && (state.infMet & 0b111) === 0b111) state.infAllBonus = 0.35 + state.stage * 0.04;
  }
  function nextVisitWait() { return L.nextVisitWait(); }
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
  function infScreenPos() {
    if (!visit) return [0, 0];
    return [roomBox.x + visit.x * roomBox.w, roomBox.y + visit.y * roomBox.h];
  }
  function hitInfluencer(cx, cy) {
    if (!visit || visit.phase === "leave" || visit.phase === "film") return false;
    const p = infScreenPos();
    const s = 56 * spriteScale();
    return cx >= p[0] - s * 0.7 && cx <= p[0] + s * 0.7 && cy >= p[1] - s * 1.15 && cy <= p[1] + s * 0.28;
  }
  function spawnInfluencer(force) {
    if (visit && !force) return;
    loadStageInfluencer();
    const inf = influencerOf(state.stage);
    visit = {
      id: inf.id, phase: inf.walk ? "enter" : "fade", t: 0, fade: inf.walk ? 1 : 0,
      x: 0.9, y: 0.8, tx: 0.62, ty: 0.76, face: -1, frame: 0, anim: 0,
      browse: 60, likes: 0, hearts: 0,
    };
    L.scheduleVisit(state);
    unlockAudio();
    sfx("ding");
    toast(t("walkedIn"));
    burst(0.82, 0.72, 48, 14);
  }
  function missVisit() {
    if (!visit) return;
    visit.phase = "leave";
    visit.tx = 0.92;
    visit.ty = 0.8;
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
    if (together) state.catBonus = +((state.catBonus || 0) + 0.03).toFixed(2);
    els.postBody.textContent = inf.handle + " " + t("postedVideo") + " +" + fans + " " + t("followers")
      + (together ? " The mascot joined the shoot!" : "");
    els.postModal.hidden = false;
    visit.phase = "leave";
    visit.tx = 0.92;
    visit.ty = 0.8;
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
      if (!state.infDueAt) L.scheduleVisit(state);
      if (L.influencerDue(state)) spawnInfluencer(false);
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
      if (dist > 0.01 && (visit.phase !== "browse" || inf.walk)) {
        const step = Math.min(dist, dt * 0.16);
        visit.x += dx / dist * step;
        visit.y += dy / dist * step;
        clampWalker(visit);
        visit.face = dx >= 0 ? 1 : -1;
      } else if (visit.phase === "enter") {
        visit.phase = "browse";
        visit.tx = 0.5 + Math.random() * 0.2;
        visit.ty = 0.72 + Math.random() * 0.1;
      } else if (visit.phase === "leave" && dist <= 0.02) {
        visit = null;
      } else if (visit.phase === "browse" && inf.walk && dist <= 0.02) {
        visit.tx = 0.4 + Math.random() * 0.3;
        visit.ty = 0.7 + Math.random() * 0.12;
      }
    } else if (visit.phase === "film") {
      visit.likes += dt * (12 + visit.id * 3);
      visit.hearts += dt * (8 + visit.id * 2);
      if (visit.t > 1.35) finishFilm();
    }
    const fps = visit && visit.phase === "film" ? 8 : 6;
    if (visit && visit.anim > 1 / fps) { visit.anim = 0; visit.frame += 1; }
  }
  function drawFlatPerson(ctx, x, y, face, frame, look) {
    const step = Math.sin(frame) * 3;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(face, 1);
    ctx.fillStyle = look.hair;
    ctx.beginPath(); ctx.arc(0, -36, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-12, -36, 6, 16);
    ctx.fillStyle = "#f6d7c6";
    ctx.beginPath(); ctx.arc(0, -33, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2a2234";
    ctx.beginPath(); ctx.arc(-3, -34, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(3.4, -34, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = look.shirt;
    roundRect(ctx, -11, -26, 22, 20, 6);
    ctx.fill();
    ctx.fillStyle = look.shirt;
    ctx.fillRect(-16, -24, 6, 12);
    ctx.fillRect(10, -24, 6, 12);
    ctx.fillStyle = look.pants;
    ctx.fillRect(-8, -8, 6, 13 + step);
    ctx.fillRect(2, -8, 6, 13 - step);
    ctx.fillStyle = "#3a2a28";
    ctx.fillRect(-8, 4 + step, 6, 3);
    ctx.fillRect(2, 4 - step, 6, 3);
    ctx.restore();
  }
  function influencerLook(id) {
    return [
      { hair: "#3a2a28", shirt: "#f0a8b8", pants: "#5a6a88" },
      { hair: "#6a3a28", shirt: "#f0c14a", pants: "#3d5a48" },
      { hair: "#2a2438", shirt: "#c9b0e8", pants: "#4a3340" },
    ][(id || 1) - 1];
  }
  function drawInfluencer(ctx) {
    if (!visit) return;
    const p = infScreenPos();
    ctx.save();
    ctx.globalAlpha = visit.fade == null ? 1 : visit.fade;
    ctx.fillStyle = "rgba(70, 40, 36, .28)";
    ctx.beginPath(); ctx.ellipse(p[0], p[1] + 2, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
    drawFlatPerson(ctx, p[0], p[1], visit.face, visit.frame, influencerLook(visit.id));
    ctx.restore();
    const ix = p[0];
    const iy = p[1] - 52;
    ctx.strokeStyle = "#ffe08a";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(ix, iy, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (visit.phase === "browse" ? visit.browse / 60 : 1));
    ctx.stroke();
    ctx.fillStyle = "#fff8f2";
    ctx.beginPath(); ctx.arc(ix, iy, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e2b15a";
    ctx.font = "800 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("★", ix, iy + 3.4);
  }
  function openAlbum() {
    sfx("click");
    els.albumGrid.innerHTML = "";
    INFLUENCERS.forEach((inf) => {
      const cell = document.createElement("div");
      cell.className = "album-cell" + (metHas(inf.id) ? " met" : "");
      const pic = document.createElement("canvas");
      pic.width = 48; pic.height = 48;
      pic.className = "album-pic";
      const c = pic.getContext("2d");
      c.clearRect(0, 0, 48, 48);
      drawFlatPerson(c, 24, 44, 1, 0, influencerLook(inf.id));
      if (!metHas(inf.id)) {
        c.globalCompositeOperation = "source-atop";
        c.fillStyle = "#5a4050";
        c.fillRect(0, 0, 48, 48);
        c.globalCompositeOperation = "source-over";
      }
      const label = document.createElement("small");
      label.textContent = metHas(inf.id) ? inf.handle : "Level " + inf.id;
      cell.appendChild(pic);
      cell.appendChild(label);
      els.albumGrid.appendChild(cell);
    });
    els.albumModal.hidden = false;
  }

  function maybeRingPick() {
    const ready = L.pickReady(state);
    if (!state.pendingBoost && ready && !pickWasReady) {
      unlockAudio();
      sfx("ring");
      ringUntil = performance.now() + 700;
      els.choiceBadge.classList.remove("ready-ring");
      void els.choiceBadge.offsetWidth;
      els.choiceBadge.classList.add("ready-ring");
      if (!offer.length) rollOffer();
      ui();
    }
    pickWasReady = ready;
    if (ringUntil && performance.now() > ringUntil) {
      els.choiceBadge.classList.remove("ready-ring");
      ringUntil = 0;
    }
  }

  function loop() {
    const now = Date.now();
    const raw = Math.max(0, (now - lastTs) / 1000);
    const dt = Math.min(0.25, raw);
    lastTs = now;
    if (!document.hidden) {
      acc += raw * (state.speed || 1);
      walkT += dt;
      while (acc >= TICK_MS / 1000) {
        const step = TICK_MS / 1000;
        const gain = income() * step;
        state.money += gain; state.runEarn += gain; state.lifeEarn += gain;
        acc -= step; saveAcc += step;
      }
      if (saveAcc > 2) { save(); saveAcc = 0; }
      L.syncCooldownLeft(state);
      tickCatCd(0);
      maybeRingPick();
      updateMascot(dt);
      updateVisit(dt);
      blitView();
      drawMascot();
      placeActorHits();
      if (els.viralBadge) {
        els.viralBadge.hidden = !(state.viralLeft > 0);
        if (state.viralLeft > 0) els.viralBadge.textContent = t("viral") + " ×2 · " + fmtWait(state.viralLeft);
      }
      els.money.textContent = fmt(state.money);
      els.income.textContent = fmt(income()) + "/s";
      if (!state.pendingBoost && !choiceOpen) {
        if (!L.pickReady(state)) {
          els.choiceBadge.hidden = false;
          els.choiceBadge.textContent = t("waitPick") + " " + L.fmtWait(state.pickCdLeft);
          els.choiceBadge.classList.add("waiting");
        } else if (offer.length) {
          els.choiceBadge.hidden = false;
          els.choiceBadge.textContent = t("pick");
          els.choiceBadge.classList.remove("waiting");
        }
      }
      if (choiceOpen && !state.pendingBoost) {
        [...els.cards.querySelectorAll(".buy-btn")].forEach((btn, i) => {
          if (offer[i]) btn.disabled = state.money < offer[i].cost || !L.pickReady(state) || !L.canPlace(state, offer[i]);
        });
      }
    }
    requestAnimationFrame(loop);
  }

  function bindTap() {
    els.room.addEventListener("pointerup", (e) => {
      if (hitInfluencer(e.clientX, e.clientY)) tapInfluencer();
      else if (hitCat(e.clientX, e.clientY)) tapCat();
    });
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
    els.settingsBtn.addEventListener("click", openSettings);
    els.choiceClose.addEventListener("click", () => { sfx("click"); closeChoice(false); });
    els.choiceModal.addEventListener("click", (e) => { if (e.target === els.choiceModal) closeChoice(false); });
    els.choiceBadge.addEventListener("click", () => {
      if (state.pendingBoost) startStageChoice();
      else if (!L.pickReady(state)) toast(t("waitPick") + " · " + L.fmtWait(state.pickCdLeft));
      else {
        if (!offer.length) rollOffer();
        openChoice();
      }
    });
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
    bindTap();
    if (els.catHit) els.catHit.addEventListener("click", (e) => { e.stopPropagation(); tapCat(); });
    if (els.infHit) els.infHit.addEventListener("click", (e) => { e.stopPropagation(); tapInfluencer(); });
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
    els.sellBtn.addEventListener("click", askSell);
    els.sellYes.addEventListener("click", sellStore);
    els.sellNo.addEventListener("click", () => { sfx("click"); els.sellModal.hidden = true; });
    els.sellModal.addEventListener("click", (e) => { if (e.target === els.sellModal) els.sellModal.hidden = true; });
    els.celeOk.addEventListener("click", () => {
      sfx("click");
      els.cele.hidden = true;
      finishLoop();
      startStageChoice();
    });
    els.tapSell.addEventListener("click", tapSale);
    window.addEventListener("pointerdown", unlockAudio, { once: true });
    window.addEventListener("resize", resizeFx);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) save();
      else {
        lastTs = Date.now();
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
    if (!state.infDueAt) L.scheduleVisit(state);
    bind();
    els.boot.hidden = true;
    els.app.hidden = false;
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
