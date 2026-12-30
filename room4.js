// Level 4: a shopping-mall store. Glass storefront, corridor view, mannequins, shoes and jackets.
// Free-standing pieces are drawn around (0, 0), the middle of where they touch the floor.
(function (A) {
  "use strict";
  const { TAU, rng, mix, alpha, rr, LOGO, wear, hang, shoe, stack, sock } = A;
  const INK = "#1a3a48", TEAL = "#2aa8bc", CHROME = "#3a5a68";
  const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  const dk = (c, t) => mix(c, "#0c2430", t), lt = (c, t) => mix(c, "#f4feff", t);
  const oval = (x, y, rx, ry) => { const d = new Path2D(); d.ellipse(x, y, rx, ry, 0, 0, TAU); return d; };
  const poly = (...pts) => "M" + pts.map((a) => a[0].toFixed(2) + " " + a[1].toFixed(2)).join("L") + "Z";

  function soft(p, d, color, r, w) {
    const c = p.c, m = c.getTransform(), far = 8000;
    c.save();
    c.shadowColor = color;
    c.shadowBlur = r * Math.hypot(m.a, m.b);
    c.shadowOffsetX = far;
    c.setTransform(m.a, m.b, m.c, m.d, m.e - far, m.f);
    c.fillStyle = c.strokeStyle = "#000";
    c.lineWidth = w || 1;
    if (w) c.stroke(p.path(d)); else c.fill(p.path(d));
    c.restore();
  }
  function lit(p, fn, mode) {
    p.c.save();
    p.c.globalCompositeOperation = mode || "lighter";
    fn();
    p.c.restore();
  }
  function layer(w, h) {
    const o = document.createElement("canvas");
    o.width = Math.max(1, Math.round(w)); o.height = Math.max(1, Math.round(h));
    return o;
  }
  const chromeX = (p, a, b) => p.lin(a, 0, b, 0, "#4a6472", [0.16, "#d5e6ee"], [0.36, "#ffffff"], [0.52, "#9eb4c0"], [0.78, "#e8f4f8"], [1, "#3e5664"]);
  const chromeY = (p, a, b) => p.lin(0, a, 0, b, "#f4fbff", [0.28, "#c5d8e2"], [0.62, "#7f97a6"], [0.86, "#d7e8ef"], [1, "#4e6674"]);
  const eye = (v, x, y, s) => ({ x: Math.max(-165, Math.min(165, v.vp.x - x)) / (s || 1), y: (v.vp.y - y) / (s || 1) });
  const push = (q, x, y, t) => [x + (q.x - x) * t, y + (q.y - y) * t];
  function block(p, q, x0, y0, x1, y1, t, c, inner, r) {
    const a = push(q, x0, y0, t), b = push(q, x1, y0, t), e = push(q, x1, y1, t), f = push(q, x0, y1, t);
    if (q.x > x1) p.shape(poly([x1, y0], b, e, [x1, y1]), p.lin(x1, 0, b[0], 0, c.side, dk(c.side, 0.35)), null, c.ink, 1.2);
    if (q.x < x0) p.shape(poly([x0, y0], a, f, [x0, y1]), p.lin(x0, 0, a[0], 0, c.side, dk(c.side, 0.35)), null, c.ink, 1.2);
    if (y0 > q.y) p.shape(poly([x0, y0], [x1, y0], b, a), p.lin(0, a[1], 0, y0, c.top, lt(c.top, 0.35)), null, c.ink, 1.2);
    p.box(x0, y0, x1 - x0, y1 - y0, r || 1, c.front, inner, c.ink, 1.5);
  }
  function shadow(p, x, y, w, d) {
    soft(p, oval(x + w * 0.06, y + d * 0.22, w * 0.58, d), "rgba(4,16,24,.62)", 16);
    soft(p, oval(x, y, w * 0.48, d * 0.5), "rgba(2,10,16,.78)", 5);
  }
  function pole(p, x, y0, y1, w) { p.box(x - w / 2, y0, w, y1 - y0, w / 2, chromeX(p, x - w / 2, x + w / 2), null, CHROME, 0.9); }
  function ball(p, x, y, r) { p.oval(x, y, r, r, p.rad(x - r * 0.35, y - r * 0.4, r * 1.5, "#ffffff", "#d5e6ee", "#7f97a6", "#3e5664"), null, CHROME, 0.8); }
  function trim(p, d, w) {
    p.at(0, w * 0.6, 1, () => soft(p, d, "rgba(16,40,52,.5)", w * 1.4, w));
    p.line(d, "#3a5a68", w + 1.1);
    p.line(d, "#d5e6ee", w);
    p.at(-w * 0.12, -w * 0.16, 1, () => p.line(d, "#ffffff", w * 0.42));
  }

  function mallView(p, x, y0, y1, w, pane) {
    const h = y1 - y0, l = x - w / 2;
    p.clip(rr(l, y0, w, h, 3), () => {
      p.rect(l, y0, w, h, p.lin(0, y0, 0, y1, "#0e3044", [0.2, "#2a5a70"], [0.46, "#8a6844"], [0.7, "#6a4c30"], [1, "#3e2c1c"]));
      p.rect(l, y0, w, h * 0.2, p.lin(0, y0, 0, y0 + h * 0.2, "rgba(255,236,200,.22)", "rgba(255,236,200,0)"));
      for (let i = 0; i < 8; i++) p.line(`M${l + 2 + i * (w / 7.2)} ${y0}L${l + w * 0.14 + i * (w / 8.2)} ${y0 + h * 0.22}`, "rgba(255,236,200,.28)", 1.4);
      lit(p, () => p.glow(l + w * 0.5, y0 + h * 0.12, w * 0.42, "#ffe2a8", 0.18));
      p.rect(l, y0 + h * 0.18, w, 9, p.lin(0, y0 + h * 0.18, 0, y0 + h * 0.18 + 9, "#f4fbff", "#8eacba"));
      p.rect(l, y0 + h * 0.18 + 8, w, 2.6, chromeY(p, y0 + h * 0.25, y0 + h * 0.28));
      for (let i = 0; i < 11; i++) p.rect(l + 5 + i * (w / 11), y0 + h * 0.18, 1.6, 10, "#5a7382");
      const shops = [["#f2a0b4", "#c45a7a"], ["#7ec8d8", "#2a8aa0"], ["#f0c56a", "#c4922e"], ["#8fbf7a", "#3d8a4a"], ["#c9a0e0", "#7a4aa0"]];
      shops.forEach((col, i) => {
        const sx = l + 4 + i * (w / 5.1), sw = w / 5.6, sy = y0 + h * 0.28, sh = h * 0.28;
        p.box(sx, sy, sw, sh, 2, p.lin(sx, sy, sx, sy + sh, lt(col[0], 0.22), col[0]), () => {
          p.rect(sx + 3, sy + 9, sw - 6, sh * 0.52, p.lin(sx, sy, sx + sw, sy + sh, "#f4fbff", "#8eb8c4"));
          p.rect(sx + 5, sy + 13, sw * 0.28, sh * 0.3, col[1]);
          p.oval(sx + sw * 0.62, sy + sh * 0.42, 4.2, 7, lt(col[1], 0.2), null, dk(col[1], 0.4), 0.7);
          p.box(sx + 3, sy + 2, sw - 6, 7, 1, col[1], null, dk(col[0], 0.45), 0.7);
          lit(p, () => p.rect(sx + 4, sy + 10, sw - 8, 5, p.lin(0, sy + 10, 0, sy + 15, "rgba(255,255,255,.55)", "rgba(255,255,255,0)")));
        }, dk(col[0], 0.5), 1.1);
      });
      p.fill(`M${l} ${y1}L${l + w} ${y1}L${l + w * 0.72} ${y0 + h * 0.58}L${l + w * 0.28} ${y0 + h * 0.58}Z`, p.lin(0, y0 + h * 0.58, 0, y1, "#c4a06a", "#6a4c30"));
      for (let i = 0; i < 10; i++) {
        const t = i / 10, y = lerp(y0 + h * 0.58, y1, t), inset = lerp(w * 0.22, 0, t);
        p.line(`M${l + inset} ${y}L${l + w - inset} ${y}`, "rgba(140,110,70,.38)", 1.15);
      }
      p.line(`M${l + w * 0.28} ${y0 + h * 0.58}L${l} ${y1}`, "rgba(140,110,70,.3)", 1.1);
      p.line(`M${l + w * 0.72} ${y0 + h * 0.58}L${l + w} ${y1}`, "rgba(140,110,70,.3)", 1.1);
      if (pane === 1 || pane == null) {
        const x0 = l + w * 0.34, x1 = l + w * 0.66, top = y0 + h * 0.34, bot = y0 + h * 0.86;
        p.shape(poly([x0, bot], [x1, bot], [x1 - w * 0.04, top], [x0 + w * 0.04, top]), p.lin(0, top, 0, bot, "#e8f4f8", "#7f97a6"), null, CHROME, 1.2);
        for (let i = 0; i < 12; i++) {
          const t = i / 12, y = lerp(bot - 2, top + 4, t), inset = lerp(0, w * 0.035, t);
          p.box(x0 + 3 + inset, y - 3.2, x1 - x0 - 6 - inset * 2, 3.4, 0.6, p.lin(0, y - 3, 0, y, "#ffffff", "#9eb4c0"), null, "#5a7382", 0.6);
        }
        p.line(`M${x0 + 1} ${bot}L${x0 + w * 0.05} ${top}`, "#f4fbff", 2.4);
        p.line(`M${x1 - 1} ${bot}L${x1 - w * 0.05} ${top}`, "#f4fbff", 2.4);
        p.line(`M${x0 + 1} ${bot - 8}L${x0 + w * 0.05} ${top + 4}`, "#3a5a68", 1.1);
        p.line(`M${x1 - 1} ${bot - 8}L${x1 - w * 0.05} ${top + 4}`, "#3a5a68", 1.1);
        p.box(x0 + w * 0.02, top - 6, x1 - x0 - w * 0.04, 8, 1.5, chromeY(p, top - 6, top + 2), null, CHROME, 0.8);
        p.oval((x0 + x1) / 2, bot - 6, 5, 2.2, "rgba(40,70,86,.28)", null, 0);
      }
      [[0.14, 0.82], [0.84, 0.84]].forEach(([u, vv]) => {
        const px = l + w * u, py = y0 + h * vv;
        p.box(px - 8, py - 11, 16, 11, 2, p.lin(0, py - 11, 0, py, "#e0a05a", "#b06a30"), null, "#6a3c18", 1);
        p.oval(px, py - 18, 10, 9, "#3f9a58", null, "#1f6a38", 1);
        p.oval(px - 5, py - 21, 6, 6, "#62c474", null, 0);
        p.oval(px + 5, py - 20, 5, 5, "#4caf6a", null, 0);
      });
      [[0.22, 0.74, "#3d6a88"], [0.78, 0.76, "#c45a6a"]].forEach(([u, vv, col]) => {
        const px = l + w * u, py = y0 + h * vv;
        p.oval(px, py - 16, 3.4, 3.4, "#f0d2c0", null, 0);
        p.box(px - 3.2, py - 13, 6.4, 11, 1.4, col, null, 0);
      });
      p.rect(l, y0, w, h, p.lin(l, y0, l + w, y1, "rgba(255,255,255,.08)", [0.32, "rgba(255,255,255,0)"], [0.34, "rgba(255,255,255,.05)"], [0.48, "rgba(255,255,255,0)"], [1, "rgba(8,24,34,.42)"]));
      p.rect(l, y0, w, h, p.lin(0, y0, 0, y1, "rgba(8,24,34,.34)", "rgba(8,24,34,.52)"));
      p.rect(l, y0, 7, h, p.lin(l, 0, l + 7, 0, "rgba(4,14,22,.55)", "rgba(4,14,22,0)"));
      p.rect(l + w - 7, y0, 7, h, p.lin(l + w - 7, 0, l + w, 0, "rgba(4,14,22,0)", "rgba(4,14,22,.55)"));
      if (pane === 1 || pane == null) {
        const x0 = l + w * 0.28, x1 = l + w * 0.72, top = y0 + h * 0.30, bot = y0 + h * 0.90;
        p.shape(poly([x0, bot], [x1, bot], [x1 - w * 0.045, top], [x0 + w * 0.045, top]), p.lin(0, top, 0, bot, "#f4fbff", "#8eacba"), null, CHROME, 1.3);
        for (let i = 0; i < 14; i++) {
          const t = i / 14, y = lerp(bot - 3, top + 5, t), inset = lerp(0, w * 0.04, t);
          p.box(x0 + 3 + inset, y - 3.6, x1 - x0 - 6 - inset * 2, 3.8, 0.6, p.lin(0, y - 3.4, 0, y, "#ffffff", "#b7cdd8"), null, "#3a5a68", 0.7);
        }
        p.line(`M${x0 + 1} ${bot}L${x0 + w * 0.055} ${top}`, "#ffffff", 2.8);
        p.line(`M${x1 - 1} ${bot}L${x1 - w * 0.055} ${top}`, "#ffffff", 2.8);
        p.line(`M${x0 + 1} ${bot - 8}L${x0 + w * 0.055} ${top + 4}`, "#1a3a48", 1.2);
        p.line(`M${x1 - 1} ${bot - 8}L${x1 - w * 0.055} ${top + 4}`, "#1a3a48", 1.2);
        p.box(x0 + w * 0.02, top - 7, x1 - x0 - w * 0.04, 9, 1.5, chromeY(p, top - 7, top + 2), null, CHROME, 0.9);
        p.oval((x0 + x1) / 2, bot - 5, 6, 2.4, "rgba(20,48,62,.4)", null, 0);
      }
    });
  }

  function column(p, v, x) {
    const y0 = -v.bleed.t + 8, y1 = v.F, w = 22;
    soft(p, rr(x - w / 2 + 3, y0, w, y1 - y0, 0), "rgba(6,22,32,.55)", 12);
    p.box(x - w / 2, y0 + 10, w, y1 - y0 - 22, 0, p.lin(x - w / 2, 0, x + w / 2, 0, "#2a4e5c", [0.22, "#8fb4c2"], [0.42, "#e8f4f8"], [0.7, "#6a90a0"], [1, "#1e3c4a"]), () => {
      for (let i = 1; i < 4; i++) p.rect(x - w / 2 + i * w / 4 - 0.6, y0, 1.2, y1 - y0, "rgba(255,255,255,.28)");
    }, CHROME, 1);
    p.box(x - w / 2 - 4, y0, w + 8, 8, 1, chromeY(p, y0, y0 + 8), null, CHROME, 0.8);
    p.box(x - w / 2 - 3, y1 - 16, w + 6, 16, 1, chromeY(p, y1 - 16, y1), null, CHROME, 0.8);
  }
  function glassWall(p, v) {
    const { W, F, vp } = v, top = -v.bleed.t, x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r, dado = F - 42;
    p.rect(x0, top, w, F - top, p.lin(0, top, 0, F, "#0e3040", [0.34, "#1c5162"], [0.72, "#163e4c"], "#0b2834"));
    p.specks(x0, top, w, F - top, 180, ["rgba(180,220,230,.12)", "rgba(4,16,24,.32)"], 1.3, 14);
    for (let y = top + 18; y < dado; y += 22) p.line(`M${x0} ${y}L${x0 + w} ${y}`, "rgba(4,16,24,.42)", 1.4);
    for (let x = x0 + 8; x < x0 + w; x += 48) p.line(`M${x} ${top}L${x} ${dado}`, "rgba(4,16,24,.28)", 1.1);
    lit(p, () => {
      p.at(vp.x, v.sign.y + v.sign.h * 0.55, [v.sign.w * 0.9, v.sign.h * 1.6], () => {
        p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,214,150,.28)"], [0.45, "rgba(70,180,200,.14)"], [1, "rgba(70,180,200,0)"]);
        p.c.fillRect(-1, -1, 2, 2);
      });
    });
    p.rect(x0, dado, w, F - dado, p.lin(0, dado, 0, F, "#1c4e5e", "#123848", "#0a2430"));
    const n = Math.max(3, Math.round(w / 70) | 1), pwDado = w / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * pwDado + 5, d = rr(x, dado + 8, pwDado - 10, F - dado - 18, 2);
      p.fill(d, p.lin(0, dado + 8, 0, F - 12, "rgba(8,28,40,.32)", "rgba(180,220,230,.12)"));
      p.line(d, "rgba(8,28,40,.55)", 1.6);
    }
    p.rect(x0, dado - 2, w, 6, chromeY(p, dado - 2, dado + 4));
    const panes = v.wide ? 5 : 3, gap = 7, pw = (W - 22 - gap * (panes - 1)) / panes;
    const y0 = v.sign.y + v.sign.h + 8, y1 = F - 14;
    for (let i = 0; i < panes; i++) {
      const x = 11 + i * (pw + gap);
      p.at(5, 10, 1, () => soft(p, rr(x - 5, y0 - 5, pw + 10, y1 - y0 + 12, 3), "rgba(4,16,24,.78)", 18));
      p.box(x - 5, y0 - 5, pw + 10, y1 - y0 + 12, 3, chromeY(p, y0 - 5, y1 + 7), null, CHROME, 1.3);
      p.rect(x - 2, y0 - 2, pw + 4, y1 - y0 + 4, "rgba(4,16,24,.55)");
      mallView(p, x + pw / 2, y0, y1, pw, v.wide ? i - 1 : i);
      p.glass(x, y0, pw, y1 - y0);
      p.rect(x, y0, pw, y1 - y0, p.lin(0, y0, 0, y1, "rgba(8,24,34,.16)", "rgba(8,24,34,.32)"));
      p.line(`M${x + 5} ${y0 + 8}L${x + pw * 0.4} ${y1 - 10}`, "rgba(255,255,255,.32)", 2.1);
      p.line(`M${x + pw * 0.55} ${y0 + 4}L${x + pw * 0.78} ${y0 + (y1 - y0) * 0.42}`, "rgba(255,255,255,.18)", 1.2);
      trim(p, rr(x - 1, y0 - 1, pw + 2, y1 - y0 + 2, 2), 1.3);
      p.rect(x - 4, y1 - 2, pw + 8, 8, p.lin(0, y1 - 2, 0, y1 + 6, "#d7e8ee", "#4a6674"));
    }
    const ceilH = Math.max(22, v.sign.y + 10 - top);
    p.rect(x0, top, w, ceilH, p.lin(0, top, 0, top + ceilH, "#0c2834", "#1a4656"));
    const coffers = v.wide ? 8 : 5;
    for (let i = 0; i < coffers; i++) {
      const cw = (w - 16) / coffers, cx = x0 + 8 + i * cw;
      p.box(cx, top + 3, cw - 6, Math.max(12, ceilH - 10), 2, p.lin(0, top + 3, 0, top + ceilH - 6, "#2a5c6c", "#123644"), null, "#081c28", 0.9);
      lit(p, () => p.glow(cx + cw * 0.45, top + 14, 26, "#ffe2a8", 0.58));
    }
    for (let x = x0 + 10; x < x0 + w; x += 44) {
      p.box(x, top + 4, 26, 8, 2, p.lin(0, top + 4, 0, top + 12, "#d7e8ee", "#6a90a0"), null, CHROME, 0.8);
      lit(p, () => p.glow(x + 13, top + 16, 36, "#ffe6b0", 0.78));
    }
    const lamps = v.wide ? [0.1, 0.28, 0.5, 0.72, 0.9] : [0.16, 0.84];
    v.lamps = lamps.map((u) => u * v.W);
    lamps.forEach((u) => {
      const lx = u * v.W, hang = v.wide ? v.sign.y + 22 : v.sign.y + v.sign.h * 0.62;
      p.line(`M${lx} ${top + 4}L${lx} ${hang}`, "#8aa8b4", 2.1);
      p.oval(lx, hang + 2, 22, 8, chromeY(p, hang, hang + 10), null, CHROME, 1);
      p.shape(`M${lx - 20} ${hang + 5}Q${lx} ${hang + 30} ${lx + 20} ${hang + 5}Z`, p.lin(0, hang + 5, 0, hang + 30, "#fff6d8", "#c9a45a"), null, CHROME, 0.9);
      lit(p, () => {
        p.fill(poly([lx - 12, hang + 18], [lx + 12, hang + 18], [lx + 54, v.F + 10], [lx - 54, v.F + 10]), p.lin(0, hang + 18, 0, v.F + 10, "rgba(255,214,140,.28)", "rgba(255,214,140,0)"));
        p.glow(lx, hang + 24, 78, "#ffe2a0", 0.95);
      });
    });
    const sconces = v.wide ? [0.18, 0.82] : [0.08, 0.92];
    sconces.forEach((u) => {
      const sx = u * v.W, sy = v.sign.y + v.sign.h + 18;
      p.box(sx - 6, sy - 8, 12, 16, 2, chromeY(p, sy - 8, sy + 8), null, CHROME, 0.8);
      lit(p, () => p.glow(sx, sy + 6, 22, "#ffe0a0", 0.62));
      p.oval(sx, sy + 6, 3.4, 4.4, "#fff6d0", null, 0);
    });
    lit(p, () => p.rect(x0, top, w, 86, p.lin(0, top, 0, top + 86, "rgba(255,206,140,.5)", "rgba(255,206,140,0)")));
    p.rect(x0, top, W * 0.24 - x0, F - top, p.lin(x0, 0, W * 0.24, 0, "rgba(2,10,16,.7)", "rgba(2,10,16,0)"));
    p.rect(W * 0.76, top, W * 0.24 + v.bleed.r, F - top, p.lin(W * 0.76, 0, W + v.bleed.r, 0, "rgba(2,10,16,0)", "rgba(2,10,16,.72)"));
    if (v.wide) { column(p, v, 16); column(p, v, W - 16); }
    else { column(p, v, 10); column(p, v, W - 10); }
    p.rect(x0, F - 16, w, 16, p.lin(0, F - 16, 0, F, "#3a7080", "#163844"));
    p.rect(x0, F - 18, w, 3.6, chromeY(p, F - 18, F - 14.4));
    p.rect(x0, F - 16, w, 2, "rgba(220,240,246,.35)");
  }

  function floor(p, v) {
    const { W, F, H, vp } = v, bottom = H + v.bleed.b, x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r;
    const far = 780, tile = v.wide ? 54 : 48, at = (x, z) => { const s = far / (far - z); return [vp.x + x * s, vp.y + (F - vp.y) * s]; };
    const r = rng(17), cols = Math.ceil(w / 2 / tile) + 1;
    const teal = ["#245868", "#1e4c5c", "#2c6474"], stone = ["#c4ae88", "#b89e78", "#d0ba94"];
    p.rect(x0, F, w, bottom - F, "#b89e78");
    p.clip(rr(x0, F, w, bottom - F, 0), () => {
      for (let j = 0; at(0, j * tile)[1] < bottom && j * tile < far * 0.9; j++) {
        for (let i = -cols; i < cols; i++) {
          const a = at(i * tile, j * tile), b = at((i + 1) * tile, j * tile), e = at((i + 1) * tile, (j + 1) * tile), f = at(i * tile, (j + 1) * tile);
          if (Math.max(b[0], e[0]) < x0 || Math.min(a[0], f[0]) > x0 + w) { r(); continue; }
          const odd = (i + j) & 1, base = (odd ? teal : stone)[Math.floor(r() * 3)], d = new Path2D(poly(a, b, e, f)), ww = e[0] - f[0], hh = f[1] - a[1];
          p.c.fillStyle = p.lin(a[0], a[1], e[0], e[1], lt(base, 0.2), base, dk(base, 0.12));
          p.c.fill(d);
          p.c.save();
          p.c.clip(d);
          for (let k = 0; k < 3; k++) {
            let x = f[0] + ww * r(), y = a[1] - 2;
            const slant = (r() - 0.35) * ww * 0.5;
            p.c.beginPath(); p.c.moveTo(x, y);
            for (let q = 0; q < 5; q++) { x += slant / 3 + (r() - 0.5) * ww * 0.14; y += hh / 4; p.c.lineTo(x, y); }
            p.c.strokeStyle = odd ? `rgba(210,236,242,${0.16 + r() * 0.28})` : `rgba(140,100,60,${0.12 + r() * 0.22})`;
            p.c.lineWidth = (0.3 + r() * 1.1) * (hh / 26);
            p.c.stroke();
          }
          p.specks(Math.min(a[0], f[0]), a[1], Math.abs(e[0] - f[0]), Math.abs(f[1] - a[1]), 8, [alpha("#ffffff", 0.28), alpha("#1a4656", 0.18)], 0.8, 9 + i * 3 + j);
          p.c.restore();
        }
      }
      const zEnd = far * 0.88;
      for (let i = -cols; i <= cols; i++) {
        const a = at(i * tile, 0), b = at(i * tile, zEnd);
        p.line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, "rgba(28,56,68,.62)", 1.7);
        p.line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, "#d7c49a", 0.7);
      }
      for (let j = 0; j * tile < zEnd; j++) {
        const y = at(0, j * tile)[1], s = (y - vp.y) / (F - vp.y);
        if (y > bottom) break;
        p.line(`M${x0} ${y}L${x0 + w} ${y}`, "rgba(28,56,68,.55)", 1.2 * s);
        p.line(`M${x0} ${y}L${x0 + w} ${y}`, "#d7c49a", 0.55 * s);
      }
    });
  }
  function gloss(p, v) {
    const { W, F, H } = v, c = p.c, m = c.getTransform(), k = m.a, depth = H + v.bleed.b - F, x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r;
    const high = Math.min(F + v.bleed.t, depth / 0.62);
    [[0.34, 0.24, 1], [0.05, 0.5, 0]].forEach(([res, a, near]) => {
      const o = layer(w * k * res, high * k * res), g = o.getContext("2d");
      g.drawImage(c.canvas, m.e + x0 * k, m.f + (F - high) * k, w * k, high * k, 0, 0, o.width, o.height);
      g.globalCompositeOperation = "destination-in";
      const f = g.createLinearGradient(0, o.height, 0, 0);
      f.addColorStop(0, "rgba(0,0,0,1)"); f.addColorStop(near ? 0.4 : 0.75, near ? "rgba(0,0,0,.28)" : "rgba(0,0,0,.92)"); f.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = f; g.fillRect(0, 0, o.width, o.height);
      c.save();
      c.globalAlpha = a;
      c.globalCompositeOperation = near ? "source-over" : "soft-light";
      c.imageSmoothingQuality = "high";
      c.translate(x0, F); c.scale(1, -1);
      c.drawImage(o, 0, -high * 0.62, w, high * 0.62);
      c.restore();
    });
    lit(p, () => p.at(v.vp.x, F + depth * 0.38, [W * 0.54, depth * 0.56], () => {
      p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,206,130,.74)"], [0.46, "rgba(255,186,100,.28)"], [1, "rgba(255,186,100,0)"]);
      p.c.fillRect(-1, -1, 2, 2);
    }));
    (v.lamps || []).forEach((lx) => {
      lit(p, () => p.at(lx, F + depth * 0.28, [W * 0.16, depth * 0.34], () => {
        p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,214,140,.42)"], [0.55, "rgba(255,186,100,.14)"], [1, "rgba(255,186,100,0)"]);
        p.c.fillRect(-1, -1, 2, 2);
      }));
    });
    lit(p, () => p.at(v.vp.x, F + 12, [W * 0.32, 30], () => {
      p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(90,190,210,.22)"], [1, "rgba(90,190,210,0)"]);
      p.c.fillRect(-1, -1, 2, 2);
    }));
    p.rect(x0, F, w, 28, p.lin(0, F, 0, F + 28, "rgba(4,16,24,.68)", "rgba(4,16,24,0)"));
    p.rect(x0, H - 26, w, v.bleed.b + 26, p.lin(0, H - 26, 0, H + v.bleed.b, "rgba(4,16,24,0)", "rgba(4,16,24,.62)"));
    p.rect(x0, F, W * 0.22 - x0, depth, p.lin(x0, 0, W * 0.22, 0, "rgba(4,16,24,.48)", "rgba(4,16,24,0)"));
    p.rect(W * 0.78, F, W * 0.22 + v.bleed.r, depth, p.lin(W * 0.78, 0, W + v.bleed.r, 0, "rgba(4,16,24,0)", "rgba(4,16,24,.52)"));
  }
  function reflect(p, list) {
    const c = p.c, m = c.getTransform(), k = m.a;
    list.forEach((o) => {
      const h = Math.min(o.h, 56), l = layer(o.w * k * 0.5, h * k * 0.5), g = l.getContext("2d"), s = k * 0.5;
      g.setTransform(s, 0, 0, -s, -o.x * s, o.y * s);
      o.draw(new A.Pen(g, INK));
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "destination-in";
      const f = g.createLinearGradient(0, 0, 0, l.height);
      f.addColorStop(0, "rgba(0,0,0,.42)"); f.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = f; g.fillRect(0, 0, l.width, l.height);
      c.drawImage(l, o.x, o.y - 1, o.w, h);
    });
  }
  function rug(p, v) {
    const { x, y, rx, ry } = v.rug;
    soft(p, oval(x, y + 2, rx, ry), "rgba(18,48,62,.45)", 8);
    p.at(x, y, [1, ry / rx], () => {
      p.oval(0, 0, rx, rx, p.rad(-rx * 0.2, -rx * 0.4, rx * 1.3, "#3e8a9a", "#1c5464", "#0e3040"), () => {
        const r = rng(8); for (let i = 0; i < 220; i++) { const a = r() * TAU, q = Math.sqrt(r()) * rx; p.line(`M${Math.cos(a) * q} ${Math.sin(a) * q}l${2 + r() * 4} ${2 + r() * 3}`, r() < 0.5 ? "rgba(255,255,255,.18)" : "rgba(8,32,44,.22)", 1.3); }
      }, "#102c38", 1.3);
      p.oval(0, 0, rx * 0.86, rx * 0.86, null, null, "#d5e6ee", 2.2);
      p.oval(0, 0, rx * 0.62, rx * 0.62, null, null, "rgba(255,255,255,.45)", 1.2);
      p.oval(0, 0, rx * 0.34, rx * 0.34, "rgba(255,255,255,.22)", null, 0);
    });
  }

  function sign(p, v) {
    const { x, y, w, h } = v.sign, s = Math.min((w - 32) / 440, (h - 18) / 148);
    p.at(2, 6, 1, () => soft(p, rr(x, y, w, h, 10), "rgba(16,40,52,.48)", 14));
    p.box(x, y, w, h, 10, p.lin(0, y, 0, y + h, "#1a7388", "#0f5466", "#0b3e4e"), () => {
      p.rect(x, y, w, 8, chromeY(p, y, y + 8));
      p.rect(x, y + h - 8, w, 8, chromeY(p, y + h - 8, y + h));
      p.box(x + 8, y + 10, w - 16, h - 20, 6, p.lin(0, y + 10, 0, y + h - 10, "#2aa0b4", "#17687a"), () => {
        p.specks(x + 12, y + 14, w - 24, h - 28, 18, ["rgba(255,255,255,.2)", "rgba(8,40,52,.16)"], 0.9, 4);
      }, "#0c3c4a", 1);
      lit(p, () => p.glow(x + w / 2, y + h * 0.55, w * 0.46, "#9aecf8", 0.34));
    }, "#0c3c4a", 1.8);
    trim(p, rr(x + 3, y + 3, w - 6, h - 6, 8), 1.8);
    p.clip(rr(x + 8, y + 8, w - 16, h - 16, 6), () => {
      p.at(x + w / 2 - 210 * s, y + (h - 134 * s) / 2, s, () => {
        LOGO.word.forEach((d) => p.line(d, "#083844", 12));
        LOGO.word.forEach((d) => p.line(d, "#f4feff", 6.6));
        p.at(73, 23, 1.2, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#ff6aa0")));
      });
    });
  }

  function rail(p, q, w, h, items) {
    const e = w / 2 - 4, top = -h + 18;
    block(p, q, -e - 5, -14, e + 5, -6, 0.1, { front: p.lin(0, -14, 0, -6, "#8eacb8", "#3e5c6a"), top: "#7a9aaa", side: "#345260", ink: CHROME });
    [-e, e].forEach((x) => { pole(p, x, top - 2, -4, 5.2); ball(p, x, -3, 3.4); });
    p.box(-e - 6, top - 4, e * 2 + 12, 8, 2, chromeY(p, top - 4, top + 4), null, CHROME, 1);
    ball(p, -e - 6, top, 3.6); ball(p, e + 6, top, 3.6);
    hang(p, -e + 16, top + 8, e * 2 - 32, items, "#c5d8e2");
    p.rect(-e + 4, -12, e * 2 - 8, 4, chromeY(p, -12, -8));
  }
  function cubby(p, q, w, h) {
    const x0 = -w / 2, y0 = -h;
    block(p, q, x0, y0, x0 + w, 0, 0.12, {
      front: chromeX(p, x0, x0 + w), top: "#8eacb8", side: "#3e5c6a", ink: CHROME,
    }, () => {
      p.rect(x0, y0, w, 8, chromeY(p, y0, y0 + 8));
      const cols = 3, rows = 3, cw = (w - 16) / cols, ch = (h - 22) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = x0 + 8 + c * cw, y = y0 + 14 + r * ch;
        p.box(x, y, cw - 4, ch - 4, 2, p.lin(0, y, 0, y + ch, "#8eacb8", "#4a6a78"), () => {
          lit(p, () => p.rect(x + 1, y + 1, cw - 6, 5, p.lin(0, y, 0, y + 6, "rgba(255,255,255,.45)", "rgba(255,255,255,0)")));
        }, "#2a4654", 0.8);
        p.at(x + 8, y + ch - 8, 0.72, () => shoe(p, ["#e85a6a", "#3d7ec4", "#f0c14a", "#5aaa6a", "#8a5ad0"][(r * 3 + c) % 5], "#fff4e2"));
      }
    }, 4);
    p.box(x0 - 2, -6, w + 4, 6, 1.4, chromeY(p, -6, 0), null, CHROME, 0.9);
  }
  function chest(p, q) {
    block(p, q, -50, -76, 50, 0, 0.12, {
      front: p.lin(-50, 0, 50, 0, "#3e6270", [0.28, "#8eacb8"], [0.62, "#5a7e8c"], "#243e4a"), top: "#7a9aaa", side: "#243e4a", ink: CHROME,
    }, () => {
      p.rect(-50, -76, 100, 10, chromeY(p, -76, -66));
      [[-42, -58], [4, -58], [-42, -32], [4, -32]].forEach(([x, y], i) => {
        p.box(x, y, 38, 22, 2, p.lin(0, y, 0, y + 22, "#b7d0da", "#5a7e8c"), null, "#243e4a", 0.9);
        ball(p, x + 19, y + 11, 2.8);
        if (i % 2) p.at(x + 8, y + 17, 0.55, () => stack(p, 22, ["#f2a0b8", "#fff0f4"], 3 + i));
      });
      p.at(-18, -78, 0.7, () => stack(p, 28, ["#7ec8d8", "#f2a0b4", "#f0c56a"], 5));
      p.at(16, -78, 0.66, () => stack(p, 26, ["#fff0f4", "#8a5ad0"], 7));
    }, 4);
    p.box(-52, -6, 104, 6, 1.4, chromeY(p, -6, 0), null, CHROME, 0.9);
  }
  function vitrine(p, q) {
    const x0 = -48, x1 = 48, base = -28, top = -86, t = 0.12;
    block(p, q, x0 - 2, base, x1 + 2, -3, t, { front: chromeX(p, x0, x1), top: "#9eb8c4", side: "#4a6876", ink: CHROME }, () => {
      p.shade(x0, -16, 96, 14, "b", "#1a3a48", 0.35);
    }, 2);
    p.box(x0 - 4, -5, 104, 5, 1.5, chromeY(p, -5, 0), null, CHROME, 1);
    const a = push(q, x0, top, t), b = push(q, x1, top, t), e = push(q, x1, base, t), f = push(q, x0, base, t);
    p.fill(poly(a, b, e, f), p.lin(0, a[1], 0, e[1], "rgba(180,220,230,.55)", "rgba(70,120,140,.42)"));
    p.fill(poly([x0, base], [x1, base], e, f), p.lin(0, f[1], 0, base, "#3d6a7a", "#8ec4d4"));
    p.line(poly(a, b, e, f), CHROME, 2.2); p.line(poly(a, b, e, f), "#e8f4f8", 1.2);
    lit(p, () => p.at(0, top + 8, [40, 58], () => { p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,255,255,.7)"], [1, "rgba(200,240,255,0)"]); p.c.fillRect(-1, -0.4, 2, 1.4); }));
    [[-22, -52], [0, -48], [22, -52]].forEach(([x, y], i) => {
      p.oval(x, y, 7.4, 5.2, ["#f0c14a", "#e8eef2", "#d07090"][i], () => p.oval(x - 2, y - 1.4, 2, 1.4, "rgba(255,255,255,.55)", null, 0), "#6a4810", 0.8);
      p.oval(x, y - 9, 3.4, 3.4, "#ffe9a8", null, "#8a5a18", 0.7);
    });
    p.clip(rr(x0, top, 96, base - top, 0), () => {
      p.fill(`M${x0 + 8} ${base}L${x0 + 34} ${top}L${x0 + 44} ${top}L${x0 + 18} ${base}Z`, "rgba(255,255,255,.22)");
    });
    pole(p, x0, top - 1, base + 1, 3.4); pole(p, x1, top - 1, base + 1, 3.4);
    p.box(x0 - 2, top - 3, x1 - x0 + 4, 5, 1.2, chromeY(p, top - 3, top + 2), null, CHROME, 0.9);
  }
  function basket(p) {
    const rx = 40, ry = 10, y0 = -42;
    p.oval(0, y0, rx, ry, "#8a5a28", null, "#6a3c18", 1.3);
    [["#ff7a8a", "#fff0dc", "stripe"], ["#5aa0d8", "#ffe08a", "dots"], ["#f0c14a", "#fff6dc", "stripe"], ["#7dcc8a", "#e8ffe8", "dots"]].forEach((s, i) => p.at(-24 + i * 16, -50, 0.92, () => sock(p, s[0], s[1], s[2])));
    p.shape("M-38 -40C-36 6 36 6 38 -40L32 -8L-32 -8Z", p.lin(-36, 0, 36, 0, "#f0c888", "#d4924a", "#a86428"), () => {
      p.stripes(-34, -16, 68, 22, 6, 1.4, "rgba(255,240,210,.38)");
      p.shade(-36, -10, 72, 12, "b", "#6a3c18", 0.3);
    }, "#6a3c18", 1.3);
    p.oval(0, -40, 38, 8, p.lin(-36, -40, 36, -40, "#f6d8a0", "#e0b060"), null, "#6a3c18", 1.1);
    p.line("M-36 -38C-20 -32 20 -32 36 -38", "#fff4dc", 1.2);
  }
  function tree(p) {
    p.box(-16, -28, 32, 28, 3, chromeX(p, -16, 16), () => p.shade(-16, -12, 32, 12, "b", CHROME, 0.3), CHROME, 1.1);
    p.oval(0, -28, 20, 6, chromeY(p, -34, -22), null, CHROME, 1);
    pole(p, 0, -104, -28, 5); ball(p, 0, -48, 3.4); ball(p, 0, -78, 3.2);
    p.oval(0, -106, 16, 5.5, chromeY(p, -112, -100), null, CHROME, 1);
    [[-20, -72], [18, -64], [-14, -46], [20, -38], [0, -86], [-8, -96], [10, -94]].forEach(([x, y], i) => {
      p.line(`M0 ${y + 8}L${x} ${y}`, "#9eb4c0", 1.5);
      p.oval(x, y, 5.2, 7.2, ["#f0c14a", "#ff8ab0", "#8ad0ff", "#d0a0ff", "#ffe08a", "#7ec8d8", "#f2a0b4"][i], () => p.oval(x - 1.4, y - 2, 1.6, 2, "rgba(255,255,255,.55)", null, 0), "#6a4810", 0.8);
    });
  }
  function bagShelf(p, q, w, h) {
    block(p, q, -w / 2, -h, w / 2, 0, 0.1, {
      front: p.lin(0, -h, 0, 0, "#8eacb8", "#4a6a78"), top: "#9eb8c4", side: "#345260", ink: CHROME,
    }, () => {
      [0.28, 0.62].forEach((t) => p.rect(-w / 2 + 4, -h + h * t, w - 8, 5, chromeY(p, -h + h * t, -h + h * t + 5)));
      [["#e85a7a", 0.18], ["#3d8ec4", 0.5], ["#f0c14a", 0.82]].forEach(([col, u], i) => {
        const x = -w / 2 + w * u, y = i === 1 ? -h * 0.38 : -h * 0.72;
        p.box(x - 13, y, 26, 20, 3, p.lin(x - 13, y, x + 13, y, lt(col, 0.28), col), () => p.shade(x - 13, y + 11, 26, 8, "b", dk(col, 0.5), 0.3), dk(col, 0.5), 1);
        p.line(`M${x - 8} ${y}C${x - 8} ${y - 11} ${x + 8} ${y - 11} ${x + 8} ${y}`, dk(col, 0.4), 1.7);
        ball(p, x, y + 10, 1.6);
      });
    }, 3);
  }
  function shelves(p, q, w, h) {
    block(p, q, -w / 2, -h, w / 2, 0, 0.11, {
      front: chromeX(p, -w / 2, w / 2), top: "#8eacb8", side: "#345260", ink: CHROME,
    }, () => {
      [0.22, 0.48, 0.74].forEach((t, i) => {
        p.rect(-w / 2 + 4, -h + h * t, w - 8, 5, chromeY(p, -h + h * t, -h + h * t + 5));
        lit(p, () => p.rect(-w / 2 + 5, -h + h * t + 5, w - 10, 6, p.lin(0, -h + h * t + 5, 0, -h + h * t + 11, "rgba(255,255,255,.55)", "rgba(255,255,255,0)")));
        p.at(0, -h + h * t + 18, 1, () => stack(p, w - 18, [["#3d6aa8", "#5a88c0", "#2a4e80"], ["#6a90c4", "#8ab0dc"], ["#2f4f78", "#4a6e98", "#7aa0c8"]][i], 4 + i));
      });
    }, 3);
  }
  function mannequin(p, kind, col) {
    p.line("M0 -30L0 -4M0 -7L-13 0M0 -7L13 0M0 -7L2 1", CHROME, 4.4); p.line("M0 -30L0 -4M0 -7L-13 0M0 -7L13 0M0 -7L2 1", "#e8f4f8", 3);
    p.shape("M-6 -136C-5 -130 -9 -127 -16 -124C-19 -121 -18 -114 -15 -108L15 -108C18 -114 19 -121 16 -124C9 -127 5 -130 6 -136Z", p.lin(-16, 0, 16, 0, "#d4a890", "#fff6ee", "#e8d4c4"), null, "#8a5a48", 1.2);
    p.box(-6.5, -140, 13, 5, 2, chromeY(p, -140, -135), null, CHROME, 0.8);
    p.oval(0, -150, 9.2, 11.4, p.rad(-3, -154, 14, "#fff6ee", "#e8d4c4", "#c4a090"), null, "#8a5a48", 1.1);
    p.at(0, -118, 1.02, () => wear(p, kind, col, { bare: 1, shadow: 0 }));
  }
  function plant(p) {
    p.box(-13, -17, 26, 17, 3, p.lin(0, -17, 0, 0, "#e0a05a", "#a86428"), () => p.shade(-13, -8, 26, 8, "b", "#6a3c18", 0.3), "#6a3c18", 1.1);
    p.oval(0, -30, 17, 15, "#3f9a58", null, "#1f6a38", 1.1);
    p.oval(-9, -36, 10, 11, "#62c474", null, 0);
    p.oval(9, -34, 9, 10, "#4caf6a", null, 0);
    p.oval(0, -40, 7, 8, "#7ad48a", null, 0);
  }

  A.rooms[4] = {
    ink: INK, h: 468, minW: 348,
    layout(W, H, bleed) {
      const wide = W >= 620, ex = Math.max(0, H - 468), cx = W / 2, short = !wide && ex < 50;
      const F = (wide ? 262 : short ? 286 : 300) + ex * 0.4, back = F + 14, front = H - 8, mid = back + (front - back) * (wide ? 0.5 : 0.5);
      const v = { W, H, F, ex, wide, back, mid, front, vp: { x: cx, y: F - 168 }, bleed: bleed || { t: 80, b: 120, l: 0, r: 0 } };
      const pw = wide ? 320 : Math.min(W - 40, 292), ph = wide ? 86 : Math.min(108, pw * 0.38);
      v.sign = { x: cx - pw / 2, y: wide ? 6 : 4 + ex * 0.1, w: pw, h: ph };
      const spot = (x, y, w, h, up) => ({ x: x - w / 2, y: y - h, w, h, bx: x, by: y - up, cx: x, fy: y });
      const xl = wide ? cx - 268 : 56, xr = wide ? cx + 268 : W - 56;
      const railH = wide ? 136 : 100 + Math.min(16, ex * 0.08), jeanH = railH - 2;
      const ny = v.sign.y + ph + 12, nh = wide ? 62 : 50;
      const shirtY = wide ? mid - 4 : lerp(back, mid, 0.38), shirtH = wide ? 118 : 76;
      const chestY = wide ? lerp(mid, front, 0.46) : lerp(mid, front, short ? 0.5 : 0.56);
      v.store = {
        jackets: spot(wide ? cx - 268 : xl, back, wide ? 112 : 84, railH, railH - 10),
        bags: { x: cx - (wide ? 66 : 46), y: ny, w: wide ? 132 : 92, h: nh, bx: cx, by: ny + nh - 8 },
        jeans: spot(wide ? cx + 268 : xr, back, wide ? 108 : 82, jeanH, jeanH - 12),
        shirts: spot(wide ? cx - 176 : xl, shirtY, wide ? 102 : 80, shirtH, shirtH - 8),
        shoes: spot(wide ? cx + 176 : xr, mid - 2, wide ? 108 : 84, wide ? 108 : 90, 12),
        underwear: spot(wide ? cx - 276 : xl, chestY, 92, 74, 11),
        jewelry: spot(wide ? cx + 276 : xr, lerp(mid, front, wide ? 0.48 : short ? 0.5 : 0.54), 94, 80, 10),
        socks: spot(wide ? cx - 152 : xl, front, 82, 72, 18),
        earrings: spot(wide ? cx + 152 : xr, front, 76, 104, 14),
      };
      if (!wide) {
        v.store.underwear.bx = Math.max(58, xl);
        v.store.jewelry.bx = Math.min(W - 58, xr);
        v.store.jackets.bx = Math.max(56, v.store.jackets.bx);
        v.store.jeans.bx = Math.min(W - 56, v.store.jeans.bx);
        v.store.shirts.bx = Math.max(56, v.store.shirts.bx);
        v.store.shoes.bx = Math.min(W - 56, v.store.shoes.bx);
        v.store.socks.bx = Math.max(56, v.store.socks.bx);
        v.store.earrings.bx = Math.min(W - 56, v.store.earrings.bx);
      }
      v.lane = { x0: v.store.socks.x + 82 + 18, x1: v.store.earrings.x - 14, y0: mid + 18, y1: front - 10 };
      v.home = { x: cx - (wide ? 52 : 34), y: lerp(v.lane.y0, v.lane.y1, 0.72) };
      v.film = { x: cx + (wide ? 64 : 28), y: lerp(v.lane.y0, v.lane.y1, 0.42) };
      v.door = { x: W + 28, y: v.lane.y1 };
      v.rug = { x: cx, y: lerp(v.lane.y0, v.lane.y1, 0.55), rx: wide ? 118 : 72, ry: wide ? 30 : 22 };
      return v;
    },
    paint(p, v) {
      glassWall(p, v);
      sign(p, v);
      p.c.save();
      floor(p, v);
      gloss(p, v);
      const list = this.props(v);
      reflect(p, list);
      list.forEach((o) => shadow(p, o.x + o.w / 2, o.y - 3, o.foot || o.w, o.deep || 9));
      rug(p, v);
      p.c.restore();
      A.paper(p.c, p.c.canvas.width, p.c.canvas.height);
    },
    props(v) {
      const { W, wide, mid, front, back } = v, S = v.store, out = [];
      const add = (x, y, w, h, fn, foot, deep, s) => { const k = s || 1; out.push({ x: x - (w * k) / 2, y, w: w * k, h: h * k, foot: (foot || w) * k, deep, draw: (p) => p.at(x, y, k, () => fn(p, eye(v, x, y, k))) }); };
      add(S.jackets.cx, back, S.jackets.w + 18, S.jackets.h + 16, (p, q) => rail(p, q, S.jackets.w, S.jackets.h, [["coat", "#3d6a9a"], ["coat", "#c45a6a", "band", "#fff0dc"], ["coat", "#d4a04a"], ["coat", "#4a8a6a"]]), S.jackets.w);
      add(S.jeans.cx, back, S.jeans.w + 16, S.jeans.h + 10, (p, q) => shelves(p, q, S.jeans.w, S.jeans.h), S.jeans.w);
      add(S.bags.x + S.bags.w / 2, S.bags.y + S.bags.h, S.bags.w, S.bags.h, (p, q) => bagShelf(p, q, S.bags.w, S.bags.h), S.bags.w, 8);
      add(S.shirts.cx, S.shirts.fy, S.shirts.w + 16, S.shirts.h + 14, (p, q) => rail(p, q, S.shirts.w, S.shirts.h, [["shirt", "#f4f0ea"], ["tee", "#5aa0d8", "stripe", "#fff"], ["shirt", "#f0c14a"], ["tee", "#e85a7a", "heart", "#fff0f4"]]), S.shirts.w);
      add(S.shoes.cx, S.shoes.fy, S.shoes.w + 10, S.shoes.h + 8, (p, q) => cubby(p, q, S.shoes.w, S.shoes.h), S.shoes.w);
      add(S.underwear.cx, S.underwear.fy, 108, 82, chest, 90, 11);
      add(S.jewelry.cx, S.jewelry.fy, 110, 90, vitrine, 92, 11);
      add(S.socks.cx, front, 90, 76, basket, 76, 10);
      add(S.earrings.cx, front, 82, 114, tree, 68, 10);
      if (wide) {
        add(v.vp.x - 78, v.F + 26, 54, 156, (p) => mannequin(p, "dress", "#e85a8a"), 40, 7, 0.92);
        add(v.vp.x + 82, v.F + 24, 54, 156, (p) => mannequin(p, "coat", "#3d6a9a"), 40, 7, 0.9);
        if (W > 900) { add(v.vp.x - 168, mid - 10, 36, 54, plant, 28, 6); add(v.vp.x + 172, mid - 8, 36, 54, plant, 28, 6); }
      } else {
        add(v.vp.x - 58, back + 10, 74, 162, (p) => mannequin(p, "dress", "#e85a8a"), 42, 7, 0.7);
        add(v.vp.x + 60, back + 8, 74, 162, (p) => mannequin(p, "coat", "#3d6a9a"), 42, 7, 0.68);
      }
      return out;
    },
    front(p, v) {
      const { W, H, wide } = v, y = H + v.bleed.b;
      p.at(wide ? 28 : 10, wide ? y + 4 : H + 70, wide ? 1.35 : 1.05, () => plant(p));
      p.at(wide ? W - 48 : W - 28, wide ? y + 6 : H + 72, wide ? 1.2 : 0.95, () => {
        p.box(-18, -28, 36, 28, 4, p.lin(0, -28, 0, 0, "#f4fbff", "#b7d0da"), null, CHROME, 1.2);
        p.glass(-14, -24, 28, 16);
      });
    },
    live(p, v, t, still) {
      const s = v.sign, hum = still ? 0.5 : 0.5 + 0.3 * Math.sin(t * 1.4);
      A.halo(p, s.x + s.w * 0.5, s.y + s.h * 0.55, s.w * 0.46, TEAL, 0.18 + hum * 0.14);
      A.halo(p, v.vp.x, v.F + 22, v.W * 0.36, "#ffe2a8", 0.3 + hum * 0.12);
    },
    over(p, v, t, still) {
      if (still) return;
      p.c.save();
      p.c.globalCompositeOperation = "destination-over";
      A.motes(p, t, v.W * 0.12, v.sign.y + v.sign.h, v.W * 0.76, v.H - v.sign.h - v.sign.y, v.wide ? 16 : 8, "#e8fbff");
      p.c.restore();
    },
  };
})(window.LIUUArt);
