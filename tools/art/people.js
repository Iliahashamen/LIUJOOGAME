// Pictures from the prop pack, design art, customers and the shop cat. All drawn with the room kit in art.js.
(function (A) {
  "use strict";
  const { TAU, dark, light, alpha } = A, P = window.LIUUPack, D = window.LIUULogic;

  // ---------------------------------------------------------------- prop pack
  const atlas = new Image();
  const ready = new Promise((ok) => { atlas.onload = ok; atlas.onerror = ok; });
  atlas.src = "./pack.webp";
  const at = Object.fromEntries(P.names.map((n, i) => [n, [(i % P.cols) * P.cell, Math.floor(i / P.cols) * P.cell]]));
  const tints = {};
  function picture(name, tint) {
    if (!tint) return [atlas, at[name][0], at[name][1]];
    const key = name + tint;
    if (!tints[key]) {
      const o = document.createElement("canvas"), c = o.getContext("2d");
      o.width = o.height = P.cell;
      c.drawImage(atlas, ...at[name], P.cell, P.cell, 0, 0, P.cell, P.cell);
      c.globalCompositeOperation = "color"; c.globalAlpha = 0.82; c.fillStyle = tint; c.fillRect(0, 0, P.cell, P.cell);
      c.globalCompositeOperation = "destination-in"; c.globalAlpha = 1;
      c.drawImage(atlas, ...at[name], P.cell, P.cell, 0, 0, P.cell, P.cell);
      tints[key] = o;
    }
    return [tints[key], 0, 0];
  }
  // Draws a picture standing on y, centred on x, `size` units across.
  function pic(p, name, x, y, size, tint, flip) {
    if (!at[name] || !atlas.naturalWidth) return;
    const [img, sx, sy] = picture(name, tint), c = p.c;
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1);
    c.drawImage(img, sx, sy, P.cell, P.cell, -size / 2, -size * 0.95, size, size);
    c.restore();
  }
  // A design, centred on 0,0 inside a square of `size`.
  function art(p, a, size) {
    if (a.i) return pic(p, a.i, 0, size * 0.45, size * 0.95, a.tint);
    const tall = a.k === "gown" ? 140 : a.k === "dress" ? 112 : a.k === "sock" ? 36 : a.k === "jeans" ? 102 : a.k === "coat" ? 106 : a.k === "boxers" || a.k === "cami" ? 52 : 72, s = (size * 0.94) / (tall + 6);
    if (a.k === "sock") p.at(-size * 0.12, -size * 0.43, s, () => A.sock(p, a.c, a.a, a.p));
    else p.at(0, -size * 0.47, s, () => A.wear(p, a.k, a.c, { print: a.p, accent: a.a, metal: "#f2d28c", shadow: 0 }));
  }
  const thumbs = {};
  function thumb(id) {
    if (!thumbs[id]) {
      const c = document.createElement("canvas");
      c.width = c.height = 132;
      const p = new A.Pen(c.getContext("2d"), "#56301f");
      p.at(66, 66, 1, () => art(p, D.DESIGN[id].art, 124));
      thumbs[id] = c.toDataURL();
    }
    return thumbs[id];
  }
  // Pictures for the interface: a span that shows one cell of the atlas.
  function icon(name, cls) {
    const el = document.createElement("i"), i = P.names.indexOf(name);
    el.className = "pic " + (cls || "");
    el.style.backgroundPosition = ((i % P.cols) / (P.cols - 1)) * 100 + "% " + (Math.floor(i / P.cols) / (P.rows - 1)) * 100 + "%";
    el.style.backgroundSize = P.cols * 100 + "% " + P.rows * 100 + "%";
    return el;
  }

  // ---------------------------------------------------------------- customers
  const SKIN = ["#ffdcc0", "#f3bf95", "#d99a6c", "#b5744a", "#8a5233", "#663a26"];
  const HAIR = ["#3a2430", "#6b3a22", "#a8632c", "#e2b04a", "#d8583a", "#f08ab4", "#5a4ab0", "#e8e0d8", "#2fa39a"];
  const CLOTH = ["#ef6f8f", "#5aa0d8", "#ffcf5a", "#5fb88a", "#9b78f2", "#f0905a", "#f4ede2", "#3f4a78", "#d8405e", "#63c6cf"];
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  function look(seed, star) {
    const r = A.rng(seed * 7919 + 13), top = pick(r, CLOTH);
    let low = pick(r, CLOTH);
    if (low === top) low = "#3f4a78";
    return { seed, star, skin: pick(r, SKIN), hair: pick(r, HAIR), style: Math.floor(r() * 7), top, low, dress: r() < 0.36, print: pick(r, [null, "stripe", "heart", "star", "dots", null, "check"]), shoe: pick(r, CLOTH), glasses: star || r() < 0.16, hat: r() < 0.18, tall: 0.94 + r() * 0.12 };
  }
  const limb = (p, d, col, w) => { p.line(d, dark(col, 0.62), w + 2.6); p.line(d, col, w); };
  // Origin between the feet, about 92 units tall. step: walk phase 0..1, or null when standing.
  function person(p, k, step, o) {
    const q = o || {}, w = step == null ? 0 : Math.sin(step * TAU), b = step == null ? 0 : Math.abs(Math.cos(step * TAU)) * 2.2, cheer = q.cheer, side = step == null ? 0 : 3.4;
    p.at(0, 0, k.tall, () => {
      const hip = -33 - b, sh = -58 - b, leg = k.dress ? k.skin : k.low;
      [[-1, -w], [1, w]].forEach(([s, m]) => {
        const fx = s * 4.6 + m * 8, lift = Math.max(0, m * s * -1) * 2;
        limb(p, `M${s * 4.4} ${hip}Q${s * 5 + m * 3} ${hip / 2} ${fx} ${-5 - lift}`, leg, 7);
        p.box(fx - 5, -6 - lift, 13, 7, [4, 5, 2, 2], k.shoe, null, dark(k.shoe, 0.62), 1.3);
      });
      const arm = (s, m) => limb(p, cheer ? `M${s * 9} ${sh + 4}Q${s * 20} ${sh - 2} ${s * 17} ${sh - 20}` : `M${s * 9.5} ${sh + 4}Q${s * 15} ${sh + 14} ${s * 12 + m * 7} ${sh + 27}`, k.skin, 5.4);
      arm(-1, w);
      const ink = dark(k.top, 0.62);
      const body = k.dress ? `M-9 ${sh}Q0 ${sh - 4} 9 ${sh}L10 ${sh + 15}Q17 ${hip + 2} 18 ${hip + 12}Q0 ${hip + 18} -18 ${hip + 12}Q-17 ${hip + 2} -10 ${sh + 15}Z` : `M-10 ${sh + 1}Q0 ${sh - 4} 10 ${sh + 1}Q13 ${sh + 12} 11 ${hip + 3}Q0 ${hip + 7} -11 ${hip + 3}Q-13 ${sh + 12} -10 ${sh + 1}Z`;
      p.shape(body, p.lin(-12, sh, 12, hip, light(k.top, 0.28), k.top, dark(k.top, 0.14)), () => {
        const a = k.top === "#f4ede2" ? "#ef6f8f" : "#fff6e6";
        if (k.print === "stripe") p.stripes(-20, sh + 5, 40, 50, 7, 2.6, a);
        if (k.print === "dots") p.dots(-20, sh, 40, 50, 8, 1.3, a);
        if (k.print === "check") { p.c.globalAlpha = 0.35; p.check(-20, sh, 40, 50, 4, a); p.c.globalAlpha = 1; }
        if (k.print === "heart") p.at(0, sh + 13, 0.6, () => p.at(-72, -24, 1, () => p.fill(A.LOGO.heart, a)));
        if (k.print === "star") p.at(0, sh - 11, 0.62, () => p.fill("M0 27L3 34.4L11 35L5 40L7 48L0 43.6L-7 48L-5 40L-11 35L-3 34.4Z", a));
        p.shade(2, sh - 6, 18, 60, "r", ink, 0.25);
      }, ink, 1.5);
      if (q.bag) { arm(1, -w); pic(p, "shopping-bags", 17 - w * 7, sh + 48, 24); } else arm(1, -w);
      // head
      const hy = -74 - b, hi = dark(k.hair, 0.6), hp = () => p.lin(-12, hy - 14, 12, hy + 10, light(k.hair, 0.25), k.hair, dark(k.hair, 0.12));
      if (k.style === 1 || k.style === 5) p.shape(`M-14 ${hy - 2}C-18 ${hy + 14} -17 ${hy + 24} -13 ${hy + 29}C-4 ${hy + 24} 4 ${hy + 24} 13 ${hy + 29}C17 ${hy + 24} 18 ${hy + 14} 14 ${hy - 2}Z`, hp(), null, hi, 1.5);
      if (k.style === 2) p.oval(0, hy - 18, 7, 6.5, hp(), null, hi, 1.5);
      if (k.style === 6) [-1, 1].forEach((s) => p.oval(s * 14, hy + 2, 5.5, 8, hp(), null, hi, 1.5));
      p.oval(0, hy, 13, 13.4, p.rad(-4 + side, hy - 4, 20, light(k.skin, 0.3), k.skin, dark(k.skin, 0.14)), null, dark(k.skin, 0.58), 1.5);
      const top = [
        `M-13.5 ${hy + 1}C-16 ${hy - 20} 16 ${hy - 20} 13.5 ${hy + 1}C10 ${hy - 7} 2 ${hy - 9} -4 ${hy - 6}C-9 ${hy - 5} -12 ${hy - 3} -13.5 ${hy + 1}Z`,
        `M-14 ${hy + 4}C-18 ${hy - 20} 18 ${hy - 20} 14 ${hy + 4}C12 ${hy - 6} 4 ${hy - 8} 0 ${hy - 9}C-5 ${hy - 7} -12 ${hy - 6} -14 ${hy + 4}Z`,
        `M-13.5 ${hy}C-15 ${hy - 18} 15 ${hy - 18} 13.5 ${hy}C8 ${hy - 9} -8 ${hy - 9} -13.5 ${hy}Z`,
        `M-14.5 ${hy + 9}C-19 ${hy - 22} 19 ${hy - 22} 14.5 ${hy + 9}C14 ${hy - 2} 10 ${hy - 7} 6 ${hy - 6}L-7 ${hy - 6}C-11 ${hy - 6} -13 ${hy} -14.5 ${hy + 9}Z`,
        `M-14 ${hy - 1}C-21 ${hy - 8} -14 ${hy - 20} -6 ${hy - 16}C-2 ${hy - 23} 8 ${hy - 22} 9 ${hy - 15}C18 ${hy - 16} 19 ${hy - 5} 14 ${hy - 1}C9 ${hy - 8} -8 ${hy - 8} -14 ${hy - 1}Z`,
      ][k.style % 5];
      p.shape(top, hp(), () => p.line(`M-8 ${hy - 12}Q-2 ${hy - 15} 4 ${hy - 14}`, "rgba(255,255,255,.4)", 2.4), hi, 1.5);
      if (k.hat) pic(p, k.seed % 2 ? "billed-cap" : "womans-hat", 0, hy - 3, 32, CLOTH[k.seed % 10]);
      // face
      if (q.blink) p.line(`M${side - 7} ${hy + 1}q2 1.6 4 0M${side + 3} ${hy + 1}q2 1.6 4 0`, "#3a1c28", 1.5);
      else [-5, 5].forEach((x) => { p.oval(side + x, hy + 1, 1.9, 2.6, "#3a1c28", null, 0); p.oval(side + x - 0.5, hy, 0.7, 0.9, "#fff", null, 0); });
      if (k.glasses) { [-5, 5].forEach((x) => p.oval(side + x, hy + 1, 4.4, 4, k.star ? "rgba(60,20,60,.88)" : "rgba(200,235,250,.35)", null, k.star ? "#f0b93a" : "#4a2030", 1.3)); p.line(`M${side - 1} ${hy + 1}h2`, "#4a2030", 1.2); }
      p.line(q.happy || cheer ? `M${side - 4} ${hy + 5.5}q4 5 8 0` : `M${side - 3} ${hy + 6.5}q3 2.4 6 0`, "#8a2a40", 1.6);
      [-8.5, 8.5].forEach((x) => p.oval(side + x, hy + 5.5, 2.3, 1.5, "rgba(244,90,110,.34)", null, 0));
    });
  }

  // ---------------------------------------------------------------- the shop cat
  const FUR = "#2c2a48", FURL = "#4a4774", WHITE = "#fff6ea", CINK = "#171428";
  const SLOT = { hats: "head", tiaras: "head", scarves: "neck", jewelry: "neck", earrings: "ear", shades: "eyes", watches: "neck" };
  function catHead(p, t, o, outfit) {
    const blink = (t % 3.7) < 0.14;
    [-1, 1].forEach((s) => { p.shape(`M${s * 4} -9L${s * 11.5} -19L${s * 14} -4Z`, FUR, null, CINK, 1.5); p.fill(`M${s * 7} -9L${s * 10.8} -15L${s * 12} -6Z`, "#f58aa8"); });
    p.oval(0, 0, 15, 12.6, p.rad(-4, -5, 20, FURL, FUR), () => {
      p.oval(-5, 7, 7.5, 6, WHITE, null, 0); p.oval(5, 7, 7.5, 6, WHITE, null, 0);
      p.fill("M0 -12L3 2L-3 2Z", WHITE);
    }, CINK, 1.6);
    if (o.happy || blink) p.line("M-9 -1q3 -3 6 0M3 -1q3 -3 6 0", "#ffe07a", 1.7);
    else [-6, 6].forEach((x) => { p.oval(x, -1, 3.5, 3.8, "#ffe07a", null, CINK, 1); p.oval(x + (o.eye || 0), -0.8, 1.5, 2.9, "#171428", null, 0); p.oval(x - 1, -2.4, 0.9, 1, "#fff", null, 0); });
    p.fill("M-2 3.4L2 3.4L0 5.8Z", "#ef6f8f");
    p.line("M0 5.8q-2 3 -4.4 1.6M0 5.8q2 3 4.4 1.6", CINK, 1.1);
    p.line("M-11 4L-19 2.5M-11 6.5L-19 8M11 4L19 2.5M11 6.5L19 8", "rgba(255,246,234,.8)", 0.8);
    const d = outfit && D.DESIGN[outfit], slot = d && SLOT[d.cat];
    if (slot === "head") p.at(0, 0, 1, () => d.art.i && pic(p, d.art.i, 0, -5, 25, d.art.tint));
    if (slot === "eyes") pic(p, d.art.i, 0, 9, 29, d.art.tint);
    if (slot === "ear") p.at(-12, -13, 1, () => art(p, d.art, 14));
  }
  // mode: sit (front view) or walk (side view, heading right). Origin on the floor, about 50 units tall.
  function cat(p, t, mode, outfit, o) {
    const q = o || {}, d = outfit && D.DESIGN[outfit], slot = d && SLOT[d.cat];
    const tail = (x, y, s) => { const w = Math.sin(t * 2.2) * 6, path = `M${x} ${y}C${x + 15 * s} ${y + 2} ${x + 17 * s + w} ${y - 14} ${x + 11 * s + w} ${y - 27}`; p.line(path, CINK, 8.4); p.line(path, FUR, 5.6); p.oval(x + 11 * s + w, y - 27, 2.5, 2.8, WHITE, null, 0); };
    if (mode === "walk") {
      const w = Math.sin(t * 9), b = Math.abs(Math.cos(t * 9)) * 1.4;
      tail(-16, -19 - b, -1);
      [[-12, w], [-6, -w], [9, -w], [14, w]].forEach(([x, m], i) => { limbCat(p, x, -12 - b, x + m * 5, i % 2); });
      p.shape(`M-19 ${-17 - b}C-20 ${-28 - b} 12 ${-30 - b} 19 ${-22 - b}C23 ${-14 - b} 14 ${-8 - b} 0 ${-8 - b}C-12 ${-8 - b} -18 ${-10 - b} -19 ${-17 - b}Z`, p.lin(0, -28, 0, -8, FURL, FUR), () => { p.oval(14, -10 - b, 11, 7, WHITE, null, 0); if (d && !slot && d.art.k) { p.rect(-9, -40, 17, 40, d.art.c); p.stripes(-9, -40, 17, 40, 6, 2, d.art.a || light(d.art.c, 0.5)); } }, CINK, 1.6);
      if (slot === "neck" || (d && !slot && d.art.i)) p.at(16, -18 - b, 1, () => pic(p, d.art.i || "ribbon", 0, 10, 18, d.art.tint));
      p.at(20, -31 - b, 0.9, () => catHead(p, t, { happy: q.happy, eye: 1 }, outfit));
      return;
    }
    const br = Math.sin(t * 2) * 0.6;
    tail(10, -6, 1);
    p.shape(`M-8 ${-28 + br}C-17 -20 -18 -4 -14 0L14 0C18 -4 17 -20 8 ${-28 + br}Z`, p.lin(0, -28, 0, 0, FURL, FUR), () => {
      p.shape(`M0 -30C-9 -24 -8 -10 0 -6C8 -10 9 -24 0 -30Z`, WHITE, null, 0);
      if (d && !slot && d.art.k) { const a = d.art; p.fill("M-20 -30L20 -30L20 -7Q0 -3 -20 -7Z", p.lin(-14, 0, 14, 0, light(a.c, 0.25), a.c)); if (a.p) p.stripes(-20, -26, 40, 20, 6, 2, a.a || "#fff"); p.line("M-20 -7Q0 -3 20 -7", light(a.c, 0.5), 2); }
    }, CINK, 1.6);
    [-6, 6].forEach((x) => p.oval(x, -2, 5, 3.6, WHITE, () => p.line(`M${x - 1.5} -1v3M${x + 1.5} -1v3`, CINK, 0.7), CINK, 1.3));
    if (slot === "neck") pic(p, d.art.i, 0, -9, 21, d.art.tint);
    else if (d && !slot && d.art.i) pic(p, d.art.i, 17, 1, 22, d.art.tint);
    p.at(0, -36 + br, 1, () => catHead(p, t, q, outfit), Math.sin(t * 0.9) * 0.05);
  }
  function limbCat(p, x0, y0, x1, far) { const d = `M${x0} ${y0}L${x1} -3`; p.line(d, CINK, 7.4); p.line(d, far ? FUR : FURL, 4.8); p.oval(x1 + 1, -2, 3.6, 2.4, WHITE, null, CINK, 1); }

  // Walk frames are painted once per look and scale, then reused.
  const cache = new Map();
  function sprite(k, frame, scale, o) {
    const q = o || {}, key = k.seed + (k.star ? "*" : "") + "|" + frame + "|" + scale.toFixed(2) + (q.bag ? "b" : "") + (q.cheer ? "c" : "") + (q.blink ? "k" : "") + (q.happy ? "h" : "");
    let s = cache.get(key);
    if (!s) {
      if (cache.size > 500) cache.clear();
      s = document.createElement("canvas");
      s.width = Math.ceil(84 * scale); s.height = Math.ceil(116 * scale);
      const c = s.getContext("2d"), p = new A.Pen(c, "#4a2030");
      c.setTransform(scale, 0, 0, scale, s.width / 2, 108 * scale);
      person(p, k, frame < 0 ? null : frame / 8, q);
      cache.set(key, s);
    }
    return s;
  }
  function drawPerson(c, k, x, y, size, phase, flip, scale, o) {
    const s = sprite(k, phase == null ? -1 : Math.floor(phase * 8) & 7, size * scale, o), w = s.width / scale, h = s.height / scale;
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1);
    c.drawImage(s, -w / 2, -108 * size, w, h);
    c.restore();
  }
  // ---------------------------------------------------------------- the original CraftPix sprites
  const CELL = 48, sheets = {};
  const STARS = [{ dir: 3, feet: 15 }, { dir: 6, feet: 16 }, { dir: 4, feet: 16 }, { dir: 2, feet: 15 }, { dir: 10, feet: 17 }];
  function sheet(path) {
    if (!sheets[path]) { sheets[path] = new Image(); sheets[path].src = path; }
    return sheets[path];
  }
  // Draws one sprite frame, feet on (x, y). `px` is the size of one sprite pixel in room units.
  function sprite48(c, path, t, x, y, px, feet, flip, rate) {
    const img = sheet(path);
    if (!img.naturalWidth) return 0;
    const n = Math.round(img.width / CELL), f = Math.floor(t * (rate || 8)) % n;
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1);
    c.imageSmoothingEnabled = false;
    c.drawImage(img, f * CELL, 0, CELL, CELL, -feet * px, -CELL * px, CELL * px, CELL * px);
    c.restore();
    return f;
  }
  // mode: idle, walk or pose. The outfit sits on the sprite's own head, neck or back.
  function spriteCat(p, t, mode, outfit, x, y, flip) {
    const px = 1.9, c = p.c, d = outfit && D.DESIGN[outfit], slot = d && SLOT[d.cat], name = mode === "walk" ? "Walk" : mode === "pose" ? "Attack" : "Idle";
    sprite48(c, "./cat/" + name + ".png", t, x, y, px, 18, flip, mode === "walk" ? 10 : mode === "pose" ? 5 : 4);
    if (!d) return;
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1);
    const at = (u, v, size) => p.at((u - 18) * px, (v - 48) * px, 1, () => art(p, d.art, size));
    if (slot === "head") at(26, 26, 19); else if (slot === "eyes") at(27, 34, 17); else if (slot === "ear") at(23, 30, 10); else if (slot === "neck") at(24, 40, 14); else at(16, 36, 21);
    c.restore();
  }
  function spriteStar(p, i, t, mode, x, y, flip) {
    const s = STARS[i % STARS.length];
    sprite48(p.c, "./influencers/" + s.dir + "/" + (mode === "walk" ? "Walk" : mode === "film" ? "Special" : "Idle") + ".png", t, x, y, 2.55, s.feet, flip, mode === "walk" ? 9 : 6);
  }
  ["Idle", "Walk", "Attack"].forEach((n) => sheet("./cat/" + n + ".png"));

  function portrait(fn, w, h, scale) {
    const c = document.createElement("canvas");
    c.width = w * scale; c.height = h * scale;
    const p = new A.Pen(c.getContext("2d"), "#4a2030");
    p.c.scale(scale, scale);
    fn(p);
    return c;
  }
  window.LIUUPeople = { ready, pic, art, thumb, icon, look, person, drawPerson, cat, spriteCat, spriteStar, STARS, portrait, dark, alpha };
})(window.LIUUArt);
