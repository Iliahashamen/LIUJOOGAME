// Level 2: a market stall on a sunny corner, seen from under its own awning.
// The room has one vanishing point (v.cx, v.vy); boxes, paving and awning all follow it.
(function (A) {
  "use strict";
  const { TAU, rng, mix, dark, light, alpha, LOGO, wear, sock, shoe } = A;
  const TEAL = "#3f9a94", OAK = "#c5803f", HONEY = "#e0a656";
  const RED = "#dc4440", CREAM = "#fff1d6";
  const FLAGS = ["#f7bd3b", "#fff1d6", "#e8504c", "#5fb9d6", "#f58d58"];
  // Drawn every frame, so these paths are built once.
  const [FLAG, FLAG_SHADE, FLAG_HEM, FLAG_CAST] = ["M-7 0L7 0C5.500 5.500 3 11 0 15.500C-3 11 -5.500 5.500 -7 0Z", "M0 0L7 0C5.500 5.500 3 11 0 15.500Z", "M-5.500 2.200L5.500 2.200", "M-5.800 3L8.200 3L3.400 18Z"].map((d) => new Path2D(d));
  const PLAQUE = "M-20 -30L148 -30C160 -30 164 -40 172 -52C184 -70 236 -70 248 -52C256 -40 260 -30 272 -30L440 -30C440 -12 452 0 470 0L470 124C452 124 440 138 440 156L-20 156C-20 138 -32 124 -50 124L-50 0C-32 0 -20 -12 -20 -30Z";
  const poly = (...pts) => "M" + pts.map((q) => q[0] + " " + q[1]).join("L") + "Z";
  const edges = (v) => { const b = v.bleed; return { x0: -b.l - 2, x1: v.W + b.r + 2, y0: -b.t - 2, y1: v.H + b.b + 2 }; };

  // ---- perspective ----
  // How much a box shrinks between its front edge (floor line y) and an edge d further back.
  const shrink = (v, y, d) => (y - d - v.vy) / (y - v.vy);
  const back = (v, f, x, y) => [v.cx + (x - v.cx) * f, v.vy + (y - v.vy) * f];
  // Top face, plus the side that faces the middle of the room. The front is drawn by the caller.
  function solid(p, v, x, y, w, h, d, top, side, seed) {
    const f = shrink(v, y, d), t = y - h, ink = dark(side, 0.62);
    const inner = x + w / 2 < v.cx ? x + w : x;
    if (x > v.cx || x + w < v.cx) {
      p.shape(poly([inner, y], [inner, t], back(v, f, inner, t), back(v, f, inner, y)), side, () => {
        const q = back(v, f, inner, t), l = Math.min(inner, q[0]), k = Math.abs(inner - q[0]);
        p.grain(l, t - 20, k + 1, h + 20, side, seed || 5, true);
        p.shade(l, y - h * 0.6, k + 1, h * 0.6, "b", "#38170f", 0.4);
        p.shade(l, t - 10, k + 1, h + 10, inner === x ? "l" : "r", "#38170f", 0.24);
      }, ink, 1.4);
    }
    lid(p, v, x, y, w, h, f, top, seed);
  }
  function lid(p, v, x, y, w, h, f, col, seed) {
    const t = y - h, a = back(v, f, x, t), b = back(v, f, x + w, t);
    if (t - a[1] < 1) return;
    p.shape(poly([x, t], a, b, [x + w, t]), p.lin(0, a[1], 0, t, dark(col, 0.12), light(col, 0.34)), () => {
      p.grain(Math.min(x, a[0]), a[1], Math.max(w, b[0] - a[0]) + 8, t - a[1], col, seed || 9);
      p.shade(x + w * 0.45, a[1], w * 0.6, t - a[1], "r", "#6d3216", 0.2);
    }, dark(col, 0.6), 1.4);
    p.line(`M${x + 1.500} ${t}L${x + w - 1.500} ${t}`, "rgba(255,248,224,.85)", 1.3);
  }
  // Tight contact shadow and a soft one falling to the right, away from the sun.
  function shadow(p, v, x, y, w, d, a) {
    const f = shrink(v, y, d), c = p.c;
    for (let i = 0; i < 6; i++) {
      const g = i * 2.4, s = 10 + i * 3;
      p.fill(poly([x - g, y + 1 + g * 0.4], back(v, f, x - g, y), back(v, f, x + w + s, y - g * 0.2), [x + w + s + 8, y + 5 + g * 0.7]), "#4a2440", (a || 0.5) * 0.17);
    }
    c.save(); c.globalAlpha = a || 0.5;
    p.line(`M${x + 2} ${y + 0.8}L${x + w - 1} ${y + 0.8}`, "rgba(52,20,30,.75)", 3);
    c.restore();
  }

  // ---- backdrop ----
  // The town across the square, softer and cooler with distance. base is where it meets the ground.
  function town(p, x0, x1, y0, base, s, seed) {
    const r = rng(seed), w = x1 - x0;
    p.rect(x0, y0, w, base - y0 + 4, p.lin(0, y0, 0, base, "#58b7ee", "#a6ddf5", "#ffefc9"));
    p.glow(x0 + w * 0.2, y0 + (base - y0) * 0.2, 90 * s, "#fff0b0", 0.7);
    const cloud = (x, y, k) => p.at(x, y, k, () => { p.fill("M0 0C-2 -9 9 -12 13 -7C17 -17 32 -14 32 -5C41 -7 45 3 37 6L3 6C-4 6 -5 1 0 0Z", "#ffffff"); p.fill("M-1 2C10 5 28 0 39 2C41 5 38 6 36 6L3 6C0 6 -2 4 -1 2Z", "rgba(142,190,224,.5)"); });
    for (let i = 0; i * 74 * s < w + 40; i++) cloud(x0 + 22 * s + (i * 74 + r() * 24) * s, y0 + (base - y0) * (0.16 + r() * 0.24), s * (0.55 + r() * 0.4));
    const house = (x, w2, h, c, roof, haze) => {
      const hz = (q) => mix(q, "#bfe0ec", haze), t = base - h, rh = w2 * 0.42;
      p.rect(x, t, w2, h + 2, p.lin(x, 0, x + w2, 0, hz(light(c, 0.25)), hz(c), hz(dark(c, 0.14))));
      p.shape(poly([x - 2 * s, t], [x + w2 * 0.2, t - rh], [x + w2 * 0.8, t - rh], [x + w2 + 2 * s, t]), p.lin(0, t - rh, 0, t, hz(light(roof, 0.2)), hz(dark(roof, 0.1))), () => {
        for (let k = 1; k < 5; k++) p.line(`M${x - 3} ${t - rh + k * rh / 4.6}h${w2 + 6}`, alpha(hz(dark(roof, 0.5)), 0.5), 0.7 * s);
      }, hz(dark(roof, 0.5)), 0.9 * s);
      p.rect(x, t, w2, 2.4 * s, alpha(hz(dark(c, 0.6)), 0.4));
      p.rect(x + w2 * 0.66, t - rh - 5 * s, 4 * s, 8 * s, hz(dark(roof, 0.25)));
      const n = Math.max(2, Math.round(w2 / (11 * s)));
      for (let y = t + 7 * s; y < base - 6 * s; y += 14 * s) for (let i = 0; i < n; i++) {
        const wx = x + (i + 0.5) * w2 / n - 2.6 * s;
        p.rect(wx - 1 * s, y - 1 * s, 7.2 * s, 9.4 * s, hz("#fff3dc"));
        p.rect(wx, y, 5.2 * s, 7.4 * s, p.lin(0, y, 0, y + 8 * s, hz("#4f8fa8"), hz("#9fd3df")));
        if (haze < 0.3) { p.rect(wx - 3.4 * s, y - 0.6 * s, 2.4 * s, 8.6 * s, hz("#4f9a86")); p.rect(wx + 6.2 * s, y - 0.6 * s, 2.4 * s, 8.6 * s, hz("#4f9a86")); }
      }
    };
    const walls = ["#f8d9a0", "#f2a98a", "#fbe8c4", "#a7cbd6", "#f6c27a", "#e99a92"], roofs = ["#d9604a", "#b84e48", "#e0814e", "#7a6a92"];
    [[0.62, 62, 0.62], [0.24, 40, 0]].forEach(([haze, h, off], row) => {
      for (let x = x0 - 12 * s, i = 0; x < x1; i++) {
        const w2 = (row ? 30 : 22) * s * (0.85 + r() * 0.4);
        house(x, w2, h * s * (0.78 + r() * 0.42), walls[(i + row * 2) % 6], roofs[(i * 3 + row) % 4], haze);
        x += w2 + (row ? r() * 9 * s : -1) + off;
      }
      if (!row) { const tx = x0 + w * 0.6; house(tx, 13 * s, 88 * s, "#fbe8c4", "#7a6a92", 0.5); }
    });
    for (let i = 0; i * 46 * s < w; i++) {
      const x = x0 + (14 + i * 46 + r() * 14) * s;
      p.rect(x - 1.2 * s, base - 14 * s, 2.4 * s, 14 * s, "#7d5636");
      [[0, -22, 9, "#4f9a52"], [-5, -17, 7, "#5cab58"], [5, -18, 7, "#478c4c"], [-2, -25, 6, "#86ca6c"]].forEach(([dx, dy, q, c]) => p.oval(x + dx * s, base + dy * s, q * s, q * 0.92 * s, c, null, 0));
    }
  }

  function planks(p, v, x0, x1) {
    const { y0 } = edges(v), F = v.F, r = rng(23);
    for (let x = x0 - 6, i = 0; x < x1; i++) {
      const w = 21 + r() * 7, col = [TEAL, "#4aa79f", "#37908b", "#52b0a5"][Math.floor(r() * 4)];
      p.rect(x, y0, w, F - y0, p.lin(x, 0, x + w, 0, light(col, 0.16), col, dark(col, 0.12)));
      p.clip(A.rr(x, 0, w, F, 0), () => p.grain(x, 0, w, F, col, 300 + i, true));
      p.line(`M${x} ${y0}L${x} ${F}`, "rgba(10,48,54,.7)", 1.7);
      p.line(`M${x + 1.8} ${y0}L${x + 1.8} ${F}`, "rgba(214,255,240,.3)", 1);
      p.oval(x + w / 2, v.eave + 16, 1.1, 1.1, "rgba(20,44,44,.7)", null, 0);
      x += w;
    }
  }
  function wall(p, v) {
    const e = edges(v), { F, hole, wallR } = v;
    town(p, wallR ? wallR - 4 : hole.x - 4, wallR ? e.x1 : hole.x + hole.w + 4, v.eave - 6, wallR ? F - 22 : hole.y + hole.h, wallR ? 1.3 : v.tall ? 1.05 : 0.8, 11);
    const c = p.c;
    c.save();
    const d = new Path2D();
    d.rect(e.x0, e.y0, (wallR || e.x1) - e.x0, F - e.y0);
    if (hole) d.rect(hole.x, hole.y, hole.w, hole.h);
    c.clip(d, "evenodd");
    planks(p, v, e.x0, wallR || e.x1);
    const w = (wallR || e.x1) - e.x0;
    p.rect(e.x0, F - 34, w, 34, p.lin(0, F - 34, 0, F, "#2f7f7e", "#236a6c"));
    for (let x = e.x0; x < e.x0 + w; x += 26) { p.line(`M${x} ${F - 32}L${x} ${F}`, "rgba(8,40,46,.6)", 1.4); p.line(`M${x + 1.6} ${F - 32}L${x + 1.6} ${F}`, "rgba(190,250,236,.22)", 0.9); }
    p.wood(e.x0 - 4, F - 38, w + 8, 6, 1, "#58b3a8", 60);
    p.wood(e.x0 - 4, F - 8, w + 8, 9, 1, "#a8683a", 61);
    // sun rakes down the wall from the upper left; the awning keeps the top in shade
    p.rect(e.x0, v.eave, w, 86, p.lin(0, v.eave, 0, v.eave + 86, "rgba(8,30,52,.6)", "rgba(8,30,52,0)"));
    c.globalCompositeOperation = "soft-light";
    for (let i = 0; i < 4; i++) { const q = e.x0 + w * (0.02 + i * 0.27); p.fill(poly([q, v.eave], [q + 38, v.eave], [q + 120, F], [q + 62, F]), p.lin(0, v.eave, 0, F, "rgba(255,240,180,0)", "rgba(255,240,180,.75)")); }
    c.restore();
    if (hole) {
      const { x, y, w: hw, h } = hole;
      p.rect(x, y, hw, 12, p.lin(0, y, 0, y + 12, "rgba(20,40,70,.45)", "rgba(20,40,70,0)"));
      p.rect(x, y, 5, h, p.lin(x, 0, x + 5, 0, "#c98a4c", "#8a5128"));
      p.wood(x - 6, y - 5, 7, h + 5, 1, OAK, 62, true);
      p.wood(x + hw - 1, y - 5, 7, h + 5, 1, OAK, 63, true);
      p.wood(x - 9, y - 8, hw + 18, 8, 1.5, HONEY, 64);
    }
    if (wallR) {
      p.rect(wallR, v.eave, 9, F - v.eave, p.lin(wallR, 0, wallR + 9, 0, "#1f5c60", "#2c7a78"));
      p.wood(wallR - 9, v.eave - 4, 13, F - v.eave + 6, 1.5, OAK, 65, true);
    }
  }

  // Equal slabs on a real plane: rows are evenly spaced in depth, edges run to the vanishing point.
  function paving(p, v) {
    const e = edges(v), { F, cx, vy } = v, r = rng(57), a = F - vy, z1 = a / (e.y1 - vy);
    if (v.wallR) {
      p.rect(v.wallR, F - 24, e.x1 - v.wallR, 26, p.lin(0, F - 24, 0, F, "#e6cda2", "#d8bb90"));
      for (let y = F - 21, i = 0; y < F; y += 3 + i++) p.line(`M${v.wallR} ${y}L${e.x1} ${y}`, "rgba(140,100,66,.4)", 0.7);
    }
    p.rect(e.x0, F, e.x1 - e.x0, e.y1 - F, p.lin(0, F, 0, e.y1, "#8d6c58", "#a98a68"));
    const n = Math.round((1 - z1) * 14.5), cols = ["#e9cfa8", "#dcbd92", "#f2dfbd", "#d9b48c", "#e8bf98", "#d8c4a8", "#efd0a0"];
    for (let j = 0; j < n; j++) {
      const s0 = 1 / (1 - (1 - z1) * (j / n)), s1 = 1 / (1 - (1 - z1) * ((j + 1) / n));
      const y0 = vy + a * s0, y1 = vy + a * s1, h = y1 - y0, m = (s0 + s1) / 2, half = (e.x1 - e.x0) / 2 / s0 + 30;
      for (let u = -half - r() * 26; u < half;) {
        const w = 25 + r() * 17, col = cols[Math.floor(r() * 7)], g = 0.75 * m, q = Math.min(h * 0.16, 5);
        const X = (k, s) => cx + k * s, l0 = X(u, s0) + g, l1 = X(u, s1) + g, r0 = X(u + w, s0) - g, r1 = X(u + w, s1) - g, t = y0 + g * 0.6, b = y1 - g * 0.6;
        const d = `M${l0 + q} ${t}L${r0 - q} ${t}Q${r0} ${t} ${r0 + (r1 - r0) * 0.2} ${t + q}L${r1 - (r1 - r0) * 0.2} ${b - q}Q${r1} ${b} ${r1 - q} ${b}L${l1 + q} ${b}Q${l1} ${b} ${l1 + (l0 - l1) * 0.2} ${b - q}L${l0 + (l1 - l0) * 0.2} ${t + q}Q${l0} ${t} ${l0 + q} ${t}Z`;
        const L = Math.min(l0, l1), wd = Math.max(r0, r1) - L;
        if (L < e.x1 && L + wd > e.x0) {
          p.at(0, 0.9 * m, 1, () => p.fill(d, "rgba(66,34,36,.55)"));
          p.shape(d, p.lin(L, t, L + wd * 0.4, b, light(col, 0.42), col, dark(col, 0.13)), () => {
            p.specks(L, t, wd, h, 5 + j * 2, [alpha(dark(col, 0.5), 0.2), "rgba(255,250,236,.6)"], 0.5 * m, Math.round(L + t) + 900);
            p.line(`M${l0 + q} ${t + 0.8 * m}L${r0 - q} ${t + 0.8 * m}`, "rgba(255,253,240,.85)", 0.75 * m);
            p.line(`M${l1 + q} ${b - 0.5 * m}L${r1 - q} ${b - 0.5 * m}`, alpha(dark(col, 0.55), 0.34), 0.9 * m);
            if (j > 2 && r() < 0.16) p.line(`M${L + wd * 0.4} ${t}L${L + wd * 0.48} ${t + h * 0.4}L${L + wd * 0.43} ${t + h * 0.62}`, "rgba(96,60,50,.4)", 0.5 * m);
          }, 0);
        }
        if (j > 1 && r() < 0.1) p.at(l1, y1, 0.3 * m, () => p.line("M0 0C-1 -4 -3 -6 -5 -7M0 0L0 -9M0 0C1 -4 3 -6 5 -6", "#6f9f4a", 1.8));
        u += w;
      }
    }
  }
  // Sun through the cloth: each stripe throws its own colour along the floor.
  function sunFloor(p, v) {
    const e = edges(v), { F, cx } = v, c = p.c, h = e.y1 - F;
    c.save();
    c.globalCompositeOperation = "multiply";
    p.rect(e.x0, F, e.x1 - e.x0, h, p.lin(0, F, 0, e.y1, [0, "rgba(126,84,132,.72)"], [0.2, "rgba(214,160,160,.42)"], [0.5, "rgba(255,226,196,.1)"], [1, "rgba(238,176,160,.3)"]));
    const n = v.wide ? 13 : 7, w = (v.W * 1.3) / n, y = F + h * 0.1, Y = e.y1;
    for (let i = 0; i < n; i++) {
      if (i % 2) continue;
      const u = -v.W * 0.72 + i * w;
      for (let k = 0; k < 4; k++) { const g = (k - 1.5) * 3; p.fill(poly([cx + u - g, y], [cx + u + w + g, y], [cx + (u + w) * 2.1 + 46 + g * 2, Y], [cx + u * 2.1 + 46 - g * 2, Y]), p.lin(0, y, 0, Y, "rgba(255,92,74,0)", "rgba(255,92,74,.15)", "rgba(255,92,74,.07)")); }
    }
    c.globalCompositeOperation = "soft-light";
    for (let i = 1; i < n; i += 2) {
      const u = -v.W * 0.72 + i * w;
      for (let k = 0; k < 3; k++) { const g = (k - 1) * 4 - 3; p.fill(poly([cx + u - g, y], [cx + u + w + g, y], [cx + (u + w) * 2.1 + 46 + g * 2, Y], [cx + u * 2.1 + 46 - g * 2, Y]), p.lin(0, y, 0, Y, "rgba(255,238,150,0)", "rgba(255,238,150,.62)", "rgba(255,238,150,.25)")); }
    }
    c.restore();
    p.at(cx - v.W * 0.03, F + (v.H - F) * 0.66, [1, 0.3], () => p.glow(0, 0, v.W * (v.wide ? 0.34 : 0.5), "#ffd67a", 0.34));
    if (v.wallR) p.at(e.x1 - 60, F + 26, [1, 0.3], () => p.glow(0, 0, 170, "#fff0b4", 0.5));
  }

  // Braided mat, the cat's favourite spot.
  function mat(p, x, y, rx, ry) {
    const cols = ["#2f8f8a", CREAM, "#e8504c", CREAM, "#f7bd3b", "#2f8f8a", CREAM];
    p.oval(x + 5, y + 3.500, rx + 3, ry + 1.500, "rgba(70,24,50,.3)", null, 0);
    p.oval(x, y + 1.600, rx, ry, "#1f5c5c", null, 0);
    cols.forEach((c, i) => {
      const k = 1 - i / 7.4;
      p.oval(x, y, rx * k, ry * k, p.lin(x - rx * k, y - ry * k, x + rx * k, y + ry * k, light(c, 0.24), c, dark(c, 0.16)), null, dark(c, 0.45), 0.8);
      p.c.save(); p.c.lineCap = "butt";
      const d = new Path2D(), q = k - 0.067;
      if (i < 6) { d.ellipse(x, y, rx * q, ry * q, 0, 0, TAU); p.line(d, alpha(dark(c, 0.5), 0.26), ry * 0.12, [1.4, 2.6]); }
      p.c.restore();
    });
  }

  // Underside of the awning, from the wall out over the player's head, with its front edge at the top.
  function awning(p, v) {
    const e = edges(v), { cx, eave } = v, top = e.y0, n = v.wide ? 19 : 9, half = v.W / 2 + 24, fan = v.wide ? 1.3 : 1.55;
    const X = (i, k) => cx + (-half + (i * half * 2) / n) * k;
    p.rect(e.x0, top, e.x1 - e.x0, eave - top, "#8a2a2a");
    for (let i = -4; i < n + 4; i++) {
      const col = i % 2 ? CREAM : RED, d = poly([X(i, 1), eave], [X(i + 1, 1), eave], [X(i + 1, fan), top], [X(i, fan), top]);
      p.shape(d, p.lin(0, top, 0, eave, light(col, i % 2 ? 0.2 : 0.22), i % 2 ? "#ffdca0" : "#ee5a45", dark(col, i % 2 ? 0.3 : 0.36)), () => {
        p.line(`M${X(i + 0.35, 1)} ${eave}L${X(i + 0.35, fan)} ${top}`, "rgba(255,246,200,.4)", 4);
        p.line(`M${X(i + 0.8, 1)} ${eave}L${X(i + 0.8, fan)} ${top}`, "rgba(110,30,30,.2)", 5);
      }, "rgba(120,24,26,.5)", 1.1);
    }
    p.glow(cx - v.W * 0.26, top + (eave - top) * 0.4, v.W * 0.34, "#ffe08a", 0.5, 0.36);
    // rafters
    const bars = v.wide ? [0.5, 5, 14, 18.5] : [0.6, 8.4];
    bars.forEach((i, k) => {
      p.fill(poly([X(i, 1) + 6, eave], [X(i, 1) + 13, eave], [X(i, fan) + 22, top], [X(i, fan) + 10, top]), "rgba(90,14,20,.3)");
      p.shape(poly([X(i, 1) - 3, eave], [X(i, 1) + 3, eave], [X(i, fan) + 6, top], [X(i, fan) - 6, top]), p.lin(X(i, 1) - 6, 0, X(i, 1) + 8, 0, "#e3aa60", OAK, "#8a5128"), null, "#5a2c14", 1.4);
      if (k === 0) p.line(`M${X(i, 1) - 1} ${eave}L${X(i, fan) - 3} ${top}`, "rgba(255,240,200,.5)", 1.2);
    });
    p.rect(e.x0, eave - 16, e.x1 - e.x0, 16, p.lin(0, eave - 16, 0, eave, "rgba(70,12,26,0)", "rgba(70,12,26,.45)"));
    p.wood(e.x0 - 4, eave - 3, e.x1 - e.x0 + 8, 8, 1.5, "#b87440", 71);
    p.rect(e.x0, eave + 5, e.x1 - e.x0, 5, p.lin(0, eave + 5, 0, eave + 10, "rgba(10,24,40,.5)", "rgba(10,24,40,0)"));
  }
  // Front edge of the awning: the nearest cloth, hanging above the player.
  function valance(p, v) {
    const e = edges(v), n = v.wide ? 15 : 7, w = (e.x1 - e.x0) / n, y = e.y0, b = e.y0 + (v.eave - e.y0) * 0.34;
    for (let i = 0; i < n; i++) {
      const x = e.x0 + i * w, red = i % 2 === 0, col = red ? RED : CREAM, d = `M${x} ${y}L${x + w} ${y}L${x + w} ${b}C${x + w} ${b + w * 0.42} ${x} ${b + w * 0.42} ${x} ${b}Z`;
      p.at(3, 7, 1, () => p.fill(d, "rgba(80,14,24,.34)"));
      p.shape(d, p.lin(0, y, 0, b + w * 0.3, dark(col, 0.12), col, light(col, 0.3)), () => {
        p.line(`M${x + 3} ${b - 2}C${x + 4} ${b + w * 0.35} ${x + w - 4} ${b + w * 0.35} ${x + w - 3} ${b - 2}`, red ? "#ffd68a" : "#e8705c", 2);
        p.line(`M${x + w * 0.3} ${y}C${x + w * 0.34} ${b - 8} ${x + w * 0.26} ${b} ${x + w * 0.32} ${b + w * 0.2}`, "rgba(255,255,255,.42)", 3);
        p.shade(x + w * 0.6, y, w * 0.4, b - y + w, "r", "#7c1c20", 0.24);
      }, red ? "#7c1f20" : "#b0614a", 1.7);
    }
  }

  function chain(p, x, y0, y1) {
    p.oval(x, y1 + 1, 3.6, 3.6, null, null, "#5a4636", 2);
    for (let y = y0; y < y1 - 1; y += 5.4) {
      const k = Math.round((y - y0) / 5.4) % 2;
      p.oval(x, y + 2.7, k ? 0.9 : 2.2, 3.5, null, null, "#4a3628", 2);
      p.oval(x, y + 2.7, k ? 0.9 : 2.2, 3.5, null, null, "#d9b98a", 0.8);
    }
  }
  function sign(p) {
    const wood = "#7a4224";
    const plaque = PLAQUE;
    p.cast(plaque, 9, 14, 0.34);
    p.shape(plaque, p.lin(0, -60, 0, 156, "#94552e", wood, "#62331a"), () => {
      for (let i = 0; i < 5; i++) {
        const y = -70 + i * 46;
        p.rect(-52, y, 524, 46, alpha(i % 2 ? "#a4633a" : "#6a381d", 0.3));
        p.grain(-52, y, 524, 46, i % 2 ? "#8c4e2b" : "#74401f", 40 + i);
        p.line(`M-52 ${y}L472 ${y}`, "rgba(46,18,8,.55)", 1.6);
        p.line(`M-52 ${y + 1.8}L472 ${y + 1.8}`, "rgba(255,206,150,.2)", 1);
      }
      p.shade(-52, 70, 524, 90, "b", "#2c0f06", 0.36);
      p.shade(-52, -72, 524, 70, "t", "#ffd9a0", 0.26);
    }, "#3d1a0d", 3.6);
    const rim = "M-10 -20L152 -20C166 -20 172 -34 180 -46C190 -60 230 -60 240 -46C248 -34 254 -20 268 -20L430 -20C432 -4 444 8 460 10L460 114C444 116 432 130 430 146L-10 146C-12 130 -24 116 -40 114L-40 10C-24 8 -12 -4 -10 -20Z";
    p.at(0, 1.4, 1, () => p.line(rim, "rgba(40,14,6,.7)", 5.4));
    p.line(rim, "#dba03c", 4);
    p.at(-0.5, -0.9, 1, () => p.line(rim, "rgba(255,240,190,.75)", 1.2));
    p.at(210, -30, 0.36, () => p.at(-211, 8, 1, () => {
      p.at(0, 5, 1, () => p.line(LOGO.hanger + "M64 9L358 9", "#33130a", 16));
      p.line(LOGO.hanger + "M64 9L358 9", "#f1c566", 11);
      p.at(-1, -3, 1, () => p.line(LOGO.hanger, "#fff2c2", 3));
    }));
    // letters cut in and painted: dark upper wall of the cut, light lower one
    LOGO.word.forEach((d) => {
      p.at(1.2, 2.6, 1, () => p.line(d, "rgba(255,206,150,.34)", 22));
      p.line(d, "#2f1109", 21.5);
      p.line(d, "#ffe9bd", 15.4);
    });
    LOGO.word.forEach((d) => {
      p.at(-1.5, -2.2, 1, () => p.line(d, "#d79f58", 8.8));
      p.at(0.9, 1.5, 1, () => p.line(d, "#fff3d2", 8.8));
      p.at(1.6, 2.8, 1, () => p.line(d, "rgba(255,255,255,.75)", 1.7));
    });
    p.at(75, 22, 1.36, () => p.at(-72, -24, 1, () => {
      p.shape(LOGO.heart, "#d8413c", () => p.shade(56, 8, 34, 14, "t", "#7c1414", 0.6), "#2f1109", 3);
      p.line("M69 30.500C76 26 81 22 82 17", "rgba(255,216,190,.85)", 1.5);
    }));
    [[-34, 62], [454, 62]].forEach(([x, y]) => p.oval(x, y, 6, 6, p.metal(x - 6, y - 6, x + 6, y + 6, "brass"), () => p.line(`M${x - 4} ${y + 3}L${x + 4} ${y - 3}`, "#5a3513", 1.8), "#3d1a0d", 1.8));
  }
  // The plaque is a thick board: the lower edge shows its depth.
  function hangSign(p, v) {
    const { x, y, s } = v.sign;
    chain(p, x - 150 * s, v.eave + 4, y - 30 * s);
    chain(p, x + 150 * s, v.eave + 4, y - 30 * s);
    p.at(x, y, s, () => p.at(-210, 0, 1, () => {
      for (let i = 4; i > 0; i--) p.at(18 + i * 4, 24 + i * 5, 1, () => p.fill(PLAQUE, "rgba(10,30,50,.11)"));
      for (let i = 13; i > 0; i -= 2) p.at(0, i, 1, () => p.fill(PLAQUE, i > 10 ? "#2c1208" : "#54290f"));
      p.at(0, 13, 1, () => p.line(PLAQUE, "#2c1208", 3));
      sign(p);
    }));
    [[-1, "red"], [1, "sun"]].forEach(([k, kind], i) => p.at(x + k * 212 * s, y + 142 * s, s * 1.5, () => posy(p, 30 + i, kind)));
  }
  // A small bunch of blooms and leaves around 0,0.
  function posy(p, seed, kind) {
    const r = rng(seed);
    for (let i = 0; i < 11; i++) p.at(0, 0, 1, () => p.shape("M4 0C10 -7 20 -6 26 0C20 6 10 5 4 0Z", ["#4f9a4c", "#78bd5a", "#3f8446"][i % 3], () => p.line("M5 0L24 0", "rgba(24,70,30,.5)", 0.9), "#2c5c30", 1), (i / 11) * TAU + r() * 0.4);
    [[-9, -4, kind], [8, -7, "pink"], [1, 6, "sun"], [13, 5, "red"], [-12, 8, "lav"], [0, -9, kind]].forEach(([x, y, q]) => p.at(x, y, 1, () => bloom(p, 7, q)));
  }
  function bloom(p, s, kind) {
    const [col, eye] = BLOOM[kind];
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + s; p.oval(Math.cos(a) * s * 0.56, Math.sin(a) * s * 0.56, s * 0.46, s * 0.46, p.rad(0, 0, s, dark(col, 0.15), light(col, 0.2)), null, alpha(dark(col, 0.55), 0.7), s * 0.1); }
    p.oval(0, 0, s * 0.32, s * 0.32, eye, null, alpha(dark(col, 0.6), 0.7), s * 0.1);
  }

  // Blank swing tag. Shop prices change with the till, so the paper stays unmarked.
  function tag(p, rot) {
    const w = 16;
    p.at(0, 0, 1, () => {
      p.line("M0 -6C2 -4 2 -2 0 0", "#8a6a44", 0.9);
      p.shape(`M${-w / 2} 5L${-w / 2 + 5} 0L${w / 2 - 5} 0L${w / 2} 5L${w / 2} 17L${-w / 2} 17Z`, "#fff6da", () => p.rect(-w / 2, 15, w, 3, "#e9b04e"), "#8a5a34", 1.2);
      p.oval(0, 3, 1.2, 1.2, "#8a5a34", null, 0);
      p.at(0, 11.2, 0.2, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#d45a62")));
    }, rot || 0);
  }

  // Vintage till. 54 wide, 47 tall, sits on y = 0.
  function till(p) {
    p.ground(27, 0.5, 32, 3, 0.5);
    p.wood(-1, -13, 56, 13, 2, "#8a5230", 13);
    p.box(5, -10.5, 44, 7.5, 1.5, "#9c6238", null, "#3d1d10", 1.1);
    p.oval(27, -6.8, 3, 1.8, p.metal(24, 0, 30, 0, "gold"), null, "#5a3416", 1);
    p.shape("M3 -13L7 -31C8 -34 10 -35 13 -35L41 -35C44 -35 46 -34 47 -31L51 -13Z", p.lin(0, -35, 0, -13, "#e9695f", "#cf4a46", "#a63335"), () => {
      p.shade(34, -36, 20, 24, "r", "#4d0f14", 0.36);
      p.line("M9 -32L6 -15", "rgba(255,214,200,.8)", 1.8);
    }, "#5c1a1c", 1.7);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
      const x = 12.5 + i * 5.7 - j * 0.1, y = -28.5 + j * 5.4;
      p.oval(x, y + 0.8, 2.1, 1.9, "rgba(70,10,14,.6)", null, 0);
      p.oval(x, y, 2.1, 1.9, i === 5 ? "#f2c14b" : "#fff6e2", null, "rgba(70,20,20,.75)", 0.7);
    }
    p.box(12, -47, 30, 13, 3, p.metal(12, 0, 42, 0, "gold"), null, "#5a3416", 1.5);
    p.box(15, -44.5, 24, 8, 1.2, "#26383a", () => p.rect(15, -44.5, 24, 3, "rgba(255,255,255,.16)"), "#5a3416", 1);
    p.line("M19 -37.8L35 -37.8", "#a8f0c8", 1.4);
    p.line("M49 -20L55 -20L55 -27", "#5a3416", 3.4);
    p.line("M49 -20L55 -20L55 -27", "#e9b85a", 1.8);
    p.oval(55, -28, 2.6, 2.6, "#dc4440", null, "#5c1a1c", 1);
  }
  function tipJar(p) {
    p.box(-8, -19, 16, 19, [2, 2, 4, 4], "rgba(214,238,238,.75)", () => {
      const r = rng(6);
      for (let i = 0; i < 22; i++) p.oval(-6 + r() * 12, -1 - r() * 8, 2.2, 1.4, r() < 0.6 ? "#f2c14b" : "#d9dde2", null, "#8a5a1c", 0.5);
      p.fill("M-3 -10L4 -13L7 -8L0 -6Z", "#9ccf96");
      p.line("M-5.500 -16L-5.500 -4", "rgba(255,255,255,.95)", 1.5);
    }, "#4d7478", 1.3);
    p.box(-7, -11.5, 14, 6.5, 0.8, "#fff6da", null, "#8a5a34", 0.8);
    p.letters("TIPS", 0, -6.6, 3.8, "#b0353f", 1.8);
  }

  // ---- the four storage objects. x, y is the front left corner on the floor ----
  const SHIRTS = [["tee", "#ffc93f", "heart", "#e0483f"], ["shirt", "#f0635a", "check", "#ffd9c4"], ["tee", "#fff3df", "stripe", "#3f8fd0"], ["knit", "#6cc3a0"], ["shirt", "#6fb4e4", "pin", "#f4fbff"], ["tee", "#f58fae", "star", "#fff3df"], ["knit", "#a98be0"], ["tee", "#f58d58", "band", "#fff3df"]];
  // Clothes rail: brass bar between posts, standing on a low plinth that carries the tag.
  function rail(p, v, o) {
    const { x, y, w, h } = o, d = 24, bh = 34, f = shrink(v, y, d), bar = y - h, m = (1 + f) / 2, mid = (q) => back(v, m, q, y - bh);
    solid(p, v, x, y, w, bh, d, HONEY, "#a4612f", 21);
    const top = mid(x)[1], xl = mid(x + 7)[0], xr = mid(x + w - 7)[0];
    // shoes under the clothes
    const pairs = Math.floor((w - 24) / 34);
    for (let i = 0; i < pairs; i++) p.at(x + 14 + i * ((w - 24) / pairs), top + 2, 0.86, () => { const c = [["#e8504c", CREAM], ["#3f8fd0", "#f7bd3b"], ["#fff1d6", "#4aa79f"], ["#f7bd3b", "#fff1d6"]][i % 4]; p.at(5, -2.500, 1, () => shoe(p, dark(c[0], 0.2), c[1])); shoe(p, c[0], c[1]); });
    [xl, xr].forEach((q, i) => {
      p.box(q - 3, bar - 2, 6, top - bar + 3, 2, p.metal(q - 3, 0, q + 3, 0, "brass"), null, "#5a3416", 1.4);
      p.box(q - 5.500, top - 5, 11, 7, 2, p.metal(q - 5, 0, q + 5, 0, "brass"), null, "#5a3416", 1.3);
      p.oval(q, bar - 5, 5, 5, p.rad(q - 1.5, bar - 7, 7, "#fff6cc", "#e9b244", "#9a6420"), null, "#5a3416", 1.3);
      if (i) p.line(`M${q} ${bar + 13}L${q - 12} ${bar}`, "#5a3416", 3.6), p.line(`M${q} ${bar + 13}L${q - 12} ${bar}`, "#e9b244", 1.7);
    });
    p.box(xl - 2, bar - 2.6, xr - xl + 4, 5.2, 2.5, p.lin(0, bar - 3, 0, bar + 3, "#fff0b8", "#e6ad42", "#94601f"), null, "#5a3416", 1.4);
    const room = top - bar - 5, s = Math.min(w > 160 ? 1.05 : 0.92, room / 73), n = Math.max(4, Math.round((xr - xl) / 23)), g0 = xl + 25 * s, step = (xr - xl - 50 * s) / (n - 1);
    for (let i = 0; i < n; i++) p.at(g0 + i * step, bar, s, () => { const [k, c, pr, a] = SHIRTS[n - 1 - i]; p.fill("M-14 18L22 22L24 66L-8 68Z", "rgba(40,16,40,.16)"); wear(p, k, c, { print: pr, accent: a, metal: "#e2b070", shadow: -3 }); }, (i % 2 ? 0.02 : -0.02));
    // plinth front
    p.wood(x, y - bh, w, bh, 2, OAK, 23);
    p.box(x + 4, y - bh + 4, w - 8, bh - 9, 2, null, null, "rgba(255,228,170,.5)", 1);
    p.rect(x + 1, y - 7, w - 2, 7, p.lin(0, y - 7, 0, y, "rgba(80,30,10,0)", "rgba(80,30,10,.45)"));
    p.at(xr - 4, bar + 6, 0.9, () => tag(p, 0.08));
  }

  const BLUES = ["#3f6fb4", "#2c4c82", "#6c9ad6", "#4a80c4", "#223c6a", "#8db4e2"];
  // Pile of folded jeans on y = 0, waistband up, with orange stitching.
  function denim(p, w, n, from) {
    const h = 7.4;
    for (let i = 0; i < n; i++) {
      const col = BLUES[(i * 2 + from) % 6], y = -h * (i + 1), dx = ((i * 7 + from * 3) % 5) * 0.5 - 1, ink = dark(col, 0.6);
      p.box(dx, y, w, h, [2, 3.6, 3.6, 2], p.lin(0, y, 0, y + h, light(col, 0.36), col, dark(col, 0.24)), () => {
        for (let k = -8; k < w + 4; k += 2.4) p.line(`M${dx + k} ${y}l4 ${h}`, "rgba(255,255,255,.12)", 0.6);
        p.line(`M${dx} ${y + h * 0.52}L${dx + w - 4} ${y + h * 0.52}`, alpha(ink, 0.75), 0.9);
        p.line(`M${dx + 1} ${y + h * 0.3}L${dx + w - 5} ${y + h * 0.3}`, "#f5b566", 0.8, [1.7, 1.1]);
        p.shade(dx + w * 0.6, y, w * 0.4, h, "r", ink, 0.4);
      }, ink, 1.2);
    }
    const col = BLUES[((n - 1) * 2 + from) % 6], y = -h * n;
    p.shape(poly([0, y], [3, y - 5.500], [w - 2, y - 5.500], [w, y]), light(col, 0.24), () => {
      p.line(`M2 ${y - 2.6}L${w - 2} ${y - 2.6}`, "#f5b566", 0.8, [1.7, 1.1]);
      p.box(w * 0.58, y - 4.4, 8, 3.6, 0.6, "#c98242", null, "#7a4420", 0.6);
    }, dark(col, 0.6), 1.1);
  }
  // Cabinet of folded jeans with a real inside: back panel, inner walls and shelf tops.
  function cabinet(p, v, o) {
    const { x, y, w, h } = o, d = 27, f = shrink(v, y, d), B = (q, t) => back(v, f, q, t), wood = "#9a5a30", bh = 35;
    solid(p, v, x, y, w, h, d, "#dda05a", "#7d4322", 41);
    const l = x + 6, r = x + w - 6, t = y - h + 9, b = y - bh, W = r - l;
    p.rect(l, t, W, b - t, "#3c1a10");
    const [bl, bt] = B(l, t), [br, bb] = B(r, b);
    p.clip(A.rr(l, t, W, b - t, 0), () => {
      p.rect(bl, bt, br - bl, bb - bt, p.lin(0, bt, 0, bb, "#7a4526", "#94582f"));
      p.grain(bl, bt, br - bl, bb - bt, "#8a5230", 44, true);
      p.fill(poly([l, t], [bl, bt], [bl, bb], [l, b]), "#6a381c"); p.fill(poly([r, t], [br, bt], [br, bb], [r, b]), "#a86a3a");
      p.shade(l, t, W, 26, "t", "#260c06", 0.7);
      const n = o.rows, gap = (b - t) / n;
      for (let j = 0; j < n; j++) {
        const sy = t + gap * (j + 1), q = B(l, sy)[1], hi = Math.min(4, Math.floor((gap - 10) / 7.4)), m = (sy + q) / 2 + 1;
        p.fill(poly([l, sy], [bl, q], [br, q], [r, sy]), p.lin(0, q, 0, sy, "#9a5e32", "#e8b06a"));
        const k = w > 125 ? 3 : 2, sw = (W - 8) / k - 5;
        for (let i = 0; i < k; i++) {
          const sx = l + 6 + i * ((W - 6) / k);
          p.fill(poly([sx + 2, m + 2], [sx + sw + 6, m + 2], [sx + sw + 3, m - 5], [sx + 4, m - 5]), "rgba(50,18,10,.5)");
          p.at(sx, m, 1, () => denim(p, sw, hi - ((i + j) % 2), i + j * 2));
        }
        if (j < n - 1) { p.wood(l - 1, sy - 0.5, W + 2, 5.500, 0.5, "#c5803f", 50 + j); p.rect(l, sy + 5, W, 6, p.lin(0, sy + 5, 0, sy + 11, "rgba(34,10,4,.6)", "rgba(34,10,4,0)")); }
      }
      p.shade(l, t, 14, b - t, "l", "#260c06", 0.35);
    });
    p.line(A.rr(l, t, W, b - t, 0), "#46200f", 1.5);
    p.wood(x, y - h, 7, h, 1, wood, 55, true); p.wood(x + w - 7, y - h, 7, h, 1, wood, 56, true);
    p.wood(x, y - bh, w, bh, 1.5, wood, 57);
    p.box(x + 4, y - bh + 4, w - 8, bh - 9, 2, null, null, "rgba(255,214,150,.45)", 1);
    p.wood(x - 3, y - h - 2, w + 6, 11, 2.5, "#c5803f", 58);
    p.line(`M${x} ${y - h - 0.8}L${x + w} ${y - h - 0.8}`, "rgba(255,240,200,.8)", 1.2);
    p.rect(x + 1, y - 7, w - 2, 7, p.lin(0, y - 7, 0, y, "rgba(60,20,8,0)", "rgba(60,20,8,.5)"));
    p.at(l + W * 0.5, t + (b - t) / o.rows - 3, 0.92, () => tag(p, -0.05));
    o.top.forEach(([k, q]) => p.at(x + w * q, y - h - 5, 1, () => (k === "hat" ? hat(p) : k === "cap" ? cap(p) : p.at(-14, 0, 1, () => denim(p, 32, 2, 0)))));
  }
  function hat(p) {
    p.oval(0, -1.500, 20, 4.4, p.lin(0, -6, 0, 3, "#fbe3a4", "#d9ab58"), null, "#7a5228", 1.4);
    p.shape("M-12 -2C-13 -13 -8 -18 0 -18C8 -18 13 -13 12 -2C6 1 -6 1 -12 -2Z", p.lin(-12, 0, 12, 0, "#fdeab4", "#ecc878", "#c4924a"), () => { p.check(-14, -20, 28, 22, 1.6, "rgba(150,100,40,.2)"); p.rect(-14, -7.500, 28, 5, "#dc4440"); }, "#7a5228", 1.5);
  }
  function cap(p) {
    p.shape("M-13 -1C-14 -12 -7 -16 0 -16C8 -16 13 -11 12 -1Z", p.rad(-4, -12, 20, "#8cc8ee", "#3f8fd0", "#2a64a0"), () => p.line("M0 -16C-4 -10 -4 -5 -4 0M0 -16C5 -10 5 -5 5 0", "rgba(20,40,80,.45)", 1), "#23406e", 1.5);
    p.shape("M8 -4C18 -5 24 -2 26 0.500L6 1Z", "#f7bd3b", null, "#7a5228", 1.4);
  }

  // Small painted chest with its top drawer pulled right out.
  function chest(p, v, o) {
    const { x, y, w, h } = o, d = 28, pink = "#f28c96", f = shrink(v, y, d), t = y - h;
    solid(p, v, x + 3, y, w - 6, h, d, "#ffc2bd", "#c25a6c", 81);
    [x + 5, x + w - 13].forEach((q) => p.wood(q, y - 7, 8, 7, 1.5, "#b06a3a", 84, true));
    p.box(x + 1, t, w - 2, h - 5, 3, p.lin(0, t, 0, y, light(pink, 0.24), pink, dark(pink, 0.14)), () => {
      p.grain(x, t, w, h, pink, 82);
      p.shade(x + w * 0.6, t, w * 0.4, h, "r", "#7a2440", 0.24);
    }, "#7c2b40", 1.8);
    p.line(`M${x + 4} ${t + 1.600}L${x + w - 4} ${t + 1.600}`, "rgba(255,246,236,.9)", 1.4);
    // closed lower drawer: the tag goes here
    const low = y - 37;
    p.box(x + 6, low, w - 12, 28, 3, p.lin(0, low, 0, low + 28, "#ffb9b8", "#f0838f"), () => { p.rect(x, low, w, 2, "rgba(255,255,255,.6)"); p.grain(x + 6, low, w - 12, 28, pink, 83); }, "#8c3248", 1.4);
    [x + 13, x + w - 13].forEach((q) => p.oval(q, low + 14, 2.8, 2.8, p.metal(q - 3, 0, q + 3, 0, "gold"), null, "#6d3a1c", 1));
    // the open one: dark gap, then a box coming towards the player
    const gy = t + 5;
    p.box(x + 7, gy, w - 14, 22, 2, p.lin(0, gy, 0, gy + 22, "#4a1628", "#8c3248"), null, "#6a2036", 1.4);
    const fy = gy + 18, fh = 17, ex = 5;
    p.shape(poly([x + 9, gy + 6], [x + w - 9, gy + 6], [x + w + ex - 3, fy + 3], [x - ex + 3, fy + 3]), "#b9607a", null, "#6a2036", 1.2);
    const things = [["#ffffff", "hearts", "#e8504c", "#e8504c"], ["#6fb4e4", "dots", "#ffffff", "#2f6aa8"], ["#f7bd3b", "stripe", "#ffffff", "#d9594e"], ["#a98be0", null, null, "#fff1d6"], ["#6cc3a0", "dots", "#fff6da", "#fff1d6"]];
    const n = Math.round(w / 21);
    for (let row = 0; row < 2; row++) for (let i = 0; i < n - row; i++) {
      const [c, k, a, belt] = things[(i * 2 + row * 3) % 5], step = (w - 20) / n;
      p.at(x + 10 + step * (i + 0.5 + row * 0.5), gy - 9 + row * 9 + (i % 2) * 1.500, 0.66, () => wear(p, "boxers", c, { bare: 1, print: k, accent: a, belt, shadow: -2 }), ((i * 37) % 5 - 2) * 0.05);
    }
    p.at(x + 3, fy + fh + 2, 1, () => p.rect(0, 0, w - 6, 9, p.lin(0, 0, 0, 9, "rgba(90,20,50,.5)", "rgba(90,20,50,0)")));
    p.box(x - ex, fy, w + ex * 2, fh, 3, p.lin(0, fy, 0, fy + fh, "#ffd0ca", "#f7939c", "#df6c7e"), () => { p.grain(x - ex, fy, w + ex * 2, fh, pink, 85); p.rect(x - ex, fy, w + 20, 2.200, "rgba(255,255,255,.8)"); }, "#7c2b40", 1.8);
    p.box(x - ex + 4, fy + 4, w + ex * 2 - 8, fh - 8, 2, null, null, "rgba(255,246,236,.75)", 1);
    [0.2, 0.8].forEach((k) => { const q = x + w * k; p.oval(q, fy + fh / 2 + 0.500, 3.4, 3.4, p.rad(q - 1, fy + fh / 2 - 1, 5, "#fff3c0", "#eebb50", "#96601f"), null, "#6d3a1c", 1.1); });
    // one pair over the edge
    p.at(x + w * 0.5, fy - 9, 0.68, () => wear(p, "boxers", "#ffffff", { bare: 1, print: "hearts", accent: "#e8504c", belt: "#e8504c", shadow: -3 }), 0.04);
    // on top, set back
    const [tx, ty] = back(v, (1 + f) / 2, x + w * 0.22, t);
    if (o.flowers) p.at(tx - 9, ty + 1, 0.5, () => pot(p, "pink", 8));
    p.at(x + w * 0.76, ty + (v.wide ? 2 : 8), 0.8, () => { p.line("M0 0L0 -12", "#8a5a34", 2); p.box(-13, -24, 26, 14, 2, "#fffaf0", null, "#7c2b40", 1.4); p.at(0, -16.2, 0.22, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#d45a62"))); });
  }

  const SOCKS = [["#ee5566", "#fff0dc"], ["#3f8fd0", "#f7d25c"], ["#f7bd3b", "#e0483f"], ["#5cb894", "#fff3da"], ["#a98be0", "#fff3da"], ["#fff3da", "#3f8fd0"], ["#f58d58", "#fff3da"]];
  function sockBall(p, x, y, r, i) {
    const [a, b] = SOCKS[i % 7];
    p.oval(x, y, r, r * 0.9, p.rad(x - r * 0.35, y - r * 0.4, r * 1.7, light(a, 0.42), a, dark(a, 0.3)), () => {
      [-0.55, 0.02, 0.6].forEach((k) => p.line(`M${x - r} ${y + r * (k + 0.2)}C${x - r * 0.3} ${y + r * (k - 0.3)} ${x + r * 0.4} ${y + r * (k - 0.25)} ${x + r} ${y + r * (k + 0.2)}`, b, r * 0.24));
      p.shade(x - r, y, r * 2, r, "b", dark(a, 0.7), 0.35);
    }, dark(a, 0.62), 1.3);
    p.shape(`M${x + r * 0.05} ${y - r * 0.5}C${x + r * 0.7} ${y - r * 0.6} ${x + r * 0.8} ${y + r * 0.2} ${x + r * 0.2} ${y + r * 0.3}C${x + r * 0.45} ${y - r * 0.05} ${x + r * 0.3} ${y - r * 0.3} ${x + r * 0.05} ${y - r * 0.5}Z`, light(a, 0.4), null, dark(a, 0.55), 0.9);
  }
  // Market crate, open at the top and heaped with rolled socks; a few hang over the rim.
  function bin(p, v, o) {
    const { x, y, w, h } = o, d = 32, f = shrink(v, y, d), t = y - h, r = rng(8);
    solid(p, v, x, y, w, h, d, "#5a2c14", "#a4682f", 91);
    const a = back(v, f, x, t), b = back(v, f, x + w, t);
    p.wood(a[0], a[1] - 3, b[0] - a[0], 5, 1, "#c08038", 92);
    p.shade(x, a[1], w, t - a[1], "t", "#280e06", 0.5);
    const rows = [[a[1] + 2, 0.86, 9], [(a[1] + t) / 2, 0.93, 0], [t + 1, 0.98, 4]];
    rows.forEach(([yy, k, off], j) => {
      const n = Math.floor((w * k - 8) / 14.5), W = w * k - 20, cx = (j === 0 ? (a[0] + b[0]) / 2 : x + w / 2);
      for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5; sockBall(p, cx - W / 2 + W * u, yy - Math.sin(u * Math.PI) * (13 - j * 3) - r() * 2, 8.6 + r(), i * 3 + j * 2 + off); }
    });
    p.at(x + w * 0.2, t - 27, 0.86, () => sock(p, "#3f8fd0", "#f7d25c", "stripe"), -0.28);
    p.at(x + w * 0.7, t - 30, 0.86, () => sock(p, "#ee5566", "#fff0dc", "dots"), 0.2);
    // slatted front
    const sh = h / 3;
    p.box(x, t, w, h, 1.5, "#4a2712", null, "#4a2413", 1.8);
    for (let i = 0; i < 3; i++) p.wood(x + 1, t + i * sh + 0.7, w - 2, sh - 1.5, 1, ["#eab868", "#dca04e", "#e3ac5a"][i], 93 + i);
    p.shade(x, y - h * 0.55, w, h * 0.55, "b", "#5a2410", 0.34);
    [x, x + w - 9].forEach((q, i) => { p.wood(q, t - 2, 9, h + 2, 1, "#c98a42", 96 + i, true); for (let k = 0; k < 3; k++) p.oval(q + 4.500, t + (k + 0.5) * sh, 1.2, 1.2, "#5d4636", null, 0); });
    p.line(`M${x + 1} ${t - 0.800}L${x + w - 1} ${t - 0.800}`, "rgba(255,246,210,.85)", 1.3);
    [[x + 8, "#a98be0", "#fff3da", "stripe"], [x + w - 17, "#5cb894", "#fff3da", "dots"]].forEach(([q, c, e, k]) => p.at(q, t - 3, 0.72, () => { p.fill("M-5 2L9 3L20 34L4 36Z", "rgba(60,20,20,.3)"); sock(p, c, e, k); }));
    p.at(x + w * 0.46, a[1] - (v.wide ? 12 : 5), 0.8, () => { p.line("M0 8L0 -12", "#8a5a34", 2.2); p.box(-13, -25, 26, 15, 2, "#fffaf0", null, "#8a4a20", 1.4); p.at(0, -16.4, 0.22, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#d45a62"))); }, -0.05);
  }

  // Shop counter with a thick top, and the till standing back on it.
  function counter(p, v, o) {
    const { x, y, w, h } = o, d = 30, f = shrink(v, y, d), t = y - h;
    p.wood(x + 4, t + 8, w - 8, h - 8, 1.5, "#d08a48", 31, true);
    p.clip(A.rr(x + 4, t + 8, w - 8, h - 8, 0), () => {
      p.shade(x, t + 8, w, 13, "t", "#3c1408", 0.7);
      p.rect(x, y - 26, w, 26, p.lin(0, y - 26, 0, y, "rgba(255,170,70,0)", "rgba(255,176,84,.55)"));
    });
    const n = Math.max(1, Math.round(w / 100)), pw = (w - 14) / n;
    for (let i = 0; i < n; i++) {
      const q = x + 7 + i * pw + 4, W = pw - 8;
      p.box(q, t + 17, W, h - 31, 3, p.lin(0, t, 0, y, "#58b8ac", TEAL, "#328480"), () => {
        p.grain(q, t, W, h, TEAL, 12 + i);
        p.shade(q, t + 17, W, 6, "t", "#0c2a2c", 0.6);
        p.box(q + 4, t + 21, W - 8, h - 39, 2, null, null, "rgba(255,241,214,.8)", 1.1);
      }, "#4a2413", 1.6);
      if (i === (n >> 1)) p.at(q + W / 2, t + 17 + (h - 31) / 2 - 2, 0.62, () => p.at(-72, -24, 1, () => { p.shape(LOGO.heart, p.lin(0, 12, 0, 36, "#ff8a7a", "#dc4440"), null, "#4a2413", 2); p.line("M64 18C65 15.500 67 14.500 68.500 16", "#ffe2d8", 1.8); }));
    }
    p.wood(x + 1, y - 8, w - 2, 8, 1.5, "#96582e", 32);
    lid(p, v, x - 5, y, w + 10, h, f, "#eab564", 33);
    p.wood(x - 6, t, w + 12, 10, 2.5, "#d6954a", 34);
    p.line(`M${x - 4} ${t + 1.200}L${x + w + 4} ${t + 1.200}`, "rgba(255,250,224,.95)", 1.5);
    const Y = back(v, (1 + f) / 2, x, t)[1] + 3, s = o.s || 1;
    const on = (q, k, fn) => { p.fill(`M${q} ${Y}L${q + 30 * k} ${Y}L${q + 40 * k} ${Y - 3}L${q + 6 * k} ${Y - 4}Z`, "rgba(96,40,14,.35)"); p.at(q, Y, k, fn); };
    on(x + 2, 0.94 * s, () => till(p));
    on(x + 72 * s, 0.94 * s, () => p.at(3, 0, 1, () => tipJar(p)));
    if (w > 130) { on(x + 92 * s, 1, () => pot3(p)); on(x + w - 52, 1, () => bags(p)); }
  }
  const pot3 = (p) => p.at(0, 0, 0.56, () => pot(p, "pink", 12));
  // Paper bags ready for customers.
  function bags(p) {
    [[20, "#5fb9d6", 0.94], [0, "#f58d58", 1]].forEach(([x, c, k]) => p.at(x, 0, k, () => {
      p.line("M7 -30C7 -40 17 -40 17 -30", dark(c, 0.5), 1.7);
      p.shape("M24 -30L29 -33L29 -3L24 0Z", dark(c, 0.25), null, dark(c, 0.6), 1.2);
      p.box(0, -30, 24, 30, 1, p.lin(0, -30, 24, 0, light(c, 0.35), c, dark(c, 0.1)), () => p.rect(0, -30, 24, 3, "rgba(255,255,255,.4)"), dark(c, 0.6), 1.4);
      p.at(12, -13, 0.42, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#fff6e6")));
    }));
  }

  // A solid crate: planked front, corner posts, nails, shaded inside edge. w x h.
  function crate(p, w, h, word, fill) {
    p.rect(2, -h - 5, w - 4, 8, "#3f2010");
    if (fill) fill(p);
    p.box(0, -h, w, h, 1, "#4a2712", null, "#4a2413", 1.8);
    const n = 3, sh = (h - 2) / n;
    for (let i = 0; i < n; i++) p.wood(1, -h + i * sh + 0.8, w - 2, sh - 1.4, 0.8, [HONEY, "#cf9148", "#d79b50"][i], Math.round(w + h * i));
    p.shade(0, -h * 0.5, w, h * 0.5, "b", "#38170f", 0.3);
    [0, w - 9].forEach((x, i) => {
      p.wood(x, -h - 1, 9, h + 1, 0.8, "#bd7b3c", 90 + i, true);
      for (let k = 0; k < n; k++) [2.6, 6.4].forEach((dx) => p.oval(x + dx, -h + (k + 0.5) * sh, 0.9, 0.9, "#4b3a30", null, 0));
    });
    if (word) p.letters(word, w / 2, -h * 0.5 + 3.6, 7.6, "rgba(110,32,24,.86)", 1.7);
  }
  // A-frame menu, 62 wide, 80 tall.
  function chalkboard(p) {
    p.ground(31, 1, 40, 6, 0.48);
    p.line("M5 0L11 -78M57 0L51 -78", "#4a2413", 6.4);
    p.line("M5 0L11 -78M57 0L51 -78", OAK, 3.6);
    p.shape("M9 -81L53 -81L57.500 -11L4.500 -11Z", "#a8683a", () => p.grain(0, -82, 62, 74, "#a8683a", 6), "#4a2413", 1.9);
    p.shape("M13.500 -76.500L48.500 -76.500L52.500 -15.500L9.500 -15.500Z", "#2f4a46", () => p.specks(8, -78, 46, 64, 70, ["rgba(255,255,255,.08)"], 2.4, 3), "#4a2413", 1.2);
    p.letters("TODAY", 31, -64, 7.4, "#ffe08a", 1.4);
    p.line("M17 -60.500L45 -60.500", "rgba(255,255,255,.6)", 0.9);
    [["SOCKS", -50], ["SHIRTS", -40.5], ["JEANS", -31]].forEach(([a, y]) => {
      p.letters(a, 31, y, 5, "#f4f7f2", 1.3);
    });
    p.at(31, -22, 0.3, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#f08a8a")));
  }

  const BLOOM = {
    red: ["#e4504c", "#ffc8a8"], sun: ["#f6bd34", "#7a4720"], lav: ["#9a7fd0", "#d9c8f4"], pink: ["#f08aa8", "#ffe6b0"],
  };
  // Potted flowers. kind picks the bloom; about 62 tall.
  function pot(p, kind, seed) {
    const r = rng(seed || 5), [col, eye] = BLOOM[kind];
    p.ground(17, 1, 23, 6, 0.48);
    for (let i = 0; i < 26; i++) {
      const a = -Math.PI * (0.06 + 0.88 * r()), d = 10 + r() * 15, x = 17 + Math.cos(a) * d * 0.95, y = -31 + Math.sin(a) * d * 0.8;
      const c = ["#5b9a4a", "#74b45a", "#4a8440", "#8cc86a"][Math.floor(r() * 4)];
      p.at(x, y, 0.8 + r() * 0.5, () => p.shape("M0 6C-6 2 -6 -5 0 -9C6 -5 6 2 0 6Z", c, () => p.line("M0 6L0 -7", "rgba(30,70,30,.5)", 0.8), "rgba(36,72,34,.75)", 0.9), a + Math.PI / 2);
    }
    const n = kind === "sun" ? 4 : 10;
    for (let i = 0; i < n; i++) {
      const x = 17 + (i / (n - 1) - 0.5) * 38 + (r() - 0.5) * 5, y = -41 - Math.sin((i / (n - 1)) * Math.PI) * 13 + (r() - 0.5) * 10;
      if (kind === "lav") { p.line(`M${x} ${y + 14}L${x} ${y - 5}`, "#5b8a4a", 1.2); for (let k = 0; k < 5; k++) p.oval(x + (k % 2 ? 1.6 : -1.6), y - 6 + k * 3, 2.3, 1.9, k % 2 ? col : eye, null, "rgba(70,50,120,.6)", 0.6); }
      else {
        const s = kind === "sun" ? 7.4 : 4.3, m = kind === "sun" ? 11 : 5;
        if (kind === "sun") p.line(`M${x} ${y}L${17 + (x - 17) * 0.4} -26`, "#5b8a4a", 1.8);
        for (let k = 0; k < m; k++) { const a = (k / m) * TAU + i; p.at(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, [s * 0.52, s * 0.3], () => { p.c.fillStyle = col; p.c.beginPath(); p.c.arc(0, 0, 1, 0, TAU); p.c.fill(); p.c.lineWidth = 0.16; p.c.strokeStyle = alpha(dark(col, 0.55), 0.8); p.c.stroke(); }, a); }
        p.oval(x, y, s * 0.36, s * 0.36, eye, null, alpha(dark(col, 0.6), 0.7), 0.7);
      }
    }
    p.shape("M2 -26L32 -26L28 0L6 0Z", p.lin(2, 0, 32, 0, "#e08a5a", "#cf6f42", "#a8502e"), () => { p.line("M7 -24L9 -3", "rgba(255,214,180,.7)", 2.2); p.shade(0, -9, 34, 9, "b", "#4a1c10", 0.3); p.specks(0, -26, 34, 26, 14, ["rgba(255,226,200,.4)"], 1, 2); }, "#6d2f18", 1.7);
    p.box(-1, -31, 36, 8, 2, p.lin(0, -31, 0, -23, "#ec9c6c", "#c9683f"), null, "#6d2f18", 1.7);
  }
  // Delivery bicycle, 132 wide, 84 tall.
  function bike(p) {
    const wheel = (x) => {
      p.ground(x, 1, 26, 4.6, 0.42);
      p.oval(x, -27, 26, 26, null, null, "#2f2a30", 4.4);
      p.oval(x, -27, 23, 23, null, null, "#cfd6dc", 1.6);
      let d = "";
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; d += `M${x} -27L${x + Math.cos(a) * 22} ${-27 + Math.sin(a) * 22}`; }
      p.line(d, "rgba(230,236,240,.85)", 0.7);
      p.oval(x, -27, 3, 3, "#e9b85a", null, "#4a3a2a", 1.1);
    };
    wheel(27); wheel(105);
    const frame = "M27 -27L48 -60L88 -62L62 -26ZM48 -60L62 -26M27 -27L62 -26M88 -62L105 -27M46 -66L48 -60M86 -74L88 -62";
    p.line(frame, "#16413f", 6); p.line(frame, "#3f9a94", 3.8); p.at(-0.6, -1, 1, () => p.line(frame, "rgba(214,255,240,.6)", 1));
    p.shape("M34 -70C40 -72 52 -71 58 -68C54 -65 46 -64 42 -63C38 -63 34 -66 34 -70Z", "#8a5230", null, "#3d1d10", 1.6);
    p.line("M86 -74C90 -80 98 -80 100 -76M86 -74L80 -75", "#2f2a30", 3.2);
    p.oval(62, -26, 7, 7, "#d9dde2", null, "#4a3a2a", 1.5); p.line("M62 -26L68 -15M64 -14L72 -15", "#4a3a2a", 2.4);
    p.at(92, -70, 0.86, () => {
      [[10, -24, "red"], [22, -28, "sun"], [33, -24, "pink"]].forEach(([x, y, k]) => { const [c, e] = BLOOM[k]; p.line(`M${x} ${y}L${x} -8`, "#5b8a4a", 1.6); for (let q = 0; q < 6; q++) p.oval(x + Math.cos(q * 1.05) * 4, y + Math.sin(q * 1.05) * 4, 3, 3, c, null, dark(c, 0.5), 0.7); p.oval(x, y, 2.2, 2.2, e, null, 0); });
      p.shape("M2 -18C10 -24 20 -20 24 -23C32 -26 40 -20 42 -18L40 -12L4 -12Z", "#fff1d6", null, "#8a5a34", 1.3);
      p.shape("M0 -16L44 -16L39 10L5 10Z", "#d6a35e", () => { for (let y = -16, j = 0; y < 11; y += 4.8, j++) for (let x = -3 + (j % 2) * 4; x < 46; x += 8) p.box(x, y, 7.2, 4.1, 1.6, j % 2 ? "#c98f4a" : "#e2b472", null, "rgba(110,64,26,.55)", 0.7); p.shade(0, -4, 46, 15, "b", "#4a2110", 0.36); }, "#6d4220", 1.7);
    });
  }
  // Low basket of folded scarves, about 46 wide. Sits on the side floor of a wide stall.
  function basket(p) {
    p.ground(23, 1, 30, 5.5, 0.46);
    p.shape("M3 -10L43 -10L39 0L7 0Z", p.lin(0, -10, 0, 0, "#e0a656", "#c9843e", "#a86830"), () => {
      for (let y = -8; y < -1; y += 2.6) p.line(`M6 ${y}L40 ${y}`, "rgba(90,40,16,.32)", 0.8);
      p.shade(4, -10, 40, 10, "b", "#4a2110", 0.28);
    }, "#6d3a18", 1.5);
    p.oval(23, -12, 20, 6.2, p.lin(0, -18, 0, -6, "#f0c878", "#d9a04e"), null, "#6d3a18", 1.3);
    p.box(9, -24, 28, 11, 2, p.lin(0, -24, 0, -13, "#ffb0b4", "#f28c96"), null, "#7c2b40", 1.1);
    p.box(12, -31, 22, 9, 2, p.lin(0, -31, 0, -22, "#9fd0f0", "#6fb4e4"), null, "#2a4a78", 1.1);
    p.line("M14 -27L32 -27", "rgba(255,255,255,.45)", 0.8);
  }
  // Wall basket of flowers, hung from a short cord. About 36 wide.
  function hangBasket(p) {
    p.line("M0 -28L0 -8", "#8a5a34", 1.3);
    p.oval(0, -30, 2.2, 2.2, "#e9b85a", null, "#5a3416", 1);
    p.shape("M-16 -8C-14 6 14 6 16 -8L12 -2L-12 -2Z", "#c9843e", () => p.line("M-12 -4L12 -4", "rgba(90,40,16,.35)", 0.8), "#6d3a18", 1.3);
    p.at(-8, -10, 0.42, () => bloom(p, 7, "pink"));
    p.at(7, -12, 0.4, () => bloom(p, 7, "sun"));
    p.at(0, -8, 0.36, () => bloom(p, 6, "lav"));
  }

  // Bolts of cloth standing in a crate, about 74 wide.
  function bolts(p) {
    [[8, 58, "#e8504c", "dots"], [23, 68, "#f7bd3b", "stripe"], [38, 54, "#4aa79f", "check"], [52, 64, "#f58fae", "dots"], [65, 50, "#3f8fd0", "stripe"]].forEach(([x, h, c, k]) => {
      p.box(x - 8, -h, 16, h, 1, p.lin(x - 8, 0, x + 8, 0, light(c, 0.3), c, dark(c, 0.3)), () => {
        if (k === "dots") p.dots(x - 9, -h, 18, h, 7, 1.3, CREAM); else if (k === "stripe") p.stripes(x - 8, -h, 16, h, 8, 2.6, CREAM); else p.stripes(x - 8, -h, 16, h, 5, 1.2, CREAM, true);
        p.shade(x, -h, 8, h, "r", dark(c, 0.7), 0.45);
      }, dark(c, 0.62), 1.5);
      p.oval(x, -h, 8, 4, light(c, 0.35), () => { p.oval(x, -h, 5, 2.4, null, null, dark(c, 0.3), 0.9); p.oval(x, -h, 2, 1, "#7a4a2a", null, 0); }, dark(c, 0.62), 1.3);
    });
    crate(p, 74, 34, "FABRIC");
  }
  // Wall shelf with hat boxes and a trailing plant.
  function ledge(p, w) {
    p.fill(`M6 6L${w + 10} 6L${w + 16} 22L14 22Z`, "rgba(8,30,44,.3)");
    p.at(8, 0, 1, () => { [["#f58fae", 28, 17], ["#f7bd3b", 23, 13]].reduce((y, [c, bw, h]) => { p.box((28 - bw) / 2, y - h, bw, h, 2, p.lin(0, 0, bw, 0, light(c, 0.35), c, dark(c, 0.16)), () => p.stripes(0, y - h, 40, h, 6, 2, "rgba(255,255,255,.4)", true), dark(c, 0.6), 1.4); p.box((28 - bw) / 2 - 1.5, y - h - 3, bw + 3, 6, 2, light(c, 0.3), null, dark(c, 0.6), 1.3); return y - h - 3; }, 0); });
    p.at(w * 0.56, 0, 1, () => hat(p));
    p.at(w - 34, 0, 0.62, () => pot(p, "lav", 9));
    [12, w - 12].forEach((x) => p.shape(`M${x - 2} 5L${x + 2} 5L${x + 2} 20C${x - 1} 18 ${x - 2} 12 ${x - 2} 5Z`, "#b0703a", null, "#5a2c14", 1.2));
    p.shape(poly([0, 0], [5, -5], [w - 5, -5], [w, 0]), "#f0bd74", null, "#5a2c14", 1.2);
    p.wood(-1, 0, w + 2, 6, 1.5, HONEY, 19);
  }

  A.rooms[2] = {
    ink: "#4a2a1c", h: 410, minW: 334,
    layout(W, H, bleed) {
      const wide = W >= 700, phone = W < 480, tall = !wide && H > 490, x = Math.max(0, H - 427);
      const v = { W, H, wide, phone, tall, cx: W / 2, bleed: bleed || { t: 0, b: 0, l: 0, r: 0 } };
      const eave = v.eave = wide ? 14 : 16 + Math.min(20, x * 0.14);
      const s = wide ? 0.66 : Math.min(0.56, (W - 34) / 540 * (tall ? 1 : 0.84));
      v.sign = { x: W / 2, y: eave + 10 + 66 * s, s };
      v.signBox = { x: W / 2 - 262 * s, y: v.sign.y - 66 * s, w: 524 * s, h: 234 * s };
      const sb = v.signB = v.sign.y + 170 * s;
      const F = v.F = wide ? H - 156 : Math.round(Math.max(sb + 122, H * 0.565));
      v.vy = F - 150;
      const o = v.o = {};
      if (wide) {
        v.wallR = W - 138;
        const base = F + 22, front = Math.min(H - 42, F + 108);
        o.rail = { x: 20, y: base, w: 170, h: 134 };
        o.cabinet = { x: v.wallR - 138, y: base, w: 130, h: 138, rows: 3, top: [["hat", 0.28], ["cap", 0.7]] };
        o.counter = { x: W / 2 - 110, y: F + 30, w: 224, h: 62, s: 0.84 };
        v.sign.x = (o.rail.x + o.rail.w + o.cabinet.x) / 2;
        v.signBox.x = v.sign.x - 262 * s;
        o.chest = { x: 118, y: front, w: 112, h: 76, flowers: true };
        o.bin = { x: W - 362, y: front, w: 116, h: 46 };
      } else {
        const base = F + 20, grow = Math.min(44, base - sb - 8 - 128), front = base + Math.min(146, 99 + x * 0.3), sw = Math.min(150, (W - 116) / 2);
        o.rail = { x: 7, y: base, w: sw, h: 124 + grow * 0.7 };
        o.cabinet = { x: W - sw - 7, y: base, w: sw, h: 124 + grow * 0.8, rows: tall ? 3 : 2, top: tall ? [["hat", 0.34]] : [] };
        o.counter = { x: W / 2 - 44, y: F + 28, w: 88, h: 60, s: 0.9 };
        o.chest = { x: 11, y: front, w: 102, h: 74, flowers: tall };
        o.bin = { x: W - 114, y: front, w: 104, h: 46 };
        v.hole = { x: W / 2 - 50, y: sb + 10, w: 100, h: F - sb - 40 };
      }
      const box = (q, up, by) => ({ x: q.x - 4, y: q.y - q.h - up, w: q.w + 8, h: q.h + up, bx: q.x + q.w / 2, by: q.y - by });
      v.store = { shirts: box(o.rail, 10, 17), jeans: box(o.cabinet, 6, 17), underwear: box(o.chest, 14, 21), socks: box(o.bin, 34, 21) };
      const fy = o.chest.y;
      // Low enough that the counters never hide the cat; the right end of the lane stops short of the sock bin.
      v.lane = { x0: wide ? 70 : 44, x1: o.bin.x - (wide ? 6 : 8), y0: fy + (wide ? 20 : 35), y1: H - 5 };
      v.home = { x: W * (wide ? 0.47 : 0.5), y: Math.min(H - 10, fy + (wide ? 22 : 36)) };
      // Open floor in the aisle between the underwear chest and the sock bin.
      // The sprite sits off the foot, and a visitor walking in from the door faces left,
      // so the spot stays inside that gap and clear of both counters.
      const aisle = (o.chest.x + o.chest.w + o.bin.x) / 2;
      v.film = {
        x: Math.min(v.lane.x1 - 18, Math.max(v.lane.x0 + 28, aisle + (wide ? 70 : 4))),
        y: Math.min(v.lane.y1 - 2, Math.max(v.lane.y0 + 2, v.home.y + (wide ? 8 : 3))),
      };
      v.door = { x: W + 40, y: v.lane.y0 + 3 };
      v.garland = garland(v);
      return v;
    },
    paint(p, v) {
      const { o, F, wide } = v, e = edges(v);
      wall(p, v);
      paving(p, v);
      p.rect(e.x0, F, (v.wallR || e.x1) - e.x0, 16, p.lin(0, F, 0, F + 16, "rgba(60,24,50,.5)", "rgba(60,24,50,0)"));
      const rx = wide ? 92 : v.tall ? 74 : 54, mx = wide ? v.cx - 24 : v.cx;
      mat(p, mx, v.home.y - 6, rx, rx * 0.27);
      sunFloor(p, v);
      [["rail", 24], ["cabinet", 27], ["counter", 30], ["chest", 28], ["bin", 32]].forEach(([k, d]) => shadow(p, v, o[k].x, o[k].y, o[k].w, d, 0.62));
      p.at(o.counter.x + o.counter.w / 2, o.counter.y + 6, [1, 0.2], () => p.glow(0, 0, o.counter.w * 0.6, "#ff9f45", 0.5));
      if (wide) p.at(38, 122, 1, () => ledge(p, 136));
      if (wide && v.W >= 840) {
        p.at(16, 188, 0.92, () => hangBasket(p));
        p.at(v.wallR - 28, 196, 0.86, () => hangBasket(p));
      }
      awning(p, v);
      hangSign(p, v);
      A.vignette(p, v.W, v.H, "#3a1440", 0.2);
      valance(p, v);
      A.paper(p.c, p.c.canvas.width, p.c.canvas.height);
    },
    props(v) {
      const { o, F, W } = v, list = [];
      const add = (q, draw, up, side) => list.push({ y: q.y, x: q.x - (side || 14), y0: q.y - q.h - up, w: q.w + (side || 14) * 2, h: q.h + up + 8, draw });
      add(o.rail, (p) => rail(p, v, o.rail), 20, 24);
      add(o.cabinet, (p) => cabinet(p, v, o.cabinet), 30, 24);
      add(o.counter, (p) => counter(p, v, o.counter), 64);
      add(o.chest, (p) => chest(p, v, o.chest), 46);
      add(o.bin, (p) => bin(p, v, o.bin), 50);
      if (v.wide) {
        const put = (x, y, w, h, s, fn) => add({ x, y, w: w * s, h: h * s }, (p) => p.at(x, y, s, () => fn(p)), 10);
        put(W - 144, F + 42, 134, 86, 1, bike);
        put(o.counter.x - 66, F + 40, 62, 82, 0.95, chalkboard);
        put(o.counter.x + o.counter.w - 8, F + 40, 36, 66, 0.86, (p) => pot(p, "sun", 4));
        if (W >= 840) {
          put(28, o.chest.y - 6, 48, 36, 0.92, basket);
          put(o.bin.x + o.bin.w + 8, o.bin.y - 2, 40, 58, 0.78, (p) => pot(p, "lav", 3));
        }
      }
      return list;
    },
    front(p, v) {
      const { W, H, wide } = v, e = edges(v);
      if (wide) {
        p.at(-16, H + 40, 1.7, () => pot(p, "red", 5));
        p.at(44, H + 52, 1.5, () => pot(p, "lav", 9));
        p.at(W - 112, H + 56, 1.5, () => bolts(p));
      } else {
        const k = v.tall ? 1.25 : 1;
        p.at(-12, H + 58, 1.3 * k, () => pot(p, "red", 5));
        if (v.tall) p.at(28, H + 66, 1.2, () => pot(p, "lav", 9));
        p.at(W - 60 * k, H + 54, 1.16 * k, () => bolts(p));
      }
      p.rect(e.x0, H - 10, e.x1 - e.x0, e.y1 - H + 10, p.lin(0, H - 10, 0, e.y1, "rgba(58,20,64,0)", "rgba(58,20,64,.42)"));
    },
    live(p, v, t, still) {
      const g = v.garland;
      p.line(g.d, "#fbeccb", 1.5);
      g.flags.forEach(([x, y, a], i) => {
        const sway = still ? 0 : Math.sin(t * 1.5 + i * 0.62) * 0.13 + Math.sin(t * 2.7 + i) * 0.04, col = FLAGS[i % 5];
        p.at(x, y, 1, () => {
          p.fill(FLAG_CAST, "rgba(8,30,44,.26)");
          p.fill(FLAG, col);
          p.fill(FLAG_SHADE, "rgba(90,24,30,.18)");
          p.line(FLAG_HEM, "rgba(255,255,255,.7)", 1.1);
          p.line(FLAG, dark(col, 0.5), 1.1);
        }, a + sway);
      });
      if (still) return;
      [[v.wide ? v.o.chest.x + 20 : 40, v.o.chest.y - 100, "#ffb84a"], [v.W - (v.wide ? 90 : 60), v.F + 40, "#f7a0c0"]].forEach(([x, y, col], i) => {
        const bx = x + Math.sin(t * 0.7 + i * 2) * 20 + Math.sin(t * 1.9 + i) * 6, by = y + Math.cos(t * 0.9 + i * 3) * 13, w = Math.abs(Math.sin(t * 9 + i)) * 0.8 + 0.2;
        p.at(bx, by, 1, () => {
          p.at(0, 0, [w, 1], () => [[-3.2, -1.6, 3, 3.4], [3.2, -1.6, 3, 3.4], [-2.4, 2.4, 2, 2.2], [2.4, 2.4, 2, 2.2]].forEach((q) => p.oval(...q, col, null, "#5a3020", 0.8)));
          p.line("M0 -4L0 4", "#4a2a1c", 1.3);
        }, Math.sin(t * 0.8 + i) * 0.4);
      });
    },
    over(p, v, t, still) {
      const c = p.c, e = edges(v), n = v.wide ? 5 : 3;
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < n; i++) {
        const x = v.W * (i / n) - 20, a = 0.09 + (still ? 0 : Math.sin(t * 0.4 + i * 1.7) * 0.025), w = 24 + (i % 2) * 18;
        p.fill(poly([x, v.eave], [x + w, v.eave], [x + w * 2 + 110, e.y1], [x + 76, e.y1]), p.lin(0, v.eave, 0, v.H, alpha("#ffe9a0", a), alpha("#ffe9a0", 0)));
      }
      c.globalCompositeOperation = "source-over";
      if (!still) A.motes(p, t, v.W * 0.04, v.eave + 40, v.W * 0.8, v.H - 80, v.phone ? 12 : 24, "#fff4c8");
    },
  };

  // Strings of flags under the eave, sagging between hooks.
  function garland(v) {
    const n = v.phone ? 3 : v.wide ? 6 : 4, w = (v.W + 8) / n, y = v.eave + 4, flags = [];
    let d = `M-4 ${y}`;
    for (let i = 0; i < n; i++) {
      const a = -4 + i * w, b = a + w, sag = 15, m = Math.max(4, Math.round(w / 20));
      d += `Q${(a + b) / 2} ${y + sag} ${b} ${y}`;
      for (let q = 0; q < m; q++) { const u = (q + 0.5) / m; flags.push([a + w * u, y + 2 * u * (1 - u) * sag, (0.5 - u) * 0.3]); }
    }
    return { d, flags };
  }
})(window.LIUUArt);
