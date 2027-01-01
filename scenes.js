// The 20 places. Each one paints a still background once and may animate a few pixels on top of it.
// g: w, h size in pixels, F where the floor starts, m the middle, r a repeatable random number, top the free wall height.
(() => {
  "use strict";
  const X = window.LIUUPixel, { U, kit, rng, mix, BLACK } = X, { rack, till, sign, W: RW, H: RH } = window.LIUUFurniture, L = window.LIUULogic;
  const pick = (r, list) => list[Math.floor(r() * list.length)], lerp = (a, b, t) => a + (b - a) * t;

  // ---------------------------------------------------------------- parts
  // Floors look towards a point above the wall foot. fn(u, v) gives the colour; u is sideways and v into the distance.
  function floor(k, g, fn) {
    const d = 62; for (let y = g.F; y < g.h; y++) { const z = d / (y - g.F + d); for (let x = 0; x < g.w; x++) { const c = fn((x + 0.5 - g.m) * z, 130 - 130 * z, x, y); if (c) k.r(x, y, 1, 1, c); } }
  }
  function tiles(k, g, a, b, line, size) {
    const ah = mix(a, "#ffffff", 0.4), bh = mix(b, "#ffffff", 0.25);
    floor(k, g, (u, v) => { const i = Math.floor(u / size), j = Math.floor(v / size), fu = u / size - i, fv = v / size - j, odd = (i + j) & 1; return fu < 0.07 || fv < 0.07 ? line : fu < 0.2 && fv < 0.3 ? (odd ? ah : bh) : odd ? a : b; });
  }
  function planks(k, g, a, b, line, size) {
    const hi = mix(a, "#ffffff", 0.22), mid = mix(a, b, 0.5), grain = mix(b, line, 0.4);
    floor(k, g, (u, v, x, y) => { const i = Math.floor(u / size), fu = u / size - i, off = ((i * 37) % 11) * 5 + v, j = Math.floor(off / 44), fv = off / 44 - j, q = (i * 7 + j * 13 + 700) % 5; if (fu < 0.1 || fv < 0.03) return line; if (fu < 0.22) return q > 2 ? hi : a; if ((y * 7 + i * 31) % 23 === 0 && (x + i * 5) % 9 < 5) return grain; return q < 2 ? a : q < 4 ? mid : b; });
  }
  function bricks(k, x, y, w, h, c, seed) {
    const r = rng(seed || 3), hi = mix(c, "#ffffff", 0.18), lo = mix(c, "#1b1638", 0.25), mo = mix(c, "#1b1638", 0.55); x = Math.round(x); w = Math.round(w);
    k.clip(x, y, w, h, () => { k.r(x, y, w, h, mo); for (let j = 0; j * 6 < h; j++) for (let i = x - (j % 2) * 6; i < x + w; i += 12) { const q = r(), b = q < 0.14 ? hi : q < 0.34 ? lo : c; k.r(i, y + j * 6, 11, 5, b).r(i, y + j * 6, 11, 1, mix(b, "#ffffff", 0.14)).r(i, y + j * 6 + 4, 11, 1, mix(b, "#1b1638", 0.2)); } });
  }
  function skyline(k, x, w, base, h, c, lit, seed) {
    const r = rng(seed || 5), hi = mix(c, "#ffffff", 0.14);
    for (let q = Math.round(x); q < x + w;) {
      const bw = 8 + Math.floor(r() * 10), bh = Math.round(h * (0.35 + r() * 0.65)), y = Math.round(base - bh); k.r(q, y, bw, bh, c).r(q, y, 1, bh, hi).r(q, y, bw, 1, hi);
      if (r() < 0.3) k.r(q + Math.floor(bw / 2), y - 5, 1, 5, c); else if (r() < 0.3) k.r(q + 2, y - 2, bw - 4, 2, c);
      if (lit) for (let b = y + 3; b < base - 2; b += 4) for (let a = q + 2; a < q + bw - 2; a += 3) if (r() < 0.42) k.r(a, b, 1, 2, r() < 0.75 ? lit : mix(lit, "#ff8142", 0.5));
      q += bw + (r() < 0.25 ? 2 : 0);
    }
  }
  const cloud = (k, x, y, s, c, lo) => { [[0, 0, 9, 4], [-8, 2, 6, 3], [8, 2, 7, 3], [-2, -3, 5, 4], [5, -2, 4, 3]].forEach(([a, b, rx, ry]) => k.oval(x + a * s, y + b * s + 1, rx * s, ry * s, lo)); [[0, 0, 9, 4], [-8, 2, 6, 2.4], [8, 2, 7, 2.4], [-2, -3, 5, 4], [5, -2, 4, 3]].forEach(([a, b, rx, ry]) => k.oval(x + a * s, y + b * s - 1, rx * s, ry * s, c)); k.r(x - 15 * s, y + 5 * s, 32 * s, 1, lo); };
  const stars = (k, g, n, h) => { const r = rng(8); for (let i = 0; i < n; i++) { const x = r() * g.w, y = r() * h, q = r(); k.r(x, y, 1, 1, q < 0.3 ? "#ffffff" : "#8b72de"); if (q < 0.07) k.r(x - 1, y, 3, 1, "#8b72de").r(x, y - 1, 1, 3, "#8b72de").r(x, y, 1, 1, "#ffffff"); } };
  const moon = (k, x, y, r, sky) => k.glow(x, y, r + 7, "#ffdba5", 0.3).oval(x, y, r, r, "#ffdba5").oval(x - r * 0.45, y - 1, r * 0.86, r * 0.86, sky);
  const sun = (k, x, y, r) => k.glow(x, y, r + 9, "#ffffff", 0.4).oval(x, y, r, r, "#ffda45").oval(x - 1, y - 1, r - 2, r - 2, "#fff4b0");
  function tree(k, x, y, s, a) {
    const c = a || "#2c8a4a", hi = mix(c, "#c9ec85", 0.45), lo = mix(c, "#1b1638", 0.45);
    k.r(x - 2, y - 12 * s, 5, 12 * s, BLACK).r(x - 1, y - 12 * s, 3, 12 * s, "#683c34").r(x - 1, y - 12 * s, 1, 12 * s, "#a36d3e");
    const puffs = [[0, -20, 10, 8], [-8, -14, 7, 6], [8, -14, 7, 6], [0, -12, 9, 5]];
    puffs.forEach(([a, b, p, q]) => k.oval(x + a * s, y + b * s, p * s + 1, q * s + 1, BLACK)); puffs.forEach(([a, b, p, q]) => k.oval(x + a * s, y + b * s, p * s, q * s, lo)); puffs.forEach(([a, b, p, q]) => k.oval(x + a * s, y + b * s - 1, p * s - 1, q * s - 1, c)); puffs.slice(0, 3).forEach(([a, b, p, q]) => k.oval(x + a * s - 1, y + b * s - 2, p * s * 0.6, q * s * 0.55, hi, 0.55));
  }
  const bush = (k, x, y, w, c) => { for (let i = 0; i < w; i += 7) k.oval(x + i, y - 3, 6, 6, BLACK); for (let i = 0; i < w; i += 7) k.oval(x + i, y - 3, 5, 5, c).oval(x + i - 1, y - 5, 3, 2, mix(c, "#ffffff", 0.3), 0.6); };
  function palm(k, x, y, h, lean) {
    for (let i = 0; i < h; i++) { const q = Math.round(x + lean * (i / h) ** 2); k.r(q - 2, y - i, 5, 1, BLACK).r(q - 1, y - i, 3, 1, i % 4 === 0 ? "#683c34" : "#a36d3e").r(q - 1, y - i, 1, 1, "#c98a50"); }
    const X0 = Math.round(x + lean), Y0 = y - h;
    [[-20, 4], [20, 4], [-16, -7], [16, -7], [-9, 12], [9, 12], [-3, -12], [5, -12]].forEach(([a, b]) => { for (let i = 0; i <= 16; i++) { const t = i / 16, px = X0 + a * t, py = Y0 + b * t + 9 * t * t - 4 * t; k.r(px - 1, py - 1, 4, 5 - Math.round(t * 2), BLACK); } });
    [[-20, 4], [20, 4], [-16, -7], [16, -7], [-9, 12], [9, 12], [-3, -12], [5, -12]].forEach(([a, b], n) => { for (let i = 0; i <= 15; i++) { const t = i / 16, px = X0 + a * t, py = Y0 + b * t + 9 * t * t - 4 * t; k.r(px, py, 2, 3 - Math.round(t * 2), n % 2 ? "#2c8a4a" : "#46c657"); if (i % 3 === 0) k.r(px, py, 1, 1, "#c9ec85"); } });
    k.oval(X0 - 2, Y0 + 3, 2, 2, "#683c34").oval(X0 + 3, Y0 + 4, 2, 2, "#683c34");
  }
  // A window with a view. fn paints inside, in room pixels.
  function pane(k, x, y, w, h, c, fn, bars) {
    x = Math.round(x); w = Math.round(w); h = Math.round(h); y = Math.round(y); const hi = mix(c, "#ffffff", 0.45), lo = mix(c, "#1b1638", 0.4), [a, b] = bars || [1, 1];
    k.r(x - 3, y - 3, w + 6, h + 6, BLACK).r(x - 2, y - 2, w + 4, h + 4, c).r(x - 2, y - 2, w + 4, 1, hi).r(x - 2, y - 2, 1, h + 4, hi).r(x - 1, y - 1, w + 2, h + 2, lo).clip(x, y, w, h, fn);
    for (let i = 1; i <= a; i++) k.r(x + (w * i) / (a + 1) - 1, y, 2, h, c).r(x + (w * i) / (a + 1) - 1, y, 1, h, hi); for (let i = 1; i <= b; i++) k.r(x, y + (h * i) / (b + 1) - 1, w, 2, c).r(x, y + (h * i) / (b + 1) - 1, w, 1, hi);
    k.see(0.16, () => k.clip(x, y, w, h, () => { for (let i = 0; i < 2; i++) k.trap(y, y + h, x + w * (0.45 + i * 0.4), x + w * (0.45 + i * 0.4) + 5, x + w * (i * 0.4) - 6, x + w * (i * 0.4) - 1, "#ffffff"); }));
  }
  // The same with a round top.
  function arch(k, x, y, w, h, c, fn, bars) {
    x = Math.round(x); w = Math.round(w); const R = w / 2, round = (o, col) => { for (let j = 0; j < R + o; j++) { const q = Math.sqrt(Math.max(0, 1 - ((R + o - j) / (R + o)) ** 2)) * (R + o); k.r(x + R - q, y - o + j, q * 2, 1, col); } k.r(x - o, y + R, w + o * 2, h - R, col); };
    round(3, BLACK); round(2, c); round(2, c); k.r(x - 2, y + R, 1, h - R, mix(c, "#ffffff", 0.5)); round(1, mix(c, "#1b1638", 0.4));
    const cv = kit(k.w, k.h); fn(cv); k.c.save(); k.c.beginPath(); for (let j = 0; j < R; j++) { const q = Math.round(Math.sqrt(1 - ((R - j) / R) ** 2) * R); k.c.rect(Math.round(x + R - q), y + j, q * 2, 1); } k.c.rect(x, y + Math.round(R), w, h - Math.round(R)); k.c.clip(); k.put(cv.el, 0, 0);
    for (let i = 1; i <= (bars || 1); i++) k.r(x + (w * i) / ((bars || 1) + 1) - 1, y, 2, h, c); for (let q = y + R; q < y + h; q += 14) k.r(x, q, w, 1, c); k.c.restore();
  }
  function column(k, x, y, h, c) { const hi = mix(c, "#ffffff", 0.5), lo = mix(c, "#1b1638", 0.28); x = Math.round(x); k.r(x - 6, y, 13, h, BLACK).r(x - 5, y, 11, h, c).r(x - 4, y, 2, h, hi).r(x, y, 1, h, lo).r(x + 3, y, 3, h, lo); [[y, 7], [y + h - 7, 7]].forEach(([q, j]) => k.r(x - 8, q, 17, j, BLACK).r(x - 7, q + 1, 15, j - 2, c).r(x - 7, q + 1, 15, 1, hi).r(x - 7, q + j - 2, 15, 1, lo)); }
  function drape(k, x, y, w, h, c, left) { const hi = mix(c, "#ffffff", 0.22), lo = mix(c, "#1b1638", 0.4); for (let j = 0; j < h; j++) { const t = j / h, q = Math.round(w * (t < 0.6 ? 1 - 0.55 * Math.sin((t / 0.6) * 1.57) ** 2 : 0.45 + 0.12 * ((t - 0.6) / 0.4))), a = left ? x : x + w - q; for (let i = 0; i < q; i++) { const f = ((i / q) * 4) % 1; k.r(a + i, y + j, 1, 1, f < 0.2 ? lo : f < 0.45 ? c : f < 0.62 ? hi : f < 0.85 ? c : lo); } k.r(left ? a + q : a - 1, y + j, 1, 1, BLACK); } const ty = y + Math.round(h * 0.6); k.r(left ? x : x + w * 0.52, ty - 2, w * 0.48, 4, BLACK).r(left ? x : x + w * 0.52 + 1, ty - 1, w * 0.48 - 1, 2, "#f4b03c"); }
  function chandelier(k, x, y, s) {
    k.r(x, 0, 1, y, "#a36d3e").glow(x, y + 2, 20, "#ffda45", 0.34); const w = s || 11;
    k.r(x - w, y + 3, w * 2 + 1, 2, "#f4b03c").r(x - w, y + 3, w * 2 + 1, 1, "#ffda45").r(x - 2, y - 3, 5, 8, "#f4b03c").r(x - 1, y - 3, 1, 8, "#ffda45"); for (let i = -w; i <= w; i += Math.floor(w / 2)) k.r(x + i, y - 2, 1, 5, "#ffffff").r(x + i, y - 4, 1, 2, "#ffda45"); for (let i = -w + 1; i < w; i += 2) k.r(x + i, y + 5, 1, 2 + ((w - Math.abs(i)) >> 2), i % 4 ? "#cce2e1" : "#5becf1"); }
  const spot = (k, x, c, to, wide) => { k.trap(8, to, x - 3, x + 3, x - wide, x + wide, c, 0.24).r(x - 4, 2, 9, 7, BLACK).r(x - 3, 3, 7, 4, "#37446e").r(x - 3, 8, 7, 2, "#fff4b0"); };
  const picture = (k, x, y, w, h, c, fn) => { k.box(x, y, w, h, c, mix(c, "#ffffff", 0.4), mix(c, "#1b1638", 0.4)).r(x + 2, y + 2, w - 4, h - 4, BLACK).clip(x + 3, y + 3, w - 6, h - 6, fn); };
  const skirting = (k, g, c, h) => k.r(0, g.F - h, g.w, h, c).r(0, g.F - h, g.w, 1, mix(c, "#ffffff", 0.5)).r(0, g.F - h - 1, g.w, 1, mix(c, "#1b1638", 0.5)).r(0, g.F - 1, g.w, 1, BLACK);
  const foot = (k, g, c) => k.see(0.3, () => k.r(0, g.F, g.w, 2, c || "#1b1638")).fade === 0 || k.see(0.22, () => { for (let y = 0; y < 5; y++) for (let x = 0; x < g.w; x++) if (X.dither(x, g.F + 2 + y, 1 - y / 5)) k.r(x, g.F + 2 + y, 1, 1, c || "#1b1638"); });
  const rug = (k, g, a, b, c) => { const y = Math.round(lerp(g.F, g.h, 0.62)), r = Math.min(58, Math.round(g.w * 0.24)); k.oval(g.m, y + 1, r + 1, 15, BLACK).oval(g.m, y, r, 14, a).oval(g.m, y, r - 4, 12, b).oval(g.m, y, r - 6, 11, a).oval(g.m, y, r * 0.5, 6, c).oval(g.m, y, r * 0.5 - 2, 5, a); for (let i = 0; i < 12; i++) { const t = (i / 12) * 6.28; k.r(g.m + Math.cos(t) * (r * 0.72), y + Math.sin(t) * 8.5, 2, 2, c); } };
  const carpet = (k, g, c, edge, a, b) => { const x0 = g.w * (a || 0.09), x1 = g.w * (b || 0.2); k.trap(g.F, g.h, g.m - x0 - 2, g.m + x0 + 2, g.m - x1 - 3, g.m + x1 + 3, edge).trap(g.F, g.h, g.m - x0, g.m + x0, g.m - x1, g.m + x1, c); for (let y = g.F + 4, t = 4; y < g.h; y += t, t += 2) k.see(0.25, () => k.trap(y, y + 1, g.m - lerp(x0, x1, (y - g.F) / (g.h - g.F)), g.m + lerp(x0, x1, (y - g.F) / (g.h - g.F)), g.m - x1, g.m + x1, BLACK)); };
  const shine = (k, g, c) => k.see(0.13, () => { for (let i = 0; i < 4; i++) { const x = g.w * (0.1 + i * 0.27); k.trap(g.F, g.h, x, x + 9, x - 12, x + 2, c); } });
  function bulbs(k, g, y, sag, cols) { const n = Math.round(g.w / 46), s = g.w / n; for (let i = 0; i < n; i++) for (let x = 0; x < s; x++) { const t = x / s, q = y + Math.sin(t * 3.14) * sag; k.r(i * s + x, q, 1, 1, "#1b1638"); if (Math.round(x) % 9 === 4) { const c = cols[(i * 5 + Math.round(x / 9)) % cols.length]; k.glow(i * s + x, q + 3, 5, c, 0.3).r(i * s + x - 1, q + 1, 3, 4, BLACK).r(i * s + x, q + 1, 1, 3, c); } } }
  const shade = (k, g, c, n) => k.see(0.28, () => { for (let y = 0; y < n; y++) for (let x = 0; x < g.w; x++) if (X.dither(x, y, 1 - y / n)) k.r(x, y, 1, 1, c); });

  // ---------------------------------------------------------------- places
  const S = {};
  S[1] = { style: "card", sign: { kind: "card", a: "#c98a50", c: "#800c53" },
    paint(k, g) {
      const gap = Math.min(56, g.w * 0.36), x0 = Math.round(g.m - gap / 2), x1 = Math.round(g.m + gap / 2);
      k.fade(x0, 0, gap, g.F, "#14102a", "#2b2148", "#663b93"); k.clip(x0, 0, gap, g.F, () => { stars(k, g, 90, 60); moon(k, x1 - 11, 47, 5, "#2b2148"); skyline(k, x0 - 3, gap + 6, g.F, 46, "#2b2148", "#ffda45", 11); skyline(k, x0, gap + 4, g.F, 26, "#1b1638", "#ff8142", 4); });
      bricks(k, 0, 0, x0, g.F, "#6a4262", 2); bricks(k, x1, 0, g.w - x1, g.F, "#6a4262", 7); [x0 - 2, x1].forEach((x) => k.r(x, 0, 2, g.F, BLACK)); k.r(x0 - 3, 0, 1, g.F, "#8a5a72").r(x1 + 2, 0, 1, g.F, "#46305c");
      if (x0 > 40) { k.box(x0 - 22, g.F - 52, 15, 20, "#ffdba5", "#ffffff").r(x0 - 19, g.F - 48, 9, 7, "#e6336a").r(x0 - 19, g.F - 38, 9, 1, BLACK).r(x0 - 19, g.F - 36, 6, 1, BLACK); k.box(x1 + 7, g.F - 48, 15, 20, "#cce2e1", "#ffffff").r(x1 + 10, g.F - 44, 9, 7, "#3368dc").r(x1 + 10, g.F - 34, 9, 1, BLACK).r(x1 + 10, g.F - 32, 6, 1, BLACK); }
      k.r(4, 0, 5, g.F, BLACK).r(5, 0, 3, g.F, "#566a89").r(5, 0, 1, g.F, "#8babbf"); for (let y = 14; y < g.F; y += 30) k.box(3, y, 7, 4, "#566a89", "#8babbf");
      tiles(k, g, "#4a5680", "#424d76", "#222a5c", 30); k.r(0, g.F - 1, g.w, 1, BLACK).r(0, g.F, g.w, 3, "#8babbf").r(0, g.F + 3, g.w, 2, "#566a89").r(0, g.F + 5, g.w, 1, BLACK);
      const r = g.r; for (let i = 0; i < 70; i++) k.r(r() * g.w, g.F + 7 + r() * 60, 1 + r() * 2, 1, r() < 0.5 ? "#2c5b6d" : "#566a89");
      const px = g.w * 0.3, py = g.h - 24; k.oval(px, py, 15, 3, "#222a5c").oval(px, py, 14, 2, "#2c5b6d").r(px - 8, py - 1, 9, 1, "#5becf1").r(px - 1, py + 1, 8, 1, "#3dabea");
      k.see(0.13, () => k.trap(20, g.h, g.m - 4, g.m + 4, g.m - 62, g.m + 62, "#ffda45").trap(20, g.h, g.m - 2, g.m + 2, g.m - 44, g.m + 44, "#ffda45"));
      k.pic("wastebasket", x0 + 9, g.F + 9).pic("package", x1 - 9, g.F + 10);
    },
    live(k, g, t) { if (Math.floor(t * 1.5) % 7 === 0) k.r(g.m - 20, g.F - 40, 1, 2, "#1b1638"); k.r(g.w * 0.3 - 8 + (Math.floor(t * 3) % 8), g.h - 25, 3, 1, "#ffffff"); } };
  S[2] = { style: "suitcase", sign: { kind: "card", a: "#e0b27c", c: "#0f5a4a" },
    paint(k, g) {
      k.fade(0, 0, g.w, g.F, "#3dabea", "#a8e6f4", "#fff4dc"); sun(k, 20, 24, 8); cloud(k, g.w - 24, 16, 1, "#ffffff", "#a8e6f4"); cloud(k, 44, 46, 0.7, "#ffffff", "#cce2e1"); cloud(k, g.m + 62, 50, 0.6, "#ffffff", "#cce2e1");
      skyline(k, 0, g.w, g.F - 14, 42, "#9ac4d4", null, 9); skyline(k, 0, g.w, g.F - 12, 22, "#7fb0c0", "#cce2e1", 4);
      bush(k, 0, g.F - 10, g.w + 8, "#2c8a4a"); k.r(0, g.F - 11, g.w, 12, "#46a04a"); const n = Math.max(4, Math.round(g.w / 44)); for (let i = 0; i < n; i++) tree(k, (g.w * (i + 0.5)) / n, g.F + 1, 1.05 + (i % 3) * 0.2, i % 2 ? "#46a04a" : "#2c8a4a");
      const r = g.r; floor(k, g, (u, v, x, y) => { const w = 16 + Math.sin(y / 9) * 3, e = Math.abs(u) - w; if (e < 0) return e > -1.5 ? "#c98a50" : (x * 7 + y * 13) % 37 === 0 ? "#ccac68" : "#f0d8a0"; const q = Math.floor(v / 9) & 1; return e < 1 ? "#2c8a4a" : (x * 11 + y * 29) % 31 < 2 ? "#c9ec85" : q ? "#6ccc58" : "#58ba50"; });
      for (let i = 0; i < 34; i++) { const x = r() * g.w, y = g.F + 4 + r() * (g.h - g.F); if (Math.abs(x - g.m) < 34 + (y - g.F) * 0.6) continue; const c = pick(r, ["#ffffff", "#ff8fb0", "#ffda45", "#e6336a"]); k.r(x, y, 1, 3, "#0f5a4a").r(x - 1, y - 1, 3, 1, c).r(x, y - 2, 1, 3, c).r(x, y - 1, 1, 1, "#f4b03c"); }
      k.pic("fountain@big", g.m, g.F + 9);
    },
    live(k, g, t) { for (let i = 0; i < 2; i++) { const x = ((t * 22 + i * 90) % (g.w + 30)) - 10, y = 52 + Math.sin(t * 3 + i * 2) * 6, f = Math.floor(t * 8) % 2; k.r(x, y, 1, 2, BLACK).r(x - 2, y - f, 2, 2, i ? "#ffda45" : "#ff8fb0").r(x + 1, y - f, 2, 2, i ? "#ffda45" : "#ff8fb0"); } } };
  S[3] = { style: "washer", sign: { kind: "metal", a: "#fff4dc", b: "#3dabea", c: "#1f1faa" },
    paint(k, g) {
      k.r(0, 0, g.w, g.F, "#8cd4d0"); for (let y = 0; y < g.F; y += 8) for (let x = (y % 16) / 2 - 4; x < g.w; x += 8) k.r(x, y, 7, 7, (x * 3 + y) % 11 === 0 ? "#b8ece4" : "#a8e0dc").r(x, y, 7, 1, "#cff4ee");
      k.r(0, 3, g.w, 3, "#566a89"); for (let x = 8; x < g.w; x += 44) k.glow(x + 12, 9, 14, "#ffffff", 0.3).box(x, 6, 26, 5, "#ffffff", "#ffffff", "#cce2e1");
      const n = Math.max(5, Math.round(g.w / 27)), s = g.w / n; g.wash = []; k.r(0, g.F - 51, g.w, 4, BLACK).r(0, g.F - 50, g.w, 2, "#e0b27c");
      for (let i = 0; i < n; i++) { const x = Math.round(i * s + (s - 24) / 2), y = g.F - 32; for (let row = 0; row < 1; row++) { k.box(x, y, 24, 32, "#cce2e1", "#ffffff", "#8babbf").r(x + 1, y + 7, 22, 1, "#8babbf").r(x + 3, y + 3, 7, 2, "#566a89").r(x + 14, y + 3, 2, 2, "#e6336a").r(x + 18, y + 3, 2, 2, "#46c657").oval(x + 12, y + 19, 9, 9, BLACK).oval(x + 12, y + 19, 8, 8, "#8babbf").oval(x + 12, y + 19, 6, 6, "#2c5b6d"); g.wash.push([x + 12, y + 19]); } k.box(x + 2, g.F - 62, 8, 11, pick(g.r, ["#ff8142", "#3368dc", "#e6336a", "#46c657"]), "#ffdba5").r(x + 4, g.F - 58, 4, 3, "#ffffff"); k.box(x + 12, g.F - 59, 7, 8, pick(g.r, ["#8b72de", "#ffda45", "#45b8b3"]), "#ffffff"); }
      tiles(k, g, "#f4ffff", "#6cc4cc", "#45a0ac", 15); foot(k, g, "#2c5b6d"); shine(k, g, "#ffffff"); k.pic("basket", g.m - 20, g.F + 16).pic("soap@big", g.m + 20, g.F + 12);
    },
    live(k, g, t) { (g.wash || []).forEach(([x, y], i) => { const a = t * (3 + (i % 3)) + i, c = [["#e6336a", "#ffffff"], ["#3dabea", "#ffda45"], ["#8b72de", "#ff8fb0"]][i % 3]; k.oval(x, y, 5, 5, "#3dabea"); [0, 2.1, 4.2].forEach((o, j) => k.oval(x + Math.cos(a + o) * 3, y + Math.sin(a + o) * 3, 2, 1, c[j % 2])); k.r(x - 4, y - 4, 3, 1, "#ffffff").r(x - 5, y - 3, 1, 2, "#ffffff"); }); } };
  S[4] = { style: "crate", sign: { kind: "card", a: "#ccac68", c: "#ab1f65" },
    paint(k, g) {
      k.fade(0, 0, g.w, g.F, "#6a6a5a", "#8a8468", "#9a9072"); const r = g.r; for (let x = 4; x < g.w; x += 12) k.see(0.25, () => k.r(x, 0, 4, g.F, "#5e5a48")); for (let i = 0; i < 50; i++) k.see(0.35, () => k.r(r() * g.w, r() * g.F, 2 + r() * 5, 1, "#4a4436"));
      const hole = (x, y, w, h, c) => { k.oval(x, y, w + 1, h + 1, "#3a3228"); k.c.save(); k.c.beginPath(); for (let j = -h; j <= h; j++) { const q = Math.round(w * Math.sqrt(1 - (j / (h + 0.3)) ** 2)) - (Math.abs(j * 7) % 3); k.c.rect(Math.round(x - q), Math.round(y + j), q * 2, 1); } k.c.clip(); bricks(k, x - w, y - h, w * 2, h * 2, "#a8564a", 5); k.c.restore(); };
      hole(g.w - 24, 30, 17, 14); hole(g.m + 26, g.F - 22, 13, 12);
      const crack = (x, y, pts) => pts.forEach(([a, b]) => { k.line(x, y, x + a, y + b, "#3a3228").line(x + 1, y, x + a + 1, y + b, "#b4aa88"); x += a; y += b; }); crack(g.m - 54, 0, [[4, 12], [-6, 9], [5, 12], [-3, 10], [4, 8]]); crack(g.w - 50, 0, [[-4, 16], [6, 10], [-2, 14]]);
      pane(k, 12, 12, 36, 34, "#8a5a3c", () => { k.fade(0, 0, 80, 60, "#2c3a5c", "#566a89"); skyline(k, 8, 50, 46, 22, "#2b3350", "#ffda45", 4); }); k.line(20, 13, 27, 24, "#ffffff").line(27, 24, 22, 31, "#ffffff").line(27, 24, 34, 27, "#ffffff"); k.r(8, 49, 44, 4, BLACK).r(9, 50, 42, 2, "#a36d3e"); for (let i = 0; i < 2; i++) k.line(8, 18 + i * 20, 52, 12 + i * 20, BLACK, 5).line(8, 19 + i * 20, 51, 13 + i * 20, "#a36d3e", 3);
      k.oval(g.m + 58, 0, 14, 8, "#4a3a28").oval(g.m + 58, -1, 11, 6, "#2b2118");
      skirting(k, g, "#6a4a34", 6); planks(k, g, "#8a5e40", "#74492f", "#3a2018", 14); [[0.3, 20], [0.66, 44]].forEach(([a, b]) => k.trap(g.F + b, g.F + b + 6, g.w * a, g.w * a + 20, g.w * a - 2, g.w * a + 20, "#1b1018")); foot(k, g);
      k.r(g.m, 0, 1, 52, BLACK).oval(g.m + 52, g.F + 26, 12, 3, "#566a89").pic("bucket@big", g.m + 52, g.F + 27).pic("ladder@big", g.m - 24, g.F + 9);
    },
    live(k, g, t) { const x = g.m + 52, q = (t % 1.8) / 1.8; if (q < 0.6) k.r(x, 8 + (q / 0.6) ** 2 * (g.F + 8), 1, 3, "#a8e6f4"); else if (q < 0.72) k.r(x - 3, g.F + 10, 1, 1, "#a8e6f4").r(x + 3, g.F + 9, 1, 1, "#a8e6f4"); for (let i = 0; i < 9; i++) k.clip(12, 12, 36, 34, () => k.r(12 + ((i * 13) % 36), 12 + ((t * 60 + i * 17) % 34), 1, 4, "#8babbf")); } };
  S[5] = { style: "pine", sign: { kind: "wood", a: "#a8643c", b: "#683c34", c: "#ffe9c4" },
    paint(k, g) {
      k.r(0, 0, g.w, g.F, "#a8704a"); for (let y = 0; y < g.F; y += 9) { k.r(0, y, g.w, 1, "#6a3c2c").r(0, y + 1, g.w, 1, "#c98a5c"); for (let x = (y * 7) % 40; x < g.w; x += 53) k.r(x, y, 1, 9, "#6a3c2c"); for (let x = (y * 11) % 30; x < g.w; x += 37) k.r(x, y + 5, 8, 1, "#965e3e"); }
      const s = g.w * 0.3; for (let y = 0; y < 52; y++) { const q = s * (1 - y / 52); k.r(0, y, q, 1, y % 8 === 7 ? "#4e2a24" : "#7e4c36").r(g.w - q, y, q, 1, y % 8 === 7 ? "#4e2a24" : "#7e4c36"); } k.line(s, 0, 0, 52, BLACK, 5).line(s, 1, 0, 53, "#c98a50", 3).line(g.w - s, 0, g.w, 52, BLACK, 5).line(g.w - s + 1, 1, g.w + 1, 53, "#c98a50", 3);
      const wx = g.w > 170 ? g.w * 0.3 : 30; [wx, g.w - wx].forEach((x, i) => { k.oval(x, g.F - 32, 15, 15, BLACK).oval(x, g.F - 32, 14, 14, "#e0b27c"); const sky = kit(k.w, k.h); sky.fade(0, g.F - 46, g.w, 28, "#46305c", "#e6336a", "#ffdba5"); skyline(sky, x - 16, 34, g.F - 18, 12, "#46305c", "#ffda45", 3 + i); k.c.save(); k.c.beginPath(); k.c.arc(x + 0.5, g.F - 31.5, 12, 0, 7); k.c.clip(); k.put(sky.el, 0, 0); k.c.restore(); k.r(x - 12, g.F - 33, 25, 2, "#e0b27c").r(x - 1, g.F - 44, 2, 25, "#e0b27c"); });
      bulbs(k, g, 42, 7, ["#ffda45", "#ff8fb0", "#5becf1"]); skirting(k, g, "#7e4c36", 5); planks(k, g, "#c98a50", "#b0703e", "#6a3c2c", 15); foot(k, g); rug(k, g, "#e6336a", "#ffdba5", "#ffda45"); k.pic("yarn@big", g.m - 42, g.h - 18).pic("bed@big", g.m, g.F + 12);
    },
    live(k, g, t) { const r = rng(4); for (let i = 0; i < 8; i++) if (Math.sin(t * 1.3 + i * 2) > 0.2) k.r(r() * g.w, 20 + ((r() * 90 + t * 3) % (g.h - 40)), 1, 1, "#ffe9a8"); } };
  S[6] = { style: "pine", sign: { kind: "wood", a: "#fff4dc", b: "#c98a50", c: "#e6336a" },
    paint(k, g) {
      k.r(0, 0, g.w, g.F, "#f4c8b0"); for (let x = 0; x < g.w; x += 16) for (let y = 4 + (x % 32) / 4; y < g.F - 8; y += 16) k.r(x + 4, y, 2, 2, "#fcdcc8").r(x + 3, y + 1, 4, 1, "#fcdcc8"); k.r(0, 0, g.w, 3, "#ffffff").r(0, 3, g.w, 1, "#c98a78");
      const w = Math.min(44, g.w * 0.21); [8, g.w - w - 8].forEach((x, i) => { pane(k, x, 12, w, 52, "#ffffff", () => { k.fade(0, 10, g.w, 56, "#3dabea", "#a8e6f4", "#fff4dc"); cloud(k, x + w * 0.5, 26, 0.6, "#ffffff", "#cce2e1"); skyline(k, x, w, 66, 30, "#c98fa0", "#fff4dc", 7 + i); skyline(k, x, w, 66, 14, "#a06a88", "#ffda45", 2 + i); }); k.r(x - 5, 66, w + 10, 3, BLACK).r(x - 4, 66, w + 8, 2, "#ffffff"); });
      if (g.w > 210) [[g.m - 62, "#3dabea"], [g.m + 50, "#ff8142"]].forEach(([x, c]) => picture(k, x, 48, 15, 18, "#a36d3e", () => k.fade(x, 48, 15, 18, c, "#ffdba5").oval(x + 7, 64, 6, 6, "#2c8a4a")));
      skirting(k, g, "#ffffff", 6); planks(k, g, "#e8b078", "#d8985c", "#9a5a34", 15); foot(k, g, "#6a3c2c"); shine(k, g, "#ffffff"); rug(k, g, "#fff4dc", "#ff8fb0", "#3dabea"); k.pic("couch-and-lamp@big", g.m, g.F + 14).pic("potted-plant@big", g.m + 38, g.F + 12).pic("television@big", g.m - 36, g.F + 11);
    },
    live(k, g, t) { const f = Math.floor(t * 2) % 3; k.r(g.m - 40, g.F - 1, 5, 4, ["#5becf1", "#ff8fb0", "#c9ec85"][f]); } };
  S[7] = { style: "tool", sign: { kind: "metal", a: "#222a5c", b: "#8babbf", c: "#ffda45" },
    paint(k, g) {
      bricks(k, 0, 0, g.w, g.F, "#8a92a4", 5); const w = Math.min(150, Math.round(g.w * 0.56)), x = Math.round(g.m - w / 2); k.r(x - 5, 30, w + 10, g.F - 30, BLACK).r(x - 4, 31, w + 8, g.F - 31, "#566a89").r(x - 4, 31, 1, g.F, "#8babbf");
      for (let y = 34; y < g.F; y += 8) k.r(x, y, w, 7, "#cce2e1").r(x, y, w, 1, "#ffffff").r(x, y + 5, w, 2, "#8babbf").r(x, y + 7, w, 1, "#37446e"); const n = 4; for (let i = 0; i < n; i++) k.box(x + 6 + ((w - 8) * i) / n, 50, (w - 30) / n, 13, "#3dabea", "#a8e6f4", "#3368dc").r(x + 9 + ((w - 8) * i) / n, 52, 4, 1, "#ffffff");
      const tool = (x) => { k.box(x, 12, 30, 34, "#c98a50", "#e0b27c", "#683c34"); for (let a = 3; a < 28; a += 4) for (let b = 4; b < 32; b += 4) k.r(x + a, 12 + b, 1, 1, "#8a5a34"); k.r(x + 5, 16, 3, 14, "#a36d3e").r(x + 3, 15, 8, 4, BLACK).r(x + 4, 16, 6, 2, "#8babbf").r(x + 15, 15, 2, 18, "#8babbf").r(x + 14, 15, 4, 3, "#cce2e1").r(x + 14, 28, 4, 8, "#d22f1e").r(x + 22, 16, 2, 12, "#8babbf").r(x + 21, 26, 4, 10, "#ffda45").r(x + 4, 36, 8, 5, "#566a89").r(x + 6, 38, 4, 3, "#c98a50"); }; tool(6); tool(g.w - 36);
      k.r(0, 0, g.w, 3, "#37446e"); [g.w * 0.25, g.w * 0.75].forEach((q) => k.glow(q, 9, 20, "#ffffff", 0.3).r(q - 16, 3, 1, 4, BLACK).r(q + 15, 3, 1, 4, BLACK).box(q - 18, 6, 36, 4, "#ffffff", "#ffffff", "#cce2e1"));
      floor(k, g, (u, v, x, y) => { if (Math.abs(Math.abs(u) - 62) < 2) return (x + y) % 9 < 7 ? "#ffda45" : "#f4b03c"; const q = (x * 13 + y * 7) % 41; return Math.abs((v % 40) - 1) < 1 ? "#6a7488" : q === 0 ? "#8a94a8" : q === 7 ? "#b4bcc8" : "#9aa4b4"; }); foot(k, g); k.oval(g.w * 0.28, g.h - 20, 14, 3, "#566a89").oval(g.w * 0.28 + 3, g.h - 20, 7, 1, "#37446e");
      k.pic("toolbox@big", g.m - 12, g.F + 8).pic("radio@big", g.m + 12, g.F + 8).pic("bicycle@big", g.m + 46, g.F + 9);
    },
    live(k, g, t) { const f = Math.floor(t * 3) % 3; k.r(g.m + 19 + f * 3, g.F - 10 - f * 4, 1, 4, BLACK).r(g.m + 17 + f * 3, g.F - 7 - f * 4, 2, 2, BLACK); } };
  S[8] = { style: "market", sign: { kind: "wood", a: "#2c8a4a", b: "#ffe9c4", c: "#ffffff" },
    paint(k, g) {
      k.fade(0, 0, g.w, g.F, "#3dabea", "#a8e6f4"); cloud(k, 24, 14, 0.8, "#ffffff", "#cce2e1"); const cols = ["#ffc4a0", "#ff8fb0", "#f4ead8", "#a8d8d0", "#ffda8a"], n = Math.max(5, Math.round(g.w / 38)), s = g.w / n;
      for (let i = 0; i < n; i++) { const x = Math.round(i * s), w = Math.round((i + 1) * s) - x, top = 18 + ((i * 7) % 12), c = cols[i % 5]; k.r(x, top, w, g.F - top, BLACK).r(x + 1, top, w - 1, g.F - top, c).r(x + 1, top, 1, g.F, mix(c, "#ffffff", 0.5)).r(x + w - 3, top, 3, g.F - top, mix(c, "#663b93", 0.25)).r(x - 1, top - 3, w + 2, 4, BLACK).r(x, top - 2, w, 2, "#a8564a"); for (let j = 0; j < 2; j++) for (let a = 0; a < 2; a++) { const X0 = x + 5 + a * (w / 2 - 1), y = top + 7 + j * 22; k.r(X0, y, 10, 14, BLACK).r(X0 + 1, y + 1, 8, 12, "#2c5b6d").r(X0 + 1, y + 1, 3, 5, "#5becf1").r(X0 - 2, y, 2, 14, "#2c8a4a").r(X0 + 10, y, 2, 14, "#2c8a4a").r(X0 - 1, y + 14, 12, 2, "#ffffff"); if (j) k.r(X0, y + 11, 10, 3, "#46c657").r(X0 + 1, y + 10, 2, 2, "#e6336a").r(X0 + 5, y + 10, 2, 2, "#ffda45"); } }
      const w = Math.min(g.w - 8, 230), x = Math.round(g.m - w / 2), st = 10; [x + 2, x + w - 5].forEach((q) => k.r(q, 44, 4, g.F - 42, BLACK).r(q + 1, 44, 2, g.F - 42, "#ffe9c4")); k.r(x - 1, 40, w + 2, 3, BLACK); for (let i = 0; i * st < w; i++) { const c = i % 2 ? "#ffffff" : "#e6336a", b = Math.min(st, w - i * st); k.r(x + i * st, 41, b, 9, c).r(x + i * st, 47, b, 3, mix(c, "#1b1638", 0.16)).r(x + i * st, 50, b, 1, BLACK).r(x + i * st + 1, 50, b - 2, 2, c).r(x + i * st + 1, 52, b - 2, 1, BLACK); }
      floor(k, g, (u, v, x, y) => { const j = Math.floor(v / 6), i = Math.floor((u + (j & 1) * 4) / 8), fu = (u + (j & 1) * 4) / 8 - i, fv = v / 6 - j; return fu < 0.13 || fv < 0.16 ? "#7a6a78" : fv < 0.4 && fu < 0.8 ? "#d8c8c0" : (i * 5 + j * 3 + 900) % 4 ? "#b8a8a8" : "#a89898"; }); k.r(0, g.F - 1, g.w, 1, BLACK).r(0, g.F, g.w, 3, "#e8dcd0").r(0, g.F + 3, g.w, 1, "#7a6a78");
      k.pic("bouquet@big", g.m - 14, g.F + 9).pic("sunflower@big", g.m + 6, g.F + 8).pic("bouquet@big", g.m + 24, g.F + 10);
    },
    live(k, g, t) { const q = (t * 14) % (g.w + 80); k.put(X.sprite("airplane@big"), q - 30, 2); } };
  S[9] = { style: "mint", sign: { kind: "metal", a: "#e6336a", b: "#fff4dc", c: "#ffffff" },
    paint(k, g) {
      k.fade(0, 0, g.w, g.F, "#663b93", "#e6336a", "#ff8142", "#ffdba5"); sun(k, 18, 50, 9); skyline(k, 0, g.w, g.F, 62, "#8a4a80", "#ffda45", 12); skyline(k, 0, g.w, g.F, 34, "#5a3068", "#ff8142", 3);
      const w = Math.round(Math.min(g.w - 16, 210)), x = Math.round(g.m - w / 2), y = 24, b = g.F - 2;
      k.r(x + 3, y - 1, w - 6, b - y + 2, BLACK).r(x, y + 3, w, b - y - 4, BLACK).r(x + 4, y, w - 8, b - y, "#45b8b3").r(x + 1, y + 4, w - 2, b - y - 6, "#45b8b3").r(x + 4, y, w - 8, 2, "#8cffde").r(x + 1, y + 4, 1, b - y - 8, "#8cffde").r(x + 1, b - 16, w - 2, 14, "#2c8a90").r(x + 1, b - 20, w - 2, 4, "#fff4dc").r(x + 1, b - 17, w - 2, 1, "#ccac9a");
      const ww = w - 50, wx = x + 25; k.r(wx - 1, y + 20, ww + 2, 30, BLACK).fade(wx, y + 21, ww, 28, "#38002c", "#ab1f65").r(wx, y + 46, ww, 3, "#ffdba5"); for (let i = 0; i < ww / 16; i++) k.glow(wx + 8 + i * 16, y + 26, 7, "#ffda45", 0.4).r(wx + 7 + i * 16, y + 21, 2, 4, "#ffda45"); for (let i = 0; i * 9 < ww + 8; i++) { const c = i % 2 ? "#ffffff" : "#e6336a", q = wx - 4 + i * 9, n = Math.min(9, wx + ww + 4 - q); k.r(q, y + 12, n, 1, BLACK).r(q, y + 13, n, 8, c).r(q, y + 21, n, 1, BLACK).r(q + 1, y + 21, n - 2, 2, c).r(q + 1, y + 23, n - 2, 1, BLACK); }
      [x + 9, x + w - 17].forEach((q) => k.box(q, y + 20, 9, 18, "#a8e6f4", "#ffffff", "#3dabea")); k.r(x - 3, b - 12, 4, 6, BLACK).r(x - 2, b - 11, 3, 4, "#ffda45").r(x + w - 1, b - 12, 4, 6, BLACK).r(x + w - 1, b - 11, 3, 4, "#d22f1e");
      floor(k, g, (u, v, x, y) => { if (Math.abs(v - 48) < 2.4 && ((u + 400) % 26) < 15) return "#ffda45"; return (x * 17 + y * 11) % 29 === 0 ? "#6a6484" : (x * 5 + y * 23) % 31 === 0 ? "#3c3858" : "#4e4a6a"; }); k.r(0, g.F - 1, g.w, 1, BLACK).r(0, g.F, g.w, 3, "#9a8aa0").r(0, g.F + 3, g.w, 2, "#6a5a7a").r(0, g.F + 5, g.w, 1, BLACK);
      [x + 20, x + w - 21].forEach((q) => k.oval(q, b, 10, 10, BLACK).oval(q, b, 8, 8, "#2b2148").oval(q, b, 4, 4, "#cce2e1").oval(q, b, 2, 2, "#566a89"));
      bulbs(k, g, 2, 8, ["#ffda45", "#5becf1", "#ff8fb0"]);
    } };
  S[10] = { style: "shop", sign: { kind: "wood", a: "#663b93", b: "#f4b03c", c: "#ffe9c4" },
    paint(k, g) {
      k.r(0, 0, g.w, g.F, "#e8a8b0"); for (let x = 0; x < g.w; x += 10) k.r(x, 0, 5, g.F, "#f4c4c4").r(x, 0, 1, g.F, "#ffdcd8"); k.r(0, 0, g.w, 4, "#fff4dc").r(0, 4, g.w, 1, "#a06a78");
      const w = Math.round(Math.min(62, g.w * 0.27)); [7, g.w - w - 7].forEach((x, i) => { pane(k, x, 14, w, g.F - 30, "#683c34", () => { k.fade(0, 12, g.w, g.F, "#3dabea", "#cce2e1"); skyline(k, x, w, g.F - 14, 44, "#c98fa0", "#fff4dc", 2 + i); tree(k, x + w * 0.3, g.F - 16, 0.9); k.r(x, g.F - 18, w, 4, "#8babbf"); }, [2, 0]); });
      const d = g.m - 13; k.r(d - 3, 40, 32, g.F - 40, BLACK).r(d - 2, 41, 30, g.F - 41, "#683c34").r(d, 43, 26, g.F - 43, "#ffe9c4").r(d + 2, 45, 22, g.F - 52, "#3dabea").r(d + 3, 46, 8, 20, "#a8e6f4").r(d + 22, 70, 2, 6, "#f4b03c").box(d + 6, 52, 14, 8, "#ffffff", "#ffffff").r(d + 8, 55, 10, 2, "#e6336a");
      [0.36, 0.64].forEach((q) => { const x = Math.round(g.w * q); k.r(x, 0, 1, 42, BLACK).glow(x, 50, 14, "#ffda45", 0.34).trap(42, 49, x - 2, x + 3, x - 7, x + 8, BLACK).trap(43, 48, x - 1, x + 2, x - 5, x + 6, "#663b93").r(x - 2, 49, 5, 2, "#ffda45"); });
      skirting(k, g, "#fff4dc", 9); planks(k, g, "#b87848", "#a0623a", "#5a3428", 13); foot(k, g); shine(k, g, "#ffdba5"); rug(k, g, "#663b93", "#f4b03c", "#ffdba5"); k.pic("potted-plant@big", g.m - 34, g.F + 9).pic("potted-plant@big", g.m + 34, g.F + 9);
    },
    live(k, g, t) { const w = Math.min(62, g.w * 0.27), x = 7 + ((t * 9) % (w + 40)) - 20; k.clip(7, 14, w, g.F - 30, () => k.pic("delivery-truck", x, g.F - 15)); } };
  S[11] = { style: "velvet", sign: { kind: "neon", a: "#38002c", b: "#f4b03c", c: "#ff4f9a" },
    paint(k, g) {
      k.r(0, 0, g.w, g.F, "#7a1c52"); for (let y = 0; y < g.F; y++) for (let x = 0; x < g.w; x++) if ((x + y) % 14 === 0 || (x - y + 1400) % 14 === 0) k.r(x, y, 1, 1, "#97306a"); for (let y = 7; y < g.F; y += 14) for (let x = 0; x < g.w; x += 14) k.r(x, y, 1, 1, "#ffda45");
      k.r(0, 0, g.w, 5, "#f4b03c").r(0, 0, g.w, 1, "#ffe9a8").r(0, 4, g.w, 1, "#a36d3e").r(0, 5, g.w, 1, BLACK); const w = Math.round(Math.min(30, g.w * 0.14)); [g.w * 0.25, g.w * 0.75].forEach((x) => arch(k, Math.round(x - w / 2), 46, w, g.F - 54, "#f4b03c", (q) => { q.fade(0, 40, g.w, g.F - 40, "#a8e6f4", "#cce2e1", "#8babbf"); q.see(0.5, () => q.trap(40, g.F, x + 4, x + 9, x - 12, x - 4, "#ffffff")); }, 0));
      drape(k, 0, 5, Math.round(g.w * 0.17), g.F - 5, "#ab1f65", true); drape(k, g.w - Math.round(g.w * 0.17), 5, Math.round(g.w * 0.17), g.F - 5, "#ab1f65", false); chandelier(k, Math.round(g.m - 64), 22); chandelier(k, Math.round(g.m + 64), 22);
      skirting(k, g, "#f4ead8", 7); tiles(k, g, "#fff4ec", "#e8a8b8", "#c97890", 20); foot(k, g, "#38002c"); shine(k, g, "#ffffff"); rug(k, g, "#800c53", "#f4b03c", "#ff8fb0"); k.pic("bouquet@big", g.m, g.F + 8);
    },
    live(k, g, t) { if (Math.floor(t * 9) % 41 < 2) k.see(0.5, () => k.r(g.m - 44, 7, 90, 32, "#38002c")); for (let i = 0; i < 4; i++) { const q = Math.floor(t * 2 + i * 1.7) % 5; if (!q) k.r(g.m + [-72, -58, 60, 70][i], 28, 1, 3, "#ffffff").r(g.m + [-73, -59, 59, 69][i], 29, 3, 1, "#ffffff"); } } };
  S[12] = { style: "steel", sign: { kind: "metal", a: "#3368dc", b: "#ffffff", c: "#ffffff" },
    paint(k, g) {
      k.r(0, 0, g.w, g.F, "#d8e4ec"); k.fade(0, 0, g.w, 24, "#3dabea", "#a8e6f4"); cloud(k, 30, 12, 0.7, "#ffffff", "#cce2e1"); for (let x = 0; x < g.w; x += 20) k.r(x, 0, 2, 24, "#ffffff").r(x + 2, 0, 1, 24, "#8babbf"); k.r(0, 12, g.w, 1, "#ffffff").r(0, 24, g.w, 4, "#ffffff").r(0, 27, g.w, 1, "#8babbf");
      const shop = (x, y, w, c, q) => { k.r(x, y, w, 24, BLACK).r(x + 1, y + 1, w - 2, 22, mix(c, "#ffffff", 0.55)).r(x + 1, y + 1, w - 2, 6, c).r(x + 4, y + 3, w * 0.5, 2, "#ffffff").r(x + 3, y + 10, w - 6, 13, "#fff4dc").pic(q, x + w / 2, y + 24); }; const n = Math.max(4, Math.round(g.w / 42)), s = g.w / n; for (let i = 0; i < n; i++) shop(Math.round(i * s + 2), 32, Math.round(s - 4), ["#e6336a", "#8b72de", "#ff8142", "#2c8a4a", "#3368dc"][i % 5], ["handbag@14", "crown@14", "watch@14", "t-shirt@14", "womans-hat@14"][i % 5]);
      k.r(0, 57, g.w, 4, BLACK).r(0, 58, g.w, 2, "#ffffff"); k.see(0.4, () => k.r(0, 46, g.w, 11, "#a8e6f4")); k.r(0, 45, g.w, 1, "#566a89"); for (let x = 6; x < g.w; x += 16) k.r(x, 46, 1, 11, "#ffffff");
      k.r(0, 61, g.w, g.F - 61, "#b8c8d8"); for (let x = 0; x < g.w; x += 26) k.r(x, 61, 1, g.F - 61, "#9ab0c4").r(x + 1, 61, 1, g.F, "#d8e4ec");
      // the escalator
      const e0 = g.m - 26, e1 = g.m + 26; g.esc = [e0, e1]; for (let i = 0; i <= 52; i++) { const y = Math.round(lerp(g.F + 4, 60, i / 52)); k.r(e0 + i, y - 9, 1, g.F + 4 - y + 9, BLACK).r(e0 + i, y - 8, 1, 2, "#37446e").r(e0 + i, y - 6, 1, 6, "#a8e6f4").r(e0 + i, y, 1, 4, "#566a89").r(e0 + i, y + 4, 1, Math.max(0, g.F - y), "#cce2e1"); }
      tiles(k, g, "#ffffff", "#d0dcec", "#a8b8cc", 24); foot(k, g, "#566a89"); shine(k, g, "#ffffff"); [g.m - 42, g.m + 42].forEach((x) => k.pic("potted-plant@big", x, g.F + 10));
    },
    live(k, g, t) { const [a, b] = g.esc || [0, 0]; for (let i = 0; i < 9; i++) { const q = ((i + t * 1.2) % 9) / 9; k.r(lerp(a, b, q), lerp(g.F + 4, 60, q), 3, 1, "#ffda45"); } } };
  S[13] = { style: "studio", sign: { kind: "wood", a: "#ffffff", b: "#341e1a", c: "#d22f1e" },
    paint(k, g) {
      bricks(k, 0, 0, g.w, g.F, "#e0dcd4", 9); const w = Math.round(Math.min(58, g.w * 0.25)); [8, g.w - w - 8].forEach((x, i) => pane(k, x, 10, w, 46, "#37446e", () => { k.fade(0, 8, g.w, 50, "#8cd4f0", "#fff4dc"); skyline(k, x, w, 58, 26, "#a8bccc", "#ffffff", 5 + i); }, [3, 2]));
      const b = Math.round(g.m - 46); k.box(b, 44, 92, 34, "#c98a50", "#e0b27c", "#683c34"); [["#ffffff", 4, 5], ["#ffdba5", 21, 3], ["#ffffff", 38, 6], ["#ffc4d2", 55, 4], ["#ffffff", 72, 5]].forEach(([c, x, y], i) => { k.r(b + x, 44 + y, 14, 19, BLACK).r(b + x + 1, 45 + y, 12, 17, c).r(b + x + 6, 43 + y, 2, 3, "#d22f1e"); const q = b + x + 7, z = 49 + y, col = ["#3368dc", "#e6336a", "#663b93", "#ab1f65", "#158968"][i]; k.r(q - 1, z, 2, 2, BLACK).r(q - 2, z + 2, 4, 3, col).r(q - 3 + (i % 2), z + 5, 6 - (i % 2) * 2, 5, col).r(q - 1, z + 10, 1, 2, BLACK).r(q + 1, z + 10, 1, 2, BLACK); });
      ["#e6336a", "#ffda45", "#3dabea", "#46c657", "#8b72de"].forEach((c, i) => k.r(b + 6 + i * 17, 70, 10, 5, BLACK).r(b + 7 + i * 17, 71, 8, 3, c)); skirting(k, g, "#37446e", 4);
      planks(k, g, "#dcc8a8", "#ccb490", "#8a7258", 14); const r = g.r; for (let i = 0; i < 26; i++) k.oval(r() * g.w, g.F + 10 + r() * 52, r() * 2.4, r() * 1.2, pick(r, ["#e6336a", "#3dabea", "#ffda45", "#46c657", "#8b72de"])); foot(k, g); k.pic("artist-palette@big", g.m - 20, g.F + 9).pic("chair@big", g.m + 22, g.F + 9);
      [0.34, 0.66].forEach((q) => { const x = Math.round(g.w * q); k.line(x, 0, x, 8, BLACK).trap(8, 14, x - 2, x + 3, x - 6, x + 7, BLACK).r(x - 4, 14, 9, 2, "#ffda45").glow(x, 17, 12, "#ffda45", 0.25); });
    } };
  S[14] = { style: "gold", sign: { kind: "quilt", a: "#1b1638", b: "#f4b03c", c: "#ffda45" },
    paint(k, g) {
      k.r(0, 0, g.w, g.F, "#2b2148"); const n = g.w > 230 ? 5 : 3, s = g.w / n; for (let i = 0; i < n; i++) pane(k, i * s + 8, 8, s - 16, g.F - 14, "#f4b03c", () => { k.fade(0, 6, g.w, g.F, "#14102a", "#222a5c", "#663b93", "#e6336a"); stars(k, g, 70, 50); skyline(k, 0, g.w, g.F, 66, "#2b2458", "#ffda45", 14); skyline(k, 0, g.w, g.F, 32, "#1b1638", "#5becf1", 21); }, [1, 0]);
      for (let i = 0; i <= n; i++) column(k, i * s, 0, g.F, "#46305c"); k.r(0, 0, g.w, 5, "#f4b03c").r(0, 0, g.w, 1, "#ffe9a8").r(0, 5, g.w, 1, BLACK); [0.14, 0.38, 0.62, 0.86].forEach((q) => spot(k, Math.round(g.w * q), "#ffe9a8", g.F + 10, 22)); skirting(k, g, "#46305c", 5);
      tiles(k, g, "#3a3058", "#2b2148", "#f4b03c", 26); foot(k, g); shine(k, g, "#ffda45"); carpet(k, g, "#ab1f65", "#f4b03c"); k.pic("trophy@big", g.m, g.F + 8);
    },
    live(k, g, t) { const r = rng(6); for (let i = 0; i < 9; i++) { const x = r() * g.w, y = 12 + r() * 26; if (Math.sin(t * 2 + i * 1.9) > 0.75 && Math.abs(x - g.m) > 50) k.r(x, y, 1, 1, "#ffffff"); } } };
  S[15] = { style: "marble", sign: { kind: "quilt", a: "#ab1f65", b: "#f4b03c", c: "#ffe9c4" },
    paint(k, g) {
      k.r(0, 0, g.w, g.F, "#f0dcc8"); const R = g.w * 0.52; for (let y = 0; y < 30; y++) { const q = R * Math.sqrt(Math.max(0, 1 - ((30 - y) / 34) ** 2)); k.r(g.m - q, y, q * 2, 1, y % 8 === 0 ? "#f4b03c" : y < 12 ? "#8cd4f0" : "#b8ecf4"); } for (let i = -7; i <= 7; i++) k.line(g.m, -14, g.m + i * R * 0.15, 30, "#f4b03c"); k.r(0, 30, g.w, 4, BLACK).r(0, 31, g.w, 2, "#f4b03c");
      const n = Math.max(6, Math.round(g.w / 28)), s = g.w / n; for (let i = 0; i < n; i++) { const x = Math.round(i * s + 3), w = Math.round(s - 6); arch(k, x + 1, 37, w - 2, 20, "#ffffff", (q) => q.fade(0, 34, g.w, 24, "#a06a58", "#ffda8a").pic(["handbag@14", "dress@14", "sunglasses@14", "coat@14"][i % 4], x + w / 2, 58), 0); } k.r(0, 58, g.w, 5, BLACK).r(0, 59, g.w, 3, "#ffffff").r(0, 61, g.w, 1, "#f4b03c"); for (let x = 2; x < g.w; x += 5) k.r(x, 52, 1, 6, "#f4b03c"); k.r(0, 51, g.w, 1, "#a36d3e");
      // staircase
      const sw = Math.min(40, g.w * 0.19); for (let i = 0; i < 10; i++) { const w = sw * (0.62 + i * 0.05), y = 63 + i * ((g.F - 60) / 10); k.r(g.m - w, y, w * 2, 5, "#ffffff").r(g.m - w, y + 2, w * 2, 2, "#d8c0b0").r(g.m - w * 0.55, y, w * 1.1, 2, "#e6336a").r(g.m - w * 0.55, y + 2, w * 1.1, 2, "#ab1f65"); }
      [g.m - sw - 8, g.m + sw + 8, 5, g.w - 6].forEach((x) => column(k, x, 62, g.F - 62, "#f4ead8")); chandelier(k, Math.round(g.w * 0.13), 20, 9); chandelier(k, Math.round(g.w * 0.87), 20, 9);
      tiles(k, g, "#fff8ec", "#ecd0b8", "#c9a088", 24); foot(k, g, "#683c34"); shine(k, g, "#ffffff"); carpet(k, g, "#e6336a", "#f4b03c", 0.1, 0.17);
    } };
  S[16] = { style: "bamboo", sign: { kind: "wood", a: "#a36d3e", b: "#ffe9c4", c: "#ffffff" },
    paint(k, g) {
      const sea = g.F - 40; k.fade(0, 0, g.w, sea, "#3368dc", "#3dabea", "#a8e6f4"); sun(k, g.w - 24, 22, 9); cloud(k, 26, 16, 1, "#ffffff", "#cce2e1"); cloud(k, g.m - 70, 44, 0.6, "#ffffff", "#cce2e1"); cloud(k, g.m + 66, 46, 0.7, "#ffffff", "#cce2e1");
      k.fade(0, sea, g.w, 41, "#1f6ac8", "#3dabea", "#5becf1", "#8cffde").r(0, sea, g.w, 1, "#a8e6f4"); k.oval(g.w * 0.26, sea, 22, 5, "#2c8a4a").oval(g.w * 0.26 - 4, sea - 4, 9, 5, "#46a04a").r(g.w * 0.26 - 24, sea, 48, 6, "#1f6ac8").r(g.w * 0.26 - 20, sea - 1, 42, 2, "#ffdba5");
      floor(k, g, (u, v, x, y) => { const e = y - g.F - 3 - Math.sin(x / 11) * 2; if (e < -2) return "#8cffde"; if (e < 0) return "#ffffff"; if (e < 3) return "#d8b070"; const q = (x * 17 + y * 31) % 43; return q === 0 ? "#c98a50" : q < 3 ? "#ffffff" : Math.sin(y / 3.2 + Math.sin(x / 15)) > 0.86 ? "#e8c080" : "#ffe0a0"; });
      const ty = Math.round(lerp(g.F, g.h, 0.66)); for (let j = 0; j < 20; j++) for (let i = 0; i < 56; i++) k.r(g.m - 34 + i - j * 0.4, ty - 9 + j, 1, 1, j === 0 || j === 19 || i === 0 || i === 55 ? BLACK : Math.floor(i / 7) % 2 ? "#ffffff" : "#ff8142"); palm(k, 7, g.F + 5, 66, 9); palm(k, g.w - 8, g.F + 5, 60, -9);
      k.pic("umbrella-on-ground@big", g.m - 14, g.F + 15).pic("flamingo@big", g.m + 18, g.F + 12).pic("coconut", g.m + 46, g.h - 16);
    },
    live(k, g, t) { const sea = g.F - 40, r = rng(3); for (let i = 0; i < 26; i++) { const x = (r() * g.w + Math.sin(t + i) * 4) % g.w, y = sea + 4 + r() * 32; if (Math.sin(t * 1.6 + i * 1.3) > -0.1) k.r(x, y, 3 + (y - sea) / 9, 1, "#ffffff"); } const x = ((t * 4) % (g.w + 40)) - 20; k.pic("sailboat@big", x, sea + 9 + Math.round(Math.sin(t * 1.5))); } };
  S[17] = { style: "paris", sign: { kind: "quilt", a: "#fff4ec", b: "#f4b03c", c: "#ab1f65" },
    paint(k, g) {
      k.r(0, 0, g.w, g.F, "#f0d0c8"); k.r(0, 0, g.w, 6, "#fff4ec").r(0, 5, g.w, 1, "#f4b03c").r(0, 6, g.w, 1, "#a07068"); const w = Math.round(Math.min(40, g.w * 0.19));
      for (let x = w + 18; x < g.w - w - 30; x += 30) k.r(x, 44, 24, g.F - 64, "#f4b03c").r(x + 1, 45, 22, g.F - 66, "#f8e0d8").r(x + 3, 47, 18, g.F - 70, "#f4b03c").r(x + 4, 48, 16, g.F - 72, "#f4d8d0");
      [9, g.w - w - 9].forEach((x, i) => { arch(k, x, 13, w, g.F - 16, "#ffffff", (q) => { q.fade(0, 10, g.w, g.F - 10, "#8b72de", "#ff8fb0", "#ffdba5"); cloud(q, x + 10, 34, 0.6, "#ffc4d2", "#e8a8c0"); skyline(q, x, w, g.F - 4, 20, "#a87898", "#ffda45", 5 + i); if (i) { const tx = Math.round(x + w / 2), b = g.F - 6; for (let j = 0; j < 58; j++) { const e = 1 + (j / 58) ** 3 * 13; q.r(tx - e, b - 58 + j, 2, 1, "#5a3c5c").r(tx + e - 1, b - 58 + j, 2, 1, "#5a3c5c"); if (j < 26 || j % 5 === 0) q.r(tx - e, b - 58 + j, e * 2, 1, "#6a4a68"); } q.r(tx - 6, b - 26, 13, 2, "#5a3c5c").r(tx - 9, b - 13, 19, 2, "#5a3c5c").r(tx, b - 66, 1, 9, "#5a3c5c"); } }, 1); drape(k, x - 6, 7, 15, g.F - 9, "#d84878", true); drape(k, x + w - 9, 7, 15, g.F - 9, "#d84878", false); });
      chandelier(k, Math.round(g.m - 62), 22, 9); chandelier(k, Math.round(g.m + 62), 22, 9); k.r(0, g.F - 16, g.w, 16, "#fff4ec").r(0, g.F - 17, g.w, 2, "#f4b03c").r(0, g.F - 1, g.w, 1, BLACK); for (let x = 4; x < g.w; x += 28) k.r(x, g.F - 12, 22, 9, "#f4b03c").r(x + 1, g.F - 11, 20, 7, "#fff4ec");
      floor(k, g, (u, v) => { const i = Math.floor(u / 10), fu = u / 10 - i, d = v * 0.16 + (i & 1 ? fu : 1 - fu) * 0.9, j = d - Math.floor(d); return fu < 0.06 || j < 0.14 ? "#8a5234" : j < 0.3 ? "#e8b480" : (Math.floor(d) + i) & 1 ? "#cc9058" : "#d8a06a"; }); foot(k, g, "#683c34"); shine(k, g, "#ffffff"); rug(k, g, "#ab1f65", "#ffdba5", "#ff8fb0"); k.pic("mirror@big", g.m, g.F + 9).pic("bouquet@big", g.m - 28, g.F + 9).pic("bottle-with-popping-cork", g.m + 26, g.F + 9);
    } };
  S[18] = { style: "runway", sign: { kind: "neon", a: "#1b1638", b: "#8b72de", c: "#ff4f9a" },
    paint(k, g) {
      k.fade(0, 0, g.w, g.F, "#1b1638", "#46305c", "#663b93"); const w = Math.round(g.w * 0.25); k.fade(g.m - w, 8, w * 2, g.F - 8, "#663b93", "#e6336a", "#ff8fb0"); for (let i = -4; i <= 4; i++) k.see(0.16, () => k.trap(8, g.F, g.m + i * 20 - 3, g.m + i * 20 + 3, g.m + i * 6 - 1, g.m + i * 6 + 1, "#ffffff")); [g.m - w - 2, g.m + w].forEach((x) => { k.r(x - 1, 8, 5, g.F - 8, BLACK).r(x, 8, 3, g.F - 8, "#ffda45"); for (let y = 10; y < g.F; y += 6) k.r(x, y, 3, 3, "#ffffff"); });
      drape(k, 0, 6, Math.round(g.w * 0.24), g.F - 6, "#663b93", true); drape(k, g.w - Math.round(g.w * 0.24), 6, Math.round(g.w * 0.24), g.F - 6, "#663b93", false); k.r(0, 0, g.w, 7, BLACK).r(0, 1, g.w, 1, "#566a89").r(0, 5, g.w, 1, "#566a89"); for (let x = 0; x < g.w; x += 8) k.line(x, 2, x + 4, 5, "#566a89");
      const n = Math.round(g.w / 15); g.crowd = []; for (let i = 0; i < n; i++) { const x = Math.round((g.w * (i + 0.5)) / n); if (Math.abs(x - g.m) < g.w * 0.14) continue; k.oval(x, g.F - 12, 4, 5, "#120c24").r(x - 6, g.F - 7, 13, 9, "#120c24").r(x - 3, g.F - 16, 5, 1, "#46305c"); g.crowd.push([x, g.F - 11]); }
      floor(k, g, (u, v, x, y) => { const e = Math.abs(u) - g.w * 0.14; if (e > 0) return e < 1.3 ? "#ff8fb0" : e < 2.4 ? "#ab1f65" : (x + y) % 2 && e < 8 ? "#38204c" : "#1f1838"; return Math.floor(v / 12) & 1 ? "#f0e0ff" : "#dcc4f8"; }); shine(k, g, "#ffffff");
      for (let i = 0; i < 6; i++) { const q = (i / 5) ** 1.4, y = lerp(g.F + 4, g.h - 5, q), e = (g.w * 0.14 + 1) * (1 + (y - g.F) / 62); [-1, 1].forEach((s) => k.glow(g.m + s * e, y, 7, "#ffda45", 0.35).oval(g.m + s * e, y, 1 + q, 1 + q, "#fff4b0")); } k.pic("movie-camera@big", g.m - g.w * 0.2, g.F + 15);
    },
    live(k, g, t) { ["#ff8fb0", "#5becf1", "#ffda45"].forEach((c, i) => { const x = g.m + (i - 1) * g.w * 0.3, to = x + Math.sin(t * 0.9 + i * 2) * 34; k.see(0.2, () => k.trap(7, g.h - 12, x - 2, x + 2, to - 18, to + 18, c)); k.r(x - 4, 2, 9, 7, BLACK).r(x - 2, 7, 5, 2, c); }); k.pic("mirror-ball@big", g.m, 62); (g.crowd || []).forEach(([x, y], i) => { if ((Math.floor(t * 7) + i * 5) % 23 === 0) k.glow(x + 5, y, 9, "#ffffff", 0.9).r(x + 3, y - 1, 5, 3, "#ffffff"); }); } };
  S[19] = { style: "sky", sign: { kind: "neon", a: "#14102a", b: "#5becf1", c: "#3dabea" },
    paint(k, g) {
      k.fade(0, 0, g.w, g.F, "#14102a", "#222a5c", "#663b93", "#e6336a", "#ff8142"); stars(k, g, 90, 46); moon(k, 20, 20, 7, "#1b1638"); cloud(k, g.w * 0.2, g.F - 22, 1.3, "#8a4a90", "#5a3070"); cloud(k, g.w * 0.8, g.F - 28, 1.4, "#8a4a90", "#5a3070"); skyline(k, 0, g.w, g.F, 46, "#2b2458", "#ffda45", 14); skyline(k, 0, g.w, g.F, 24, "#14102a", "#5becf1", 21);
      const n = Math.max(4, Math.round(g.w / 46)); for (let i = 0; i <= n; i++) k.r((g.w * i) / n - 2, 0, 5, g.F, BLACK).r((g.w * i) / n - 1, 0, 3, g.F, "#566a89").r((g.w * i) / n - 1, 0, 1, g.F, "#a8e6f4"); k.r(0, 0, g.w, 5, BLACK).r(0, 1, g.w, 3, "#8babbf").r(0, 1, g.w, 1, "#ffffff").r(0, g.F - 30, g.w, 3, BLACK).r(0, g.F - 29, g.w, 1, "#8babbf"); skirting(k, g, "#37446e", 4);
      k.see(0.1, () => { for (let i = 0; i < 4; i++) k.trap(5, g.F - 4, g.w * (0.2 + i * 0.25), g.w * (0.2 + i * 0.25) + 12, g.w * (i * 0.25), g.w * (i * 0.25) + 12, "#ffffff"); });
      tiles(k, g, "#2c3a68", "#222a5c", "#14102a", 26); k.see(0.35, () => floor(k, g, (u, v, x, y) => (y < g.F + 26 && X.dither(x, y, 0.5 - (y - g.F) / 52) ? "#ff8142" : null))); foot(k, g); shine(k, g, "#a8e6f4"); rug(k, g, "#3368dc", "#a8e6f4", "#5becf1"); k.pic("globe-showing-europe-africa@big", g.m - 20, g.F + 9).pic("trophy@big", g.m + 20, g.F + 9);
    },
    live(k, g, t) { const x = g.w + 30 - ((t * 11) % (g.w + 60)), y = 50 + Math.sin(t) * 3; k.pic("helicopter@big", x, y); if (Math.floor(t * 4) % 2) k.r(x + 8, y - 6, 2, 2, "#d22f1e"); const r = rng(9); for (let i = 0; i < 7; i++) { const a = r() * g.w, b = r() * 30 + 6; if (Math.sin(t * 2 + i * 2) > 0.7) k.r(a, b, 1, 1, "#ffffff"); } } };
  S[20] = { style: "royal", sign: { kind: "quilt", a: "#ab1f65", b: "#f4b03c", c: "#ffe9a8", crown: 1 },
    paint(k, g) {
      k.r(0, 0, g.w, g.F, "#f8dcb0"); const n = g.w > 230 ? 5 : 3, s = g.w / n; for (let i = 0; i < n; i++) { const mid = i === (n - 1) / 2, x = Math.round(i * s + 11), w = Math.round(s - 22);
        if (mid) arch(k, x, 20, w, g.F - 20, "#f4b03c", (q) => { q.r(0, 0, g.w, g.F, "#ab1f65"); for (let a = 0; a < g.w; a += 8) q.r(a, 0, 3, g.F, "#800c53").r(a + 4, 0, 1, g.F, "#e6336a"); }, 0);
        else arch(k, x, 14, w, g.F - 18, "#f4b03c", (q) => { q.fade(0, 10, g.w, g.F - 10, "#3dabea", "#a8e6f4", "#ffe9f0"); cloud(q, x + w * 0.4, 32, 0.8, "#ffffff", "#cce2e1"); q.pic("castle@big", x + w / 2, g.F - 16); bush(q, x, g.F - 8, w + 6, "#2c8a4a"); for (let a = 4; a < w; a += 7) q.r(x + a, g.F - 12 + (a % 3), 2, 2, a % 2 ? "#e6336a" : "#ff8fb0"); }, 1); }
      for (let i = 0; i <= n; i++) column(k, i * s, 6, g.F - 6, "#fff4dc"); k.r(0, 0, g.w, 8, BLACK).r(0, 0, g.w, 7, "#f4b03c").r(0, 0, g.w, 1, "#ffe9a8").r(0, 5, g.w, 2, "#a36d3e"); for (let x = 3; x < g.w; x += 8) k.r(x, 2, 3, 2, "#ffe9a8"); chandelier(k, Math.round(g.w * 0.15), 24, 12); chandelier(k, Math.round(g.w * 0.85), 24, 12);
      tiles(k, g, "#fff8ec", "#f4c8b8", "#d89a88", 24); foot(k, g, "#683c34"); shine(k, g, "#ffffff"); carpet(k, g, "#d22f5e", "#f4b03c", 0.1, 0.22); k.pic("peacock@big", g.m - 30, g.F + 10).pic("trophy@big", g.m + 30, g.F + 9);
    },
    live(k, g, t) { const r = rng(5); for (let i = 0; i < 8; i++) { const q = (t * 0.5 + r()) % 1, x = r() * g.w, y = 10 + r() * (g.F + 30); if (q < 0.25) { const e = q < 0.06 || q > 0.19 ? 0 : 1; k.r(x - e, y, 1 + e * 2, 1, "#ffffff").r(x, y - e, 1, 1 + e * 2, "#ffffff"); } } } };

  // ---------------------------------------------------------------- where things stand, in room units

  function layout(W, H, n) {
    const cats = L.LEVELS[n - 1].cats, c = cats.length, v = { W, H, cx: W / 2, store: {}, slots: [] }, narrow = W < 430, rw = RW * U, rh = RH * U;
    v.F = narrow ? H * 0.5 + 6 : H - 168 - Math.max(0, H - 400) * 0.3;
    const most = Math.max(2, Math.floor((W - 6) / (rw + 1))), plan = c <= most ? [c, 0] : [Math.min(most, c - 2), c - Math.min(most, c - 2)];
    if (narrow && plan[1] > 2) { plan[1] = 2; plan[2] = c - plan[0] - 2; }
    const yb = Math.round((v.F + 20) / U) * U, yf = Math.round((H - 8) / U) * U;
    let i = 0;
    plan.forEach((m, row) => {
      for (let j = 0; j < m; j++) {
        const edge = rw / 2 + 4, gap = m > 1 ? Math.min((W - edge * 2) / (m - 1), row ? 1e9 : 230) : 0, x = Math.round((v.cx + (j - (m - 1) / 2) * gap) / U) * U, y = row === 0 ? yb : row === 1 ? yf : Math.round(((yb + yf) / 2) / U) * U, cat = cats[i++];
        v.slots.push({ cat, x, y });
        v.store[cat] = { x: x - rw / 2, y: y - rh, w: rw, h: rh, bx: x, by: y, lift: rh - 10 };
      }
    });
    const side = plan[1] ? rw + 6 : 24;
    v.lane = { x0: side, x1: W - side, y0: v.F + 48, y1: H - 14 };
    v.home = { x: v.cx, y: lerp(v.lane.y0, v.lane.y1, 0.62) };
    return v;
  }
  const views = (v) => v.g || (v.g = { w: Math.round(v.W / U), h: Math.round(v.H / U), F: Math.round(v.F / U), m: Math.round(v.W / U / 2), r: rng(11) });
  // The title picture: the whole climb in one street, from the cardboard box to the palace.
  function title(el, still) {
    const ratio = window.devicePixelRatio || 1; let k = null, back = null, one = 1, w = 0, h = 0;
    function paint() {
      one = Math.max(1, Math.floor(Math.min(innerWidth / 166, innerHeight / 190) * ratio)) / ratio; w = Math.ceil(innerWidth / one); h = Math.ceil(innerHeight / one);
      el.width = w; el.height = h; el.style.width = w * one + "px"; el.style.height = h * one + "px"; k = kit(0, 0, el.getContext("2d"));
      const b = kit(w, h), F = Math.round(h * 0.6), g = { w, h, F, m: w >> 1 };
      b.fade(0, 0, w, F, "#2b2148", "#663b93", "#e6336a", "#ff8142", "#ffda45"); stars(b, g, 60, F * 0.4); sun(b, w * 0.5, F - 22, 15); cloud(b, w * 0.14, F * 0.5, 1, "#ff8fb0", "#ab4a80"); cloud(b, w * 0.88, F * 0.42, 1.1, "#ff8fb0", "#ab4a80");
      skyline(b, 0, w, F, 58, "#8a3a70", "#ffda45", 12); skyline(b, 0, w, F, 34, "#5a2858", "#ffb04a", 4);
      tiles(b, g, "#6a5480", "#5e4a76", "#3c2c54", 22); b.r(0, F - 1, w, 1, BLACK).r(0, F, w, 3, "#c8a8b8").r(0, F + 3, w, 2, "#8a6a90").r(0, F + 5, w, 1, BLACK);
      const n = Math.max(3, Math.min(9, Math.floor(w / 50))), all = [["card", "socks"], ["pine", "hats"], ["mint", "shirts"], ["shop", "shoes"], ["velvet", "bags"], ["steel", "jackets"], ["gold", "watches"], ["paris", "dresses"], ["royal", "couture"]];
      for (let i = 0; i < n; i++) { const [st, c] = all[n === 1 ? 0 : Math.round((i * 8) / (n - 1))], x = Math.round((w * (i + 0.5)) / n); b.see(0.3, () => b.oval(x, F + 9, 23, 2, BLACK)); b.put(rack(st, c, 2), x - 23, F + 9 - RH); }
      const big = Math.min(w - 16, 150) >= 146, W0 = big ? 150 : 82, lx = Math.round(w / 2 - W0 / 2), ly = Math.max(6, Math.round(Math.min(F - RH - 8, F * 0.52) / 2 - (big ? 26 : 14))), lg = (c, dx, dy, heart) => b.put(X.logo(c, heart || c, big), lx + dx, ly + dy);
      for (let i = -3; i <= 3; i++) for (let j = -2; j <= 6; j++) if (Math.abs(i) + Math.max(0, Math.abs(j) - 2) < 5) lg("#38002c", i, j); [[1, 3], [0, 3], [-1, 3], [0, 2]].forEach(([a, c]) => lg("#ab1f65", a, c)); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, c]) => lg("#ff8fb0", a, c)); lg("#ffffff", 0, 0, "#d22f1e");
      back = b.el;
    }
    X.warm(); paint(); addEventListener("resize", paint);
    const t0 = performance.now(), draw = () => {
      if (el.parentNode.hidden) return removeEventListener("resize", paint);
      const t = (performance.now() - t0) / 1000, F = Math.round(h * 0.6); k.put(back, 0, 0);
      for (let i = 0; i < Math.max(3, Math.round(w / 60)); i++) { const span = w + 60, dir = i % 2 ? -1 : 1, x = (((t * (9 + (i % 3) * 3) * dir + i * 71) % span) + span) % span - 30, y = F + 20 + (i % 3) * 7; X.person(k, i * 4 + 1, x * U, y * U, (x / 21 + 9) % 1, dir < 0, t); }
      X.shadow(k, (w / 2) * U, (F + 31) * U, 44); X.cat(k, t, "idle", "", (w / 2) * U, (F + 31) * U, false);
      setTimeout(() => requestAnimationFrame(draw), still ? 1000 : 50);
    };
    draw();
  }
  window.LIUUScenes = {
    title,
    get(n) {
      const s = S[n];
      return {
        style: s.style, h: [0, 0, 400, 400, 430, 470, 480][L.LEVELS[n - 1].cats.length], minW: 340, layout: (W, H) => layout(W, H, n),
        paint(v) {
          const g = views(v), k = kit(g.w, g.h), pic = k.pic, back = v.slots.filter((q) => q.y < v.F + 30).map((q) => q.x / U), used = [];
          // Loose things on the floor step aside for the racks, or stay away when there is no room.
          k.pic = (name, x, y, flip) => {
            if (y <= g.F || y > g.F + 18) return pic(name, x, y, flip);
            const half = X.sprite(name).width / 2 - 3, free = (q) => q > half && q < g.w - half && back.every((b) => Math.abs(b - q) >= half + RW / 2) && used.every(([a, h]) => Math.abs(a - q) >= half + h);
            for (let d = 0; d < 34; d += 2) for (const q of [x + d, x - d]) if (free(q)) { used.push([q, half]); return pic(name, q, y, flip); }
            return k;
          };
          s.paint(k, g); k.pic = pic; sign(k, g.m, 5, s.sign); return k.el;
        },
        live: s.live ? (k, v, t) => s.live(k, views(v), t) : null,
        rack: (cat, state) => rack(s.style, cat, state), till: () => till(s.style),
      };
    },
  };
})();
