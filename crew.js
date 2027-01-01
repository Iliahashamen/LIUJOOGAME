// Draws everybody who moves: customers, the till, the shop cat, influencers and the sock thief.
// logic.js decides who comes, what they take and when they leave. This file only turns that into places on the floor.
(() => {
  "use strict";
  const Q = window.LIUUPeople, A = window.LIUUArt, L = window.LIUULogic;
  const SIZE = 1.1;
  let G = null, v = null, t = 0, star = null, thief = null, till = { x: 0, y: 0 };
  const places = new Map();
  const cat = { x: 0, y: 0, tx: 0, ty: 0, mode: "idle", flip: false, rest: 2, pose: 0 };
  const rand = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;

  function layout(view) {
    const fresh = !v || v.n !== view.n;
    v = view;
    till = v.till || { x: clamp(v.W / 2 + 66, v.lane.x0 + 110, v.lane.x1 - 20), y: v.lane.y1 - 6 };
    places.clear();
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
    if (!m) { const d = door(q); m = { x: d.x, y: d.y, k: Q.look(q.id % 60 + 1, q.vip), phase: "", walk: 0 }; places.set(q.id, m); }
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

  function bubble(p, x, y, tone, art, o) {
    if (v.pixel) return window.LIUUPixel.bubble(p.c, x, y, tone, art, o);
    const r = 15, q = o || {}, c = { star: ["#ffe3f0", "#e0357a"], vip: ["#fff3c0", "#e09a1c"], cat: ["#fff0d0", "#e58a12"], sad: ["#ffe2dc", "#c93a3a"], pay: ["#e9fbd8", "#3a9a3a"] }[tone] || ["#ffffff", "#8a5673"];
    p.at(x, y, 1, () => {
      p.at(0, 2.5, 1, () => p.fill("M-15 0A15 15 0 1 1 15 0C15 9 6 12 0 21C-6 12 -15 9 -15 0Z", "rgba(50,10,40,.28)"));
      p.shape("M-15 0A15 15 0 1 1 15 0C15 9 6 12 0 21C-6 12 -15 9 -15 0Z", c[0], null, c[1], 2.4);
      if (q.ring != null) { p.c.beginPath(); p.c.arc(0, 0, r - 2.6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * q.ring); p.c.strokeStyle = q.ring > 0.4 ? "#5fcb3f" : "#f4524f"; p.c.lineWidth = 2.6; p.c.stroke(); }
      Q.pic(p, art, 0, 9.5, 20);
      if (q.cross) p.line("M-9 -9L9 9M9 -9L-9 9", "#d62f3a", 3.4);
    });
  }
  function counter(p) {
    const s = G.state, X = window.LIUUPixel;
    if (v.pixel) { X.shadow(p.c, till.x, till.y, 84); return X.blit(p.c, X.till(), till.x, till.y); }
    p.ground(till.x, till.y, 38, 8, 0.45);
    const w = s.level < 4 ? "#b8824e" : s.level < 11 ? "#9a5a3a" : "#6a2340";
    p.box(till.x - 32, till.y - 34, 64, 34, 3, p.lin(0, till.y - 34, 0, till.y, A.light(w, 0.15), A.dark(w, 0.2)), () => [0.33, 0.66].forEach((k) => p.rect(till.x - 32, till.y - 34 + 34 * k, 64, 1.5, A.dark(w, 0.35))), A.dark(w, 0.6), 1.7);
    p.box(till.x - 36, till.y - 41, 72, 8, 3, A.light(w, 0.45), null, A.dark(w, 0.6), 1.5);
    p.box(till.x - 4, till.y - 57, 30, 17, 3, "#e9e2d4", null, "#4a3340", 1.5);
    p.box(till.x + 1, till.y - 67, 20, 11, 2, "#7fd6a2", null, "#4a3340", 1.5);
    Q.pic(p, "coin", till.x - 20, till.y - 39, 17);
  }
  function items() {
    if (!v) return [];
    const X = window.LIUUPixel, s = G.state, out = [], scale = v.k * v.d, drawn = G.settings.chars === "drawn", hired = L.staff(s, "cashier");
    const line = L.queue(s);
    s.people.forEach((q) => { const m = places.get(q.id); if (m) out.push({ y: m.y, draw(c, p) {
      const leaving = q.phase === "out", happy = q.mood === "happy", i = line.indexOf(q), want = L.CATS[q.want].i;
      if (v.pixel) { X.shadow(c, m.x, m.y, 36); X.person(c, q.id, m.x, m.y, m.moving ? m.walk % 1 : null, m.flip, t); }
      else { p.ground(m.x, m.y, 17, 4, 0.4); Q.drawPerson(c, m.k, m.x, m.y, SIZE, m.moving ? m.walk % 1 : null, m.flip, scale, { bag: leaving && happy, happy, cheer: leaving && happy && q.t < 0.3, blink: !m.moving && (t + q.id) % 3 < 0.14 }); }
      // What they carry to the till.
      if (q.got && !leaving) for (let k = 0; k < Math.min(3, q.got); k++) if (v.pixel) X.blit(c, X.garment(q.want + L.tier(s, q.want), 15), m.x + (m.flip ? -16 : 16) + k * 5, m.y - 24 - k * 5); else Q.pic(p, want, m.x + (m.flip ? -15 : 15) + k * 4, m.y - 34 - k * 5, 24);
      const y = m.y - 122;
      if (q.phase === "in") bubble(p, m.x, y, q.vip ? "vip" : "", want);
      else if (q.mood === "sad" && q.phase !== "in") bubble(p, m.x, y, "sad", want, { cross: true });
      else if (q.mood === "angry") bubble(p, m.x, y, "sad", "alarm-clock");
      else if (i === 0) bubble(p, m.x, y + Math.sin(t * 5) * 2, q.vip ? "vip" : "pay", "money-bag", { ring: 1 - q.t / L.patience(s) });
      else if (i > 0) { const left = 1 - q.t / L.patience(s); if (left < 0.45) bubble(p, m.x, y, "", "alarm-clock", { ring: left }); }
    } }); });
    out.push({ y: till.y, draw: (c, p) => counter(p) });
    if (hired) out.push({ y: till.y - 8, draw: (c, p) => v.pixel ? X.person(c, 3, till.x + 6, till.y - 8, null, true, t) : Q.drawPerson(c, Q.look(77), till.x + 4, till.y - 6, SIZE, null, true, scale, { happy: true, blink: t % 3.1 < 0.14 }) });
    const ready = s.photoIn <= 0 && !s.gift;
    out.push({ y: cat.y, draw(c, p) {
      const walk = cat.mode === "walk" && cat.pose <= 0;
      p.ground(cat.x, cat.y, 20, 4.5, 0.42);
      if (drawn) p.at(cat.x, cat.y, [cat.flip ? -1 : 1, 1], () => Q.cat(p, t, walk ? "walk" : "sit", s.outfit, { happy: cat.pose > 0 }));
      else Q.spriteCat(p, t, cat.pose > 0 ? "pose" : walk ? "walk" : "idle", s.outfit, cat.x, cat.y, cat.flip);
      if (ready && cat.pose <= 0) bubble(p, cat.x + (cat.flip ? -12 : 12), cat.y - 74, "cat", "camera");
    } });
    if (star) out.push({ y: star.y, draw(c, p) {
      const walk = star.state === "in" || star.state === "out";
      p.ground(star.x, star.y, 18, 4.5, 0.42);
      p.glow(star.x, star.y - 44, 76, "#ff9fd0", 0.32);
      if (drawn) Q.drawPerson(c, Q.look(200 + star.i, true), star.x, star.y, SIZE, walk ? (star.t * 1.5) % 1 : null, star.flip, scale, { cheer: star.state === "film", happy: true });
      else Q.spriteStar(p, star.i, t, walk ? "walk" : star.state === "film" ? "film" : "idle", star.x, star.y, star.flip);
      if (star.state === "in" || star.state === "wait") bubble(p, star.x, star.y - 122, "star", "movie-camera", { ring: star.state === "wait" ? 1 - star.t / 40 : 1 });
      if (star.state === "film") { Q.pic(p, L.CATS[star.pick].i, star.x + 24, star.y - 40, 28); Q.pic(p, "camera-with-flash", star.x + 50, star.y - 34, 30); if (star.flash > 0) p.glow(star.x + 50, star.y - 50, 120, "#ffffff", star.flash * 0.9); }
    } });
    if (thief) out.push({ y: thief.y, draw(c, p) { const hop = Math.abs(Math.sin(t * 13)) * 4; p.ground(thief.x, thief.y, 16, 4, 0.4); p.at(thief.x, thief.y - hop, [thief.flip ? 1 : -1, 1], () => { Q.pic(p, "rat", 0, 2, 40); if (thief.loot) Q.pic(p, L.CATS[thief.cat].i, 20, -8, 24); }); } });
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
