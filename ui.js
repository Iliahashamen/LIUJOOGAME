// HUD, bottom buttons, marketplace, sheets and screen effects.
// Basic version: the interface area replaces this file.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const TUTS = [
    "Pick one starting boost. Mom's cash or Dad's shirts both work.",
    "Open the marketplace and buy a listing. Slots fill as you buy.",
    "Tap Serve customer whenever you want a little extra cash.",
    "When a category is full, swap in a pricier piece. Sell whenever you are ready.",
  ];
  let G = null, L = null;
  let bits = [];

  const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const shown = (id) => !$(id).hidden;
  function make(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    if (tag === "button") el.type = "button";
    return el;
  }

  // ---------------------------------------------------------------- effects, in CSS pixels

  function float(text, x, y) {
    const n = make("div", "float-num", text);
    n.style.left = (x == null ? innerWidth / 2 : x) + "px";
    n.style.top = (y == null ? innerHeight * 0.45 : y) + "px";
    $("floats").appendChild(n);
    setTimeout(() => n.remove(), 900);
  }
  function burst(x, y, kind, count) {
    if (G.still) return;
    const hue = { love: 330, coin: 44 }[kind] || 20;
    for (let i = 0; i < (count || 18); i++) {
      bits.push({ x, y, vx: (Math.random() - 0.5) * 340, vy: -120 - Math.random() * 240, life: 1, hue: kind === "confetti" ? Math.random() * 360 : hue + Math.random() * 24 });
    }
  }
  function drawBits(dt) {
    const cv = $("fx");
    if (!bits.length) return;
    if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
    const c = cv.getContext("2d");
    c.clearRect(0, 0, cv.width, cv.height);
    bits = bits.filter((b) => (b.life -= dt * 1.4) > 0);
    bits.forEach((b) => {
      b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      c.globalAlpha = b.life;
      c.fillStyle = `hsl(${b.hue} 85% 60%)`;
      c.beginPath(); c.arc(b.x, b.y, 4, 0, Math.PI * 2); c.fill();
    });
    c.globalAlpha = 1;
  }
  let toastTimer = 0;
  const fx = {
    float, burst,
    coins(from) { burst(from.x, from.y, "coin"); },
    confetti() { [0.25, 0.5, 0.75].forEach((k) => burst(innerWidth * k, innerHeight * 0.4, "confetti", 26)); },
    toast(text) {
      $("toast").textContent = text;
      $("toast").hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { $("toast").hidden = true; }, 2400);
    },
  };

  // ---------------------------------------------------------------- marketplace and boosts

  function openChoice() {
    if (!G.state.pendingBoost && (!G.offers.length || !L.pickReady(G.state))) return;
    G.sfx("pop");
    renderChoice();
    $("choiceModal").hidden = false;
    refresh();
  }
  function closeChoice() { $("choiceModal").hidden = true; refresh(); }
  function renderChoice() {
    const boost = G.state.pendingBoost;
    $("offerTitle").textContent = boost ? "A little help to start" : "Marketplace";
    $("marketLead").hidden = boost;
    $("cards").innerHTML = "";
    if (boost) L.STAGE_BOOSTS[G.state.stage].forEach((b) => $("cards").appendChild(boostCard(b)));
    else G.offers.forEach((it) => $("cards").appendChild(marketCard(it)));
  }
  function boostCard(b) {
    const card = make("button", "card boost"), meta = make("span", "meta");
    meta.append(make("span", "nm", b.title), make("span", "flavor", b.flavor), make("span", "boost", L.boostEffect(b)));
    card.appendChild(meta);
    card.addEventListener("click", () => { if (G.act.boost(b)) closeChoice(); });
    return card;
  }
  const blocked = (it) => G.state.money < it.cost || !L.pickReady(G.state) || !L.canPlace(G.state, it);
  function marketCard(it) {
    const { state } = G, low = L.isCatFull(state, it.cat) ? L.lowestInCat(state, it.cat) : null;
    const card = make("article", "market-card" + (state.money < it.cost ? " unaffordable" : "")), meta = make("div", "meta"), row = make("div", "row");
    row.append(make("span", "cost", L.fmt(it.cost)), make("span", "boost", "Value " + L.fmt(it.value)));
    meta.append(
      make("span", "cat", L.CATS[it.cat].name), make("span", "nm", it.name), row,
      make("span", "delta", "Income +" + L.fmt(it.income) + "/s"),
      make("span", "flavor", low ? "Replaces " + low.name + " (" + L.fmt(low.value) + ")" : "Fills 1 " + L.CATS[it.cat].name + " slot"),
    );
    const btn = make("button", "buy-btn", low ? "Swap" : "Buy");
    btn.disabled = blocked(it);
    btn.addEventListener("click", () => {
      if (G.act.buy(it)) closeChoice();
      else { G.sfx("deny"); fx.toast("That one is not available right now"); }
    });
    card.append(meta, btn);
    return card;
  }

  // ---------------------------------------------------------------- sheets

  function renderUpgrades() {
    const mode = G.settings.buyMode;
    [...$("buyModes").children].forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
    $("upgradeList").innerHTML = "";
    L.UPGRADES.forEach((up) => {
      const pack = L.upgradeBundle(G.state, up, mode), row = make("div", "upgrade-row"), text = make("div");
      text.append(make("div", "nm", up.name + " · " + L.upLevel(G.state, up.id)), make("div", "desc", up.desc), make("div", "next", pack.n + " for " + L.fmt(pack.cost)));
      const btn = make("button", "upgrade-buy", "Buy " + (mode === "max" ? "Max" : "×" + pack.n));
      btn.disabled = G.state.money < pack.cost;
      btn.addEventListener("click", () => G.act.upgrade(up.id));
      row.append(text, btn);
      $("upgradeList").appendChild(row);
    });
  }
  function openAlbum() {
    $("albumGrid").innerHTML = "";
    window.LIUUActors.CAST.forEach(({ id, handle }) => {
      const met = !!(G.state.infMet & (1 << (id - 1))), cell = make("div", "album-cell" + (met ? " met" : "")), pic = make("canvas", "album-pic");
      pic.width = 60;
      pic.height = 72;
      window.LIUUActors.portrait(id, pic, met);
      cell.append(pic, make("small", "", met ? handle : "Level " + id));
      $("albumGrid").appendChild(cell);
    });
    $("albumModal").hidden = false;
  }
  function openSettings() {
    G.save();
    $("musicVol").value = G.settings.music;
    $("sfxVol").value = G.settings.sfx;
    $("brightVol").value = G.settings.bright;
    $("saveStr").value = L.encodeSave(G.state);
    $("settingsModal").hidden = false;
  }

  function refresh() {
    const { state } = G;
    $("stageName").textContent = L.STAGES[state.stage - 1].name;
    $("starsVal").textContent = String(state.stars);
    $("storeWorth").textContent = "Store value " + L.fmt(L.storeValue(state));
    $("sellBtn").hidden = !L.canSell(state);
    $("muteBtn").setAttribute("aria-pressed", String(!!state.muted));
    $("muteBtn").setAttribute("aria-label", state.muted ? "Sound" : "Mute");
    if (shown("choiceModal")) renderChoice();
    if (shown("upgradeModal")) renderUpgrades();
    const busy = [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
    $("tut").hidden = busy || state.tut >= TUTS.length;
    if (!$("tut").hidden) {
      $("tutText").textContent = TUTS[state.tut];
      $("tutNext").textContent = state.tut === TUTS.length - 1 ? "Got it" : "Next";
    }
    frame(0);
  }

  function frame(dt) {
    const { state } = G, ready = L.pickReady(state), badge = $("choiceBadge");
    put($("moneyVal"), L.fmt(state.money));
    put($("incomeVal"), L.fmt(L.income(state)) + "/s");
    put($("nextGoal"), L.nextGoal(state));
    badge.hidden = shown("choiceModal");
    badge.classList.toggle("waiting", !state.pendingBoost && !ready);
    put(badge, state.pendingBoost ? "Pick a boost" : ready ? "Pick an item" : "Next pick " + L.fmtWait(state.pickCdLeft));
    $("viralBadge").hidden = !(state.viralLeft > 0);
    if (state.viralLeft > 0) put($("viralBadge"), "Viral ×2 · " + L.fmtWait(state.viralLeft));
    if (shown("choiceModal") && !state.pendingBoost) {
      $("cards").querySelectorAll(".buy-btn").forEach((btn, i) => { if (G.offers[i]) btn.disabled = blocked(G.offers[i]); });
    }
    drawBits(dt);
  }

  function bind() {
    const click = (id, fn) => $(id).addEventListener("click", fn);
    const closer = (modal, button) => {
      const close = () => { $(modal).hidden = true; refresh(); };
      click(button, () => { G.sfx("click"); close(); });
      $(modal).addEventListener("click", (e) => { if (e.target === $(modal)) close(); });
    };
    closer("choiceModal", "choiceClose");
    closer("settingsModal", "settingsClose");
    closer("upgradeModal", "upgradeClose");
    closer("albumModal", "albumClose");
    closer("postModal", "postOk");
    click("choiceBadge", () => {
      if (!G.state.pendingBoost && !L.pickReady(G.state)) fx.toast("Next pick in " + L.fmtWait(G.state.pickCdLeft));
      else openChoice();
    });
    click("tapSell", () => G.act.serve());
    click("muteBtn", () => G.act.mute());
    click("settingsBtn", () => { G.sfx("click"); openSettings(); refresh(); });
    click("albumBtn", () => { G.sfx("click"); openAlbum(); refresh(); });
    click("upgradeBtn", () => { G.sfx("click"); $("upgradeModal").hidden = false; refresh(); });
    click("tutNext", () => { G.sfx("click"); G.act.tutorial(); });
    click("buyModes", (e) => {
      const btn = e.target.closest("[data-mode]");
      if (btn) { G.set({ buyMode: btn.dataset.mode }); renderUpgrades(); }
    });
    [["musicVol", "music"], ["sfxVol", "sfx"], ["brightVol", "bright"]].forEach(([id, key]) => {
      $(id).addEventListener("input", () => G.set({ [key]: +$(id).value }));
    });
    click("exportBtn", () => {
      openSettings();
      if (navigator.clipboard) navigator.clipboard.writeText($("saveStr").value).catch(() => {});
      fx.toast("Save copied");
    });
    click("importBtn", async () => {
      const ok = await G.act.load($("saveStr").value);
      if (ok) $("settingsModal").hidden = true;
      else G.sfx("deny");
      fx.toast(ok ? "Save imported" : "That save string did not work");
      refresh();
    });
    click("welcomeOk", () => {
      G.sfx("coin");
      $("welcomeModal").hidden = true;
      G.act.collect();
      if (G.state.pendingBoost) openChoice();
    });
    click("celeOk", () => { G.sfx("click"); $("celeModal").hidden = true; G.act.next(); });
  }

  function listen() {
    G.on("level", () => { $("choiceModal").hidden = true; if (G.state.pendingBoost) openChoice(); else refresh(); });
    G.on("away", () => {
      const { pendingOffline: cash, pendingOfflineSec: sec } = G.state, cap = L.CONFIG.offlineCapSec;
      $("choiceModal").hidden = true;
      $("welcomeBody").textContent = "The store earned " + L.fmt(cash) + " over about " + Math.max(1, Math.round(Math.min(sec, cap) / 60)) + " min."
        + (sec > cap ? " Offline earnings stop after 4 hours." : "");
      $("welcomeModal").hidden = false;
      refresh();
    });
    G.on("boost", () => G.sfx("buy"));
    G.on("buy", ({ old, gain }) => { G.sfx("register"); float((old ? "Swap " : "+") + L.fmt(gain) + "/s"); });
    G.on("sell-item", ({ cash }) => { G.sfx("register"); float("+" + L.fmt(cash)); });
    G.on("serve", ({ cash }) => { G.sfx("register"); float("+" + L.fmt(cash)); burst(innerWidth / 2, innerHeight * 0.6, "coin", 8); });
    G.on("cat-ad", ({ reward }) => { G.sfx("shutter"); float("+" + L.fmt(reward) + "/s"); });
    G.on("upgrade", () => { G.sfx("buy"); });
    G.on("pick-ready", () => {
      G.sfx("ring");
      const badge = $("choiceBadge");
      badge.classList.remove("ready-ring");
      void badge.offsetWidth;
      badge.classList.add("ready-ring");
      setTimeout(() => badge.classList.remove("ready-ring"), 800);
    });
    G.on("visit", ({ id, phase, fans, together }) => {
      if (phase === "enter") { G.sfx("ding"); fx.toast("An influencer just walked in!"); }
      if (phase === "film") G.sfx("viral");
      if (phase === "posted") {
        $("postBody").textContent = window.LIUUActors.CAST[id - 1].handle + " posted a video of LIUU JOO! +" + fans + " followers"
          + (together ? " The mascot joined the shoot!" : "");
        $("postModal").hidden = false;
        refresh();
      }
    });
    G.on("sold", ({ proceeds, stars, ending }) => {
      G.sfx("prestige");
      fx.confetti();
      $("celeTitle").textContent = ending ? "Boutique complete" : "Store sold!";
      $("celeBody").textContent = "Sold for " + L.fmt(proceeds) + " and +" + stars + " ★. "
        + (ending ? "Your stars carry into a new bedroom run." : "The next location is ready.");
      $("celeOk").textContent = ending ? "Play again" : "Continue";
      $("celeModal").hidden = false;
      refresh();
    });
  }

  window.LIUUUi = {
    fx, refresh, frame,
    init() { G = window.LIUU; L = G.L; bind(); listen(); },
  };
})();
