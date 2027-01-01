// Everybody who moves: customers, the shop cat, influencers, the sock thief and the gift balloon.
// The engine (game.js) owns money and timers; this file owns where people stand and what was tapped.
(() => {
  "use strict";
  const Q = window.LIUUPeople, A = window.LIUUArt, L = window.LIUULogic;
  const SIZE = 1.1;
  let G = null, v = null, crowd = [], spawn = 1, seed = 1, t = 0, clerk = 0;
  let star = null, thief = null, gift = null;
  const cat = { x: 0, y: 0, tx: 0, ty: 0, mode: "idle", flip: false, rest: 2, pose: 0 };
  const rand = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function layout(view) {
    const old = v; v = view;
    if (!old || old.n !== v.n) { crowd = []; star = thief = gift = null; spawn = 0.4; cat.x = v.home.x + 46; cat.y = v.home.y; rest(); return; }
    const sx = v.W / old.W, my = (y) => clamp(v.lane.y0 + ((y - old.lane.y0) / Math.max(1, old.lane.y1 - old.lane.y0)) * (v.lane.y1 - v.lane.y0), v.lane.y0, v.lane.y1);
    crowd.concat(star || [], thief || [], [cat]).forEach((q) => { q.x *= sx; q.tx *= sx; q.y = my(q.y); q.ty = my(q.ty); });
    if (gift) gift.x *= sx;
  }
  const openCats = () => L.levelOf(G.state).cats.filter((c) => G.state.depts[c] > 0);
  function floorSpot(near) {
    const s = v.store[near], x = s ? s.bx + rand(-26, 26) : rand(v.lane.x0, v.lane.x1);
    let best = null, gap = -1;
    for (let i = 0; i < 6; i++) {
      const c = { x: clamp(x + rand(-40, 40), v.lane.x0 + 14, v.lane.x1 - 14), y: rand(v.lane.y0, v.lane.y1) };
      const d = Math.min(200, ...crowd.filter((q) => q.state !== "out").map((q) => Math.hypot(q.tx - c.x, (q.ty - c.y) * 2)));
      if (d > gap) { gap = d; best = c; }
    }
    return best;
  }
  function addCustomer() {
    const cats = openCats(), want = Math.random() < 0.35 && cats.includes(L.trend(G.state)) ? L.trend(G.state) : cats[Math.floor(Math.random() * cats.length)];
    const left = Math.random() < 0.5, to = floorSpot(want), vip = G.state.level > 1 && Math.random() < 0.06;
    seed = (seed + 1) % 60;
    crowd.push({ k: Q.look(seed + 1, vip), vip, want, x: left ? -40 : v.W + 40, y: to.y, tx: to.x, ty: to.y, state: "in", t: 0, speed: rand(66, 92), flip: !left });
  }
  const waiting = () => crowd.filter((q) => q.state === "wait");
  // The customer who has waited longest, VIPs first.
  function front() { return waiting().sort((a, b) => (b.vip ? 1e3 : 0) + b.t - ((a.vip ? 1e3 : 0) + a.t))[0] || null; }
  function done(q, happy) {
    q.state = "out"; q.t = 0; q.bag = q.happy = happy;
    q.tx = q.x < v.W / 2 ? -50 : v.W + 50;
  }
  function step(q, dt, speed) {
    const dx = q.tx - q.x, dy = q.ty - q.y, d = Math.hypot(dx, dy);
    if (d < 2) return true;
    const m = Math.min(d, speed * dt);
    q.x += (dx / d) * m; q.y += (dy / d) * m;
    if (Math.abs(dx) > 1) q.flip = dx < 0;
    return false;
  }
  function rest() { cat.mode = "idle"; cat.rest = rand(2, 6); cat.tx = cat.x; cat.ty = cat.y; }

  function update(dt) {
    if (!v) return;
    t += dt;
    const hold = window.LIUUUi.busy(); // nobody gets away while a pop-up covers the room
    const s = G.state, now = Date.now(), fast = s.rushLeft > 0 ? 1.7 : 1;
    if (!s.gift) {
      spawn -= dt * (s.speed || 1);
      const room = v.W < 440 ? 4 : 6;
      if (spawn <= 0 && crowd.filter((q) => q.state !== "out").length < room + (s.rushLeft > 0 ? 2 : 0)) { addCustomer(); spawn = (L.customerMs(s) / 1000) * rand(0.7, 1.3); }
      const wait = L.clerkMs(s) / 1000;
      clerk += dt * (s.speed || 1);
      if (clerk > wait) { const q = front(); if (q && q.t > 0.6) { clerk = 0; G.act.serveCustomer(q, true); } else clerk = wait; }
    }
    crowd = crowd.filter((q) => {
      q.t += dt;
      if (q.state === "in" && step(q, dt, q.speed * fast)) { q.state = "wait"; q.t = 0; }
      else if (q.state === "wait" && hold) q.t -= dt;
      else if (q.state === "wait" && q.t > 26) done(q, false);
      else if (q.state === "out" && q.t > 0.45 && step(q, dt, q.speed * 1.35)) return false;
      return true;
    });
    // cat
    if (cat.pose > 0) cat.pose -= dt;
    else if (cat.mode === "idle") { cat.rest -= dt; if (cat.rest <= 0) { cat.mode = "walk"; cat.tx = rand(v.lane.x0 + 24, v.lane.x1 - 24); cat.ty = rand(v.lane.y0 + 12, v.lane.y1); } }
    else if (step(cat, dt, 58)) rest();
    // influencer
    if (!star && !hold && !s.gift && now >= s.visitAt && s.stats.picks + s.level > 1) { star = { i: (s.stats.films + s.level) % Q.STARS.length, x: -40, y: v.home.y, tx: clamp(v.home.x - 40, v.lane.x0 + 20, v.lane.x1 - 20), ty: v.home.y, state: "in", t: 0 }; G.emit("star", { name: L.INFLUENCERS[star.i] }); }
    if (star) {
      star.t += dt;
      if (star.state === "in" && step(star, dt, 74)) { star.state = "wait"; star.t = 0; }
      else if (star.state === "wait" && hold) star.t -= dt;
      else if (star.state === "wait" && star.t > 45) { star.state = "out"; star.tx = v.W + 60; s.visitAt = now + L.CONFIG.visitMs; }
      else if (star.state === "film") { star.flash = Math.max(0, (star.flash || 0) - dt * 4); if (Math.random() < dt * 4) star.flash = 1; if (star.t > 2.6) { const c = star.pick; star.state = "out"; star.tx = v.W + 60; G.act.film(c, star); } }
      else if (star.state === "out" && step(star, dt, 84)) star = null;
    }
    // sock thief
    if (!thief && !hold && !s.gift && s.level > 1 && now >= s.thiefAt && v.lane) { const l = Math.random() < 0.5; thief = { x: l ? -30 : v.W + 30, y: v.lane.y1 - 4, tx: l ? v.W + 40 : -40, ty: v.lane.y0 + 20, flip: !l }; G.emit("thief"); }
    if (thief && !hold && step(thief, dt, v.W / 7.5)) { thief = null; G.act.thief(false); }
    // balloon
    if (!gift && !hold && !s.gift && now >= s.giftAt) { s.giftAt = now + L.CONFIG.giftEvery; gift = { x: -30, t: 0 }; }
    if (gift && !hold) { gift.t += dt; gift.x += (v.W / 15) * dt; if (gift.x > v.W + 40) gift = null; }
    place();
  }
  // Real buttons sit over the cat and the influencer, so they also work with a keyboard.
  function place() {
    const put = (el, q, w, h) => { el.hidden = !q; if (q) el.style.transform = `translate(${(q.x - w / 2) * v.k}px,${(q.y - h) * v.k}px)`, el.style.width = w * v.k + "px", el.style.height = h * v.k + "px"; };
    put(G.els.cat, cat, 62, 62);
    put(G.els.star, star && (star.state === "wait" || star.state === "in") ? star : null, 64, 122);
  }

  function bubble(p, x, y, kind, art, ring) {
    const r = 15, bob = G.still ? 0 : Math.sin(t * 3 + x) * 1.6;
    p.at(x, y + bob, 1, () => {
      const c = { vip: ["#fff3c0", "#e09a1c"], star: ["#ffe3f0", "#e0357a"], cat: ["#fff0d0", "#e58a12"] }[kind] || ["#ffffff", "#8a5673"];
      p.at(0, 2.5, 1, () => p.fill("M-15 0A15 15 0 1 1 15 0C15 9 6 12 0 21C-6 12 -15 9 -15 0Z", "rgba(50,10,40,.28)"));
      p.shape("M-15 0A15 15 0 1 1 15 0C15 9 6 12 0 21C-6 12 -15 9 -15 0Z", c[0], null, c[1], 2.4);
      if (ring != null) { p.c.beginPath(); p.c.arc(0, 0, r - 2.6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring); p.c.strokeStyle = ring > 0.35 ? "#5fcb3f" : "#f4524f"; p.c.lineWidth = 2.4; p.c.stroke(); }
      Q.pic(p, art, 0, 9.5, 20);
    });
  }
  function items() {
    if (!v) return [];
    const s = G.state, out = [], scale = v.k * v.d, drawn = G.settings.chars === "drawn", now = Date.now();
    crowd.forEach((q) => out.push({ y: q.y, draw(c, p) {
      const walk = q.state !== "wait" && !(q.state === "out" && q.t < 0.45);
      p.ground(q.x, q.y, 17, 4, 0.4);
      Q.drawPerson(c, q.k, q.x, q.y, SIZE, walk ? (q.t * q.speed * (q.state === "out" ? 1.35 : 1)) / 52 % 1 : null, q.flip, scale, { bag: q.bag, cheer: q.state === "out" && q.happy && q.t < 0.45, happy: q.happy, blink: !walk && (q.t + q.speed) % 3 < 0.14 });
      if (q.state === "wait") bubble(p, q.x, q.y - 122, q.vip ? "vip" : "", q.vip ? "glowing-star" : L.CATS[q.want].i, 1 - q.t / 26);
    } }));
    const ready = now >= s.catAt && !s.gift;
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
      if (star.state === "in" || star.state === "wait") bubble(p, star.x, star.y - 122, "star", "movie-camera", star.state === "wait" ? 1 - star.t / 45 : 1);
      if (star.state === "film") { Q.pic(p, "camera-with-flash", star.x + 46, star.y - 34, 34); if (star.flash > 0) p.glow(star.x + 46, star.y - 50, 120, "#ffffff", star.flash * 0.9); }
    } });
    if (thief) out.push({ y: thief.y, draw(c, p) { const hop = Math.abs(Math.sin(t * 13)) * 4; p.ground(thief.x, thief.y, 16, 4, 0.4); p.at(thief.x, thief.y - hop, [thief.flip ? 1 : -1, 1], () => { Q.pic(p, "rat", 0, 2, 38); p.at(-19, -24, 0.66, () => A.sock(p, "#ef6f8f", "#ffe07a", "dots"), -0.5); }); } });
    if (gift) out.push({ y: 9999, draw(c, p) { const y = 96 + Math.sin(gift.t * 1.5) * 12; Q.pic(p, "balloon", gift.x, y, 46); p.line(`M${gift.x - 3} ${y - 3}q4 8 0 14`, "#8a5673", 1.4); Q.pic(p, "wrapped-gift", gift.x, y + 38, 30); } });
    return out;
  }
  // Tap on the scene, in room units. Returns true when somebody was there.
  function tap(x, y) {
    const near = (q, w, h) => q && Math.abs(x - q.x) < w && y < q.y + 14 && y > q.y - h;
    if (gift && Math.abs(x - gift.x) < 34 && Math.abs(y - 100) < 62) { const g = gift; gift = null; G.act.gift(g); return true; }
    if (near(thief, 42, 64)) { const q = thief; thief = null; G.act.thief(true, q); return true; }
    const q = waiting().filter((c) => near(c, 27, 146)).sort((a, b) => b.y - a.y)[0];
    if (q) { G.act.serveCustomer(q); return true; }
    return false;
  }
  window.LIUUCrew = {
    init(g) { G = g; }, layout, update, items, tap, front, done, cat,
    screen: (q, up) => G.toScreen(q.x, q.y - (up || 70)),
    get star() { return star; },
    film(c) { if (star && star.state !== "film" && star.state !== "out") { star.state = "film"; star.t = 0; star.pick = c; star.flash = 1; G.sfx("camera"); } },
    pose() { cat.pose = 2.4; },
    clear() { v = null; },
    force: { star() { star = null; G.state.visitAt = 0; }, thief() { G.state.thiefAt = 0; }, gift() { G.state.giftAt = 0; }, customer() { spawn = 0; } },
    get waiting() { return waiting().length; }, get thief() { return thief; }, get gift() { return gift; },
  };
})();
