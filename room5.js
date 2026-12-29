// Level 5: the flagship designer store. Marble, gold, skyline windows and a VIP corner.
// Free-standing pieces are drawn around (0, 0), the middle of where they touch the floor.
(function (A) {
  "use strict";
  const { TAU, rng, mix, alpha, rr, LOGO, wear, hang, shoe, stack, sock } = A;
  const INK = "#3a2418", GOLD = "#e0b24a", GOLD_INK = "#6a4810";
  const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  const dk = (c, t) => mix(c, "#2a180e", t), lt = (c, t) => mix(c, "#fff8ee", t);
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
  const goldX = (p, a, b) => p.lin(a, 0, b, 0, "#7a4216", [0.14, "#c98a34"], [0.32, "#ffe9a8"], [0.4, "#fffbe4"], [0.56, "#e6af4b"], [0.78, "#a5641f"], [0.9, "#e2a550"], [1, "#74400f"]);
  const goldY = (p, a, b) => p.lin(0, a, 0, b, "#fff3c4", [0.22, "#f3c866"], [0.5, "#cf9138"], [0.72, "#93581c"], [0.86, "#dda04a"], [1, "#7a4216"]);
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
    soft(p, oval(x + w * 0.05, y + d * 0.2, w * 0.55, d), "rgba(62,32,16,.4)", 13);
    soft(p, oval(x, y, w * 0.46, d * 0.48), "rgba(42,20,10,.58)", 5);
  }
  function pole(p, x, y0, y1, w) { p.box(x - w / 2, y0, w, y1 - y0, w / 2, goldX(p, x - w / 2, x + w / 2), null, GOLD_INK, 0.9); }
  function ball(p, x, y, r) { p.oval(x, y, r, r, p.rad(x - r * 0.35, y - r * 0.4, r * 1.5, "#fffbe4", "#f3c866", "#b06f24", "#6e3a14"), null, GOLD_INK, 0.8); }
  function trim(p, d, w) {
    p.at(0, w * 0.6, 1, () => soft(p, d, "rgba(50,28,12,.55)", w * 1.4, w));
    p.line(d, "#6e3a14", w + 1.2);
    p.line(d, "#d99c42", w);
    p.at(-w * 0.12, -w * 0.16, 1, () => p.line(d, "#ffe6a0", w * 0.46));
  }

  function skyline(p, x, y0, y1, w, seed) {
    const h = y1 - y0, l = x - w / 2;
    p.clip(rr(l, y0, w, h, 2), () => {
      p.rect(l, y0, w, h, p.lin(0, y0, 0, y1, "#1a2860", [0.26, "#4a3a88"], [0.5, "#d06a78"], [0.72, "#f0a060"], [1, "#ffd090"]));
      const r = rng(seed);
      for (let i = 0; i < 20; i++) p.oval(l + r() * w, y0 + r() * h * 0.32, 0.5 + r() * 0.6, 0.5 + r() * 0.6, `rgba(255,246,230,${0.45 + r() * 0.5})`, null, 0);
      p.glow(l + w * 0.68, y0 + h * 0.16, 24, "#ffe9c4", 0.52);
      p.fill(`M${l + w * 0.68} ${y0 + h * 0.16 - 7}a7 7 0 1 0 6 10a5.800 5.800 0 0 1 -6 -10Z`, "#fff4d6");
      [["#6a4a78", 0.44, 11], ["#3a2a58", 0.34, 14], ["#241838", 0.24, 17]].forEach(([col, k, bw], j) => {
        for (let bx = l - 4 - r() * 5; bx < l + w; ) {
          const ww = bw * (0.7 + r() * 0.8), bh = h * k * (0.6 + r() * 0.7), by = y1 - bh;
          p.rect(bx, by, ww + 0.4, bh, p.lin(bx, 0, bx + ww, 0, lt(col, 0.18), col));
          if (r() < 0.34) p.rect(bx + ww * 0.42, by - 8, 1.2, 8, col);
          if (j) for (let yy = by + 4; yy < y1; yy += 5) for (let xx = bx + 2; xx < bx + ww - 2; xx += 3.6) if (r() < 0.52) p.rect(xx, yy, 1.7, 2.4, r() < 0.7 ? "rgba(255,222,140,.95)" : "rgba(255,170,190,.9)");
          bx += ww;
        }
      });
      p.rect(l, y0, w, h, p.lin(l, y0, l + w, y1, "rgba(255,220,180,.2)", [0.4, "rgba(255,255,255,.1)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(80,40,90,.16)"]));
    });
  }

  function wall(p, v) {
    const { W, F } = v, top = -v.bleed.t, x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r;
    p.rect(x0, top, w, F - top, p.lin(0, top, 0, F, "#f4ead8", [0.4, "#fff8ee"], [0.78, "#efe0c8"], "#e2d0b0"));
    p.specks(x0, top, w, F - top, 90, ["rgba(180,150,110,.14)", "rgba(255,255,255,.22)"], 1.1, 21);
    // marble veins
    const r = rng(8);
    for (let i = 0; i < 10; i++) {
      const x = x0 + r() * w, y = top + r() * (F - top);
      p.line(`M${x} ${y}Q${x + 30} ${y + 18} ${x + 70} ${y + 8}`, "rgba(180,140,90,.18)", 1.1);
    }
    const panes = v.wide ? 4 : 2, gap = 10, pw = (W - 24 - gap * (panes - 1)) / panes;
    const y0 = v.sign.y + v.sign.h + 10, y1 = F - 16;
    for (let i = 0; i < panes; i++) {
      const x = 14 + i * (pw + gap);
      p.at(2, 5, 1, () => soft(p, rr(x - 5, y0 - 5, pw + 10, y1 - y0 + 12, 2), "rgba(50,28,12,.4)", 10));
      p.box(x - 5, y0 - 5, pw + 10, y1 - y0 + 12, 2, goldY(p, y0 - 5, y1 + 7), null, GOLD_INK, 1.2);
      skyline(p, x + pw / 2, y0, y1, pw, 11 + i * 7);
      p.glass(x, y0, pw, y1 - y0);
      p.line(`M${x + pw / 2} ${y0}L${x + pw / 2} ${y1}`, goldY(p, y0, y1), 2.4);
      p.line(`M${x} ${y0 + (y1 - y0) * 0.38}L${x + pw} ${y0 + (y1 - y0) * 0.38}`, goldY(p, y0, y1), 1.6);
      trim(p, rr(x - 2, y0 - 2, pw + 4, y1 - y0 + 4, 2), 1.6);
    }
    if (v.wide) [-1, 1].forEach((k) => {
      const x = v.vp.x + k * (v.sign.w / 2 + 36), y0c = -v.bleed.t + 18;
      p.box(x - 12, y0c + 16, 24, F - y0c - 36, 0, p.lin(x - 12, 0, x + 12, 0, "#d8c4a4", [0.3, "#fff6e8"], [0.6, "#efe0c8"], [1, "#c8b090"]), () => {
        for (let i = 1; i < 4; i++) p.rect(x - 12 + i * 6, y0c, 1.2, F - y0c, "rgba(140,100,60,.22)");
      }, GOLD_INK, 1);
      p.box(x - 16, y0c, 32, 10, 1, goldY(p, y0c, y0c + 10), null, GOLD_INK, 0.9);
      p.box(x - 15, F - 22, 30, 22, 1, p.lin(0, F - 22, 0, F, "#fff6e8", "#d8c098"), null, GOLD_INK, 1);
      p.rect(x - 15, F - 24, 30, 3, goldY(p, F - 24, F - 21));
    });
    p.rect(x0, F - 18, w, 18, p.lin(0, F - 18, 0, F, "#f0e0c4", "#c8a878"));
    p.rect(x0, F - 20, w, 3.2, goldY(p, F - 20, F - 16.8));
    p.rect(x0, top, w, Math.max(16, v.sign.y - 2 - top), p.lin(0, top, 0, v.sign.y, "#fff6e8", "#ead8b8"));
    p.rect(x0, v.sign.y - 6, w, 6, goldY(p, v.sign.y - 6, v.sign.y));
    lit(p, () => p.rect(x0, top, w, 50, p.lin(0, top, 0, top + 50, "rgba(255,220,150,.38)", "rgba(255,220,150,0)")));
  }

  function floor(p, v) {
    const { W, F, H, vp } = v, bottom = H + v.bleed.b, x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r;
    const far = 820, tile = v.wide ? 60 : 52, at = (x, z) => { const s = far / (far - z); return [vp.x + x * s, vp.y + (F - vp.y) * s]; };
    const r = rng(33), cols = Math.ceil(w / 2 / tile) + 1;
    p.rect(x0, F, w, bottom - F, "#f3e6d4");
    p.clip(rr(x0, F, w, bottom - F, 0), () => {
      for (let j = 0; at(0, j * tile)[1] < bottom && j * tile < far * 0.9; j++) {
        for (let i = -cols; i < cols; i++) {
          const a = at(i * tile, j * tile), b = at((i + 1) * tile, j * tile), e = at((i + 1) * tile, (j + 1) * tile), f = at(i * tile, (j + 1) * tile);
          if (Math.max(b[0], e[0]) < x0 || Math.min(a[0], f[0]) > x0 + w) { r(); continue; }
          const odd = (i + j) & 1, base = odd ? "#e6d2b8" : "#fbf3e6";
          p.shape(poly(a, b, e, f), p.lin(a[0], a[1], e[0], e[1], lt(base, 0.22), base, dk(base, 0.06)), () => {
            for (let k = 0; k < 3; k++) p.line(`M${f[0] + r() * 20} ${a[1]}Q${(f[0] + e[0]) / 2} ${(a[1] + f[1]) / 2} ${e[0] - r() * 16} ${f[1]}`, odd ? "rgba(180,140,90,.24)" : "rgba(255,255,255,.38)", 0.8);
          }, "rgba(140,100,60,.4)", 0.8);
        }
      }
      for (let i = -cols; i <= cols; i++) {
        const a = at(i * tile, 0), b = at(i * tile, far * 0.88);
        p.line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, "#d4a04a", 0.9);
      }
    });
  }
  function gloss(p, v) {
    const { W, F, H } = v, c = p.c, m = c.getTransform(), k = m.a, depth = H + v.bleed.b - F, x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r;
    const high = Math.min(F + v.bleed.t, depth / 0.62);
    [[0.34, 0.24, 1], [0.05, 0.48, 0]].forEach(([res, a, near]) => {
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
    lit(p, () => p.at(v.vp.x, F + depth * 0.32, [W * 0.4, depth * 0.44], () => {
      p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,210,120,.28)"], [1, "rgba(255,210,120,0)"]);
      p.c.fillRect(-1, -1, 2, 2);
    }));
    p.rect(x0, F, w, 20, p.lin(0, F, 0, F + 20, "rgba(80,48,20,.3)", "rgba(80,48,20,0)"));
    p.rect(x0, H - 24, w, v.bleed.b + 24, p.lin(0, H - 24, 0, H + v.bleed.b, "rgba(80,48,20,0)", "rgba(80,48,20,.4)"));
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
      f.addColorStop(0, "rgba(0,0,0,.4)"); f.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = f; g.fillRect(0, 0, l.width, l.height);
      c.drawImage(l, o.x, o.y - 1, o.w, h);
    });
  }

  function sign(p, v) {
    const { x, y, w, h } = v.sign, s = w / 420;
    p.at(2, 7, 1, () => soft(p, rr(x, y, w, h, 8), "rgba(50,28,12,.5)", 14));
    p.box(x, y, w, h, 8, p.lin(0, y, 0, y + h, "#5a3018", "#3a2010", "#2a160c"), () => {
      p.rect(x, y, w, 7, goldY(p, y, y + 7));
      p.rect(x, y + h - 7, w, 7, goldY(p, y + h - 7, y + h));
      p.box(x + 8, y + 10, w - 16, h - 20, 5, p.lin(0, y + 10, 0, y + h - 10, "#6a3c1c", "#3e2414"), () => {
        p.specks(x + 12, y + 14, w - 24, h - 28, 22, ["rgba(255,220,150,.16)", "rgba(20,8,4,.2)"], 1, 5);
      }, GOLD_INK, 1);
      lit(p, () => p.glow(x + w / 2, y + h * 0.55, w * 0.4, "#ffe0a0", 0.2));
    }, GOLD_INK, 1.8);
    trim(p, rr(x + 3, y + 3, w - 6, h - 6, 6), 2.2);
    p.at(x + w / 2 - 210 * s, y + h * 0.62, s * 0.92, () => {
      LOGO.word.forEach((d) => p.line(d, "#2a160c", 12));
      LOGO.word.forEach((d) => p.line(d, "#ffe9a8", 6.4));
      p.at(73, 23, 1.2, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#f0c14a")));
    });
  }

  function chandelier(p) {
    p.line("M0 -70L0 -28", GOLD_INK, 2.2); p.line("M0 -70L0 -28", "#f3c866", 1.1);
    ball(p, 0, -28, 5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU, x = Math.cos(a) * 22, y = -18 + Math.sin(a) * 6;
      p.line(`M0 -26L${x} ${y}`, "#d4a04a", 1.4);
      p.box(x - 2, y, 4, 10, 1, goldY(p, y, y + 10), null, GOLD_INK, 0.6);
      lit(p, () => p.glow(x, y + 12, 10, "#ffe9a8", 0.55));
      p.oval(x, y + 12, 2.2, 3.2, "#fff6d0", null, 0);
    }
    ball(p, 0, -8, 4);
  }

  function rail(p, q, w, h, items) {
    const e = w / 2 - 4;
    block(p, q, -e - 4, -12, e + 4, -6, 0.1, { front: p.lin(0, -12, 0, 0, "#fff6e8", "#d8c098"), top: "#f0e0c4", side: "#c8a878", ink: GOLD_INK });
    [-e, e].forEach((x) => { pole(p, x, -h + 8, -4, 5); ball(p, x, -3, 3.2); });
    p.box(-e - 5, -h, e * 2 + 10, 8, 2, goldY(p, -h, -h + 8), null, GOLD_INK, 1);
    hang(p, -e + 14, -h + 10, e * 2 - 28, items, "#e0b24a");
  }
  function cubby(p, q, w, h) {
    block(p, q, -w / 2, -h, w / 2, 0, 0.12, {
      front: p.lin(0, -h, 0, 0, "#fff8ee", "#e4d0b0"), top: "#f4e6cc", side: "#c8a878", ink: GOLD_INK,
    }, () => {
      p.rect(-w / 2, -h, w, 8, goldY(p, -h, -h + 8));
      const cols = 3, rows = 3, cw = (w - 16) / cols, ch = (h - 22) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = -w / 2 + 8 + c * cw, y = -h + 14 + r * ch;
        p.box(x, y, cw - 4, ch - 4, 2, p.lin(0, y, 0, y + ch, "#fffaf2", "#ead8bc"), null, "#8a6840", 0.8);
        p.at(x + 8, y + ch - 8, 0.7, () => shoe(p, ["#c45a4a", "#2a2a32", "#d4a04a", "#6a3a58", "#3d5a78"][(r * 3 + c) % 5], "#fff4e2"));
      }
    }, 4);
  }
  function chest(p, q) {
    block(p, q, -48, -72, 48, 0, 0.12, {
      front: p.lin(0, -72, 0, 0, "#fff8ee", "#e6d2b4"), top: "#f4e6cc", side: "#c8a878", ink: GOLD_INK,
    }, () => {
      p.rect(-48, -72, 96, 10, goldY(p, -72, -62));
      [[-40, -56], [4, -56], [-40, -30], [4, -30]].forEach(([x, y], i) => {
        p.box(x, y, 36, 20, 2, p.lin(0, y, 0, y + 20, "#fffaf2", "#ead8bc"), null, "#8a6840", 0.9);
        ball(p, x + 18, y + 10, 2.6);
        if (i % 2) p.at(x + 8, y + 16, 0.55, () => stack(p, 22, ["#f2c0c8", "#fff0f4"], 3 + i));
      });
    }, 4);
  }
  function vitrine(p, q) {
    block(p, q, -50, -78, 50, 0, 0.12, {
      front: p.lin(0, -78, 0, 0, "#fff8ee", "#e0ccb0"), top: "#f4e6cc", side: "#c8a878", ink: GOLD_INK,
    }, () => {
      p.glass(-42, -70, 84, 48);
      [[-24, -52], [0, -48], [24, -52]].forEach(([x, y], i) => {
        p.oval(x, y, 7, 5, ["#f0c14a", "#e8eef2", "#d07090"][i], null, GOLD_INK, 0.8);
        p.oval(x, y - 8, 3.2, 3.2, "#ffe9a8", null, "#8a5a18", 0.7);
      });
      p.rect(-50, -22, 100, 8, goldY(p, -22, -14));
    }, 4);
  }
  function watches(p, q) {
    block(p, q, -46, -70, 46, 0, 0.12, {
      front: p.lin(0, -70, 0, 0, "#fff8ee", "#e4d0b0"), top: "#f4e6cc", side: "#c8a878", ink: GOLD_INK,
    }, () => {
      p.glass(-38, -62, 76, 42);
      [[-20, -46], [0, -42], [20, -46]].forEach(([x, y], i) => {
        p.oval(x, y, 9, 9, goldX(p, x - 9, x + 9), () => {
          p.oval(x, y, 6, 6, "#fff8ee", null, GOLD_INK, 0.6);
          p.line(`M${x} ${y}L${x} ${y - 4}`, "#3a2418", 1);
          p.line(`M${x} ${y}L${x + 3.4} ${y + 1}`, "#3a2418", 0.8);
        }, GOLD_INK, 0.9);
        p.rect(x - 3, y + 8, 6, 8, 1, ["#3a2418", "#6a3a28", "#2a2a32"][i], null, 0);
      });
      p.rect(-46, -20, 92, 8, goldY(p, -20, -12));
    }, 4);
  }
  function basket(p) {
    p.shape("M-36 -18C-34 4 34 4 36 -18L30 -8L-30 -8Z", p.lin(-36, 0, 36, 0, "#f0d090", "#d4a04a", "#a87428"), () => p.stripes(-34, -16, 68, 20, 6, 1.4, "rgba(255,240,210,.35)"), "#6a3c18", 1.3);
    p.oval(0, -18, 36, 7, goldY(p, -24, -12), null, GOLD_INK, 1);
    [["#ff7a8a", "#fff0dc", "stripe"], ["#5aa0d8", "#ffe08a", "dots"], ["#f0c14a", "#fff6dc", "stripe"], ["#7dcc8a", "#e8ffe8", "dots"]].forEach((s, i) => p.at(-22 + i * 14, -24, 0.9, () => sock(p, s[0], s[1], s[2])));
  }
  function tree(p) {
    p.box(-4, -96, 8, 96, 2, goldX(p, -4, 4), null, GOLD_INK, 1);
    p.oval(0, -98, 16, 6, goldY(p, -104, -92), null, GOLD_INK, 1);
    p.oval(0, -4, 18, 5, goldY(p, -8, 0), null, GOLD_INK, 1);
    [[-18, -70], [16, -62], [-12, -44], [18, -36], [0, -80]].forEach(([x, y], i) => {
      p.line(`M0 ${y + 8}L${x} ${y}`, "#d4a04a", 1.4);
      p.oval(x, y, 5, 7, ["#f0c14a", "#ff8ab0", "#8ad0ff", "#d0a0ff", "#ffe08a"][i], null, GOLD_INK, 0.8);
    });
  }
  function bagShelf(p, q, w, h) {
    block(p, q, -w / 2, -h, w / 2, 0, 0.1, {
      front: p.lin(0, -h, 0, 0, "#fff8ee", "#e4d0b0"), top: "#f4e6cc", side: "#c8a878", ink: GOLD_INK,
    }, () => {
      [0.28, 0.62].forEach((t) => p.rect(-w / 2 + 4, -h + h * t, w - 8, 5, goldY(p, -h + h * t, -h + h * t + 5)));
      [["#c45a6a", 0.18], ["#2a2a32", 0.5], ["#d4a04a", 0.82]].forEach(([col, u], i) => {
        const x = -w / 2 + w * u, y = i === 1 ? -h * 0.38 : -h * 0.72;
        p.box(x - 12, y, 24, 18, 3, p.lin(x - 12, y, x + 12, y, lt(col, 0.25), col), null, dk(col, 0.5), 1);
        p.line(`M${x - 8} ${y}C${x - 8} ${y - 10} ${x + 8} ${y - 10} ${x + 8} ${y}`, dk(col, 0.4), 1.6);
      });
    }, 3);
  }
  function shelves(p, q, w, h) {
    block(p, q, -w / 2, -h, w / 2, 0, 0.11, {
      front: p.lin(0, -h, 0, 0, "#fff8ee", "#e4d0b0"), top: "#f4e6cc", side: "#c8a878", ink: GOLD_INK,
    }, () => {
      [0.22, 0.48, 0.74].forEach((t, i) => {
        p.rect(-w / 2 + 4, -h + h * t, w - 8, 5, goldY(p, -h + h * t, -h + h * t + 5));
        p.at(0, -h + h * t + 18, 1, () => stack(p, w - 18, [["#2a2a32", "#4a4a58", "#1a1a22"], ["#3d4a68", "#5a6a88"], ["#6a3a28", "#8a5a40", "#c8a060"]][i], 4 + i));
      });
    }, 3);
  }
  function vip(p) {
    p.box(-54, -30, 108, 24, 9, p.lin(0, -30, 0, -6, "#9a2850", "#5a1030"), () => {
      p.specks(-50, -28, 100, 20, 20, ["rgba(255,180,200,.22)"], 0.8, 4);
      p.shade(-54, -16, 108, 12, "b", "#3a0c20", 0.35);
    }, "#3a0c20", 1.2);
    p.box(-50, -48, 30, 22, 7, p.lin(0, -48, 0, -26, "#b83860", "#6a1838"), null, "#3a0c20", 1.1);
    p.box(-42, -8, 8, 8, 1, goldY(p, -8, 0), null, GOLD_INK, 0.8);
    p.box(34, -8, 8, 8, 1, goldY(p, -8, 0), null, GOLD_INK, 0.8);
    p.box(60, -24, 30, 18, 3, goldY(p, -24, -6), null, GOLD_INK, 1);
    p.oval(75, -28, 9, 4.5, "#f4e0b0", null, GOLD_INK, 0.8);
    ball(p, 75, -32, 2.4);
    [-72, 94].forEach((x) => {
      pole(p, x, -38, 0, 6);
      ball(p, x, -40, 5);
    });
    p.line("M-72 -30C-20 -18 42 -18 94 -30", "#c43d6a", 3.4);
    p.line("M-72 -30C-20 -18 42 -18 94 -30", "#f0a0b8", 1.3);
  }
  function mannequin(p, kind, col) {
    p.oval(0, -3, 18, 5.5, goldY(p, -8, 2), null, GOLD_INK, 1);
    p.box(-3.2, -30, 6.4, 26, 2, goldX(p, -3.2, 3.2), null, GOLD_INK, 0.8);
    p.oval(0, -34, 9, 5, "#e8d4c4", null, "#8a5a48", 0.8);
    p.oval(0, -120, 12, 14, p.rad(-4, -124, 18, "#fff6ee", "#f0d2c0", "#d4a890"), () => {
      p.oval(-4, -122, 2.2, 2.6, "#3a2a28", null, 0); p.oval(4, -122, 2.2, 2.6, "#3a2a28", null, 0);
    }, "#8a5a48", 1.1);
    p.at(0, -110, 0.94, () => wear(p, kind, col, { bare: 1, shadow: 0 }));
  }

  A.rooms[5] = {
    ink: INK, h: 476, minW: 350,
    layout(W, H, bleed) {
      const wide = W >= 620, ex = Math.max(0, H - 476), cx = W / 2, short = !wide && ex < 50;
      const F = (wide ? 268 : short ? 292 : 306) + ex * 0.4, back = F + 14, front = H - 8, mid = back + (front - back) * (wide ? 0.5 : 0.46);
      const v = { W, H, F, ex, wide, back, mid, front, vp: { x: cx, y: F - 170 }, bleed: bleed || { t: 80, b: 120, l: 0, r: 0 } };
      const pw = wide ? 330 : Math.min(W - 48, 280), ph = wide ? 66 : 56;
      v.sign = { x: cx - pw / 2, y: wide ? 6 : 4 + ex * 0.1, w: pw, h: ph };
      const spot = (x, y, w, h, up) => ({ x: x - w / 2, y: y - h, w, h, bx: x, by: y - up, cx: x, fy: y });
      const xl = wide ? cx - 262 : 56, xr = wide ? cx + 262 : W - 56;
      const railH = wide ? 132 : 102 + Math.min(16, ex * 0.08), jeanH = railH - 4;
      const ny = v.sign.y + ph + 12, nh = wide ? 60 : 48;
      v.store = {
        jackets: spot(wide ? cx - 270 : xl, back, wide ? 108 : 82, railH, railH - 10),
        bags: { x: cx - (wide ? 64 : 44), y: ny, w: wide ? 128 : 88, h: nh, bx: cx, by: ny + nh - 8 },
        jeans: spot(wide ? cx + 270 : xr, back, wide ? 104 : 80, jeanH, jeanH - 12),
        shirts: spot(wide ? cx - 178 : xl, mid - 4, wide ? 98 : 78, wide ? 114 : 94, wide ? 104 : 86),
        shoes: spot(wide ? cx + 178 : xr, mid - 2, wide ? 104 : 82, wide ? 104 : 90, 12),
        underwear: spot(wide ? cx - 278 : xl, lerp(mid, front, wide ? 0.46 : short ? 0.44 : 0.48), 90, 76, 11),
        jewelry: spot(wide ? cx + 278 : xr, lerp(mid, front, wide ? 0.5 : short ? 0.48 : 0.54), 92, 80, 10),
        watches: wide
          ? spot(cx + 88, lerp(mid, front, 0.28), 96, 78, 12)
          : { x: cx - 40, y: ny + nh + 16, w: 80, h: 46, bx: cx, by: ny + nh + 16 + 38, cx: cx, fy: ny + nh + 62 },
        socks: spot(wide ? cx - 154 : xl, front, 80, 70, 18),
        earrings: spot(wide ? cx + 154 : xr, front, 74, 102, 14),
      };
      if (!wide) {
        v.store.underwear.bx = Math.max(58, xl);
        v.store.jewelry.bx = Math.min(W - 58, xr);
        v.store.jackets.bx = Math.max(54, v.store.jackets.bx);
        v.store.jeans.bx = Math.min(W - 54, v.store.jeans.bx);
        v.store.shirts.bx = Math.max(54, v.store.shirts.bx);
        v.store.shoes.bx = Math.min(W - 54, v.store.shoes.bx);
        v.store.socks.bx = Math.max(56, v.store.socks.bx);
        v.store.earrings.bx = Math.min(W - 56, v.store.earrings.bx);
      }
      v.lane = { x0: v.store.socks.x + 80 + 18, x1: v.store.earrings.x - 14, y0: mid + 24, y1: front - 10 };
      v.home = { x: cx - (wide ? 54 : 36), y: lerp(v.lane.y0, v.lane.y1, 0.74) };
      v.film = { x: cx + (wide ? 58 : 22), y: lerp(v.lane.y0, v.lane.y1, 0.32) };
      v.door = { x: W + 28, y: v.lane.y1 };
      v.vip = { x: wide ? cx - 92 : cx - 8, y: wide ? lerp(mid, front, 0.16) : back + 18 };
      v.lamps = wide ? [{ x: cx, y: -6, s: 0.7 }] : [{ x: cx, y: short ? 0 : -8, s: short ? 0.38 : 0.5 }];
      return v;
    },
    paint(p, v) {
      wall(p, v);
      sign(p, v);
      (v.lamps || []).forEach((l) => p.at(l.x, l.y, l.s, () => chandelier(p)));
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
      add(S.jackets.cx, back, S.jackets.w + 18, S.jackets.h + 16, (p, q) => rail(p, q, S.jackets.w, S.jackets.h, [["coat", "#2a2a32"], ["coat", "#6a3a48", "band", "#f0d090"], ["coat", "#c8a060"], ["coat", "#3d4a68"]]), S.jackets.w);
      add(S.jeans.cx, back, S.jeans.w + 16, S.jeans.h + 10, (p, q) => shelves(p, q, S.jeans.w, S.jeans.h), S.jeans.w);
      add(S.bags.x + S.bags.w / 2, S.bags.y + S.bags.h, S.bags.w, S.bags.h, (p, q) => bagShelf(p, q, S.bags.w, S.bags.h), S.bags.w, 8);
      add(S.shirts.cx, S.shirts.fy, S.shirts.w + 16, S.shirts.h + 14, (p, q) => rail(p, q, S.shirts.w, S.shirts.h, [["shirt", "#f7f2ea"], ["shirt", "#2a2a32"], ["tee", "#d4a04a", "star", "#fff6dc"], ["shirt", "#6a3a48"]]), S.shirts.w);
      add(S.shoes.cx, S.shoes.fy, S.shoes.w + 10, S.shoes.h + 8, (p, q) => cubby(p, q, S.shoes.w, S.shoes.h), S.shoes.w);
      add(S.underwear.cx, S.underwear.fy, 102, 78, chest, 86, 11);
      add(S.jewelry.cx, S.jewelry.fy, 104, 82, vitrine, 88, 11);
      add(S.watches.cx, S.watches.fy, 98, 76, watches, 84, 10);
      add(S.socks.cx, front, 86, 72, basket, 72, 10);
      add(S.earrings.cx, front, 78, 110, tree, 64, 10);
      add(v.vip.x, v.vip.y, 176, 54, vip, 154, 8, wide ? 1 : 0.58);
      if (wide) {
        add(v.vp.x + 8, v.F + 24, 54, 156, (p) => mannequin(p, "gown", "#2a2a32"), 40, 7, 0.88);
        add(v.vp.x + 118, v.F + 22, 54, 156, (p) => mannequin(p, "coat", "#c8a060"), 40, 7, 0.86);
      } else {
        add(v.vp.x + 58, back + 4, 54, 156, (p) => mannequin(p, "gown", "#2a2a32"), 30, 6, 0.46);
      }
      return out;
    },
    front(p, v) {
      const { W, H, wide } = v, y = H + v.bleed.b;
      p.at(wide ? 26 : 8, wide ? y + 2 : H + 68, wide ? 1.3 : 1, () => {
        p.box(-16, -36, 32, 36, 3, goldY(p, -36, 0), null, GOLD_INK, 1.1);
        p.oval(0, -40, 14, 8, "#f4e0b0", null, GOLD_INK, 1);
        ball(p, 0, -46, 3);
      });
      p.at(wide ? W - 40 : W - 22, wide ? y + 4 : H + 70, wide ? 1.15 : 0.92, () => {
        p.box(-20, -24, 40, 24, 4, p.lin(0, -24, 0, 0, "#8a2048", "#5a1030"), null, "#3a0c20", 1.1);
      });
    },
    live(p, v, t, still) {
      const s = v.sign, hum = still ? 0.5 : 0.5 + 0.28 * Math.sin(t * 1.2);
      A.halo(p, s.x + s.w * 0.5, s.y + s.h * 0.55, s.w * 0.38, GOLD, 0.1 + hum * 0.08);
    },
    over(p, v, t, still) {
      if (still) return;
      A.motes(p, t, v.W * 0.1, v.sign.y + v.sign.h, v.W * 0.8, v.H - v.sign.h - v.sign.y, v.wide ? 16 : 8, "#ffe9c0");
    },
  };
})(window.LIUUArt);
