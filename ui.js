// Everything the player reads or presses: top bar, bottom buttons, marketplace, pop-ups, tips and screen effects.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const TIPS = [
    ["Hi, I'm the shop cat! Pick one gift to get your store started.", "choiceBadge"],
    ["Open the marketplace and buy your first piece. Every piece earns cash each second.", "choiceBadge"],
    ["Serve a customer whenever you want some quick cash.", "tapSell"],
    ["Fill the store to 80%, then sell when you're ready to move up. A full store can stay open as long as you like.", "sellBtn"],
  ];
  const SHEETS = { 1: [3, 6], 2: [6, 6], 3: [4, 4], 4: [2, 4], 5: [10, 6] }; // visit id: [sprite folder, frames in Special.png]
  const modals = document.getElementsByClassName("modal");
  let G = null, L = null;
  let filter = "all", bell = false, wasBusy = false, slow = 0, cash = null, drawnCards = "", boosting = false;

  const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const shown = (id) => !$(id).hidden && !$(id).classList.contains("leaving");
  const busy = () => { for (const m of modals) if (!m.hidden) return true; return false; };
  const icon = (id) => '<svg class="ico"><use href="#' + id + '"/></svg>';
  const lower = (cat) => L.CATS[cat].name.toLowerCase();
  function make(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    if (tag === "button") el.type = "button";
    return el;
  }
  function replay(el, cls, ms) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el["_" + cls]);
    el["_" + cls] = setTimeout(() => el.classList.remove(cls), ms);
  }
  function middle(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function storeSpot(cat) {
    const v = G.view, s = v && v.store && v.store[cat];
    return s ? { x: v.ox + (s.x + s.w / 2) * v.k, y: v.oy + (s.y + s.h / 2) * v.k } : { x: innerWidth / 2, y: innerHeight * 0.45 };
  }

  // ---------------------------------------------------------------- effects, in CSS pixels, all from fixed pools

  const BITS = 170, FLOATS = 12;
  const bits = Array.from({ length: BITS }, () => ({ life: 0 }));
  const HUES = { coin: ["#fff2a6", "#ffd040", "#f6991c"], love: ["#ffbdd6", "#ff5f98", "#e2387a"], star: ["#fffbe0", "#ffe07a", "#ffbb2b"], confetti: ["#ff5f98", "#ffd040", "#5fcb3f", "#45aef2", "#9b78f2", "#ff8a4c"] };
  let next = 0, live = 0, pen = null, coin = null;
  const floats = [];
  let floatAt = 0;

  function bit(o) {
    const b = bits[next];
    next = (next + 1) % BITS;
    if (b.life <= 0) live++;
    Object.assign(b, { life: 1, wait: 0, fade: 1.4, spin: 0, turn: 0, size: 6, drag: 1, gravity: 700, path: null }, o);
  }
  function float(text, x, y, kind) {
    let n = floats[floatAt];
    if (!n) $("floats").appendChild(n = floats[floatAt] = make("div"));
    floatAt = (floatAt + 1) % FLOATS;
    n.className = "float-num " + (kind || "");
    n.textContent = text;
    const half = n.offsetWidth / 2, px = Math.max(half + 8, Math.min(innerWidth - half - 8, x == null ? innerWidth / 2 : x)) - half, py = (y == null ? innerHeight * 0.45 : y) - 14;
    const at = (dy, s) => `translate(${px}px,${py + dy}px) scale(${s})`;
    if (G.still) n.animate([{ opacity: 1, transform: at(0, 1) }, { opacity: 1, transform: at(0, 1), offset: 0.8 }, { opacity: 0, transform: at(0, 1) }], 1200);
    else n.animate([
      { opacity: 0, transform: at(12, 0.4) }, { opacity: 1, transform: at(-10, 1.25), offset: 0.16 }, { opacity: 1, transform: at(-16, 1), offset: 0.3 },
      { opacity: 1, transform: at(-48, 1), offset: 0.75 }, { opacity: 0, transform: at(-70, 0.9) },
    ], { duration: 1150, easing: "ease-out" });
  }
  function burst(x, y, kind, count) {
    if (G.still) return;
    const colours = HUES[kind] || HUES.star;
    for (let i = 0, n = count || 18; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, v = 130 + Math.random() * 230;
      bit({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, drag: 0.94, fade: 1.3 + Math.random() * 0.7, size: 5 + Math.random() * 6, turn: a, spin: (Math.random() - 0.5) * 12,
        shape: kind === "coin" ? "coin" : kind === "love" ? "heart" : kind === "confetti" ? "paper" : i % 3 ? "star" : "dot", colour: colours[i % colours.length],
      });
    }
  }
  function confetti() {
    if (G.still) return;
    for (let i = 0; i < 84; i++) {
      const left = i % 2;
      bit({
        x: left ? -8 : innerWidth + 8, y: innerHeight * (0.45 + Math.random() * 0.25), vx: (left ? 1 : -1) * innerWidth * (0.2 + Math.random() * 1.1), vy: -innerHeight * (0.5 + Math.random() * 0.75),
        wait: Math.random() * 0.35, drag: 0.975, gravity: 560, fade: 0.36 + Math.random() * 0.12, size: 7 + Math.random() * 6, turn: Math.random() * 6, spin: (Math.random() - 0.5) * 16, shape: "paper", colour: HUES.confetti[i % 6],
      });
    }
  }
  // Coins hop out of `from`, then arc into the wallet (or `to`). Both can be an element or { x, y }.
  function coins(from, to, count) {
    const a = from && from.nodeType ? middle(from) : from || { x: innerWidth / 2, y: innerHeight / 2 };
    const end = to && to.nodeType ? middle(to) : to || middle(document.querySelector(".coin-ico"));
    if (G.still) return;
    for (let i = 0, n = count || 8; i < n; i++) {
      const x = a.x + (Math.random() - 0.5) * 60, y = a.y + (Math.random() - 0.5) * 34;
      bit({ x, y, wait: i * 0.045, size: 11, fade: 1.55, shape: "coin", spin: 9, turn: i, path: { x, y, cx: (x + end.x) / 2 + (Math.random() - 0.5) * 160, cy: Math.min(y, end.y) + Math.abs(y - end.y) * 0.25 - 40, ex: end.x, ey: end.y, home: !to } });
    }
  }
  function shape(c, b) {
    const s = b.size;
    c.fillStyle = b.colour;
    if (b.shape === "coin") return c.drawImage(coin, -s, -s, s * 2, s * 2);
    if (b.shape === "paper") return c.fillRect(-s / 2, -s / 3, s, s * 0.66);
    c.beginPath();
    if (b.shape === "dot") c.arc(0, 0, s / 2, 0, 7);
    else if (b.shape === "heart") { c.moveTo(0, s * 0.8); c.bezierCurveTo(-s * 1.5, -s * 0.2, -s * 0.6, -s * 1.1, 0, -s * 0.35); c.bezierCurveTo(s * 0.6, -s * 1.1, s * 1.5, -s * 0.2, 0, s * 0.8); }
    else for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.45 : s, a = (i * Math.PI) / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.fill();
  }
  function prepare() {
    pen = $("fx").getContext("2d");
    coin = document.createElement("canvas");
    coin.width = coin.height = 48;
    const c = coin.getContext("2d"), g = c.createLinearGradient(0, 2, 0, 46);
    g.addColorStop(0, "#fff2a6"); g.addColorStop(0.5, "#ffd040"); g.addColorStop(1, "#f6991c");
    [[24, "#86420b"], [20.5, g], [14, "#e58d16"], [12, "#ffc42e"]].forEach(([r, fill]) => { c.fillStyle = fill; c.beginPath(); c.arc(24, 24, r, 0, 7); c.fill(); });
    c.fillStyle = "#b65a0c"; c.fillRect(21.5, 16, 5, 16);
    c.strokeStyle = "#fffbe0"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.arc(24, 24, 17, 3.5, 4.8); c.stroke();
  }
  function drawBits(dt) {
    if (!live) return;
    const cv = $("fx"), d = Math.min(2, devicePixelRatio || 1), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, w, h);
    live = 0;
    const step = Math.min(dt, 0.05);
    for (const b of bits) {
      if (b.life <= 0) continue;
      live++;
      if (b.wait > 0) { b.wait -= step; continue; }
      b.life -= step * b.fade;
      b.turn += b.spin * step;
      if (b.path) {
        const p = b.path, k = 1 - Math.max(0, b.life), t = k * k * (3 - 2 * k), u = 1 - t;
        b.x = u * u * p.x + 2 * u * t * p.cx + t * t * p.ex;
        b.y = u * u * p.y + 2 * u * t * p.cy + t * t * p.ey;
        if (b.life <= 0 && p.home) { G.sfx("coin"); replay(document.querySelector(".coin-ico"), "bump", 300); }
      } else {
        const drag = Math.pow(b.drag, step * 60);
        b.vx *= drag; b.vy = b.vy * drag + b.gravity * step;
        b.x += b.vx * step; b.y += b.vy * step;
      }
      if (b.life <= 0) continue;
      const flip = b.shape === "coin" || b.shape === "paper" ? Math.max(0.2, Math.abs(Math.cos(b.turn))) : 1;
      pen.setTransform(d, 0, 0, d, b.x * d, b.y * d);
      if (b.shape !== "coin") pen.rotate(b.turn);
      pen.scale(b.shape === "coin" ? flip : 1, b.shape === "paper" ? flip : 1);
      pen.globalAlpha = b.path ? 1 : Math.min(1, b.life * 2.5);
      shape(pen, b);
    }
    pen.globalAlpha = 1;
  }

  let toastTimer = 0;
  function toast(text) {
    const box = $("toast");
    box.replaceChildren(make("span", "", text));
    box.hidden = false;
    document.body.classList.add("toasting");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.hidden = true; document.body.classList.remove("toasting"); }, 2300);
  }
  const fx = { float, burst, coins, confetti, toast };

  const counts = new Map();
  function countUp(el, to, text) { counts.set(el, { to, text, t: G.still ? 1 : 0 }); el.textContent = text(G.still ? to : 0); }
  function tickCounts(dt) {
    counts.forEach((c, el) => {
      c.t = Math.min(1, c.t + dt / 1.1);
      put(el, c.text(c.to * (1 - Math.pow(1 - c.t, 3))));
      if (c.t === 1) counts.delete(el);
    });
  }

  // ---------------------------------------------------------------- pop-ups

  function open(id) {
    const m = $(id);
    clearTimeout(m._gone);
    m.classList.remove("leaving");
    m.hidden = false;
    refresh();
  }
  function close(id) {
    const m = $(id);
    if (m.hidden || m.classList.contains("leaving")) return;
    m.classList.add("leaving");
    m._gone = setTimeout(() => { m.hidden = true; m.classList.remove("leaving"); refresh(); }, G.still ? 0 : 170);
  }

  // ---------------------------------------------------------------- marketplace and start boost

  const ready = () => L.pickReady(G.state);
  const poor = (it) => G.state.money < it.cost;
  function openChoice() {
    if (!G.state.pendingBoost && (!G.offers.length || !ready())) return;
    G.sfx("pop");
    filter = "all";
    boosting = !!G.state.pendingBoost;
    renderChoice();
    open("choiceModal");
  }
  function renderChoice() {
    const boost = boosting;
    // Once the choice is made the sheet keeps its last picture while it closes.
    if (boost !== !!G.state.pendingBoost || (!boost && !G.offers.length)) return;
    $("choiceSheet").classList.toggle("boosting", boost);
    put($("offerTitle"), boost ? "A little help to start" : "Marketplace");
    put($("marketLead"), boost ? "Choose one gift for your new store" : "Fresh finds for your store. Pick one!");
    if (boost) {
      const cards = L.STAGE_BOOSTS[G.state.stage].map(boostCard);
      $("cards").replaceChildren(cards[0], cards[1], make("b", "or", "or"));
      $("cards").firstChild.focus({ preventScroll: true });
      return;
    }
    const cats = L.STAGES[G.state.stage - 1].cats, has = (cat) => G.offers.filter((it) => it.cat === cat).length;
    $("filters").replaceChildren(...["all"].concat(cats).map((cat) => {
      const b = make("button", "filter" + (cat === filter ? " on" : ""), cat === "all" ? "All" : L.CATS[cat].name);
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(cat === filter));
      b.append(make("i", "", String(cat === "all" ? G.offers.length : has(cat))));
      b.addEventListener("click", () => { G.sfx("click"); filter = cat; renderChoice(); $("cards").scrollTop = 0; });
      return b;
    }));
    const list = G.offers.filter((it) => filter === "all" || it.cat === filter);
    $("cards").replaceChildren(...(list.length ? list.map((it) => marketCard(it)) : [make("p", "empty", "No " + lower(filter) + " today. New listings arrive after every pick.")]));
    drawnCards = signature();
    tickCards();
  }
  function boostCard(b) {
    const card = make("button", "boost-card"), art = make("span", "art");
    art.innerHTML = icon("b-" + b.id);
    card.append(art, make("span", "nm", b.title), make("span", "flavor", b.flavor), make("span", "boost", L.boostEffect(b)), make("span", "btn green sm", "Choose"));
    card.addEventListener("click", () => { if (G.act.boost(b)) { const p = middle(card); burst(p.x, p.y, "star", 26); close("choiceModal"); } });
    return card;
  }
  const signature = () => G.offers.map((it) => it.id + it.cost + poor(it)).join() + ready() + G.state.owned.length;
  const signed = (n) => (n < 0 ? "" : "+") + L.fmt(n);
  function stat(name, value, cls) {
    const s = make("span", "stat " + (cls || ""), name + " ");
    s.append(make("b", "", value));
    return s;
  }
  function marketCard(it) {
    const { state } = G, low = L.isCatFull(state, it.cat) ? L.lowestInCat(state, it.cat) : null, short = poor(it);
    const rest = state.owned.filter((o) => o !== low), now = L.incomeNow(state, state.owned), after = L.incomeNow(state, rest.concat([it]));
    const card = make("article", "card market-card" + (low ? " swap" : "") + (short ? " unaffordable" : "")), top = make("div", "top"), stats = make("div", "stats");
    top.append(make("span", "cat", L.CATS[it.cat].name));
    stats.append(stat("Value", L.fmt(it.value)), stat("Income", "+" + L.fmt(after - L.incomeNow(state, rest)) + "/s", "inc"));
    const btn = make("button", "btn sm buy-btn " + (short ? "off" : low ? "violet" : "green")), text = make("span", "", low ? "Swap" : "Buy");
    if (!L.canPlace(state, it)) btn.disabled = true;
    btn.append(text);
    btn.addEventListener("click", () => {
      if (poor(it)) {
        G.sfx("deny");
        replay($("shopWallet"), "no", 400);
        toast("You need " + L.fmt(it.cost - G.state.money) + " more for that");
      } else if (G.act.buy(it)) close("choiceModal");
      else { G.sfx("deny"); toast("That one is not available right now"); }
    });
    card.append(top, make("span", "nm", it.name), make("span", "cost", L.fmt(it.cost)), stats, btn);
    if (low) {
      const info = make("p", "swap-info", "Replaces "), up = after - now;
      info.append(make("s", "", low.name), " · you gain ", make("b", "", signed(L.itemValue(it) - L.itemValue(low)) + " value"), " and ", make("b", "", signed(up) + "/s"));
      card.append(info);
    }
    card._it = it;
    return card;
  }
  function tickCards() {
    put($("shopCash"), L.fmt(G.state.money));
    if (G.state.pendingBoost) return;
    if (signature() !== drawnCards) return renderChoice();
    for (const card of $("cards").children) {
      if (!card._it || !poor(card._it)) continue;
      const btn = card.querySelector(".btn");
      put(btn.firstChild, "Need " + L.fmt(card._it.cost - G.state.money));
      btn.style.setProperty("--p", (G.state.money / card._it.cost).toFixed(3));
    }
  }

  // ---------------------------------------------------------------- upgrades, album, settings

  function renderUpgrades() {
    const mode = G.settings.buyMode;
    [...$("buyModes").children].forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
    $("upgradeList").replaceChildren(...L.UPGRADES.map((up) => {
      const row = make("div", "card upgrade-row"), pic = make("div", "up-ico"), text = make("div"), btn = make("button", "btn sm upgrade-buy");
      pic.innerHTML = icon("u-" + up.id);
      text.append(make("div", "nm", up.name), make("span", "chip", "Level " + L.upLevel(G.state, up.id)), make("div", "desc", up.desc));
      btn.append(make("span"), make("small"));
      btn.addEventListener("click", () => {
        if (G.act.upgrade(up.id)) { const p = middle(pic); burst(p.x, p.y, "star", 14); }
        else { G.sfx("deny"); toast("Not enough cash yet"); }
      });
      row.append(pic, text, btn);
      row._up = up;
      return row;
    }));
    tickUpgrades();
  }
  function tickUpgrades() {
    put($("upCash"), L.fmt(G.state.money));
    for (const row of $("upgradeList").children) {
      const pack = L.upgradeBundle(G.state, row._up, G.settings.buyMode), btn = row.lastChild;
      btn.classList.toggle("off", G.state.money < pack.cost);
      btn.classList.toggle("green", G.state.money >= pack.cost);
      put(btn.firstChild, L.fmt(pack.cost));
      put(btn.lastChild, "Buy ×" + pack.n);
    }
  }
  function openAlbum() {
    $("albumGrid").replaceChildren(...window.LIUUActors.CAST.map(({ id, handle }) => {
      const met = !!(G.state.infMet & (1 << (id - 1))), cell = make("div", "card album-cell" + (met ? " met" : "")), pic = make("div", "album-pic"), s = make("i", "spr");
      s.style.backgroundImage = "url(./influencers/" + SHEETS[id][0] + "/Idle.png)";
      pic.append(s);
      pic.insertAdjacentHTML("beforeend", icon(met ? "i-check" : "i-lock"));
      cell.append(pic, make("small", "", met ? handle : "Visits level " + id));
      return cell;
    }));
    put($("albumFans"), (G.state.followers || 0) + " followers so far");
    open("albumModal");
  }
  const SLIDERS = [["musicVol", "music"], ["sfxVol", "sfx"], ["brightVol", "bright"]];
  function paintSlider(el) {
    el.style.setProperty("--v", ((el.value - el.min) / (el.max - el.min)) * 100 + "%");
    el.nextElementSibling.textContent = el.value;
  }
  function openSettings() {
    G.save();
    SLIDERS.forEach(([id, key]) => { $(id).value = G.settings[key]; paintSlider($(id)); });
    $("saveStr").value = L.encodeSave(G.state);
    open("settingsModal");
  }
  function confirmNewGame() {
    return new Promise((resolve) => {
      const modal = $("newGameModal"), yes = $("newGameYes"), no = $("newGameNo");
      const finish = (ok) => {
        yes.onclick = no.onclick = modal.onclick = null;
        removeEventListener("keydown", onKey);
        close("newGameModal");
        resolve(ok);
      };
      const onKey = (e) => { if (e.key === "Escape") finish(false); };
      yes.onclick = () => { G.sfx("click"); finish(true); };
      no.onclick = () => { G.sfx("click"); finish(false); };
      modal.onclick = (e) => { if (e.target === modal) finish(false); };
      addEventListener("keydown", onKey);
      open("newGameModal");
    });
  }

  // ---------------------------------------------------------------- top bar, bottom bar and tips

  function goal(state) {
    if (state.pendingBoost) return { text: "Pick a starting boost", p: 0 };
    const st = L.STAGES[state.stage - 1], filled = L.fillRatio(state);
    if (L.canSell(state)) return { text: "Ready to sell!", p: 1 };
    if (!L.sellUnlocked(state)) return { text: "Fill to 80% to sell", p: Math.min(1, filled / L.CONFIG.sellFill) };
    const cat = (st.goal && !L.isCatFull(state, st.goal) && st.goal) || st.cats.find((c) => !L.isCatFull(state, c));
    if (cat) return { text: "Fill your " + lower(cat), p: filled };
    const worth = L.storeValue(state) / st.readyValue;
    return worth < 1 ? { text: "Swap in better pieces", p: worth } : { text: "Ready to sell!", p: 1 };
  }
  function paintSell(state) {
    const btn = $("sellBtn"), label = $("sellLabel"), worth = $("storeWorth");
    const open = L.canSell(state);
    btn.disabled = !open;
    btn.classList.toggle("locked", !open);
    if (open) {
      if (!label.firstChild || label.firstChild.nodeType !== 3) label.insertBefore(document.createTextNode("Sell "), worth);
      else label.firstChild.textContent = "Sell ";
      put(worth, L.fmt(L.sellProceeds(state)));
      btn.setAttribute("aria-label", "Sell the store for " + L.fmtPrice(L.sellProceeds(state)));
      return;
    }
    const pct = L.fillPercent(state);
    if (!label.firstChild || label.firstChild.nodeType !== 3) label.insertBefore(document.createTextNode(""), worth);
    label.firstChild.textContent = "Sell unlocks at 80%";
    put(worth, "(" + pct + "%)");
    btn.setAttribute("aria-label", "Sell unlocks at 80% (" + pct + "%)");
  }
  function brighten() { document.body.classList.toggle("dim", G.settings.bright !== 100); }
  function tips() {
    const tip = !busy() && TIPS[G.state.tut], box = $("tut");
    box.hidden = !tip;
    if (!tip) return;
    put($("tutText"), tip[0]);
    put($("tutNext"), G.state.tut === TIPS.length - 1 ? "Got it" : "Next");
    const r = $(tip[1]).getBoundingClientRect();
    Object.assign($("tutHole").style, { left: r.left - 5 + "px", top: r.top - 5 + "px", width: r.width + 10 + "px", height: r.height + 12 + "px" });
  }
  function refresh() {
    const { state } = G, g = goal(state);
    document.body.dataset.level = state.stage;
    put($("stageNum"), String(state.stage));
    put($("stageName"), L.STAGES[state.stage - 1].name);
    put($("starsVal"), String(state.stars));
    put($("nextGoal"), g.text);
    $("goalChip").classList.toggle("done", g.p >= 1);
    $("goalChip").setAttribute("aria-valuenow", String(Math.round(Math.min(1, g.p) * 100)));
    $("goalBar").style.setProperty("--p", Math.min(1, g.p));
    paintSell(state);
    $("muteBtn").setAttribute("aria-pressed", String(!!state.muted));
    put($("muteBtn"), state.muted ? "Turn sound on" : "Mute all sound");
    brighten();
    if (shown("choiceModal")) renderChoice();
    if (shown("upgradeModal")) renderUpgrades();
    tips();
    frame(0);
  }
  function pickButton() {
    const { state } = G, badge = $("choiceBadge"), label = $("pickLabel"), on = state.pendingBoost || ready();
    badge.classList.toggle("waiting", !on);
    badge.classList.toggle("ready", !!on);
    const art = state.pendingBoost ? "#i-gift" : on ? "#i-market" : "#i-clock", use = $("pickIcon");
    if (use.getAttribute("href") !== art) use.setAttribute("href", art);
    if (on) return put(label, state.pendingBoost ? "Pick a boost" : "Pick an item");
    badge.style.setProperty("--p", Math.max(0, 1 - (state.pickCdLeft * (state.speed || 1)) / L.pickCooldownMs(state)).toFixed(3));
    const left = L.fmtWait(state.pickCdLeft);
    if (label.children.length) put(label.lastChild, left);
    else label.replaceChildren("Next pick ", make("b", "", left));
  }
  function money(dt) {
    const target = G.state.money;
    if (cash == null || G.still || !dt || Math.abs(target - cash) < 0.02) cash = cash == null || G.still || dt ? target : cash;
    else cash += (target - cash) * Math.min(1, dt * 9);
    const text = L.fmt(cash), el = $("moneyVal");
    if (el.textContent !== text) el.replaceChildren(...[...text].map((ch) => (/\d/.test(ch) ? make("i", "num", ch) : ch)));
  }
  function ringPick() {
    bell = false;
    G.sfx("ring");
    replay($("choiceBadge"), "ring", 1500);
    const p = middle($("choiceBadge"));
    burst(p.x, p.y - 20, "star", 20);
  }
  function frame(dt) {
    const { state } = G, stopped = busy();
    money(dt);
    put($("incomeVal"), L.fmt(L.income(state)) + "/s");
    pickButton();
    const viral = state.viralLeft > 0;
    $("viralBadge").hidden = !viral;
    if (viral) $("viralBadge").style.setProperty("--left", Math.min(100, state.viralLeft / 2040) + "%");
    $("purse").classList.toggle("hot", viral);
    if (stopped !== wasBusy) {
      wasBusy = stopped;
      document.body.classList.toggle("modal-open", stopped);
      tips();
    }
    // The bell waits for open pop-ups, so nobody misses it behind "Welcome back".
    if (bell && !stopped) ringPick();
    slow += dt;
    if (slow > 0.2 || !dt) {
      slow = 0;
      $("upgradeBtn").lastElementChild.hidden = !L.UPGRADES.some((up) => state.money >= L.upgradeCost(state, up, L.upLevel(state, up.id)));
      if (shown("choiceModal")) tickCards();
      if (shown("upgradeModal")) tickUpgrades();
    }
    tickCounts(dt);
    drawBits(dt);
  }
  // CSS pixels covered by the bars, measured so the room always fits between them.
  function insets() {
    const top = $("hud").getBoundingClientRect(), dock = $("dock").getBoundingClientRect(), side = innerWidth < 860 ? 8 : 16;
    const pad = innerWidth < 860 && innerHeight <= 700 ? 1 : 8;
    return { t: top.bottom + pad, b: innerHeight - dock.top + pad, l: Math.max(0, top.left - side), r: Math.max(0, innerWidth - top.right - side) };
  }

  // ---------------------------------------------------------------- wiring

  function bind() {
    const click = (id, fn) => $(id).addEventListener("click", fn);
    const closable = { choiceModal: "choiceClose", settingsModal: "settingsClose", upgradeModal: "upgradeClose", albumModal: "albumClose", postModal: "postOk" };
    Object.entries(closable).forEach(([modal, button]) => {
      click(button, () => { G.sfx("click"); close(modal); });
      click(modal, (e) => { if (e.target === $(modal)) close(modal); });
    });
    addEventListener("keydown", (e) => { if (e.key === "Escape") Object.keys(closable).forEach(close); });
    addEventListener("resize", () => tips());
    click("choiceBadge", () => {
      if (G.state.pendingBoost || ready()) return openChoice();
      G.sfx("deny");
      toast("Next pick in " + L.fmtWait(G.state.pickCdLeft));
    });
    click("tapSell", () => G.act.serve());
    click("muteBtn", () => { G.act.mute(); G.sfx("click"); });
    click("settingsBtn", () => { G.sfx("click"); openSettings(); });
    click("albumBtn", () => { G.sfx("click"); openAlbum(); });
    click("upgradeBtn", () => { G.sfx("click"); open("upgradeModal"); });
    click("tutNext", () => { G.sfx("click"); G.act.tutorial(); });
    click("buyModes", (e) => {
      const btn = e.target.closest("[data-mode]");
      if (btn) { G.sfx("click"); G.set({ buyMode: btn.dataset.mode }); renderUpgrades(); }
    });
    SLIDERS.forEach(([id, key]) => {
      $(id).addEventListener("input", () => { G.set({ [key]: +$(id).value }); paintSlider($(id)); brighten(); });
      if (key === "sfx") $(id).addEventListener("change", () => G.sfx("coin"));
    });
    click("exportBtn", () => {
      G.sfx("click");
      openSettings();
      if (navigator.clipboard) navigator.clipboard.writeText($("saveStr").value).catch(() => {});
      toast("Save copied");
    });
    click("importBtn", async () => {
      const ok = await G.act.load($("saveStr").value);
      G.sfx(ok ? "buy" : "deny");
      if (ok) close("settingsModal");
      toast(ok ? "Save imported" : "That save string did not work");
    });
    click("newGameSettingsBtn", async () => {
      G.sfx("click");
      if (!(await confirmNewGame())) return;
      close("settingsModal");
      await G.act.newGame();
    });
    click("welcomeOk", () => {
      const p = middle($("welcomeCash"));
      close("welcomeModal");
      if (G.act.collect()) { G.sfx("sale"); coins(p, null, 14); }
      if (G.state.pendingBoost) openChoice();
    });
    click("celeOk", () => { G.sfx("click"); close("celeModal"); G.act.next(); });
  }

  function listen() {
    const above = (id) => { const p = middle($(id)); return { x: p.x, y: p.y - 62 }; };
    G.on("level", () => {
      cash = G.state.money;
      if (!$("welcomeModal").hidden) return refresh();
      if (G.state.pendingBoost) openChoice();
      else { close("choiceModal"); refresh(); }
    });
    G.on("away", () => {
      const { pendingOffline: gain, pendingOfflineSec: sec } = G.state, cap = L.CONFIG.offlineCapSec, min = Math.max(1, Math.round(Math.min(sec, cap) / 60));
      $("choiceModal").hidden = true;
      countUp($("welcomeCash"), gain, L.fmt);
      put($("welcomeBody"), "Your store earned this in " + (min < 60 ? min + " min" : Math.floor(min / 60) + " h " + (min % 60) + " min") + " while you were away."
        + (sec > cap ? " Earnings stop after 4 hours." : ""));
      open("welcomeModal");
    });
    G.on("boost", () => G.sfx("buy"));
    G.on("buy", ({ item, old, gain }) => {
      G.sfx(old ? "swap" : "buy");
      const p = storeSpot(item.cat);
      float(signed(gain) + "/s", p.x, p.y, gain < 0 ? "bad" : "income");
      burst(p.x, p.y, "star", 22);
    });
    G.on("sell-item", ({ cash: got }) => {
      G.sfx("sale");
      const p = $("sellModal").hidden ? { x: innerWidth / 2, y: innerHeight * 0.5 } : middle($("saleList"));
      float("+" + L.fmt(got), p.x, p.y);
      coins(p, null, 6);
    });
    G.on("serve", ({ cash: got }) => {
      G.sfx("sale");
      const p = above("tapSell");
      float("+" + L.fmt(got), p.x, p.y);
      coins($("tapSell"), null, 5);
    });
    G.on("cat-ad", ({ reward }) => {
      G.sfx("camera");
      const p = middle($("catHit"));
      float("+" + L.fmt(reward) + "/s", p.x, p.y - 30, G.state.stage >= 4 ? "income big" : "income");
      burst(p.x, p.y, "love", 18);
    });
    G.on("upgrade", () => G.sfx("buy"));
    G.on("store-full", () => G.sfx("full"));
    G.on("pick-ready", () => { bell = true; });
    G.on("visit", ({ id, phase, fans, together }) => {
      const who = window.LIUUActors.CAST[id - 1].handle;
      if (phase === "enter") { G.sfx("ding"); toast(who + " walked in! Tap to film"); }
      if (phase === "film") G.sfx("camera");
      if (phase !== "posted") return;
      G.sfx("viral");
      const [sheet, frames] = SHEETS[id], s = $("postSpr");
      $("postPhone").dataset.l = id;
      s.style.backgroundImage = "url(./influencers/" + sheet + "/Special.png)";
      s.style.setProperty("--n", frames);
      put($("postHandle"), who);
      countUp($("postLikes"), fans * 23, (n) => String(Math.round(n)));
      countUp($("postFans"), fans, (n) => "+" + Math.round(n));
      put($("postViral"), "for " + L.fmtWait(G.state.viralLeft));
      put($("postBody"), "Your store is all over the feed." + (together ? " The shop cat joined the shoot!" : ""));
      open("postModal");
      burst(innerWidth / 2, innerHeight * 0.4, "love", 26);
    });
    G.on("sold", ({ proceeds, stars, stage, ending, cash, next }) => {
      G.sfx("level");
      confetti();
      setTimeout(confetti, 900);
      $("celeModal").firstElementChild.classList.toggle("ending", ending);
      $("celeIcon").setAttribute("href", ending ? "#i-trophy" : "#i-star");
      put($("celeTitle"), ending ? L.STAGES[L.MAX_STAGE - 1].name + " complete" : "Store sold!");
      countUp($("celeCash"), proceeds, L.fmt);
      put($("celeStars"), "+" + stars);
      const startLine = ending
        ? "You start the Small bedroom with " + L.fmtPrice(cash) + "."
        : "You start the " + next + " with " + L.fmtPrice(cash) + ".";
      put($("celeBody"), "Sold for " + L.fmtPrice(proceeds) + ". " + startLine + " " + (ending
        ? "From a small bedroom to the flagship store. Your stars stay and make the next run faster!"
        : "Bigger room, better pieces!"));
      put($("celeOk"), ending ? "Play again" : "Move in");
      open("celeModal");
    });
  }

  window.LIUUUi = {
    fx, refresh, frame, insets, goal,
    confirmNewGame,
    init() { G = window.LIUU; L = G.L; prepare(); bind(); listen(); },
  };
})();
