// The engine: saved state, levels, events, the layered room renderer and the main loop.
// Everything else plugs in through window.LIUU.
(() => {
  "use strict";
  const L = window.LIUULogic, A = window.LIUUArt;
  const { LIUUActors: Actors, LIUUStorage: Storage, LIUUUi: Ui, LIUUAudio: Audio } = window;
  const SAVE = "liuuj-oo-save-v1";
  const SETTINGS = "liuuj-oo-settings-v1";
  const GATE_STORE = "liuuj-oo-k2";
  const GATE_HASH = "397c527b61e10df5ab2ae88bcc3df758bbe3fe94d07341f39c73d0185eda5a77";
  const BROWSE_SEC = 60, FILM_SEC = 3, POSTED_SEC = 1.2;

  const $ = (id) => document.getElementById(id);
  const back = $("room"), scene = $("cat");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let settings = readSettings();
  let saved = readSave();
  let state = saved || L.fresh();
  let offers = [];
  let view = null;
  let sale = null; // a confirmed store sale, waiting for act.next()
  let visit = null; // { id, phase, t, left }
  let last = Date.now(), unsaved = 0, clock = 0, drawn = -1, entered = false;

  // ---------------------------------------------------------------- storage

  function readSettings() {
    try { return L.clampSettings(JSON.parse(localStorage.getItem(SETTINGS) || "{}")); } catch { return L.defaultSettings(); }
  }
  function readSave() {
    try {
      const raw = localStorage.getItem(SAVE);
      if (!raw) return null;
      return raw.indexOf("LIUUJOO") === 0 ? L.decodeSave(raw) : L.migrateSave(raw);
    } catch { return null; }
  }
  function save() {
    if (!entered) return;
    state.last = Date.now();
    unsaved = 0;
    try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch {}
  }
  function wipeSave() {
    try { localStorage.removeItem(SAVE); } catch {}
    saved = null;
  }
  function applySettings() {
    document.documentElement.style.setProperty("--bri", String(settings.bright / 100));
    Audio.apply(Object.assign({ muted: !!state.muted }, settings));
  }
  function set(patch) {
    settings = L.clampSettings(Object.assign({}, settings, patch));
    try { localStorage.setItem(SETTINGS, JSON.stringify(settings)); } catch {}
    applySettings();
  }

  // ---------------------------------------------------------------- events

  const handlers = {};
  function on(name, fn) {
    (handlers[name] || (handlers[name] = [])).push(fn);
    return () => { handlers[name] = handlers[name].filter((f) => f !== fn); };
  }
  function emit(name, data) { (handlers[name] || []).slice().forEach((fn) => fn(data || {})); }
  function refresh() { Ui.refresh(); Storage.refresh(); }
  function commit(name, data) { save(); refresh(); emit(name, data); }

  // ---------------------------------------------------------------- marketplace offers

  function rollOffers() {
    offers = [];
    if (state.pendingBoost) return;
    const pool = L.stageOffers(state).filter((it) => L.canPlace(state, it)).sort(() => Math.random() - 0.5);
    const seen = {};
    for (const it of pool) {
      if (offers.length >= 4) break;
      const key = it.cat + ":" + it.name;
      if (seen[key] && offers.length < 3) continue;
      seen[key] = true;
      offers.push(it);
    }
    const swap = pool.find((it) => L.isCatFull(state, it.cat));
    if (swap && !offers.some((it) => L.isCatFull(state, it.cat))) {
      if (offers.length >= 4) offers[offers.length - 1] = swap;
      else offers.push(swap);
    }
    // Never strand a broke player: one listing drops to what they can reach soon.
    const cheapest = Math.min(...offers.map((it) => it.cost));
    if (offers.length && state.money < cheapest && L.income(state) * 180 < cheapest) {
      offers[0].cost = Math.max(4, Math.round(state.money + L.income(state) * 90));
    }
  }

  // ---------------------------------------------------------------- actions: the only code that changes the state

  const act = {
    boost(b) {
      if (!state.pendingBoost || !b) return false;
      L.applyStageBoost(state, b);
      rollOffers();
      commit("boost", { boost: b });
      return true;
    },
    buy(item) {
      if (!item || sale || state.pendingBoost) return false;
      const old = L.isCatFull(state, item.cat) ? L.lowestInCat(state, item.cat) : null;
      const before = L.income(state);
      const kind = L.buyItem(state, item);
      if (!kind) return false;
      state.pickBell = true;
      offers = [];
      commit("buy", { item, old, gain: L.income(state) - before });
      if (!old && L.slotsFilled(state) === L.slotsTotal(state)) emit("store-full");
      return kind;
    },
    sellItem(id) {
      const done = sale ? null : L.sellItem(state, id);
      if (!done) return 0;
      if (L.pickReady(state)) rollOffers();
      commit("sell-item", done);
      return done.cash;
    },
    // The old room stays on screen for the celebration. next() applies the sale and moves up.
    sellStore() {
      if (sale || !L.canSell(state)) return null;
      const preview = L.salePreview(state);
      sale = {
        proceeds: preview.proceeds, stars: preview.stars,
        stage: state.stage, ending: preview.ending,
        cash: preview.cash, next: preview.next,
      };
      if (visit) leave();
      emit("sold", sale);
      paintNext();
      return sale;
    },
    async next() {
      if (!sale || sale.moving) return;
      sale.moving = true;
      await roomReady(sale.ending ? 1 : sale.stage + 1);
      if (painting) await painting;
      if (!held) holdNext();
      sale = null;
      L.applyPrestige(state);
      L.scheduleVisit(state);
      showLevel();
    },
    serve() {
      if (sale) return 0;
      const cash = L.applyTap(state);
      refresh();
      emit("serve", { cash });
      return cash;
    },
    catAd() {
      if (sale) return 0;
      const reward = L.applyCatShoot(state);
      if (reward) commit("cat-ad", { reward });
      return reward;
    },
    film() {
      if (sale || !visit || visit.phase !== "enter") return false;
      phase("film");
      return true;
    },
    upgrade(id) {
      const up = L.UPGRADES.find((u) => u.id === id);
      const pack = up && L.upgradeBundle(state, up, settings.buyMode);
      if (!pack || pack.n < 1 || state.money < pack.cost) return 0;
      state.money -= pack.cost;
      state.ups[id] = L.upLevel(state, id) + pack.n;
      commit("upgrade", { id, n: pack.n });
      return pack.n;
    },
    collect() {
      const cash = L.collectOffline(state);
      save();
      refresh();
      return cash;
    },
    mute(muted) {
      state.muted = muted == null ? !state.muted : !!muted;
      applySettings();
      save();
      refresh();
    },
    tutorial() {
      state.tut += 1;
      save();
      refresh();
    },
    async load(text) {
      const next = L.decodeSave(text);
      if (!next) return false;
      await roomReady(next.stage);
      state = next;
      sale = visit = null;
      applySettings();
      showLevel();
      return true;
    },
    async newGame() {
      wipeSave();
      await roomReady(1);
      state = L.fresh();
      sale = visit = null;
      showLevel();
    },
  };

  // ---------------------------------------------------------------- influencer visits

  function phase(name) {
    visit.phase = name;
    visit.t = 0;
    emit("visit", { id: visit.id, phase: name });
  }
  function arrive() {
    visit = { id: state.stage, phase: "enter", t: 0, left: BROWSE_SEC };
    phase("enter");
  }
  function leave() {
    phase("leave");
    visit = null;
    L.scheduleVisit(state);
  }
  function posted() {
    if (!visit || visit.phase !== "film") return;
    const { id } = visit, together = L.catReadyNow(state);
    const reward = L.applyInfluencerPost(state, together);
    visit.phase = "posted";
    visit.t = 0;
    commit("visit", { id, phase: "posted", fans: reward.fans, together });
  }
  function tickVisit(dt) {
    const speed = state.speed || 1;
    if (state.viralLeft > 0) state.viralLeft = Math.max(0, state.viralLeft - dt * 1000 * speed);
    if (!visit) {
      if (!state.infDueAt) L.scheduleVisit(state);
      if (!sale && !state.pendingBoost && L.influencerDue(state)) arrive();
      return;
    }
    visit.t += dt;
    if (visit.phase === "enter") {
      visit.left -= dt * speed;
      if (visit.left <= 0) leave();
    } else if (visit.phase === "film" && visit.t >= FILM_SEC) posted();
    else if (visit.phase === "posted" && visit.t >= POSTED_SEC) leave();
  }

  // ---------------------------------------------------------------- rooms

  const loads = {};
  function loadRoom(n) {
    if (A.rooms[n]) return Promise.resolve();
    if (!loads[n]) {
      loads[n] = new Promise((ok, fail) => {
        const s = document.createElement("script");
        s.src = "./room" + n + ".js";
        s.onload = ok;
        s.onerror = () => { delete loads[n]; s.remove(); fail(new Error("Room " + n + " did not load")); };
        document.head.appendChild(s);
      });
    }
    return loads[n];
  }
  async function roomReady(n) {
    while (!A.rooms[n]) {
      try { await loadRoom(n); } catch { await new Promise((ok) => setTimeout(ok, 1500)); }
    }
  }

  const notch = document.createElement("div");
  notch.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
  document.body.appendChild(notch);
  // CSS pixels covered by the HUD, the bottom buttons and the notch.
  function insets(w) {
    if (Ui.insets) return Ui.insets();
    const c = getComputedStyle(notch), px = (side) => parseFloat(c["padding" + side]) || 0, phone = w < 600;
    return { t: (phone ? 72 : 68) + px("Top"), b: (phone ? 108 : 92) + px("Bottom"), l: px("Left"), r: px("Right") };
  }

  let props = [], front = null;
  const pens = {};

  // Redraws `draw` on its own canvas, cropped to a box in room units and aligned to device pixels.
  function bake(v, box, draw, layer) {
    const d = v.d, s = v.k * d;
    const left = Math.max(0, Math.floor((v.ox + box.x * v.k) * d)), top = Math.max(0, Math.floor((v.oy + box.y * v.k) * d));
    const right = Math.min(layer.width, Math.ceil((v.ox + (box.x + box.w) * v.k) * d));
    const bottom = Math.min(layer.height, Math.ceil((v.oy + (box.y + box.h) * v.k) * d));
    const img = document.createElement("canvas");
    img.width = Math.max(1, right - left);
    img.height = Math.max(1, bottom - top);
    const c = img.getContext("2d");
    c.setTransform(s, 0, 0, s, v.ox * d - left, v.oy * d - top);
    draw(new A.Pen(c, A.rooms[v.n].ink));
    return { img, left, top };
  }

  // Paints room n for the current screen. Pass spare canvases to paint off screen.
  function paintRoom(n, wall, layer) {
    const w = back.clientWidth, h = back.clientHeight;
    if (!w || !h || !A.rooms[n]) return null;
    const room = A.rooms[n], pad = insets(w, h);
    const cw = w - pad.l - pad.r, ch = Math.max(120, h - pad.t - pad.b);
    const k = Math.min(ch / room.h, cw / room.minW);
    const bleed = { t: pad.t / k, b: pad.b / k, l: pad.l / k, r: pad.r / k };
    const v = room.layout(cw / k, ch / k, bleed);
    const ratio = window.devicePixelRatio || 1;
    Object.assign(v, { n, k, ox: pad.l, oy: pad.t, bleed, w, h, d: Math.min(2, ratio) });

    // The back wall never moves, so it gets full sharpness. The moving layer is capped at 2x.
    const sharp = Math.min(3, ratio, Math.sqrt(7e6 / (w * h)));
    wall.width = Math.round(w * sharp);
    wall.height = Math.round(h * sharp);
    layer.width = Math.round(w * v.d);
    layer.height = Math.round(h * v.d);
    const c = wall.getContext("2d");
    c.setTransform(k * sharp, 0, 0, k * sharp, v.ox * sharp, v.oy * sharp);
    room.paint(new A.Pen(c, room.ink), v);

    const baked = (room.props ? room.props(v) : []).map((o) => {
      const m = o.pad == null ? 28 : o.pad;
      return Object.assign(bake(v, { x: o.x - m, y: o.y - o.h - m, w: o.w + m * 2, h: o.h + m * 2 }, o.draw, layer), { y: o.y });
    });
    const near = room.front ? bake(v, { x: -bleed.l, y: -bleed.t, w: w / k, h: h / k }, (p) => room.front(p, v), layer) : null;
    return { n, w, h, wall, layer, props: baked, front: near, view: v };
  }

  function showPainted(built) {
    if (built.wall !== back) {
      back.width = built.wall.width;
      back.height = built.wall.height;
      const wall = back.getContext("2d");
      wall.setTransform(1, 0, 0, 1, 0, 0);
      wall.drawImage(built.wall, 0, 0);
      scene.width = built.layer.width;
      scene.height = built.layer.height;
    }
    props = built.props;
    front = built.front;
    view = built.view;
    drawn = -1;
    pens.scene = new A.Pen(scene.getContext("2d"), A.rooms[view.n].ink);
    Storage.layout(view);
    Actors.layout(view);
    emit("view", view);
  }

  function layoutRoom() {
    const built = paintRoom(state.stage, back, scene);
    if (built) showPainted(built);
  }

  // The next room is painted while the sale celebration is on screen, so Continue does not wait.
  let held = null, painting = null;
  function nextRoom() { return sale.ending ? 1 : sale.stage + 1; }
  function holdNext() {
    if (!sale || !A.rooms[nextRoom()]) return;
    const n = nextRoom(), w = back.clientWidth;
    if (held && held.n === n && held.w === w) return;
    held = paintRoom(n, document.createElement("canvas"), document.createElement("canvas"));
  }
  function paintNext() {
    const n = nextRoom();
    painting = roomReady(n).then(() => new Promise((ok) => {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (sale) holdNext();
        ok();
      }));
    }));
  }

  function showLevel() {
    if (!state.pendingBoost) rollOffers();
    else offers = [];
    if (held && held.n === state.stage && held.w === back.clientWidth) showPainted(held);
    else layoutRoom();
    held = null;
    painting = null;
    save();
    refresh();
    emit("level", { stage: state.stage });
  }

  function drawScene(t) {
    const v = view, room = A.rooms[v.n], p = pens.scene, c = p.c, still = calm.matches, s = v.k * v.d;
    const units = () => c.setTransform(s, 0, 0, s, v.ox * v.d, v.oy * v.d);
    const pixels = () => c.setTransform(1, 0, 0, 1, 0, 0);
    const own = (fn) => { units(); c.save(); fn(); c.restore(); };
    pixels();
    c.clearRect(0, 0, scene.width, scene.height);
    if (room.live) own(() => room.live(p, v, t, still));
    props.concat(Actors.items()).sort((a, b) => a.y - b.y).forEach((it) => {
      if (it.img) { pixels(); c.drawImage(it.img, it.left, it.top); }
      else own(() => it.draw(c));
    });
    if (front) { pixels(); c.drawImage(front.img, front.left, front.top); }
    if (room.over) own(() => room.over(p, v, t, still));
  }

  // ---------------------------------------------------------------- loop

  function away() {
    L.applyOffline(state);
    save();
    if ((state.pendingOffline || 0) >= 0.05) emit("away");
  }
  function frame() {
    const now = Date.now();
    let gap = Math.max(0, (now - last) / 1000);
    last = now;
    if (!document.hidden && view) {
      // A long gap means the device slept. Pay it as time away, with its cap.
      // A hitch longer than a couple of seconds is paid as time away, never as live income.
      if (gap > 2) { away(); gap = 0; }
      const dt = Math.min(0.25, gap), gain = L.income(state) * dt * (state.speed || 1);
      if (Number.isFinite(gain) && gain > 0) {
        state.money = (Number.isFinite(state.money) && state.money > 0 ? state.money : 0) + gain;
        state.runEarn = (Number.isFinite(state.runEarn) && state.runEarn > 0 ? state.runEarn : 0) + gain;
        state.lifeEarn = (Number.isFinite(state.lifeEarn) && state.lifeEarn > 0 ? state.lifeEarn : 0) + gain;
      }
      unsaved += gap;
      if (unsaved > 2) save();
      if (state.pickBell && L.pickReady(state)) {
        state.pickBell = false;
        if (!offers.length) rollOffers();
        commit("pick-ready");
      }
      L.syncCooldownLeft(state);
      tickVisit(dt);
      Actors.update(dt);
      Ui.frame(dt);
      clock += dt;
      if (!calm.matches || clock - drawn > 0.1) { drawn = clock; drawScene(clock); }
    }
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- owner tools, loaded only when the stored key matches

  async function matches(token) {
    if (!token || !crypto.subtle) return false;
    try {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("") === GATE_HASH;
    } catch { return false; }
  }
  function forget() { try { localStorage.removeItem(GATE_STORE); } catch {} }
  async function resolveGate() {
    const match = (location.hash || "").match(/^#admin=([^&]+)$/);
    let token = null;
    if (match) {
      token = match[1];
      try { token = decodeURIComponent(token); } catch {}
      history.replaceState(null, "", location.pathname + location.search);
    } else {
      try { token = localStorage.getItem(GATE_STORE); } catch {}
    }
    if (!token) return null;
    if (!(await matches(token))) { forget(); return null; }
    if (match) try { localStorage.setItem(GATE_STORE, token); } catch {}
    return token;
  }
  async function jump(level) {
    await roomReady(level);
    Object.assign(state, {
      stage: level, owned: [], money: L.STAGES[level - 1].grant, stageBoost: L.defaultBoost(),
      ups: { lights: 0, hangers: 0, clerk: 0, social: 0 }, pickCdLeft: 0, pickReadyAt: 0, pickBell: false, swaps: 0, pendingBoost: true,
    });
    sale = visit = null;
    showLevel();
  }
  async function reset() {
    await roomReady(1);
    state = L.fresh();
    sale = visit = null;
    showLevel();
  }
  function showTitle() {
    const boot = $("boot"), hasSave = !!saved;
    boot.classList.add("ready");
    boot.setAttribute("role", "dialog");
    boot.setAttribute("aria-label", "LIUU JOO");
    $("bootWait").hidden = true;
    $("titleActions").hidden = false;
    $("continueBtn").hidden = !hasSave;
    $("newGameBtn").hidden = !hasSave;
    $("playBtn").hidden = hasSave;
  }
  function chooseTitle() {
    return new Promise((resolve) => {
      const finish = (choice) => {
        $("continueBtn").onclick = $("newGameBtn").onclick = $("playBtn").onclick = null;
        resolve(choice);
      };
      $("continueBtn").onclick = () => { window.LIUU.sfx("click"); finish("continue"); };
      $("playBtn").onclick = () => { window.LIUU.sfx("click"); finish("play"); };
      $("newGameBtn").onclick = async () => {
        window.LIUU.sfx("click");
        if (await Ui.confirmNewGame()) finish("new");
      };
    });
  }
  async function enterPlay(fromSave) {
    entered = true;
    if (fromSave) L.applyOffline(state);
    if (!state.owned.length && state.money < 1) state.money = L.STAGES[state.stage - 1].grant;
    if (!state.infDueAt) L.scheduleVisit(state);
    $("boot").hidden = true;
    $("app").hidden = false;
    showLevel();
    if ((state.pendingOffline || 0) >= 0.05) emit("away");
  }
  async function loadKit(token) {
    if (!token) return;
    try {
      const kit = await import(new URL("./shelf-n4.js", location.href).href);
      await kit.start({
        els: { brand: $("brandBtn"), stage: $("stageName") },
        getState: () => state, save, ui: refresh, sfx: window.LIUU.sfx, jump, reset, forget, levels: L.STAGES,
        visit() { if (visit) leave(); arrive(); },
      }, token, GATE_HASH);
    } catch {}
  }

  // ---------------------------------------------------------------- start

  const quiet = () => {};
  window.LIUU = {
    L, on, emit, save, refresh, act, set,
    get state() { return state; },
    get view() { return view; },
    get still() { return calm.matches; },
    get settings() { return settings; },
    get offers() { return offers; },
    get visit() { return visit; },
    fx: { float: quiet, burst: quiet, coins: quiet, confetti: quiet, toast: quiet },
    sfx: (name) => Audio.sfx(name),
  };

  function whenIdle(fn) { (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(fn, { timeout: 2500 }); }

  async function boot() {
    const gate = resolveGate();
    applySettings();
    Ui.init();
    if (Ui.fx) window.LIUU.fx = Ui.fx;
    Storage.init();
    Actors.init();
    window.addEventListener("pointerdown", () => Audio.start(), { once: true });
    await roomReady(state.stage);
    showTitle();
    const choice = await chooseTitle();
    if (choice === "new") {
      wipeSave();
      state = L.fresh();
      sale = visit = null;
      await roomReady(1);
    }
    await enterPlay(choice === "continue");
    last = Date.now();
    requestAnimationFrame(frame);

    let timer = 0;
    const later = () => { clearTimeout(timer); timer = setTimeout(layoutRoom, 120); };
    // A phone address bar changes only the height. Repainting for that would hitch, so width decides.
    let width = back.clientWidth;
    new ResizeObserver(() => {
      const now = back.clientWidth;
      if (now === width) return;
      width = now;
      held = null;
      later();
      if (sale) paintNext();
    }).observe(back);
    calm.addEventListener("change", later);
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) save();
      else { last = Date.now(); away(); refresh(); }
    });

    gate.then(loadKit);
    whenIdle(() => {
      L.STAGES.forEach((level) => loadRoom(level.id).catch(() => {}));
      if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
