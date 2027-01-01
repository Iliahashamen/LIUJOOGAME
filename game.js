// The engine: saved state, actions, the room renderer and the main loop. Everything else plugs in through window.LIUU.
(() => {
  "use strict";
  const L = window.LIUULogic, A = window.LIUUArt;
  const { LIUUCrew: Crew, LIUUUi: Ui, LIUUAudio: Audio, LIUUFx: Fx, LIUUScenes: Scenes, LIUUPeople: People } = window;
  const SAVE = "liuuj-oo-save-v3", OLD_SAVE = "liuuj-oo-save-v1", SETTINGS = "liuuj-oo-settings-v1";
  const GATE_STORE = "liuuj-oo-k2", GATE_HASH = "397c527b61e10df5ab2ae88bcc3df758bbe3fe94d07341f39c73d0185eda5a77";
  const $ = (id) => document.getElementById(id);
  const back = $("room"), scene = $("cat"), stage = $("stage");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let settings = readSettings(), welcomeGift = false, state = null, hasSave = false;
  let view = null, props = [], front = null, pen = null, room = null, tiers = "";
  let last = Date.now(), unsaved = 0, clock = 0, drawn = -1, entered = false, moving = false, combo = 1, comboLeft = 0;

  // ---------------------------------------------------------------- storage

  function readSettings() {
    const base = { music: 55, sfx: 80, bright: 100, buyMode: "1", chars: "original" };
    try { Object.assign(base, JSON.parse(localStorage.getItem(SETTINGS) || "{}")); } catch {}
    return clean(base);
  }
  function clean(s) {
    const n = (v, a, b, d) => (Number.isFinite(Number(v)) ? Math.max(a, Math.min(b, Number(v))) : d);
    return { music: n(s.music, 0, 100, 55), sfx: n(s.sfx, 0, 100, 80), bright: n(s.bright, 70, 125, 100), buyMode: ["1", "10", "next", "max"].includes(s.buyMode) ? s.buyMode : "1", chars: s.chars === "drawn" ? "drawn" : "original" };
  }
  function readSave() {
    try {
      const s = L.load(localStorage.getItem(SAVE));
      if (s) { hasSave = true; return s; }
      // A player of the first version starts the new story with a thank-you gift. The old save stays untouched.
      const old = L.fromOld(localStorage.getItem(OLD_SAVE));
      if (old) { welcomeGift = true; return old; }
    } catch {}
    return L.fresh();
  }
  function save() {
    if (!entered) return;
    state.last = Date.now();
    unsaved = 0;
    try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch {}
  }
  function applySettings() {
    document.documentElement.style.setProperty("--bri", String(settings.bright / 100));
    document.body.classList.toggle("dim", settings.bright !== 100);
    Audio.apply({ muted: !!state.muted, music: settings.music, sfx: settings.sfx });
  }
  function set(patch) {
    settings = clean(Object.assign({}, settings, patch));
    try { localStorage.setItem(SETTINGS, JSON.stringify(settings)); } catch {}
    applySettings();
    drawn = -1;
  }

  // ---------------------------------------------------------------- events

  const handlers = {};
  const on = (name, fn) => { (handlers[name] || (handlers[name] = [])).push(fn); };
  const emit = (name, data) => { (handlers[name] || []).forEach((fn) => fn(data || {})); };
  const refresh = () => Ui.refresh();
  function commit(name, data) { save(); refresh(); emit(name, data); }

  // ---------------------------------------------------------------- actions: the only code that changes the state

  function hype() { combo = Math.min(L.CONFIG.comboMax, comboLeft > 0 ? combo + L.CONFIG.comboStep : 1); comboLeft = 1.5; return combo; }
  const act = {
    boost(id) { const ok = L.takeBoost(state, id); if (ok) commit("boost", { id }); return ok; },
    story() { state.story = false; save(); },
    buy(cat) {
      const was = state.depts[cat], before = L.income(state), n = moving ? 0 : L.buyDept(state, cat, settings.buyMode);
      if (!n) return 0;
      tierCheck();
      commit("buy", { cat, n, opened: !was, doubled: L.reached(was + n) > L.reached(was), gain: L.income(state) - before });
      return n;
    },
    hire(id) { const ok = !moving && L.hire(state, id); if (ok) commit("hire", { id }); return ok; },
    perk(id) { const ok = L.buyPerk(state, id); if (ok) commit("perk", { id }); return ok; },
    serve() {
      if (moving || state.gift) return 0;
      const q = Crew.front();
      if (q) return act.serveCustomer(q);
      const cash = L.serve(state, false, hype());
      refresh(); emit("serve", { cash, combo });
      return cash;
    },
    serveCustomer(q, byClerk) {
      if (moving || state.gift || q.state !== "wait") return 0;
      const cash = L.serve(state, true, byClerk ? 1 : hype()) + (q.vip ? L.vip(state) : 0);
      Crew.done(q, true);
      refresh(); emit("serve", { cash, combo: byClerk ? 1 : combo, q, byClerk });
      return cash;
    },
    pick(id) { const ok = L.takePick(state, id); if (ok) commit("pick", { id }); return ok; },
    photo(look) {
      const r = moving ? null : L.photo(state, null, look);
      if (r) { Crew.pose(); commit("photo", r); }
      return r;
    },
    film(cat, at) { const fans = L.film(state, null, cat); commit("film", { fans, cat: state.spot, at }); },
    show(ids) { const r = moving ? null : L.show(state, ids); if (r) commit("show", r); return r; },
    thief(caught, at) { const cash = L.thief(state, caught); commit("caught", { caught, cash, at }); },
    gift() { const r = L.catchGift(state); commit("gift", r); },
    award(id) { const stars = L.claimAward(state, id); if (stars) commit("award", { stars }); return stars; },
    daily() { const r = L.claimDaily(state); if (r) commit("daily", r); return r; },
    collect() { const cash = L.collectAway(state); save(); refresh(); return cash; },
    tip(n) { if (n > state.tip) { state.tip = n; save(); refresh(); } },
    mute() { state.muted = !state.muted; applySettings(); save(); refresh(); },
    // The next place is shown after the celebration closes.
    move() {
      if (moving) return null;
      const r = L.move(state);
      if (!r) return null;
      moving = true;
      commit("moved", r);
      return r;
    },
    async arrive() { await showLevel(); moving = false; },
    async load(text) { const s = L.decode(text); if (!s) return false; state = s; moving = false; applySettings(); await showLevel(); save(); return true; },
    async newGame() { try { localStorage.removeItem(SAVE); } catch {} state = L.fresh(); moving = false; applySettings(); await showLevel(); save(); },
  };

  // ---------------------------------------------------------------- rooms

  const loads = {};
  const OLD_ROOM = { 5: 1, 8: 2, 11: 3 };
  function loadRoom(level) {
    const n = OLD_ROOM[level];
    if (!n || A.rooms[n]) return Promise.resolve();
    if (!loads[n]) loads[n] = new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = "./room" + n + ".js";
      s.onload = ok;
      s.onerror = () => { delete loads[n]; s.remove(); fail(new Error("Room did not load")); };
      document.head.appendChild(s);
    });
    return loads[n];
  }
  async function roomReady(level) {
    for (;;) { try { await loadRoom(level); return; } catch { await new Promise((ok) => setTimeout(ok, 1500)); } }
  }
  const sized = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  // Redraws `draw` once on its own small canvas, aligned to device pixels.
  function bake(box, draw) {
    const s = view.k * view.d, left = Math.max(0, Math.floor(box.x * s)), top = Math.max(0, Math.floor(box.y * s));
    const right = Math.min(scene.width, Math.ceil((box.x + box.w) * s)), bottom = Math.min(scene.height, Math.ceil((box.y + box.h) * s));
    const img = sized(right - left, bottom - top), c = img.getContext("2d");
    c.setTransform(s, 0, 0, s, -left, -top);
    draw(new A.Pen(c, room.ink));
    return { img, left, top };
  }
  const tierKey = () => L.levelOf(state).cats.map((c) => { const n = state.depts[c]; return !n ? 0 : n >= 50 ? 4 : n >= 25 ? 3 : n >= 10 ? 2 : 1; }).join("");
  function bakeProps() {
    tiers = tierKey();
    props = (room.props ? room.props(view, state.depts) : []).map((o) => Object.assign(bake({ x: o.x - 28, y: o.y - o.h - 28, w: o.w + 56, h: o.h + 56 }, o.draw), { y: o.y }));
  }
  function tierCheck() { if (view && tierKey() !== tiers) { bakeProps(); drawn = -1; } }
  function paint() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || !entered) return;
    room = Scenes.get(state.level);
    const k = Math.min(h / room.h, w / room.minW), ratio = window.devicePixelRatio || 1, d = Math.min(2, ratio), sharp = Math.min(3, ratio, Math.sqrt(6e6 / (w * h)));
    view = Object.assign(room.layout(w / k, h / k), { n: state.level, k, w, h, d });
    back.width = Math.round(w * sharp); back.height = Math.round(h * sharp);
    scene.width = Math.round(w * d); scene.height = Math.round(h * d);
    const c = back.getContext("2d");
    c.setTransform(k * sharp, 0, 0, k * sharp, 0, 0);
    room.paint(new A.Pen(c, room.ink), view);
    bakeProps();
    front = room.front ? bake({ x: 0, y: 0, w: view.W, h: view.H }, (p) => room.front(p, view)) : null;
    pen = new A.Pen(scene.getContext("2d"), room.ink);
    drawn = -1;
    Crew.layout(view);
    Ui.layout(view);
  }
  async function showLevel() {
    stage.classList.add("moving");
    await roomReady(state.level);
    paint();
    refresh();
    stage.classList.remove("moving");
    emit("level", { level: state.level });
    const next = state.level + 1;
    if (next <= L.MAX_LEVEL) loadRoom(next).catch(() => {});
  }
  function drawScene(t) {
    const c = pen.c, v = view, still = calm.matches, s = v.k * v.d, units = () => c.setTransform(s, 0, 0, s, 0, 0), pixels = () => c.setTransform(1, 0, 0, 1, 0, 0);
    pixels();
    c.clearRect(0, 0, scene.width, scene.height);
    const own = (fn) => { units(); c.save(); fn(); c.restore(); };
    if (room.live) own(() => room.live(pen, v, t, still));
    props.concat(Crew.items()).sort((a, b) => a.y - b.y).forEach((it) => {
      if (it.img) { pixels(); c.drawImage(it.img, it.left, it.top); } else own(() => it.draw(c, pen));
    });
    if (front) { pixels(); c.drawImage(front.img, front.left, front.top); }
    if (room.over) own(() => room.over(pen, v, t, still));
  }

  // ---------------------------------------------------------------- loop

  function away() { if (L.applyAway(state) > 0) emit("away"); save(); }
  function frame() {
    const now = Date.now();
    let gap = Math.max(0, (now - last) / 1000);
    last = now;
    if (!document.hidden && view && entered) {
      // A long gap means the device slept, so it is paid as time away.
      if (gap > 5) { away(); gap = 0; }
      const dt = Math.min(0.25, gap), had = state.picks;
      if (!moving) L.tick(state, gap, now);
      if (state.picks > had) emit("pick-ready");
      if (!state.gift && !moving && now >= state.rushAt && state.level > 1) { L.startRush(state, now); emit("rush"); }
      unsaved += gap;
      if (unsaved > 3) save();
      comboLeft = Math.max(0, comboLeft - dt);
      if (!moving) Crew.update(dt);
      Ui.frame(dt);
      Fx.frame(dt);
      clock += dt;
      // Behind a pop-up, or with reduced motion, the room moves at a lower frame rate to save battery.
      if (clock - drawn > (calm.matches ? 0.1 : Ui.busy() ? 0.06 : 0)) { drawn = clock; drawScene(clock); }
    }
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- owner tools, loaded only when the stored key matches

  async function matches(token) {
    if (!token || !crypto.subtle) return false;
    try { const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)); return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("") === GATE_HASH; } catch { return false; }
  }
  const forget = () => { try { localStorage.removeItem(GATE_STORE); } catch {} };
  async function resolveGate() {
    const match = (location.hash || "").match(/^#admin=([^&]+)$/);
    let token = null;
    if (match) { token = match[1]; try { token = decodeURIComponent(token); } catch {} history.replaceState(null, "", location.pathname + location.search); }
    else { try { token = localStorage.getItem(GATE_STORE); } catch {} }
    if (!token) return null;
    if (!(await matches(token))) { forget(); return null; }
    if (match) try { localStorage.setItem(GATE_STORE, token); } catch {}
    return token;
  }
  async function loadKit(token) {
    if (!token) return;
    try {
      const kit = await import(new URL("./shelf-n4.js", location.href).href);
      await kit.start({
        els: { brand: $("purse"), stage: $("stageName") }, getState: () => state, save, ui: refresh, sfx: window.LIUU.sfx, levels: L.LEVELS, forget, L,
        async jump(level) { state.level = level; L.enter(state); moving = false; Ui.closeAll(); await showLevel(); },
        async reset() { state = L.fresh(); moving = false; Ui.closeAll(); await showLevel(); }, visit: Crew.force.star, force: Crew.force,
      }, token, GATE_HASH);
    } catch {}
  }

  // ---------------------------------------------------------------- start

  state = readSave();
  window.LIUU = {
    L, on, emit, save, refresh, act, set, fx: Fx, crew: Crew,
    get state() { return state; }, get view() { return view; }, get still() { return calm.matches; }, get settings() { return settings; },
    get combo() { return comboLeft > 0 ? combo : 1; }, get moving() { return moving; }, get welcomeGift() { return welcomeGift; }, set welcomeGift(x) { welcomeGift = x; },
    els: { cat: $("catHit"), star: $("infHit") },
    toScreen(x, y) { const r = stage.getBoundingClientRect(); return { x: r.left + x * view.k, y: r.top + y * view.k }; },
    sfx: (name) => Audio.sfx(name),
  };

  function title() {
    $("bootWait").hidden = true;
    $("climb").replaceChildren(...["package", "ladder", "shopping-bags", "dress", "crown"].map((n) => People.icon(n)));
    $("titleActions").hidden = false;
    $("continueBtn").hidden = $("newGameBtn").hidden = !hasSave;
    $("playBtn").hidden = hasSave;
    $("boot").classList.add("ready");
    return new Promise((ok) => {
      $("continueBtn").onclick = $("playBtn").onclick = () => { window.LIUU.sfx("click"); ok("go"); };
      $("newGameBtn").onclick = async () => { window.LIUU.sfx("click"); if (await Ui.confirmNew()) ok("new"); };
    });
  }
  async function boot() {
    const gate = resolveGate();
    applySettings();
    Fx.init(window.LIUU); Crew.init(window.LIUU); Ui.init(window.LIUU);
    const wake = () => Audio.start();
    ["pointerdown", "touchend", "keydown"].forEach((e) => addEventListener(e, wake, { once: true }));
    await Promise.all([People.ready, roomReady(state.level), document.fonts ? document.fonts.ready.catch(() => {}) : 0]);
    if ((await title()) === "new") state = L.fresh();
    entered = true;
    if (hasSave) L.applyAway(state);
    $("boot").hidden = true;
    $("app").hidden = false;
    await showLevel();
    emit("enter");
    last = Date.now();
    requestAnimationFrame(frame);

    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") || !view || moving) return;
      const r = stage.getBoundingClientRect();
      Crew.tap((e.clientX - r.left) / view.k, (e.clientY - r.top) / view.k);
    });
    let timer = 0, size = stage.clientWidth + "x" + stage.clientHeight;
    new ResizeObserver(() => {
      const w = stage.clientWidth, h = stage.clientHeight, now = w + "x" + h;
      if (now === size || !w || !h) return;
      size = now;
      clearTimeout(timer);
      timer = setTimeout(paint, 90);
    }).observe(stage);
    addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", () => { if (document.hidden) save(); else { last = Date.now(); away(); refresh(); } });
    gate.then(loadKit);
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
  boot();
})();
