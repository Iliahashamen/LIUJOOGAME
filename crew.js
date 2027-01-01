// Draws everybody who moves: customers, the till, the shop cat, influencers and the sock thief.
// logic.js decides who comes, what they take and when they leave. This file only turns that into places on the floor.
(() => {
  "use strict";
  const X = window.LIUUPixel, L = window.LIUULogic;
  let G = null, v = null, t = 0, star = null, thief = null, till = { x: 0, y: 0 };
  const places = new Map();
  const cat = { x: 0, y: 0, tx: 0, ty: 0, mode: "idle", flip: false, rest: 2, pose: 0 };
  const rand = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;

  function layout(view) {
    const fresh = !v || v.n !== view.n;
    v = view;
    till = v.till || { x: clamp(v.W / 2 + 66, v.lane.x0 + 110, v.lane.x1 - 20), y: v.lane.y1 - 6 };
    places.clear();
    X.warm();
    if (fresh) { star = thief = null; cat.x = v.home.x - 40; cat.y = lerp(v.lane.y0, v.lane.y1, 0.35); }
    cat.x = clamp(cat.x, v.lane.x0, v.lane.x1); cat.y = clamp(cat.y, v.lane.y0, v.lane.y1);
    rest();
  }
  const door = (q) => ({ x: q.id % 2 ? -44 : v.W + 44, y: lerp(v.lane.y0, v.lane.y1, 0.45 + (q.id % 3) * 0.18) });
  function rackSpot(q) {
    const s = v.store[q.want], side = (q.id % 3) - 1;
    return { x: clamp((s ? s.bx : v.W / 2) + side * 24, 26, v.W - 26), y: clamp((s ? s.by : v.lane.y0) + 22, v.lane.y0, v.lane.y1) };
  }
  const lineSpot = (i) => ({ x: Math.max(28, till.x - 46 - i * (v.W < 480 ? 30 : 42)), y: till.y - 2 - (i % 2) * 7 });
  function step(q, dt, speed) {
    const dx = q.tx - q.x, dy = q.ty - q.y, d = Math.hypot(dx, dy);
    if (d < 2) return true;
    const m = Math.min(d, speed * dt);
    q.x += (dx / d) * m; q.y += (dy / d) * m;
    if (Math.abs(dx) > 1) q.flip = dx < 0;
    return false;
  }
  function rest() { cat.mode = "idle"; cat.rest = rand(3, 7); cat.tx = cat.x; cat.ty = cat.y; }

  // Each walk starts where the person stands and ends on time, because the rules know how long it takes.
  function follow(q, line, dt) {
    let m = places.get(q.id);
    if (!m) { const d = door(q); m = { x: d.x, y: d.y, phase: "", walk: 0 }; places.set(q.id, m); }
    if (m.phase !== q.phase) { m.phase = q.phase; m.x0 = m.x; m.y0 = m.y; }
    const i = line.indexOf(q);
    let to = null, k = 1;
    if (q.phase === "in") { to = rackSpot(q); k = q.t / q.dur; }
    else if (q.phase === "line") { to = lineSpot(line.length); k = q.t / q.dur; }
    else if (q.phase === "out") { to = door(q); k = q.t / q.dur; }
    const ox = m.x, oy = m.y;
    if (to) { k = clamp(k, 0, 1); m.x = lerp(m.x0, to.x, k); m.y = lerp(m.y0, to.y, Math.min(1, k * 1.25)); }
    else if (q.phase === "queue") { const s = lineSpot(i), g = Math.min(1, dt * 6); m.x = lerp(m.x, s.x, g); m.y = lerp(m.y, s.y, g); m.flip = false; }
    const far = Math.hypot(m.x - ox, m.y - oy);
    m.moving = far > 0.25;
    if (m.moving) { m.walk += far / 52; if (Math.abs(m.x - ox) > 0.2) m.flip = m.x < ox; }
    return m;
  }
  function update(dt) {
    if (!v) return;
    t += dt;
    const s = G.state, line = L.queue(s), speed = s.speed || 1;
    s.people.forEach((q) => follow(q, line, dt));
    if (places.size > 40) places.forEach((m, id) => { if (!s.people.some((q) => q.id === id)) places.delete(id); });
    if (cat.pose > 0) cat.pose -= dt;
    else if (cat.mode === "idle") { cat.rest -= dt; if (cat.rest <= 0) { cat.mode = "walk"; cat.tx = rand(v.lane.x0 + 24, v.lane.x1 - 24); cat.ty = lerp(v.lane.y0, v.lane.y1, rand(0.1, 0.5)); } }
    else if (step(cat, dt, 50)) rest();
    // An influencer comes in, waits for a gift, films it and leaves.
    if (!star && !s.gift && s.filmIn <= 0 && s.level > 1) { star = { i: (s.stats.films + s.level) % L.INFLUENCERS.length, x: -40, y: v.home.y, tx: clamp(v.home.x - 30, v.lane.x0 + 20, v.lane.x1 - 20), ty: lerp(v.lane.y0, v.lane.y1, 0.45), state: "in", t: 0 }; G.emit("star", { name: L.INFLUENCERS[star.i] }); }
    if (star) {
      star.t += dt * speed;
      if (star.state === "in" && step(star, dt, 84 * speed)) { star.state = "wait"; star.t = 0; }
      else if (star.state === "wait" && star.t > 40) { s.filmIn = L.CONFIG.filmSec * 0.6; leave(); }
      else if (star.state === "film") { star.flash = Math.max(0, (star.flash || 0) - dt * 4); if (Math.random() < dt * 4) star.flash = 1; if (star.t > 2.2) { const c = star.pick; leave(); if (!G.act.film(c, star)) s.filmIn = 5; } }
      else if (star.state === "out" && step(star, dt, 90 * speed)) star = null;
    }
    // The mouse runs to the fullest rack, grabs what it can and runs for the door.
    if (!thief && !s.gift && s.level > 1 && s.thiefIn <= 0) {
      const c = L.thiefTarget(s);
      if (c) { const b = v.store[c]; thief = { cat: c, x: b.bx < v.W / 2 ? v.W + 30 : -30, y: v.lane.y1, tx: b.bx, ty: clamp(b.by + 26, v.lane.y0, v.lane.y1), flip: false, loot: false }; G.emit("thief", { cat: c }); } else s.thiefIn = 10;
    }
    if (thief && step(thief, dt, v.W / 4.2)) {
      if (!thief.loot) { thief.loot = true; thief.tx = thief.x < v.W / 2 ? -40 : v.W + 40; thief.ty = v.lane.y1; } else { const q = thief; thief = null; G.act.thief(q.cat, false, q); }
    }
    place();
  }
  const leave = () => { star.state = "out"; star.tx = v.W + 60; star.ty = star.y; };
  // Real buttons sit over the cat and the influencer, so they also work with a keyboard.
  function place() {
    const put = (el, q, w, h) => { el.hidden = !q; if (q) el.style.transform = `translate(${(q.x - w / 2) * v.k}px,${(q.y - h) * v.k}px)`, el.style.width = w * v.k + "px", el.style.height = h * v.k + "px"; };
    put(G.els.cat, cat, 62, 62);
    put(G.els.star, star && (star.state === "wait" || star.state === "in") ? star : null, 64, 122);
  }

  // Everything that moves or stands on the floor, sorted by y in game.js. k is the pixel kit of the scene canvas.
  function items(room) {
    if (!v) return [];
    const s = G.state, out = [], line = L.queue(s);
    const hold = (k, name, x, y) => { const i = X.sprite(name); k.put(i, X.px(x) - 7, X.px(y) - i.height); };
    s.people.forEach((q) => { const m = places.get(q.id); if (m) out.push({ y: m.y, draw(k) {
      const leaving = q.phase === "out", i = line.indexOf(q), want = L.CATS[q.want].i, side = m.flip ? -1 : 1, y = m.y - 122;
      X.person(k, q.id, m.x, m.y, m.moving ? m.walk % 1 : null, m.flip, t);
      // What they carry: clothes to the till, a shopping bag home.
      if (q.got && !leaving) for (let n = 0; n < Math.min(3, q.got); n++) hold(k, q.want + L.tier(s, q.want) + "@14", m.x + side * 16 + n * 5, m.y - 22 - n * 5);
      if (leaving && q.mood === "happy") { const i = X.sprite("shopping-bags"); k.put(i, X.px(m.x + side * 18) - 10, X.px(m.y - 4) - 18); }
      if (q.phase === "in") X.bubble(k, m.x, y, q.vip ? "vip" : "", want);
      else if (q.mood === "sad") X.bubble(k, m.x, y, "sad", want, { cross: true });
      else if (q.mood === "angry") X.bubble(k, m.x, y, "sad", "alarm-clock");
      else if (i === 0) X.bubble(k, m.x, y + (Math.floor(t * 3) % 2) * X.U, q.vip ? "vip" : "pay", "money-bag", { ring: 1 - q.t / L.patience(s) });
      else if (i > 0) { const left = 1 - q.t / L.patience(s); if (left < 0.45) X.bubble(k, m.x, y, "", "alarm-clock", { ring: left }); }
    } }); });
    out.push({ y: till.y, draw(k) { const i = room.till(); X.shadow(k, till.x, till.y, 88); k.put(i, X.px(till.x) - 18, X.px(till.y) - i.height); } });
    if (L.staff(s, "cashier")) out.push({ y: till.y - 8, draw: (k) => X.person(k, 3, till.x + 6, till.y - 8, null, true, t) });
    out.push({ y: cat.y, draw(k) {
      const walk = cat.mode === "walk" && cat.pose <= 0;
      X.shadow(k, cat.x, cat.y, 44);
      X.cat(k, t, cat.pose > 0 ? "pose" : walk ? "walk" : "idle", s.outfit, cat.x, cat.y, cat.flip);
      if (s.photoIn <= 0 && !s.gift && cat.pose <= 0) X.bubble(k, cat.x + (cat.flip ? -14 : 14), cat.y - 92, "cat", "camera");
    } });
    if (star) out.push({ y: star.y, draw(k) {
      const walk = star.state === "in" || star.state === "out";
      X.star(k, star.i, t, walk ? "walk" : star.state === "film" ? "film" : "idle", star.x, star.y, star.flip);
      if (star.state === "in" || star.state === "wait") X.bubble(k, star.x, star.y - 126, "star", "movie-camera", { ring: star.state === "wait" ? 1 - star.t / 40 : 1 });
      if (star.state === "film") { hold(k, star.pick + L.tier(s, star.pick) + "@14", star.x + 22, star.y - 36); hold(k, "camera@14", star.x + 52, star.y - 34); if (star.flash > 0) k.glow(X.px(star.x + 50), X.px(star.y - 50), 30 * star.flash + 8, "#ffffff", star.flash); }
    } });
    if (thief) out.push({ y: thief.y, draw(k) { const hop = Math.floor(t * 9) % 2, i = X.sprite("rat@big"); X.shadow(k, thief.x, thief.y, 34); k.put(i, X.px(thief.x) - 8, X.px(thief.y) - 16 - hop, !thief.flip); if (thief.loot) hold(k, thief.cat + "0@14", thief.x + (thief.flip ? 14 : -14), thief.y - 20); } });
    return out;
  }
  // Tap on the scene, in room units. Returns true when something was there.
  function tap(x, y) {
    const near = (q, w, h) => q && Math.abs(x - q.x) < w && y < q.y + 14 && y > q.y - h;
    if (near(thief, 46, 70)) { const q = thief; thief = null; G.act.thief(q.cat, true, q); return true; }
    const line = L.queue(G.state);
    if (near(till, 44, 80) || line.some((q) => near(places.get(q.id), 27, 146))) { G.emit("till"); return true; }
    return false;
  }
  window.LIUUCrew = {
    init(g) { G = g; }, layout, update, items, tap, cat,
    screen: (q, up) => G.toScreen(q.x, q.y - (up || 70)),
    at: (q) => places.get(q.id) || till,
    get till() { return till; }, get star() { return star; }, get thief() { return thief; },
    film(c) { if (star && star.state === "wait") { star.state = "film"; star.t = 0; star.pick = c; star.flash = 1; G.sfx("camera"); } },
    pose() { cat.pose = 2.4; },
    force: { star() { star = null; G.state.filmIn = 0; }, thief() { G.state.thiefIn = 0; } },
  };
})();
