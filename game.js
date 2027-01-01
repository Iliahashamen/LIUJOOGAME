// The engine: saved state, actions, the room renderer and the main loop. Everything else plugs in through window.LIUU.
(() => {
  "use strict";
  const L = window.LIUULogic, Pixel = window.LIUUPixel;
  const { LIUUCrew: Crew, LIUUUi: Ui, LIUUAudio: Audio, LIUUFx: Fx, LIUUScenes: Scenes } = window;
  const SAVE = "liuuj-oo-save-v4", OLD_SAVES = ["liuuj-oo-save-v3", "liuuj-oo-save-v1"], SETTINGS = "liuuj-oo-settings-v1";
  const GATE_STORE = "liuuj-oo-k2", GATE_HASH = "397c527b61e10df5ab2ae88bcc3df758bbe3fe94d07341f39c73d0185eda5a77";
  const $ = (id) => document.getElementById(id);
  const back = $("room"), scene = $("cat"), stage = $("stage");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let settings = readSettings(), welcomeGift = false, state = null, hasSave = false;
  let view = null, brush = null, room = null, fill = {};
  let last = Date.now(), unsaved = 0, clock = 0, drawn = -1, entered = false, moving = false;

  // ---------------------------------------------------------------- storage

  function readSettings() {
    const base = { music: 55, sfx: 80, bright: 100 };
    try { Object.assign(base, JSON.parse(localStorage.getItem(SETTINGS) || "{}")); } catch {}
    return clean(base);
  }
  function clean(s) {
    const n = (v, a, b, d) => (Number.isFinite(Number(v)) ? Math.max(a, Math.min(b, Number(v))) : d);
    return { music: n(s.music, 0, 100, 55), sfx: n(s.sfx, 0, 100, 80), bright: n(s.bright, 70, 125, 100) };
  }
  function readSave() {
    try {
      const s = L.load(localStorage.getItem(SAVE));
      if (s) { hasSave = true; return s; }
      // A player of the first version starts the new story with a thank-you gift. The old save stays untouched.
      const old = OLD_SAVES.map((k) => L.fromOld(localStorage.getItem(k))).find(Boolean);
      if (old) { welcomeGift = true; return old; }
    } catch {}
    return L.fresh();
  }
  function save() {
    if (!entered) return;
    state.last = Date.now();
    unsaved = 0;
    try { localStorage.setItem(SAVE, JSON.stringify(L.pack(state))); } catch {}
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

  const act = {
    boost(id) { const ok = L.takeBoost(state, id); if (ok) commit("boost", { id }); return ok; },
    story() { state.story = false; save(); },
    restock(cat) { const n = moving ? 0 : L.restock(state, cat); if (n) { stockCheck(); commit("restock", { cat, n }); } return n; },
    // Fills every rack, the emptiest first.
    restockAll() {
      const list = L.openCats(state).sort((a, b) => state.racks[a].stock / L.capacity(state, a) - state.racks[b].stock / L.capacity(state, b));
      return list.reduce((n, c) => n + act.restock(c), 0);
    },
    open(cat) { const ok = !moving && L.openRack(state, cat); if (ok) { stockCheck(); commit("open", { cat }); } return ok; },
    shelf(cat) { const ok = !moving && L.growShelf(state, cat); if (ok) { stockCheck(); commit("shelf", { cat }); } return ok; },
    design(cat) { const ok = !moving && L.drawDesign(state, cat); if (ok) commit("design", { cat }); return ok; },
    hire(id) { const ok = !moving && L.hire(state, id); if (ok) commit("hire", { id }); return ok; },
    serve() {
      const r = moving ? null : L.serve(state);
      if (r) { refresh(); emit("sale", r); }
      return r;
    },
    photo(cat) { const ok = !moving && L.photo(state, cat); if (ok) { Crew.pose(); commit("photo", { cat }); } return ok; },
    film(cat, at) { const ok = L.film(state, cat); if (ok) { stockCheck(); commit("film", { cat, at }); } return ok; },
    show(cats) { const r = moving ? null : L.show(state, cats); if (r) { stockCheck(); commit("show", r); } return r; },
    thief(cat, caught, at) { const n = L.thief(state, cat, caught); stockCheck(); commit("caught", { caught, n, cat, at }); },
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

  // How full each rack looks.
  function fullness(c) { const r = state.racks[c], k = r.stock / L.capacity(state, c); return !r.open ? "shut" : !r.stock ? -1 : k <= 0.34 ? 0 : k <= 0.7 ? 1 : 2; }
  const looks = () => Object.fromEntries(L.levelOf(state).cats.map((c) => [c, fullness(c)]));
  function stockCheck() { if (view && view.n === state.level) fill = looks(); }
  function paint() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || !entered) return;
    room = Scenes.get(state.level);
    // One pixel of art is a whole number of screen pixels, so every pixel has the same size and stays sharp.
    const ratio = window.devicePixelRatio || 1, want = Math.min(h / room.h, w / room.minW) * Pixel.U * ratio, whole = want % 1 > 0.8 ? Math.ceil(want) : Math.max(1, Math.floor(want)), one = (whole < want * 0.72 ? want : whole) / ratio, cols = Math.ceil(w / one), rows = Math.ceil(h / one), k = one / Pixel.U;
    view = Object.assign(room.layout(cols * Pixel.U, rows * Pixel.U), { n: state.level, k, w, h });
    const still = room.paint(view);
    [back, scene].forEach((c) => { c.width = cols; c.height = rows; c.style.width = cols * one + "px"; c.style.height = rows * one + "px"; });
    back.getContext("2d").drawImage(still, 0, 0);
    brush = Pixel.kit(0, 0, scene.getContext("2d"));
    fill = looks();
    drawn = -1;
    Crew.layout(view);
    Ui.layout(view);
  }
  async function showLevel() {
    stage.classList.add("moving");
    await new Promise((ok) => setTimeout(ok, 30));
    paint();
    refresh();
    stage.classList.remove("moving");
    emit("level", { level: state.level });
  }
  function drawScene(t) {
    const k = brush, v = view;
    k.c.clearRect(0, 0, scene.width, scene.height);
    if (room.live && !calm.matches) room.live(k, v, t);
    v.slots.map((q) => ({ y: q.y, draw() { Pixel.shadow(k, q.x, q.y, 112); const img = room.rack(q.cat, fill[q.cat]); k.put(img, Pixel.px(q.x) - img.width / 2, Pixel.px(q.y) - img.height); } }))
      .concat(Crew.items(room)).sort((a, b) => a.y - b.y).forEach((it) => it.draw(k));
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
      const dt = Math.min(0.25, gap);
      // The shop waits while a pop-up covers it.
      if (!moving && !Ui.busy()) L.step(state, dt).forEach((n) => emit(n.type, n));
      stockCheck();
      unsaved += gap;
      if (unsaved > 3) save();
      if (!moving && !Ui.busy()) Crew.update(dt);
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
    get moving() { return moving; }, get welcomeGift() { return welcomeGift; }, set welcomeGift(x) { welcomeGift = x; },
    els: { cat: $("catHit"), star: $("infHit") },
    toScreen(x, y) { const r = stage.getBoundingClientRect(); return { x: r.left + x * view.k, y: r.top + y * view.k }; },
    sfx: (name) => Audio.sfx(name),
  };

  function title() {
    $("bootWait").hidden = true;
    Scenes.title($("titleArt"), calm.matches);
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
    await Promise.all([Pixel.ready, document.fonts ? document.fonts.ready.catch(() => {}) : 0]);
    if ((await title()) === "new") state = L.fresh();
    entered = true;
    if (hasSave) L.applyAway(state);
    else state.last = Date.now();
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
