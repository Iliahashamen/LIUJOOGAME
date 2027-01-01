// The 16-bit kit. Everything in a room is drawn on a small canvas where one pixel is one pixel, and the browser
// enlarges that canvas in whole steps, so all pixels have the same size. Crew and rules use room units: U units = 1 pixel.
(() => {
  "use strict";
  const U = 2.5, CELL = 48, BLACK = "#000000", D = window.LIUULogic, P = window.LIUUPix;
  const load = (src) => { const i = new Image(); i.src = src; return [i, new Promise((ok) => { i.onload = i.onerror = ok; })]; };
  const [pix, pixReady] = load("./pix.png"), [pack, packReady] = load("./pack.png");
  function canvas(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dither = (x, y, t) => t * 16 > M[(y & 3) * 4 + (x & 3)] + 0.5;

  // A drawing kit on whole pixels. Every call returns the kit, so calls can be chained.
  function kit(w, h, ctx) {
    const el = ctx ? ctx.canvas : canvas(w, h), c = ctx || el.getContext("2d");
    const k = {
      el, c, w: el.width, h: el.height,
      r(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return k; },
      // A box with a black outline, a light top edge and a dark bottom edge.
      box(x, y, w, h, col, hi, lo, ink) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); k.r(x, y, w, h, ink || BLACK).r(x + 1, y + 1, w - 2, h - 2, col); if (hi) k.r(x + 1, y + 1, w - 2, 1, hi); if (lo) k.r(x + 1, y + h - 2, w - 2, 1, lo); return k; },
      // Colours from top to bottom, blended with a dot pattern.
      fade(x, y, w, h, ...cols) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const n = cols.length - 1; for (let j = 0; j < h; j++) { const q = (j / h) * n, i = Math.min(n - 1, Math.floor(q)), t = Math.max(0, Math.min(1, (q - i - 0.25) * 2)); c.fillStyle = cols[i]; c.fillRect(x, y + j, w, 1); c.fillStyle = cols[i + 1]; if (t >= 1) c.fillRect(x, y + j, w, 1); else if (t > 0) for (let a = 0; a < w; a++) if (dither(x + a, y + j, t)) c.fillRect(x + a, y + j, 1, 1); } return k; },
      oval(cx, cy, rx, ry, col, part) { c.fillStyle = col; for (let y = -Math.ceil(ry); y <= ry; y++) { const q = 1 - (y / (ry + 0.3)) ** 2; if (q <= 0) continue; const a = Math.round(rx * Math.sqrt(q)); if (part == null) c.fillRect(Math.round(cx) - a, Math.round(cy) + y, a * 2 + 1, 1); else for (let x = -a; x <= a; x++) if (dither(x + 64, y + 64, part)) c.fillRect(Math.round(cx) + x, Math.round(cy) + y, 1, 1); } return k; },
      line(x0, y0, x1, y1, col, wide) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), s = wide || 1; c.fillStyle = col; for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), s, s); return k; },
      // A four-sided shape between two heights. `part` paints only that share of its pixels.
      trap(y0, y1, a0, b0, a1, b1, col, part) { c.fillStyle = col; for (let y = Math.round(y0); y < y1; y++) { const t = (y - y0) / Math.max(1, y1 - y0), a = Math.round(a0 + (a1 - a0) * t), b = Math.round(b0 + (b1 - b0) * t); if (part == null) c.fillRect(a, y, b - a, 1); else for (let x = a; x < b; x++) if (dither(x, y, part)) c.fillRect(x, y, 1, 1); } return k; },
      glow(cx, cy, r, col, power) { const a = c.globalAlpha; for (let i = 4; i > 0; i--) { c.globalAlpha = (power || 0.3) * 0.32; k.oval(cx, cy, (r * i) / 4, (r * i) / 4, col); } c.globalAlpha = a; return k; },
      see(a, fn) { const was = c.globalAlpha; c.globalAlpha = a; fn(k); c.globalAlpha = was; return k; },
      clip(x, y, w, h, fn) { c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip(); fn(k); c.restore(); return k; },
      put(img, x, y, flip) { c.imageSmoothingEnabled = false; if (flip) { c.save(); c.translate(Math.round(x) + img.width, Math.round(y)); c.scale(-1, 1); c.drawImage(img, 0, 0); c.restore(); } else c.drawImage(img, Math.round(x), Math.round(y)); return k; },
      // A baked picture, standing with its bottom centre on x, y.
      pic(name, x, y, flip) { const s = sprite(name); return s ? k.put(s, x - Math.floor(s.width / 2), y - s.height, flip) : k; },
    };
    return k;
  }
  const memo = new Map(), once = (key, fn) => { let v = memo.get(key); if (!v) memo.set(key, v = fn()); return v; };
  // Names are "socks0@20" for clothes, "trophy@big" for room props, and a bare name for a 20-pixel prop.
  function sprite(name) {
    return once("s" + name, () => {
      const at = P.at[name];
      if (at) { const c = canvas(at[2], at[3]); c.getContext("2d").drawImage(pix, at[0], at[1], at[2], at[3], 0, 0, at[2], at[3]); return c; }
      const i = P.names.indexOf(name.replace("@20", "")), c = canvas(20, 20);
      if (i < 0) return c;
      c.getContext("2d").drawImage(pack, (i % P.cols) * 20, Math.floor(i / P.cols) * 20, 20, 20, 0, 0, 20, 20);
      return c;
    });
  }
  function recolour(img, map) {
    const c = canvas(img.width, img.height), x = c.getContext("2d"); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), m = Object.fromEntries(Object.entries(map).map(([a, b]) => [hex(a).join(), hex(b)]));
    for (let i = 0; i < d.data.length; i += 4) { const to = m[d.data[i] + "," + d.data[i + 1] + "," + d.data[i + 2]]; if (to && d.data[i + 3]) [d.data[i], d.data[i + 1], d.data[i + 2]] = to; }
    x.putImageData(d, 0, 0);
    return c;
  }
  const logo = (colour, heart, big) => once("logo" + colour + heart + big, () => recolour(sprite(big ? "logo-big" : "logo"), { "#ffffff": colour, "#d22f1e": heart || "#e6336a" }));

  // ---------------------------------------------------------------- moving sprites, on the scene canvas; x and y in room units

  const px = (v) => Math.round(v / U);
  const shadow = (k, x, y, w) => k.see(0.34, () => k.oval(px(x), px(y), px(w) / 2, 2, BLACK));
  const WALKERS = [[3, 15], [4, 16], [6, 16], [9, 15], [11, 16], [12, 16], [2, 15], [5, 16], [10, 17]];
  const SWAPS = [{},
    { "#3368dc": "#e6336a", "#3dabea": "#ff8142", "#1f1faa": "#800c53", "#222a5c": "#38002c", "#158968": "#663b93", "#46c657": "#8b72de", "#ffda45": "#5becf1", "#f4b03c": "#3dabea", "#566a89": "#ab1f65", "#37446e": "#800c53" },
    { "#3368dc": "#158968", "#3dabea": "#46c657", "#1f1faa": "#2c5b6d", "#222a5c": "#2c5b6d", "#158968": "#683c34", "#46c657": "#a36d3e", "#ffda45": "#ffffff", "#f4b03c": "#cce2e1", "#e6336a": "#ffda45", "#ab1f65": "#f4b03c", "#566a89": "#839740", "#37446e": "#2c5b6d" },
    { "#3368dc": "#ffda45", "#3dabea": "#ffffff", "#1f1faa": "#f4b03c", "#158968": "#ab1f65", "#46c657": "#e6336a", "#ffda45": "#8cffde", "#f4b03c": "#45b8b3", "#d22f1e": "#3368dc", "#800c53": "#1f1faa", "#e6336a": "#683c34", "#ab1f65": "#341e1a", "#566a89": "#8b72de", "#37446e": "#663b93" }];
  const sheets = {};
  function sheet(path, swap) {
    const key = path + (swap || 0);
    if (!sheets[key]) { const e = sheets[key] = { img: null }, i = new Image(); i.onload = () => { e.img = swap ? recolour(i, SWAPS[swap]) : i; }; i.src = path; }
    return sheets[key].img;
  }
  function frame(k, img, f, feet, x, y, flip) {
    const c = k.c; c.imageSmoothingEnabled = false; c.save(); c.translate(px(x), px(y)); if (flip) c.scale(-1, 1);
    c.drawImage(img, f * CELL, 0, CELL, CELL, -feet, -CELL, CELL, CELL); c.restore();
  }
  const dir = (d, mode) => "./influencers/" + d + "/" + mode + ".png";
  const warm = () => WALKERS.forEach(([d]) => SWAPS.forEach((_, i) => { sheet(dir(d, "Walk"), i); sheet(dir(d, "Idle"), i); }));
  // walk: 0..1 through the steps, or null when standing.
  function person(k, seed, x, y, walk, flip, t) {
    const [d, feet] = WALKERS[seed % WALKERS.length], img = sheet(dir(d, walk == null ? "Idle" : "Walk"), Math.floor(seed / WALKERS.length) % SWAPS.length);
    shadow(k, x, y, 36);
    if (!img) return;
    const n = Math.round(img.width / CELL);
    frame(k, img, Math.floor(walk == null ? t * 4 + seed : walk * n) % n, feet, x, y, flip);
  }
  const STARS = [[3, 15], [6, 16], [4, 16], [2, 15], [10, 17]];
  function star(k, i, t, mode, x, y, flip) {
    const [d, feet] = STARS[i % STARS.length], img = sheet(dir(d, mode === "walk" ? "Walk" : mode === "film" ? "Special" : "Idle"));
    k.glow(px(x), px(y) - 18, 26, "#ff8fb0", 0.4); shadow(k, x, y, 36);
    for (let n = 0; n < 4; n++) { const a = t * 1.4 + n * 1.57, q = Math.floor(t * 5 + n) % 3; if (q) k.r(px(x) + Math.cos(a) * 15, px(y) - 20 + Math.sin(a) * 17, q, q, "#ffda45"); }
    if (img) frame(k, img, Math.floor(t * (mode === "walk" ? 9 : 6)) % Math.round(img.width / CELL), feet, x, y, flip);
  }
  // The cat wears a design on its own head, neck or back.
  const SLOT = { hats: "head", tiaras: "head", scarves: "neck", jewelry: "neck", earrings: "ear", shades: "eyes", watches: "neck" };
  const WEAR = { head: [26, 30], eyes: [28, 42], ear: [23, 34], neck: [25, 47], back: [15, 45] };
  function cat(k, t, mode, outfit, x, y, flip) {
    const img = sheet("./cat/" + (mode === "walk" ? "Walk" : mode === "pose" ? "Attack" : "Idle") + ".png"), d = outfit && D.DESIGN[outfit];
    if (!img) return;
    frame(k, img, Math.floor(t * (mode === "walk" ? 10 : mode === "pose" ? 5 : 4)) % Math.round(img.width / CELL), 18, x, y, flip);
    if (!d) return;
    const [a, b] = WEAR[SLOT[d.cat] || "back"], s = sprite(outfit + "@14");
    k.c.save(); k.c.translate(px(x), px(y)); if (flip) k.c.scale(-1, 1); k.c.drawImage(s, a - 18 - 7, b - 48 - 10); k.c.restore();
  }
  ["Idle", "Walk", "Attack"].forEach((n) => sheet("./cat/" + n + ".png"));
  const BUB = { "": ["#ffffff", "#8babbf"], pay: ["#c9ec85", "#46c657"], sad: ["#ffdba5", "#d22f1e"], star: ["#ffffff", "#e6336a"], vip: ["#ffda45", "#a36d3e"], cat: ["#ffdba5", "#f4b03c"] };
  // A speech bubble whose tip points at x, y + 50. ring: patience left, 0..1.
  function bubble(k, x, y, tone, name, o) {
    const q = o || {}, [a, b] = BUB[tone] || BUB[""], X = px(x), Y = px(y + 20);
    const img = once("bub" + tone + name + (q.cross ? "x" : ""), () => { const k = kit(18, 20); k.r(2, 0, 14, 16, BLACK).r(0, 2, 18, 12, BLACK).r(1, 1, 16, 14, BLACK).r(2, 1, 14, 14, a).r(1, 2, 16, 12, a).r(1, 13, 16, 1, b).r(2, 14, 14, 1, b).r(7, 15, 5, 2, BLACK).r(8, 15, 3, 2, b).r(8, 17, 3, 1, BLACK).r(9, 17, 1, 1, b).r(9, 18, 1, 1, BLACK).pic(name + "@14", 9, 15); if (q.cross) for (let i = 0; i < 11; i++) k.r(3 + i, 2 + i, 2, 1, "#d22f1e").r(13 - i, 2 + i, 2, 1, "#d22f1e"); return k.el; });
    k.put(img, X - 9, Y - 20);
    if (q.ring != null) k.r(X - 7, Y - 23, 14, 4, BLACK).r(X - 6, Y - 22, Math.max(0, Math.round(12 * q.ring)), 2, q.ring > 0.4 ? "#46c657" : "#d22f1e");
  }

  // ---------------------------------------------------------------- pictures for the interface

  function icon(name, cls) {
    const el = document.createElement("i"), i = P.names.indexOf(name);
    el.className = "pic " + (cls || "");
    el.style.backgroundPosition = ((i % P.cols) / (P.cols - 1)) * 100 + "% " + (Math.floor(i / P.cols) / (P.rows - 1)) * 100 + "%";
    el.style.backgroundSize = P.cols * 100 + "% " + P.rows * 100 + "%";
    return el;
  }
  const thumb = (id) => once("t" + id, () => sprite(id + "@34").toDataURL());
  window.LIUUPixel = { U, ready: Promise.all([pixReady, packReady]), kit, canvas, rng, mix, dither, sprite, logo, once, px, person, star, cat, bubble, shadow, warm, icon, thumb, BLACK };
})();
