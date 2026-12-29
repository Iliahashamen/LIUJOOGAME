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
  const chromeX = (p, a, b) => p.lin(a, 0, b, 0, "#5a7382", [0.16, "#d5e6ee"], [0.36, "#ffffff"], [0.52, "#9eb4c0"], [0.78, "#e8f4f8"], [1, "#4e6674"]);
  const chromeY = (p, a, b) => p.lin(0, a, 0, b, "#f4fbff", [0.28, "#c5d8e2"], [0.62, "#7f97a6"], [0.86, "#d7e8ef"], [1, "#5c7380"]);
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
    soft(p, oval(x + w * 0.04, y + d * 0.18, w * 0.54, d), "rgba(18,48,62,.38)", 12);
    soft(p, oval(x, y, w * 0.46, d * 0.48), "rgba(10,32,44,.55)", 4);
  }
  function pole(p, x, y0, y1, w) { p.box(x - w / 2, y0, w, y1 - y0, w / 2, chromeX(p, x - w / 2, x + w / 2), null, CHROME, 0.9); }

  // Mall corridor seen through the glass: skylight, balcony, opposite shops, escalator and tiled floor.
  function mallView(p, x, y0, y1, w, pane) {
    const h = y1 - y0, l = x - w / 2;
    p.clip(rr(l, y0, w, h, 3), () => {
      p.rect(l, y0, w, h, p.lin(0, y0, 0, y1, "#3d8eb4", [0.22, "#7ebfd4"], [0.48, "#f0d8a8"], [0.72, "#d8b888"], [1, "#c4a070"]));
      p.rect(l, y0, w, h * 0.18, p.lin(0, y0, 0, y0 + h * 0.18, "rgba(255,255,255,.55)", "rgba(255,255,255,0)"));
      for (let i = 0; i < 7; i++) p.line(`M${l + 2 + i * (w / 6.2)} ${y0}L${l + w * 0.16 + i * (w / 7.4)} ${y0 + h * 0.2}`, "rgba(255,255,255,.5)", 1.5);
      p.rect(l, y0 + h * 0.18, w, 8, p.lin(0, y0 + h * 0.18, 0, y0 + h * 0.18 + 8, "#f4fbff", "#8eacba"));
      p.rect(l, y0 + h * 0.18 + 7, w, 2.4, chromeY(p, y0 + h * 0.25, y0 + h * 0.28));
      for (let i = 0; i < 10; i++) p.rect(l + 5 + i * (w / 10), y0 + h * 0.18, 1.5, 9, "#6a8896");
      const shops = [["#f2a0b4", "#c45a7a"], ["#7ec8d8", "#2a8aa0"], ["#f0c56a", "#c4922e"], ["#8fbf7a", "#3d8a4a"], ["#c9a0e0", "#7a4aa0"]];
      shops.forEach((col, i) => {
        const sx = l + 4 + i * (w / 5.1), sw = w / 5.6, sy = y0 + h * 0.28, sh = h * 0.28;
        p.box(sx, sy, sw, sh, 2, p.lin(sx, sy, sx, sy + sh, lt(col[0], 0.2), col[0]), () => {
          p.rect(sx + 3, sy + 9, sw - 6, sh * 0.5, p.lin(sx, sy, sx + sw, sy + sh, "#f4fbff", "#8eb8c4"));
          p.rect(sx + 5, sy + 13, sw * 0.3, sh * 0.28, col[1]);
          p.box(sx + 3, sy + 2, sw - 6, 7, 1, col[1], null, dk(col[0], 0.45), 0.7);
        }, dk(col[0], 0.5), 1.1);
      });
      p.fill(`M${l} ${y1}L${l + w} ${y1}L${l + w * 0.72} ${y0 + h * 0.58}L${l + w * 0.28} ${y0 + h * 0.58}Z`, p.lin(0, y0 + h * 0.58, 0, y1, "#ead8b0", "#b89058"));
      for (let i = 0; i < 9; i++) {
        const t = i / 9, y = lerp(y0 + h * 0.58, y1, t), inset = lerp(w * 0.22, 0, t);
        p.line(`M${l + inset} ${y}L${l + w - inset} ${y}`, "rgba(140,110,70,.34)", 1.1);
      }
      p.line(`M${l + w * 0.28} ${y0 + h * 0.58}L${l} ${y1}`, "rgba(140,110,70,.28)", 1.1);
      p.line(`M${l + w * 0.72} ${y0 + h * 0.58}L${l + w} ${y1}`, "rgba(140,110,70,.28)", 1.1);
      if (pane === 1 || pane == null) {
        const x0 = l + w * 0.34, x1 = l + w * 0.66, top = y0 + h * 0.34, bot = y0 + h * 0.86;
        p.shape(poly([x0, bot], [x1, bot], [x1 - w * 0.04, top], [x0 + w * 0.04, top]), p.lin(0, top, 0, bot, "#d7e6ee", "#7f97a6"), null, CHROME, 1.2);
        for (let i = 0; i < 11; i++) {
          const t = i / 11, y = lerp(bot - 2, top + 4, t), inset = lerp(0, w * 0.035, t);
          p.box(x0 + 3 + inset, y - 3.2, x1 - x0 - 6 - inset * 2, 3.4, 0.6, p.lin(0, y - 3, 0, y, "#f4fbff", "#9eb4c0"), null, "#5a7382", 0.6);
        }
        p.line(`M${x0 + 1} ${bot}L${x0 + w * 0.05} ${top}`, "#e8f4f8", 2.2);
        p.line(`M${x1 - 1} ${bot}L${x1 - w * 0.05} ${top}`, "#e8f4f8", 2.2);
        p.line(`M${x0 + 1} ${bot - 8}L${x0 + w * 0.05} ${top + 4}`, "#3a5a68", 1.1);
        p.line(`M${x1 - 1} ${bot - 8}L${x1 - w * 0.05} ${top + 4}`, "#3a5a68", 1.1);
        p.box(x0 + w * 0.02, top - 6, x1 - x0 - w * 0.04, 8, 1.5, chromeY(p, top - 6, top + 2), null, CHROME, 0.8);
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
      p.rect(l, y0, w, h, p.lin(l, y0, l + w, y1, "rgba(255,255,255,.24)", [0.32, "rgba(255,255,255,0)"], [0.34, "rgba(255,255,255,.16)"], [0.48, "rgba(255,255,255,0)"], [1, "rgba(80,140,160,.16)"]));
    });
  }

  function glassWall(p, v) {
    const { W, F } = v, top = -v.bleed.t, x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r;
    p.rect(x0, top, w, F - top, p.lin(0, top, 0, F, "#cfeaf2", [0.4, "#eef8fb"], [1, "#b7dce6"]));
    p.specks(x0, top, w, F - top, 50, ["rgba(255,255,255,.22)", "rgba(90,140,156,.1)"], 1, 14);
    const panes = v.wide ? 5 : 3, gap = 7, pw = (W - 22 - gap * (panes - 1)) / panes;
    const y0 = v.sign.y + v.sign.h + 8, y1 = F - 14;
    for (let i = 0; i < panes; i++) {
      const x = 11 + i * (pw + gap);
      p.at(2, 5, 1, () => soft(p, rr(x - 3, y0 - 3, pw + 6, y1 - y0 + 8, 3), "rgba(16,40,52,.35)", 10));
      p.box(x - 3, y0 - 3, pw + 6, y1 - y0 + 8, 3, chromeY(p, y0 - 3, y1 + 5), null, CHROME, 1.2);
      mallView(p, x + pw / 2, y0, y1, pw, v.wide ? i - 1 : i);
      p.glass(x, y0, pw, y1 - y0);
      p.line(`M${x + 5} ${y0 + 8}L${x + pw * 0.4} ${y1 - 10}`, "rgba(255,255,255,.5)", 2.4);
      p.line(`M${x + pw * 0.55} ${y0 + 4}L${x + pw * 0.78} ${y0 + (y1 - y0) * 0.42}`, "rgba(255,255,255,.28)", 1.4);
    }
    // ceiling coffers and cool mall light
    p.rect(x0, top, w, Math.max(18, v.sign.y - 2 - top), p.lin(0, top, 0, v.sign.y, "#f7fcfe", "#d0e8ef"));
    for (let x = x0 + 8; x < x0 + w; x += 44) {
      p.box(x, top + 5, 28, 9, 2, p.lin(0, top + 5, 0, top + 14, "#ffffff", "#c5e0e8"), null, "#8aa8b4", 0.8);
      lit(p, () => p.glow(x + 14, top + 18, 24, "#e8fbff", 0.38));
    }
    p.rect(x0, F - 16, w, 16, p.lin(0, F - 16, 0, F, "#b7d4de", "#7aa0ae"));
    p.rect(x0, F - 18, w, 3.2, chromeY(p, F - 18, F - 14.8));
    p.rect(x0, F - 16, w, 2, "rgba(255,255,255,.45)");
  }

  function floor(p, v) {
    const { W, F, H, vp } = v, bottom = H + v.bleed.b, x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r;
    const far = 780, tile = v.wide ? 54 : 48, at = (x, z) => { const s = far / (far - z); return [vp.x + x * s, vp.y + (F - vp.y) * s]; };
    const r = rng(17), cols = Math.ceil(w / 2 / tile) + 1;
    p.rect(x0, F, w, bottom - F, "#e7eef0");
    p.clip(rr(x0, F, w, bottom - F, 0), () => {
      for (let j = 0; at(0, j * tile)[1] < bottom && j * tile < far * 0.9; j++) {
        for (let i = -cols; i < cols; i++) {
          const a = at(i * tile, j * tile), b = at((i + 1) * tile, j * tile), e = at((i + 1) * tile, (j + 1) * tile), f = at(i * tile, (j + 1) * tile);
          if (Math.max(b[0], e[0]) < x0 || Math.min(a[0], f[0]) > x0 + w) { r(); continue; }
          const odd = (i + j) & 1, base = odd ? "#d2e2e8" : "#f3f8fa";
          p.shape(poly(a, b, e, f), p.lin(a[0], a[1], e[0], e[1], lt(base, 0.22), base, dk(base, 0.08)), () => {
            p.specks(Math.min(a[0], f[0]), a[1], Math.abs(e[0] - f[0]), Math.abs(f[1] - a[1]), 6, [alpha("#ffffff", 0.38), alpha("#8aa8b4", 0.16)], 0.7, 9 + i * 3 + j);
          }, "rgba(90,120,132,.38)", 0.8);
        }
      }
    });
  }
  function gloss(p, v) {
    const { W, F, H } = v, c = p.c, m = c.getTransform(), k = m.a, depth = H + v.bleed.b - F, x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r;
    const high = Math.min(F + v.bleed.t, depth / 0.62);
    [[0.32, 0.22, 1], [0.05, 0.42, 0]].forEach(([res, a, near]) => {
      const o = layer(w * k * res, high * k * res), g = o.getContext("2d");
      g.drawImage(c.canvas, m.e + x0 * k, m.f + (F - high) * k, w * k, high * k, 0, 0, o.width, o.height);
      g.globalCompositeOperation = "destination-in";
      const f = g.createLinearGradient(0, o.height, 0, 0);
      f.addColorStop(0, "rgba(0,0,0,1)"); f.addColorStop(near ? 0.4 : 0.75, near ? "rgba(0,0,0,.25)" : "rgba(0,0,0,.9)"); f.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = f; g.fillRect(0, 0, o.width, o.height);
      c.save();
      c.globalAlpha = a;
      c.globalCompositeOperation = near ? "source-over" : "soft-light";
      c.imageSmoothingQuality = "high";
      c.translate(x0, F); c.scale(1, -1);
      c.drawImage(o, 0, -high * 0.62, w, high * 0.62);
      c.restore();
    });
    lit(p, () => p.at(v.vp.x, F + depth * 0.32, [W * 0.42, depth * 0.42], () => {
      p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(180,230,240,.3)"], [1, "rgba(180,230,240,0)"]);
      p.c.fillRect(-1, -1, 2, 2);
    }));
    p.rect(x0, F, w, 18, p.lin(0, F, 0, F + 18, "rgba(40,80,96,.3)", "rgba(40,80,96,0)"));
    p.rect(x0, H - 22, w, v.bleed.b + 22, p.lin(0, H - 22, 0, H + v.bleed.b, "rgba(40,80,96,0)", "rgba(40,80,96,.38)"));
  }
  function reflect(p, list) {
    const c = p.c, m = c.getTransform(), k = m.a;
    list.forEach((o) => {
      const h = Math.min(o.h, 54), l = layer(o.w * k * 0.5, h * k * 0.5), g = l.getContext("2d"), s = k * 0.5;
      g.setTransform(s, 0, 0, -s, -o.x * s, o.y * s);
      o.draw(new A.Pen(g, INK));
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "destination-in";
      const f = g.createLinearGradient(0, 0, 0, l.height);
      f.addColorStop(0, "rgba(0,0,0,.38)"); f.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = f; g.fillRect(0, 0, l.width, l.height);
      c.drawImage(l, o.x, o.y - 1, o.w, h);
    });
  }

  function sign(p, v) {
    const { x, y, w, h } = v.sign, s = w / 420;
    p.at(2, 6, 1, () => soft(p, rr(x, y, w, h, 10), "rgba(16,40,52,.45)", 14));
    p.box(x, y, w, h, 10, p.lin(0, y, 0, y + h, "#1d7f96", "#146478", "#0f4e60"), () => {
      p.rect(x, y, w, 8, chromeY(p, y, y + 8));
      p.rect(x, y + h - 8, w, 8, chromeY(p, y + h - 8, y + h));
      p.box(x + 8, y + 10, w - 16, h - 20, 6, p.lin(0, y + 10, 0, y + h - 10, "#2aa0b4", "#17687a"), () => {
        p.specks(x + 12, y + 14, w - 24, h - 28, 16, ["rgba(255,255,255,.18)", "rgba(8,40,52,.16)"], 0.9, 4);
      }, "#0c3c4a", 1);
      lit(p, () => p.glow(x + w / 2, y + h * 0.55, w * 0.42, "#7fe0f0", 0.22));
    }, "#0c3c4a", 1.8);
    p.at(x + w / 2 - 210 * s, y + h * 0.62, s * 0.92, () => {
      LOGO.word.forEach((d) => p.line(d, "#083844", 12));
      LOGO.word.forEach((d) => p.line(d, "#f4feff", 6.6));
      p.at(73, 23, 1.2, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#ff6aa0")));
    });
  }

  function rail(p, q, w, h, items) {
    const e = w / 2 - 4;
    block(p, q, -e - 4, -12, e + 4, -6, 0.1, { front: p.lin(0, -12, 0, -6, "#e8f4f8", "#9eb8c4"), top: "#d5e6ee", side: "#8aa8b4", ink: CHROME });
    [-e, e].forEach((x) => { pole(p, x, -h + 8, -4, 5); p.oval(x, -3, 3.4, 3.4, chromeY(p, -6, 0), null, CHROME, 0.8); });
    p.box(-e - 5, -h, e * 2 + 10, 8, 2, chromeY(p, -h, -h + 8), null, CHROME, 1);
    hang(p, -e + 14, -h + 10, e * 2 - 28, items, "#c5d8e2");
  }
  function cubby(p, q, w, h) {
    const x0 = -w / 2, y0 = -h;
    block(p, q, x0, y0, x0 + w, 0, 0.12, {
      front: p.lin(0, y0, 0, 0, "#f4fbff", "#c5dbe4"), top: "#e8f4f8", side: "#9eb8c4", ink: CHROME,
    }, () => {
      p.rect(x0, y0, w, 8, chromeY(p, y0, y0 + 8));
      const cols = 3, rows = 3, cw = (w - 16) / cols, ch = (h - 22) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = x0 + 8 + c * cw, y = y0 + 14 + r * ch;
        p.box(x, y, cw - 4, ch - 4, 2, p.lin(0, y, 0, y + ch, "#ffffff", "#d7e8ee"), () => {
          lit(p, () => p.rect(x + 1, y + 1, cw - 6, 5, p.lin(0, y, 0, y + 6, "rgba(255,255,255,.7)", "rgba(255,255,255,0)")));
        }, "#7a98a6", 0.8);
        p.at(x + 8, y + ch - 8, 0.7, () => shoe(p, ["#e85a6a", "#3d7ec4", "#f0c14a", "#5aaa6a", "#8a5ad0"][(r * 3 + c) % 5], "#fff4e2"));
      }
    }, 4);
  }
  function chest(p, q) {
    block(p, q, -48, -72, 48, 0, 0.12, {
      front: p.lin(0, -72, 0, 0, "#f7fcfe", "#cfe0e8"), top: "#e8f4f8", side: "#9eb8c4", ink: CHROME,
    }, () => {
      p.rect(-48, -72, 96, 10, chromeY(p, -72, -62));
      [[-40, -56], [4, -56], [-40, -30], [4, -30]].forEach(([x, y], i) => {
        p.box(x, y, 36, 20, 2, p.lin(0, y, 0, y + 20, "#ffffff", "#d5e6ee"), null, "#6a8896", 0.9);
        p.oval(x + 18, y + 10, 3, 3, chromeX(p, x + 15, x + 21), null, CHROME, 0.7);
        if (i % 2) p.at(x + 8, y + 16, 0.55, () => stack(p, 22, ["#f2a0b8", "#fff0f4"], 3 + i));
      });
    }, 4);
  }
  function vitrine(p, q) {
    block(p, q, -50, -78, 50, 0, 0.12, {
      front: p.lin(0, -78, 0, 0, "#eef8fb", "#b7d0da"), top: "#e0f0f4", side: "#8aa8b4", ink: CHROME,
    }, () => {
      p.glass(-42, -70, 84, 48);
      [[-24, -52], [0, -48], [24, -52]].forEach(([x, y], i) => {
        p.oval(x, y, 7, 5, ["#f0c14a", "#e8eef2", "#d07090"][i], null, "#6a4810", 0.8);
        p.oval(x, y - 8, 3.2, 3.2, "#ffe9a8", null, "#8a5a18", 0.7);
        p.line(`M${x} ${y - 5}L${x} ${y - 2}`, "#c5d8e2", 1.2);
      });
      p.rect(-50, -22, 100, 8, chromeY(p, -22, -14));
    }, 4);
  }
  function basket(p) {
    p.shape("M-36 -18C-34 4 34 4 36 -18L30 -8L-30 -8Z", p.lin(-36, 0, 36, 0, "#f0c888", "#d4924a", "#a86428"), () => {
      p.stripes(-34, -16, 68, 20, 6, 1.4, "rgba(255,240,210,.35)");
      p.shade(-36, -10, 72, 12, "b", "#6a3c18", 0.28);
    }, "#6a3c18", 1.3);
    p.oval(0, -18, 36, 7, p.lin(-36, -18, 36, -18, "#f6d8a0", "#e0b060"), null, "#6a3c18", 1.1);
    [["#ff7a8a", "#fff0dc", "stripe"], ["#5aa0d8", "#ffe08a", "dots"], ["#f0c14a", "#fff6dc", "stripe"], ["#7dcc8a", "#e8ffe8", "dots"]].forEach((s, i) => p.at(-22 + i * 14, -24, 0.9, () => sock(p, s[0], s[1], s[2])));
  }
  function tree(p) {
    p.box(-4, -96, 8, 96, 2, chromeX(p, -4, 4), null, CHROME, 1);
    p.oval(0, -98, 16, 6, chromeY(p, -104, -92), null, CHROME, 1);
    p.oval(0, -4, 18, 5, chromeY(p, -8, 0), null, CHROME, 1);
    [[-18, -70], [16, -62], [-12, -44], [18, -36], [0, -80]].forEach(([x, y], i) => {
      p.line(`M0 ${y + 8}L${x} ${y}`, "#9eb4c0", 1.4);
      p.oval(x, y, 5, 7, ["#f0c14a", "#ff8ab0", "#8ad0ff", "#d0a0ff", "#ffe08a"][i], () => p.oval(x - 1.4, y - 2, 1.6, 2, "rgba(255,255,255,.55)", null, 0), "#6a4810", 0.8);
    });
  }
  function bagShelf(p, q, w, h) {
    block(p, q, -w / 2, -h, w / 2, 0, 0.1, {
      front: p.lin(0, -h, 0, 0, "#f7fcfe", "#c5dbe4"), top: "#e8f4f8", side: "#9eb8c4", ink: CHROME,
    }, () => {
      [0.28, 0.62].forEach((t) => p.rect(-w / 2 + 4, -h + h * t, w - 8, 5, chromeY(p, -h + h * t, -h + h * t + 5)));
      [["#e85a7a", 0.18], ["#3d8ec4", 0.5], ["#f0c14a", 0.82]].forEach(([col, u], i) => {
        const x = -w / 2 + w * u, y = i === 1 ? -h * 0.38 : -h * 0.72;
        p.box(x - 12, y, 24, 18, 3, p.lin(x - 12, y, x + 12, y, lt(col, 0.25), col), () => p.shade(x - 12, y + 10, 24, 8, "b", dk(col, 0.5), 0.3), dk(col, 0.5), 1);
        p.line(`M${x - 8} ${y}C${x - 8} ${y - 10} ${x + 8} ${y - 10} ${x + 8} ${y}`, dk(col, 0.4), 1.6);
      });
    }, 3);
  }
  function shelves(p, q, w, h) {
    block(p, q, -w / 2, -h, w / 2, 0, 0.11, {
      front: p.lin(0, -h, 0, 0, "#f4fbff", "#c5dbe4"), top: "#e8f4f8", side: "#9eb8c4", ink: CHROME,
    }, () => {
      [0.22, 0.48, 0.74].forEach((t, i) => {
        p.rect(-w / 2 + 4, -h + h * t, w - 8, 5, chromeY(p, -h + h * t, -h + h * t + 5));
        p.at(0, -h + h * t + 18, 1, () => stack(p, w - 18, [["#3d6aa8", "#5a88c0", "#2a4e80"], ["#6a90c4", "#8ab0dc"], ["#2f4f78", "#4a6e98", "#7aa0c8"]][i], 4 + i));
      });
    }, 3);
  }
  function mannequin(p, kind, col) {
    p.oval(0, -3, 18, 5.5, p.lin(-18, 0, 18, 0, "#d5e6ee", "#8aa8b4"), null, CHROME, 1);
    p.box(-3.2, -30, 6.4, 26, 2, chromeX(p, -3.2, 3.2), null, CHROME, 0.8);
    p.oval(0, -34, 9, 5, "#e8d4c4", null, "#8a5a48", 0.8);
    p.oval(0, -120, 12, 14, p.rad(-4, -124, 18, "#fff6ee", "#f0d2c0", "#d4a890"), () => {
      p.oval(-4, -122, 2.2, 2.6, "#3a2a28", null, 0); p.oval(4, -122, 2.2, 2.6, "#3a2a28", null, 0);
      p.line("M-3 -114C0 -112 3 -112 5 -114", "#c48a78", 0.8);
    }, "#8a5a48", 1.1);
    p.at(0, -110, 0.94, () => wear(p, kind, col, { bare: 1, shadow: 0 }));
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
      // Keep a tall glass wall so the corridor and escalator stay in view.
      const F = (wide ? 262 : short ? 286 : 300) + ex * 0.4, back = F + 14, front = H - 8, mid = back + (front - back) * (wide ? 0.5 : 0.48);
      const v = { W, H, F, ex, wide, back, mid, front, vp: { x: cx, y: F - 168 }, bleed: bleed || { t: 80, b: 120, l: 0, r: 0 } };
      const pw = wide ? 320 : Math.min(W - 52, 276), ph = wide ? 68 : 58;
      v.sign = { x: cx - pw / 2, y: wide ? 6 : 4 + ex * 0.1, w: pw, h: ph };
      const spot = (x, y, w, h, up) => ({ x: x - w / 2, y: y - h, w, h, bx: x, by: y - up, cx: x, fy: y });
      const xl = wide ? cx - 268 : 56, xr = wide ? cx + 268 : W - 56;
      const railH = wide ? 136 : 104 + Math.min(18, ex * 0.08), jeanH = railH - 4;
      const ny = v.sign.y + ph + 12, nh = wide ? 62 : 50;
      v.store = {
        jackets: spot(wide ? cx - 268 : xl, back, wide ? 112 : 84, railH, railH - 10),
        bags: { x: cx - (wide ? 66 : 46), y: ny, w: wide ? 132 : 92, h: nh, bx: cx, by: ny + nh - 8 },
        jeans: spot(wide ? cx + 268 : xr, back, wide ? 108 : 82, jeanH, jeanH - 12),
        shirts: spot(wide ? cx - 176 : xl, mid - 4, wide ? 102 : 80, wide ? 118 : 96, wide ? 108 : 88),
        shoes: spot(wide ? cx + 176 : xr, mid - 2, wide ? 108 : 84, wide ? 108 : 94, 12),
        underwear: spot(wide ? cx - 276 : xl, lerp(mid, front, wide ? 0.46 : short ? 0.44 : 0.48), 92, 78, 11),
        jewelry: spot(wide ? cx + 276 : xr, lerp(mid, front, wide ? 0.48 : short ? 0.46 : 0.5), 94, 82, 10),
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
      v.lane = { x0: v.store.socks.x + 82 + 18, x1: v.store.earrings.x - 14, y0: mid + 22, y1: front - 10 };
      v.home = { x: cx - (wide ? 52 : 34), y: lerp(v.lane.y0, v.lane.y1, 0.72) };
      v.film = { x: cx + (wide ? 64 : 28), y: lerp(v.lane.y0, v.lane.y1, 0.34) };
      v.door = { x: W + 28, y: v.lane.y1 };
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
      add(S.underwear.cx, S.underwear.fy, 104, 80, chest, 88, 11);
      add(S.jewelry.cx, S.jewelry.fy, 106, 84, vitrine, 90, 11);
      add(S.socks.cx, front, 88, 74, basket, 74, 10);
      add(S.earrings.cx, front, 80, 112, tree, 66, 10);
      if (wide) {
        add(v.vp.x - 78, v.F + 26, 54, 156, (p) => mannequin(p, "dress", "#e85a8a"), 40, 7, 0.9);
        add(v.vp.x + 82, v.F + 24, 54, 156, (p) => mannequin(p, "coat", "#3d6a9a"), 40, 7, 0.88);
        if (W > 900) { add(v.vp.x - 168, mid - 10, 36, 54, plant, 28, 6); add(v.vp.x + 172, mid - 8, 36, 54, plant, 28, 6); }
      } else {
        add(v.vp.x - 70, back + 4, 54, 156, (p) => mannequin(p, "dress", "#e85a8a"), 32, 6, 0.48);
        add(v.vp.x + 70, back + 2, 54, 156, (p) => mannequin(p, "coat", "#3d6a9a"), 32, 6, 0.46);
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
      A.halo(p, s.x + s.w * 0.5, s.y + s.h * 0.55, s.w * 0.4, TEAL, 0.08 + hum * 0.08);
    },
    over(p, v, t, still) {
      if (still) return;
      A.motes(p, t, v.W * 0.12, v.sign.y + v.sign.h, v.W * 0.76, v.H - v.sign.h - v.sign.y, v.wide ? 16 : 8, "#e8fbff");
    },
  };
})(window.LIUUArt);
