// Level 3: the boutique after dark. Velvet, marble and gold under a neon script.
// Free-standing pieces are drawn around (0, 0), the middle of where they touch the floor.
(function (A) {
  "use strict";
  const { TAU, rng, mix, alpha, rr, trace, LOGO } = A;
  const NEON = "#ff3d9a", WARM = "#ffc987", INK = "#3a1230";
  const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  const dk = (c, t) => mix(c, "#2b0824", t), lt = (c, t) => mix(c, "#fff4ec", t);

  // ---- Helpers ----
  // Paints only the blurred copy of a shape: soft light, shade and glow. Pass w to blur its outline.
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
  const oval = (x, y, rx, ry) => { const d = new Path2D(); d.ellipse(x, y, rx, ry, 0, 0, TAU); return d; };
  // Polished gold across x, or down y.
  const goldX = (p, a, b) => p.lin(a, 0, b, 0, "#7a4216", [0.14, "#c98a34"], [0.32, "#ffe9a8"], [0.4, "#fffbe4"], [0.56, "#e6af4b"], [0.78, "#a5641f"], [0.9, "#e2a550"], [1, "#74400f"]);
  const goldY = (p, a, b) => p.lin(0, a, 0, b, "#fff3c4", [0.22, "#f3c866"], [0.5, "#cf9138"], [0.72, "#93581c"], [0.86, "#dda04a"], [1, "#7a4216"]);
  const GOLD_INK = "#5f3010";
  function pole(p, x, y0, y1, w) { p.box(x - w / 2, y0, w, y1 - y0, w / 2, goldX(p, x - w / 2, x + w / 2), null, GOLD_INK, 0.9); }
  function bar(p, x0, x1, y, w) { p.box(x0, y - w / 2, x1 - x0, w, w / 2, goldY(p, y - w / 2, y + w / 2), null, GOLD_INK, 0.9); }
  function ball(p, x, y, r) { p.oval(x, y, r, r, p.rad(x - r * 0.35, y - r * 0.4, r * 1.5, "#fffbe4", "#f3c866", "#b06f24", "#6e3a14"), null, GOLD_INK, 0.8); }
  // A gold moulding along any path: cast shadow, body, bright upper edge.
  function trim(p, d, w) {
    p.at(0, w * 0.6, 1, () => soft(p, d, "rgba(24,2,20,.6)", w * 1.4, w));
    p.line(d, "#6e3a14", w + 1.2);
    p.line(d, "#d99c42", w);
    p.at(-w * 0.12, -w * 0.16, 1, () => p.line(d, "#ffe6a0", w * 0.46));
    p.at(-w * 0.16, -w * 0.24, 1, () => p.line(d, "#fffbe8", w * 0.16));
  }
  // Vanishing point as seen from an object, and a point pushed back towards it.
  // The sideways pull is capped, or pieces far from the middle would look a room deep.
  const eye = (v, x, y, s) => ({ x: Math.max(-165, Math.min(165, v.vp.x - x)) / (s || 1), y: (v.vp.y - y) / (s || 1) });
  const push = (q, x, y, t) => [x + (q.x - x) * t, y + (q.y - y) * t];
  const poly = (...pts) => "M" + pts.map((a) => a[0].toFixed(2) + " " + a[1].toFixed(2)).join("L") + "Z";
  // A box in one-point perspective: side and top faces first, then the front.
  function block(p, q, x0, y0, x1, y1, t, c, inner, r) {
    const a = push(q, x0, y0, t), b = push(q, x1, y0, t), e = push(q, x1, y1, t), f = push(q, x0, y1, t);
    if (q.x > x1) p.shape(poly([x1, y0], b, e, [x1, y1]), p.lin(x1, 0, b[0], 0, c.side, dk(c.side, 0.35)), null, c.ink, 1.2);
    if (q.x < x0) p.shape(poly([x0, y0], a, f, [x0, y1]), p.lin(x0, 0, a[0], 0, c.side, dk(c.side, 0.35)), null, c.ink, 1.2);
    if (y0 > q.y) p.shape(poly([x0, y0], [x1, y0], b, a), p.lin(0, a[1], 0, y0, c.top, lt(c.top, 0.35)), null, c.ink, 1.2);
    p.box(x0, y0, x1 - x0, y1 - y0, r || 1, c.front, inner, c.ink, 1.5);
  }
  function star(p, x, y, r, a, color) {
    p.fill(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, color || "#fff", a);
  }
  // Floor shadow: tight and dark at the contact, wide and soft away from the light.
  function shadow(p, x, y, w, d) {
    soft(p, oval(x + w * 0.05, y + d * 0.2, w * 0.56, d), "rgba(66,10,58,.42)", 14);
    soft(p, oval(x, y, w * 0.48, d * 0.5), "rgba(44,4,38,.62)", 5);
  }

  // ---- Velvet ----
  const FOLD = [[0, -0.9], [0.1, -0.35], [0.24, 0.6], [0.33, 0.34], [0.56, -0.02], [0.78, 0.14], [0.9, -0.3], [1, -0.9]];
  function foldTone(u) {
    let i = 0;
    while (u > FOLD[i + 1][0]) i++;
    const [a, x] = FOLD[i], [b, y] = FOLD[i + 1], k = (u - a) / (b - a);
    return x + (y - x) * k * k * (3 - 2 * k);
  }
  // Hanging cloth between two edges, given as functions of t from top to bottom.
  function cloth(p, L, R, y0, y1, folds, col, o) {
    const opt = o || {}, r = rng(opt.seed || 5), n = folds * 10, m = 18, hi = opt.hi || lt(col, 0.55), lo = dk(col, 0.72);
    const cuts = [0];
    for (let i = 0; i < folds; i++) cuts.push(cuts[i] + 0.7 + r() * 0.6);
    const sum = cuts[folds];
    const X = (u, t) => L(t) + (R(t) - L(t)) * u + Math.sin(u * folds * 4 + t * 3) * 0.7 * t;
    const Y = (u, t) => y0 + (y1 - y0) * t + (t === 1 ? Math.sin(u * folds * TAU) * 1.6 : 0);
    for (let i = 0; i < n; i++) {
      const a = i / n, b = Math.min(1, (i + 1.25) / n);
      let k = 0;
      while (((i + 0.5) / n) * sum > cuts[k + 1]) k++;
      const s = foldTone((((i + 0.5) / n) * sum - cuts[k]) / (cuts[k + 1] - cuts[k]));
      const pts = [];
      for (let j = 0; j <= m; j++) pts.push([X(a, j / m), Y(a, j / m)]);
      for (let j = m; j >= 0; j--) pts.push([X(b, j / m), Y(b, j / m)]);
      p.fill(poly(...pts), s > 0 ? mix(col, hi, s) : mix(col, lo, -s));
    }
    const edge = [], hem = [];
    for (let j = 0; j <= m; j++) edge.push([X(0, j / m), Y(0, j / m)]);
    for (let i = 0; i <= n; i++) { const q = [X(i / n, 1), Y(i / n, 1)]; edge.push(q); hem.push(q); }
    for (let j = m; j >= 0; j--) edge.push([X(1, j / m), Y(1, j / m)]);
    p.clip(poly(...edge), () => {
      const x0 = Math.min(...edge.map((e) => e[0])), w = Math.max(...edge.map((e) => e[0])) - x0;
      p.rect(x0, y0, w, y1 - y0, p.lin(0, y0, 0, y1, "rgba(30,2,26,.55)", [0.22, "rgba(30,2,26,0)"], [0.75, "rgba(30,2,26,.05)"], [1, "rgba(30,2,26,.42)"]));
      if (opt.hem !== 0) { const h = "M" + hem.map((q) => q[0] + " " + (q[1] - 5)).join("L"); p.line(h, "#a5641f", 3.4); p.line(h, "#f3c866", 2.2); p.line(h, "#fff3c4", 0.7); }
    });
    p.line(poly(...edge), alpha(dk(col, 0.8), 0.7), 1);
  }
  function tassel(p, x, y, s) {
    p.at(x, y, s || 1, () => {
      p.line("M0 -6L0 2", "#c98a34", 1.6);
      ball(p, 0, 3, 3);
      p.shape("M-3 6L3 6L4.600 20C2 21.500 -2 21.500 -4.600 20Z", goldX(p, -4, 4), () => p.stripes(-5, 6, 10, 16, 1.5, 0.5, "rgba(96,48,12,.55)", true), GOLD_INK, 0.8);
    });
  }
  // Curtain tied back towards one side. dir 1 is gathered to the left, -1 to the right.
  function drape(p, x, y0, y1, w, dir, col, seed) {
    const tie = 0.6;
    const open = (t) => (t < tie ? 1 - 0.62 * Math.pow(t / tie, 1.7) : 0.38 + 0.3 * Math.pow((t - tie) / (1 - tie), 0.7));
    const e = (t) => x + dir * w * open(t);
    soft(p, `M${x} ${y0}L${x + dir * w} ${y0}L${x + dir * w * 0.5} ${lerp(y0, y1, tie)}L${x + dir * w * 0.7} ${y1}L${x} ${y1}Z`, "rgba(24,2,20,.55)", 10);
    if (dir > 0) cloth(p, () => x, e, y0, y1, Math.max(3, Math.round(w / 9)), col, { seed });
    else cloth(p, e, () => x, y0, y1, Math.max(3, Math.round(w / 9)), col, { seed });
    const ty = lerp(y0, y1, tie), d = `M${x - dir * 2} ${ty - 5}C${x + dir * w * 0.12} ${ty + 4} ${x + dir * w * 0.3} ${ty + 4} ${x + dir * w * 0.42} ${ty - 2}`;
    p.line(d, GOLD_INK, 5); p.line(d, "#e6af4b", 3.6); p.line(d, "#fff3c4", 1.1, [1.6, 2]);
    tassel(p, x + dir * w * 0.3, ty + 8, 0.95);
  }

  // ---- Room shell ----
  const DAMASK = "M0 -15C5 -10 7 -5 4 0C9 -3 13 0 12 5C10 10 4 9 2 6C3 11 2 15 0 18C-2 15 -3 11 -2 6C-4 9 -10 10 -12 5C-13 0 -9 -3 -4 0C-7 -5 -5 -10 0 -15ZM0 -9C2 -6 2 -3 0 0C-2 -3 -2 -6 0 -9Z";
  function wall(p, v) {
    const { W, F, vp, sign: s } = v, top = -v.bleed.t, x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r, dado = F - 58;
    p.rect(x0, top, w, F - top, p.lin(0, top, 0, F, "#4d1440", [0.4, "#7c2a63"], [0.8, "#5f1c4e"], "#481339"));
    const mot = new Path2D(DAMASK);
    for (let j = 0, y = top + 26; y < dado; y += 25, j++) {
      for (let x = vp.x - Math.ceil((vp.x - x0) / 34) * 34 + (j % 2) * 17; x < x0 + w + 20; x += 34) p.at(x, y, 0.86, () => { p.at(0.8, 1, 1, () => p.c.fill(mot, "evenodd")); p.c.fillStyle = "rgba(255,150,205,.13)"; p.c.fill(mot, "evenodd"); p.c.fillStyle = "rgba(40,4,34,.22)"; });
    }
    // light: neon in the middle, darker corners
    lit(p, () => {
      p.at(vp.x, s.y + s.h * 0.55, [s.w * 0.95, s.h * 1.5], () => { p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,60,150,.6)"], [0.45, "rgba(255,50,150,.26)"], [1, "rgba(255,50,150,0)"]); p.c.fillRect(-1, -1, 2, 2); });
    });
    // panelled lower wall
    p.rect(x0, dado, w, F - dado, p.lin(0, dado, 0, F, "#8f4470", "#742f5b", "#54183f"));
    const n = Math.max(3, Math.round(w / 74) | 1), pw = w / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * pw + 6, d = rr(x, dado + 11, pw - 12, F - dado - 27, 2);
      p.fill(d, p.lin(0, dado + 11, 0, F - 14, "rgba(50,6,40,.38)", "rgba(255,170,210,.12)"));
      p.line(d, "rgba(44,4,36,.7)", 2.4);
      p.at(0.6, 0.9, 1, () => p.line(d, "rgba(255,186,214,.42)", 1));
      p.box(x + 5, dado + 16, pw - 22, F - dado - 37, 1.5, p.lin(0, dado + 16, 0, F - 20, "#9c4f7c", "#6c2953"), null, "rgba(255,190,216,.34)", 0.9);
    }
    p.rect(x0, dado + 5, w, 7, p.lin(0, dado + 5, 0, dado + 12, "rgba(36,2,30,.5)", "rgba(36,2,30,0)"));
    p.rect(x0, dado - 3, w, 8, goldY(p, dado - 3, dado + 5));
    p.line(`M${x0} ${dado + 5.4}L${x0 + w} ${dado + 5.4}M${x0} ${dado - 3.4}L${x0 + w} ${dado - 3.4}`, "rgba(70,24,14,.75)", 0.8);
    p.rect(x0, F - 13, w, 13, p.lin(0, F - 13, 0, F, "#a8628c", "#6c2953", "#3b0c30"));
    p.rect(x0, F - 14.6, w, 2.2, goldY(p, F - 14.6, F - 12.4));
    // crown moulding and the light tucked behind it
    const cy = top + (v.wide ? 22 : 26);
    lit(p, () => p.rect(x0, cy, w, 74, p.lin(0, cy, 0, cy + 74, "rgba(255,170,100,.5)", "rgba(255,120,110,0)")));
    p.rect(x0, top, w, cy - top, p.lin(0, top, 0, cy, "#7a3a5e", "#f3cdbf", "#c98a90"));
    p.rect(x0, cy - 7, w, 7, goldY(p, cy - 7, cy));
    for (let x = x0 + 2; x < x0 + w; x += 9) p.box(x, cy - 13.5, 5.4, 6, 0.8, p.lin(0, cy - 13, 0, cy - 7, "#ffe9dc", "#c98a90"), null, 0);
  }

  // Marble laid in true perspective, with gold inlay and plum insets where the slabs meet.
  function floor(p, v) {
    const { W, F, H, vp } = v, bottom = H + v.bleed.b, c = p.c, far = 820, tile = v.wide ? 62 : 56;
    const x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r;
    const at = (x, z) => { const s = far / (far - z); return [vp.x + x * s, vp.y + (F - vp.y) * s]; };
    const r = rng(41), cols = Math.ceil(w / 2 / tile) + 1;
    const pale = ["#fbeae6", "#f6dedd", "#fdf1ea"], rose = ["#d99db0", "#cf8fa6", "#dfa9b6"];
    p.rect(x0, F, w, bottom - F, "#eed3d4");
    p.clip(rr(x0, F, w, bottom - F, 0), () => {
      for (let j = 0; at(0, j * tile)[1] < bottom && j * tile < far * 0.9; j++) {
        for (let i = -cols; i < cols; i++) {
          const a = at(i * tile, j * tile), b = at((i + 1) * tile, j * tile), e = at((i + 1) * tile, (j + 1) * tile), f = at(i * tile, (j + 1) * tile);
          if (Math.max(b[0], e[0]) < x0 || Math.min(a[0], f[0]) > x0 + w) { r(); continue; }
          const odd = (i + j) & 1, base = (odd ? rose : pale)[Math.floor(r() * 3)], d = new Path2D(poly(a, b, e, f)), ww = e[0] - f[0], hh = f[1] - a[1];
          c.fillStyle = p.lin(a[0], a[1], e[0], e[1], lt(base, 0.25), base, dk(base, 0.06));
          c.fill(d);
          c.save();
          c.clip(d);
          for (let k = 0; k < 3; k++) {
            let x = f[0] + ww * r(), y = a[1] - 2;
            const slant = (r() - 0.35) * ww * 0.5;
            c.beginPath(); c.moveTo(x, y);
            for (let q = 0; q < 5; q++) { x += slant / 3 + (r() - 0.5) * ww * 0.14; y += hh / 4; c.lineTo(x, y); }
            c.strokeStyle = odd ? `rgba(255,236,236,${0.2 + r() * 0.35})` : `rgba(190,110,140,${0.12 + r() * 0.26})`;
            c.lineWidth = (0.3 + r() * 1.1) * (hh / 26);
            c.stroke();
          }
          c.restore();
        }
      }
      const zEnd = far * 0.9;
      let g = "";
      for (let i = -cols; i <= cols; i++) { const a = at(i * tile, 0), b = at(i * tile, zEnd); g += `M${a}L${b}`; }
      p.line(g, "rgba(122,60,50,.55)", 1.7); p.line(g, "#f0c67a", 0.9);
      for (let j = 0; j * tile < zEnd; j++) {
        const y = at(0, j * tile)[1], s = (y - vp.y) / (F - vp.y);
        if (y > bottom) break;
        p.line(`M${x0} ${y}L${x0 + w} ${y}`, "rgba(122,60,50,.55)", 1.1 * s); p.line(`M${x0} ${y}L${x0 + w} ${y}`, "#f0c67a", 0.6 * s);
        if (j) for (let i = -cols; i <= cols; i++) {
          const z = j * tile, k = tile * 0.13, n = at(i * tile, z - k), e = at(i * tile + k, z), q = at(i * tile, z + k), o = at(i * tile - k, z);
          p.shape(poly(n, e, q, o), p.lin(o[0], n[1], e[0], q[1], "#a34a80", "#5a1746"), null, "#e6af4b", 0.55 * s);
        }
      }
    });
  }
  // What the polished floor gives back: the wall behind it, flipped, squashed and blurred.
  function gloss(p, v) {
    const { W, F, H } = v, c = p.c, m = c.getTransform(), k = m.a, depth = H + v.bleed.b - F, x0 = -v.bleed.l, w = W + v.bleed.l + v.bleed.r;
    const high = Math.min(F + v.bleed.t, depth / 0.62);
    [[0.34, 0.24, 1], [0.05, 0.5, 0]].forEach(([res, a, near]) => {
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
    // neon and chandelier light lying on the stone
    lit(p, () => {
      p.at(v.vp.x, F + depth * 0.36, [v.sign.w * 0.62, depth * 0.5], () => { p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,40,140,.36)"], [0.5, "rgba(255,40,140,.14)"], [1, "rgba(255,40,140,0)"]); p.c.fillRect(-1, -1, 2, 2); });
    });
    p.rect(x0, F, w, 24, p.lin(0, F, 0, F + 24, "rgba(60,8,50,.55)", "rgba(60,8,50,0)"));
    p.rect(x0, H - 26, w, v.bleed.b + 26, p.lin(0, H - 26, 0, H + v.bleed.b, "rgba(60,8,50,0)", "rgba(60,8,50,.5)"));
    p.rect(x0, F, W * 0.2 - x0, depth, p.lin(x0, 0, W * 0.2, 0, "rgba(74,12,64,.34)", "rgba(74,12,64,0)"));
    p.rect(W * 0.8, F, W * 0.2 + v.bleed.r, depth, p.lin(W * 0.8, 0, W + v.bleed.r, 0, "rgba(74,12,64,0)", "rgba(74,12,64,.4)"));
  }
  function reflect(p, list) {
    const c = p.c, m = c.getTransform(), k = m.a;
    list.forEach((o) => {
      const h = Math.min(o.h, 58), l = layer(o.w * k * 0.5, h * k * 0.5), g = l.getContext("2d"), s = k * 0.5;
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

  // Arched window onto the city at dusk. x is the middle, y1 the sill.
  function city(p, x, y0, y1, w, seed) {
    const h = y1 - y0, l = x - w / 2, arch = (g) => `M${l - g} ${y1 + g}L${l - g} ${y0 + w * 0.42}C${l - g} ${y0 - w * 0.14 - g} ${l + w + g} ${y0 - w * 0.14 - g} ${l + w + g} ${y0 + w * 0.42}L${l + w + g} ${y1 + g}Z`;
    p.clip(arch(0), () => {
      p.rect(l, y0 - 10, w, h + 20, p.lin(0, y0, 0, y1, "#2b1c62", [0.26, "#6b3192"], [0.48, "#d0518f"], [0.66, "#ff8d72"], [0.82, "#ffcb7d"], [1, "#ffe0a0"]));
      const r = rng(seed);
      for (let i = 0; i < 16; i++) p.oval(l + r() * w, y0 + r() * h * 0.36, 0.5 + r() * 0.5, 0.5 + r() * 0.5, `rgba(255,246,230,${0.4 + r() * 0.6})`, null, 0);
      p.glow(l + w * 0.64, y0 + h * 0.2, 26, "#ffe9c4", 0.45);
      p.fill(`M${l + w * 0.64} ${y0 + h * 0.2 - 8}a8 8 0 1 0 7 11a6.600 6.600 0 0 1 -7 -11Z`, "#fff4d6");
      [[0.42, "#ff9f94", 0.5], [0.55, "#ffd0a0", 0.55]].forEach(([k, col, a], i) => soft(p, oval(l + w * (0.3 + i * 0.4), y0 + h * k, w * 0.36, 3), alpha(col, a), 6));
      [["#b45a96", 0.46, 9], ["#7a3a86", 0.36, 11], ["#42205e", 0.24, 14]].forEach(([col, k, bw], j) => {
        for (let bx = l - 6 - r() * 6; bx < l + w; ) {
          const ww = bw * (0.7 + r() * 0.8), bh = h * k * (0.62 + r() * 0.62), by = y1 - bh;
          p.rect(bx, by, ww + 0.4, bh, p.lin(bx, 0, bx + ww, 0, lt(col, 0.16), col));
          if (r() < 0.36) p.rect(bx + ww * 0.44, by - 9, 1.2, 9, col);
          if (r() < 0.3) p.rect(bx + ww * 0.2, by - 4, ww * 0.6, 4, col);
          if (j) for (let yy = by + 4; yy < y1; yy += 5) for (let xx = bx + 2; xx < bx + ww - 2.4; xx += 3.8) if (r() < 0.5) p.rect(xx, yy, 1.8, 2.5, r() < 0.75 ? "rgba(255,222,140,.95)" : "rgba(255,150,190,.9)");
          bx += ww;
        }
      });
      p.rect(l, y0, w, h, p.lin(l, y0, l + w, y1, "rgba(255,190,220,.2)", [0.34, "rgba(255,190,220,0)"], [0.35, "rgba(255,255,255,.12)"], [0.46, "rgba(255,255,255,.04)"], [0.47, "rgba(255,255,255,0)"], [1, "rgba(255,120,170,.12)"]));
      p.rect(l, y0 - 10, 5, h + 20, "rgba(30,4,40,.35)");
    });
    const bars = `M${x} ${y0 - 2}L${x} ${y1}M${l} ${y0 + h * 0.34}L${l + w} ${y0 + h * 0.34}M${l} ${y0 + h * 0.67}L${l + w} ${y0 + h * 0.67}`;
    p.line(bars, "#5a1c40", 4); p.line(bars, "#eebda8", 2.6); p.at(-0.6, -0.5, 1, () => p.line(bars, "#fff0e0", 0.8));
    p.line(arch(2.5), "#4d1238", 8); p.line(arch(2.5), "#e9b6a6", 6.4); p.line(arch(4), "#fff0e2", 1.2); trim(p, arch(6.4), 2);
  }
  // Window dressed with a swag and tied-back curtains.
  function windowBay(p, v, x, w, seed) {
    const y0 = v.wide ? -8 : -v.bleed.t + 40, y1 = v.F - 30;
    lit(p, () => p.at(x, (y0 + y1) / 2, [w, (y1 - y0) * 0.75], () => { p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,120,130,.32)"], [1, "rgba(255,120,130,0)"]); p.c.fillRect(-1, -1, 2, 2); }));
    city(p, x, y0 + 14, y1, w, seed);
    p.wood(x - w / 2 - 10, y1 + 1, w + 20, 7, 2, "#e2aca0", seed);
    const o = w / 2 + 17, col = "#c2305f";
    drape(p, x - o, y0 - 2, v.F + 5, w * 0.5, 1, col, seed + 1);
    drape(p, x + o, y0 - 2, v.F + 5, w * 0.5, -1, col, seed + 2);
    // swags under a gold pole
    const n = 3, sw = (o * 2 + 8) / n;
    for (let i = 0; i < n; i++) {
      const a = x - o - 4 + i * sw, b = a + sw;
      for (let k = 0; k < 7; k++) {
        const s0 = 20 - k * 2.7, d = `M${a} ${y0 - 4}C${a + sw * 0.22} ${y0 + s0 * 1.25} ${b - sw * 0.22} ${y0 + s0 * 1.25} ${b} ${y0 - 4}Z`;
        if (!k) p.at(0, 3, 1, () => soft(p, d, "rgba(24,2,20,.6)", 6));
        p.fill(d, k % 2 ? "#8c1c48" : ["#e0527e", "#cf3d6c", "#ea6a90", "#b92b5c"][k / 2]);
        if (!k) { p.line(d, "#7d143c", 1); p.line(`M${a} ${y0 - 4}C${a + sw * 0.22} ${y0 + 24} ${b - sw * 0.22} ${y0 + 24} ${b} ${y0 - 4}`, "#f3c866", 1.8); }
      }
    }
    bar(p, x - o - 10, x + o + 10, y0 - 5, 5.6);
    ball(p, x - o - 11, y0 - 5, 5); ball(p, x + o + 11, y0 - 5, 5);
    for (let i = 1; i < n; i++) tassel(p, x - o - 4 + i * sw, y0 + 2, 0.8);
  }
  function pillar(p, v, x) {
    const y0 = -v.bleed.t + 22, y1 = v.F, w = 26;
    soft(p, rr(x - w / 2 + 4, y0, w, y1 - y0, 0), "rgba(24,2,20,.6)", 12);
    p.box(x - w / 2, y0 + 20, w, y1 - y0 - 40, 0, p.lin(x - w / 2, 0, x + w / 2, 0, "#a5607c", [0.2, "#f6d3cc"], [0.42, "#fff1ea"], [0.7, "#d99aa8"], [1, "#7c3860"]), () => {
      for (let i = 1; i < 5; i++) { p.rect(x - w / 2 + i * w / 5 - 0.9, y0, 1.6, y1 - y0, "rgba(110,34,78,.34)"); p.rect(x - w / 2 + i * w / 5 + 0.8, y0, 0.8, y1 - y0, "rgba(255,255,255,.45)"); }
    }, "#6c2953", 1);
    p.box(x - w / 2 - 5, y0, w + 10, 9, 1, goldY(p, y0, y0 + 9), null, GOLD_INK, 0.9);
    p.shape(`M${x - w / 2 - 4} ${y0 + 9}C${x - w / 2 - 2} ${y0 + 18} ${x - w / 2} ${y0 + 20} ${x - w / 2} ${y0 + 24}L${x + w / 2} ${y0 + 24}C${x + w / 2} ${y0 + 20} ${x + w / 2 + 2} ${y0 + 18} ${x + w / 2 + 4} ${y0 + 9}Z`, goldY(p, y0 + 9, y0 + 24), () => p.stripes(x - 20, y0 + 9, 40, 16, 4.4, 1.2, "rgba(96,48,12,.5)", true), GOLD_INK, 0.9);
    p.box(x - w / 2 - 4, y1 - 24, w + 8, 24, 1, p.lin(0, y1 - 24, 0, y1, "#ffe9e0", "#c98a9c"), null, "#6c2953", 1);
    p.rect(x - w / 2 - 4, y1 - 26, w + 8, 3.4, goldY(p, y1 - 26, y1 - 22.6));
  }

  // ---- The neon sign ----
  function sign(p, v) {
    const { x, y, w, h } = v.sign, s = w / 486, cx = x + w / 2, up = h * 0.12;
    const d = (g) => `M${x - g} ${y + h + g}L${x - g} ${y + up - g * 0.4}C${x + w * 0.2} ${y - up * 0.34 - g} ${x + w * 0.8} ${y - up * 0.34 - g} ${x + w + g} ${y + up - g * 0.4}L${x + w + g} ${y + h + g}Z`;
    p.at(3, 8, 1, () => soft(p, d(6), "rgba(24,2,20,.8)", 16));
    p.shape(d(0), "#4b0d33", () => {
      // buttoned velvet, dark enough for the script to stay readable
      const a = w / Math.round(w / 34), b = a * 0.78;
      for (let j = -1; j * b * 0.5 < h + b; j++) for (let i = -1; i <= w / a + 1; i++) {
        const mx = x + (i + (j % 2 ? 0.5 : 0)) * a, my = y + j * b * 0.5, t = poly([mx, my - b / 2], [mx + a / 2, my], [mx, my + b / 2], [mx - a / 2, my]);
        p.fill(t, p.rad(mx - a * 0.08, my - b * 0.14, a * 0.56, "#74204f", [0.5, "#541140"], [1, "#2c0520"]));
      }
      for (let j = -1; j * b * 0.5 < h + b; j++) for (let i = -1; i <= w / a + 1; i++) {
        const mx = x + (i + (j % 2 ? 0 : 0.5)) * a, my = y + j * b * 0.5;
        p.oval(mx, my, 1.5, 1.3, "#8f2c62", null, "rgba(24,2,16,.8)", 0.7);
      }
      p.rect(x, y - up, w, h * 0.3 + up, p.lin(0, y - up, 0, y + h * 0.3, "rgba(20,0,16,.7)", "rgba(20,0,16,0)"));
      p.rect(x, y, 14, h, p.lin(x, 0, x + 14, 0, "rgba(20,0,16,.65)", "rgba(20,0,16,0)"));
      lit(p, () => p.at(cx, y + h * 0.56, [w * 0.52, h * 0.62], () => { p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,40,140,.3)"], [0.6, "rgba(255,40,140,.12)"], [1, "rgba(255,40,140,0)"]); p.c.fillRect(-1, -1, 2, 2); }));
    }, "#2c0520", 2);
    trim(p, d(2.4), 5.4);
    p.line(d(-3.4), "rgba(243,200,102,.65)", 0.9);
    lit(p, () => p.at(0, -1.4, 1, () => p.line(`M${x + 14} ${y + h + 2.4}L${x + w - 14} ${y + h + 2.4}`, "rgba(255,90,170,.55)", 2.4)));
    p.at(cx - 210 * s, y + 64 * s, s, () => neon(p));
  }
  function neon(p) {
    const hang = "M200 -36C199 -45 217 -48 220 -39C222 -32 211 -31 211 -23L66 -1C58 1 56 7 64 10M211 -23L356 -1C364 1 366 7 358 10";
    const heart = (fn) => p.at(73, 23, 1.3, () => p.at(-72, -24, 1, fn));
    // peg the hanger hooks over
    ball(p, 211, -41, 5);
    // glass throws a shadow on the velvet, then the glow washes over it
    p.at(5, 9, 1, () => { LOGO.word.forEach((d) => soft(p, d, "rgba(14,0,10,.95)", 5, 10)); soft(p, hang, "rgba(14,0,10,.8)", 5, 6); });
    lit(p, () => {
      LOGO.word.forEach((d) => { soft(p, d, alpha(NEON, 0.42), 44, 12); soft(p, d, alpha(NEON, 0.6), 15, 11); });
      soft(p, hang, "rgba(255,160,60,.6)", 20, 7);
      heart(() => soft(p, LOGO.heart, "rgba(255,50,60,.8)", 16, 6));
    });
    const tube = (d, w, rim, mid) => { p.line(d, rim, w); p.line(d, mid, w * 0.74); p.line(d, "#fff", w * 0.44); };
    tube(hang, 6, "#e8791c", "#ffc25a");
    LOGO.word.forEach((d) => p.line(d, "#6b0540", 13.6));
    LOGO.word.forEach((d) => tube(d, 11.4, "#ff2288", "#ff9ccb"));
    heart(() => { p.line(LOGO.heart, "#5e0418", 7.4); tube(LOGO.heart, 6, "#ff2b3f", "#ffa39a"); });
    // clips that hold the glass, kept off the crossings so they never break a letter
    [[LOGO.word[0], [0.1]], [LOGO.word[1], [0.55, 0.78, 0.98]]].forEach(([d, ks]) => {
      const pts = trace(d, 2).reduce((a, run) => a.concat(run), []);
      ks.forEach((k) => { const q = pts[Math.floor((pts.length - 1) * k)]; p.at(q[0], q[1], 1, () => p.box(-2.6, -8, 5.2, 16, 1.6, "rgba(255,226,240,.5)", null, "rgba(80,6,50,.85)", 1.1), Math.atan2(q[3], q[2]) + Math.PI / 2); });
    });
  }

  // ---- Chandelier: 150 wide, hangs from (0, 0) and reaches y = 96 ----
  function chandelier(p, up) {
    const drop = (x, y, s, seed) => p.at(x, y, s, () => p.shape("M0 0L2.600 4L1.800 9L0 12L-1.800 9L-2.600 4Z", p.lin(-3, 0, 3, 12, "#ffffff", "#ffd9ec", ["#b9a4ff", "#ffc58a", "#ff9ccb"][seed % 3]), () => p.line("M0 0L0 12M-2.600 4L2.600 4", "rgba(255,255,255,.8)", 0.5), "rgba(140,70,110,.7)", 0.5));
    const chain = (x0, y0, x1, y1, sag, n, r) => { for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t), y = lerp(y0, y1, t) + sag * 4 * t * (1 - t); p.oval(x, y, r, r, i % 3 === 1 ? "#ffd3a0" : i % 3 ? "#ffc4e0" : "#fff", null, "rgba(130,60,100,.55)", 0.4); p.oval(x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.35, "#fff", null, 0); } };
    lit(p, () => { p.at(0, 52, [130, 92], () => { p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,196,120,.62)"], [0.4, "rgba(255,160,100,.24)"], [1, "rgba(255,140,100,0)"]); p.c.fillRect(-1, -1, 2, 2); }); });
    for (let y = -(up || 40); y < 4; y += 5) p.oval(0, y, y % 2 ? 1.1 : 2, 3, null, null, "#d99c42", 1.2);
    ball(p, 0, 6, 5);
    // back arms, stem, front arms
    [[-34, 40, 0.8], [34, 40, 0.8]].forEach(([x, y, s]) => candle(p, x, y, s));
    for (let i = -3; i <= 3; i++) chain(i * 3, 12, i * 17, 58, 7, 12, 1.25);
    pole(p, 0, 8, 74, 5); ball(p, 0, 26, 6); ball(p, 0, 48, 4.6);
    const ring = oval(0, 60, 56, 11);
    p.line(ring, GOLD_INK, 6); p.line(ring, "#d99c42", 4.6); p.at(0, -1, 1, () => p.line(ring, "#fff0b8", 1.3));
    for (let i = 0; i < 15; i++) { const a = (i / 14) * Math.PI; drop(-Math.cos(a) * 56, 62 + Math.sin(a) * 11, 0.95, i); }
    for (let i = -4; i <= 4; i++) chain(i * 11.5, 68, i * 1.6, 90, 4 - Math.abs(i) * 0.4, 7, 1.2);
    p.oval(0, 93, 6, 6, p.rad(-2, 91, 8, "#ffffff", "#ffd3e6", "#c78bd8"), () => p.line("M-6 93L6 93M0 87L0 99M-4 89L4 97M4 89L-4 97", "rgba(255,255,255,.75)", 0.6), "rgba(130,60,110,.8)", 0.8);
    [-66, -24, 24, 66].forEach((x, i) => {
      const y = i % 3 ? 58 : 46, d = `M${x * 0.5} 64C${x * 0.7} ${76} ${x} ${74} ${x} ${y}`;
      p.line(d, GOLD_INK, 4); p.line(d, "#e6af4b", 2.8); p.at(-0.5, -0.6, 1, () => p.line(d, "#fff3c4", 0.8));
      candle(p, x, y, 1); drop(x, y + 5, 0.9, i + 1);
    });
  }
  function candle(p, x, y, s) {
    p.at(x, y, s, () => {
      p.shape("M-6 0C-4 5 4 5 6 0Z", goldX(p, -6, 6), null, GOLD_INK, 0.8);
      p.box(-2.2, -14, 4.4, 14, 1, p.lin(-2, 0, 2, 0, "#fff8ea", "#f0cfa8"), null, "#a56a4a", 0.6);
      p.glow(0, -20, 26, WARM, 0.75);
      p.fill("M0 -28C4 -22 3.600 -16 0 -14.500C-3.600 -16 -4 -22 0 -28Z", "#ffcf7a"); p.fill("M0 -24C2 -20 1.800 -17 0 -16C-1.800 -17 -2 -20 0 -24Z", "#fff");
    });
  }

  // ---- Bags in lit niches ----
  function bag(p, kind, col) {
    const ink = dk(col, 0.62), hi = lt(col, 0.4);
    soft(p, oval(1, 0, 22, 3), "rgba(90,30,20,.7)", 5);
    if (kind === 0) { // boxy top-handle bag
      const h = "M-11 -29C-12 -50 12 -50 11 -29";
      p.line(h, ink, 5); p.line(h, col, 3.4); p.at(-0.7, -0.6, 1, () => p.line(h, hi, 1));
      p.shape("M-19 -31L19 -31C21 -20 22.500 -10 23 -2C23 0 21 0 20 0L-20 0C-21 0 -23 0 -23 -2C-22.500 -10 -21 -20 -19 -31Z", p.lin(-20, -30, 20, 0, hi, col, dk(col, 0.22)), () => { p.shade(-24, -9, 48, 10, "b", ink, 0.5); soft(p, "M-17 -28L-19 -6", "rgba(255,255,255,.7)", 4, 2); }, ink, 1.5);
      p.shape("M-19.500 -31L19.500 -31L18 -15C8 -10 -8 -10 -18 -15Z", p.lin(0, -31, 0, -11, lt(col, 0.28), col), () => p.line("M-17 -17C-8 -12.500 8 -12.500 17 -17", hi, 0.7, [1.6, 1.4]), ink, 1.3);
      [-11, 11].forEach((x) => ball(p, x, -28.5, 1.9));
      p.box(-4, -17, 8, 8, 1.8, goldY(p, -17, -9), null, GOLD_INK, 0.9); p.oval(0, -13, 1.3, 1.3, GOLD_INK, null, 0);
    } else if (kind === 1) { // quilted bag on a chain
      for (let i = 0; i <= 20; i++) { const a = Math.PI * (i / 20); p.oval(-Math.cos(a) * 16, -24 - Math.sin(a) * 26, 2, 1.5, i % 2 ? "#ffe9a8" : "#d99c42", null, GOLD_INK, 0.6); }
      p.box(-23, -29, 46, 29, 6, p.lin(-20, -29, 20, 0, hi, col, dk(col, 0.25)), () => {
        for (let i = -60; i < 60; i += 7.6) { p.line(`M${i} -32L${i + 34} 2M${i + 34} -32L${i} 2`, alpha(ink, 0.6), 0.9); p.line(`M${i + 1} -32L${i + 35} 2M${i + 33} -32L${i - 1} 2`, alpha(hi, 0.4), 0.6); }
        p.shade(-24, -9, 48, 10, "b", ink, 0.5); soft(p, "M-17 -24L6 -25", "rgba(255,255,255,.75)", 4, 2.4);
      }, ink, 1.5);
      p.line("M-22 -14C-10 -10 10 -10 22 -14", alpha(ink, 0.8), 1.2);
      p.box(-4.6, -15, 9.2, 7, 2, goldY(p, -15, -8), null, GOLD_INK, 0.9);
    } else { // soft bucket bag with a scarf
      const h = "M-13 -27C-16 -54 16 -54 13 -27";
      p.line(h, ink, 4.4); p.line(h, dk(col, 0.1), 3); p.at(-0.7, -0.6, 1, () => p.line(h, hi, 0.9));
      p.shape("M-16 -29C-8 -33 8 -33 16 -29C17 -20 23 -10 21 -2C14 1 -14 1 -21 -2C-23 -10 -17 -20 -16 -29Z", p.lin(-18, 0, 20, 0, hi, col, dk(col, 0.32)), () => { p.line("M-9 -26C-10 -16 -13 -8 -13 -1M0 -27C0 -16 -1 -8 0 0M9 -26C10 -16 13 -8 13 -1", alpha(ink, 0.35), 1.6); p.shade(-24, -8, 48, 10, "b", ink, 0.5); soft(p, "M-12 -22C-14 -14 -16 -8 -17 -4", "rgba(255,255,255,.8)", 4, 2); }, ink, 1.5);
      p.shape("M-17 -30C-8 -34 8 -34 17 -30L17.500 -24C8 -28 -8 -28 -17.500 -24Z", dk(col, 0.18), null, ink, 1);
      p.shape("M10 -27C17 -25 21 -17 18 -8L13 -12L9 -7C7 -14 7 -21 10 -27Z", p.lin(8, -27, 18, -8, "#fff1d8", "#ff9f7a"), () => p.dots(4, -28, 18, 22, 4.6, 0.8, "#d8315f"), "#8c2c3c", 1);
      ball(p, 11, -26, 2);
    }
  }
  function niches(p, v) {
    const { x, y, w, h } = v.store.bags, n = v.wide ? 3 : 2, gap = 8, a = (w - gap * (n - 1)) / n;
    const kinds = v.wide ? [[2, "#1fa38e"], [0, "#e02a48"], [1, "#7d5be0"]] : [[0, "#e02a48"], [1, "#20a596"]];
    for (let i = 0; i < n; i++) {
      const l = x + i * (a + gap), m = l + a / 2, b = y + h;
      const d = (g) => `M${l - g} ${b + g}L${l - g} ${y + a * 0.5}A${a / 2 + g} ${a / 2 + g} 0 0 1 ${l + a + g} ${y + a * 0.5}L${l + a + g} ${b + g}Z`;
      lit(p, () => soft(p, d(3), "rgba(255,176,96,.55)", 24));
      p.shape(d(0), p.lin(0, y, 0, b, "#fff3d0", [0.5, "#ffcf8e"], [1, "#e08e5c"]), () => {
        // depth of the recess, seen from the middle of the room
        const t = 0.13, e = (px, py) => push({ x: v.vp.x, y: v.vp.y }, px, py, t);
        const A0 = e(l, b), B0 = e(l + a, b);
        p.fill(poly([l, b], [l + a, b], B0, A0), p.lin(0, A0[1], 0, b, "#e9b0a0", "#fff0e6"));
        if (B0[0] < l + a) p.fill(poly([l + a, b], B0, [B0[0], y], [l + a, y]), "rgba(150,62,40,.34)");
        if (A0[0] > l) p.fill(poly([l, b], A0, [A0[0], y], [l, y]), "rgba(150,62,40,.34)");
        soft(p, d(0), "rgba(120,36,30,.75)", 7, 3);
        lit(p, () => p.fill(`M${m - 5} ${y}L${m + 5} ${y}L${m + a * 0.44} ${b}L${m - a * 0.44} ${b}Z`, p.lin(0, y, 0, b, "rgba(255,250,214,.85)", "rgba(255,250,214,.05)")));
        const s = Math.min((a - 7) / 46, (h - 12) / 54);
        p.at(m, b - 5, s, () => bag(p, kinds[i][0], kinds[i][1]));
      }, "#6e2434", 1.4);
      trim(p, d(1.6), 3.4);
      p.box(m - 4, y - 4.5, 8, 7, 2, goldY(p, y - 4, y + 3), null, GOLD_INK, 0.8);
    }
    const sy = y + h;
    p.at(0, 4, 1, () => soft(p, rr(x - 7, sy, w + 14, 8, 2), "rgba(24,2,20,.7)", 8));
    p.box(x - 7, sy + 1, w + 14, 6, 2, p.lin(0, sy, 0, sy + 7, "#fff4ee", "#e3aeb4", "#a86480"), null, "#6e2434", 1);
    p.box(v.vp.x - 38, sy + 6, 76, 13, 3, goldY(p, sy + 6, sy + 19), () => p.box(v.vp.x - 35, sy + 8, 70, 9, 2, "#6a1a4c", null, 0), GOLD_INK, 1);
  }

  // ---- Shirts on a brass rail ----
  function blouse(p, col, o) {
    const ink = dk(col, 0.6), shade = alpha(dk(col, 0.7), 0.55), hi = "rgba(255,255,255,.75)";
    p.line("M0 9L0 6C0 3.500 3.600 3.200 3.600 0C3.600 -3.800 -3 -3.800 -3 0", "#8a5218", 2); p.line("M0 9L0 6C0 3.500 3.600 3.200 3.600 0C3.600 -3.800 -3 -3.800 -3 0", "#ffe9a8", 0.9);
    const body = "M-8 9C-14 11 -20 12 -23 17C-28 27 -29 42 -28.500 54L-20 55.500C-18.500 46 -17.500 38 -16 32C-15.500 46 -16.500 58 -17.500 70C-8 74.500 8 74.500 17.500 70C16.500 58 15.500 46 16 32C17.500 38 18.500 46 20 55.500L28.500 54C29 42 28 27 23 17C20 12 14 11 8 9Z";
    p.at(2, 3, 1, () => soft(p, body, "rgba(30,4,26,.5)", 6));
    p.shape(body, p.lin(-26, 10, 26, 72, lt(col, 0.3), col, dk(col, 0.16)), () => {
      if (o && o.stripe) p.stripes(-30, 6, 60, 70, 4.6, 1.5, o.stripe, true);
      soft(p, "M-15.500 28C-15 44 -16 56 -17 70M15.500 28C15 44 16 56 17 70", shade, 5, 3);
      soft(p, "M7 40C10 52 9 60 12 72M-7 46C-9 56 -7 64 -9 72", shade, 4, 2.4);
      soft(p, "M-21 20C-25 30 -25 42 -24.500 50M-11 20C-12 32 -10 44 -12 60M4 24C5 36 3 50 5 66", hi, 3.4, 2);
      p.rect(-30, 50.500, 60, 1, alpha(ink, 0.5));
      p.line("M-16 32C-16 26 -17 20 -18 15M16 32C16 26 17 20 18 15", alpha(ink, 0.5), 0.9);
      p.line("M-2 16L-2 74M2 16L2 74", alpha(ink, 0.32), 0.7);
      for (let y = 24; y < 70; y += 9.500) p.oval(0, y, 1.2, 1.2, "#fffaf0", null, alpha(ink, 0.8), 0.6);
    }, ink, 1.4);
    p.fill("M-7 9C-3 6 3 6 7 9L0 16Z", dk(col, 0.45));
    p.shape("M-8 8L0 16L-7 23L-13 12Z", lt(col, 0.45), null, ink, 1); p.shape("M8 8L0 16L7 23L13 12Z", lt(col, 0.36), null, ink, 1);
  }
  function rail(p, q, w, h) {
    const e = w / 2 - 5, top = -h + 21;
    // marble shelf across the feet
    const sl = 0.1;
    block(p, q, -e - 3, -14, e + 3, -8, sl, { front: p.lin(0, -14, 0, -8, "#fff4ee", "#d99aa8"), top: "#e6b8bc", side: "#c98a9c", ink: "#6c2953" });
    [[-e + 17, ["#ff7a6b", "#fff1e4", "#8f7be8"]], [e - 17, ["#fff1e4", "#38b8a8", "#ffcf5e"]]].forEach(([x, cs]) => p.at(x, -15, 1, () => pile(p, 28, cs, 0)));
    [-e, e].forEach((x) => {
      pole(p, x, top - 4, -4, 5);
      p.oval(x, -3, 3.6, 3.6, p.rad(x - 1, -4, 5, "#a8628c", "#3b0c30"), null, "#2b0824", 1);
    });
    // name board carried by the frame
    p.shape(`M${-e} ${top - 2}C${-e} ${top - 26} ${-e * 0.5} ${top - 24} 0 ${top - 40}C${e * 0.5} ${top - 24} ${e} ${top - 26} ${e} ${top - 2}Z`, null, null, GOLD_INK, 5.4);
    p.line(`M${-e} ${top - 2}C${-e} ${top - 26} ${-e * 0.5} ${top - 24} 0 ${top - 40}C${e * 0.5} ${top - 24} ${e} ${top - 26} ${e} ${top - 2}`, "#e6af4b", 3.8);
    p.at(-0.6, -0.8, 1, () => p.line(`M${-e} ${top - 2}C${-e} ${top - 26} ${-e * 0.5} ${top - 24} 0 ${top - 40}C${e * 0.5} ${top - 24} ${e} ${top - 26} ${e} ${top - 2}`, "#fff3c4", 1.1));
    p.box(-e + 7, top - 23, e * 2 - 14, 16, 4, p.lin(0, top - 23, 0, top - 7, "#8f2c62", "#54113f"), null, "#e6af4b", 1.3);
    bar(p, -e - 5, e + 5, top, 5);
    ball(p, -e - 5, top, 4.2); ball(p, e + 5, top, 4.2);
    const items = [["#27b0a2"], ["#a68cf2"], ["#ffc94d"], ["#ff6f61"], ["#fffaf4", { stripe: "rgba(232,84,140,.55)" }]];
    const reach = e - 25;
    [[-1, 0], [1, 1], [-0.5, 2], [0.5, 3], [0, 4]].forEach(([k, i]) => p.at(k * reach, top + 1, i === 4 ? 1.04 : 0.98, () => blouse(p, ...items[i])));
  }
  // Folded clothes; denim gets a leather patch and orange stitching. Sits on y = 0.
  function pile(p, w, cols, denim, seed) {
    const r = rng(seed || 9);
    let y = 0;
    cols.forEach((col) => {
      const h = 7, dx = (r() - 0.5) * 2, x = -w / 2 + dx, ink = dk(col, 0.6);
      y -= h;
      p.box(x, y, w, h + 0.5, [3.5, 1.6, 1.6, 3.5], p.lin(0, y, 0, y + h, lt(col, 0.42), col, dk(col, 0.28)), () => {
        p.line(`M${x + w} ${y + 3.6}L${x + 4} ${y + 3.6}`, alpha(ink, 0.55), 0.8);
        if (denim) { p.line(`M${x + 4} ${y + 1.6}L${x + w} ${y + 1.6}`, "#ffb45e", 0.7, [1.6, 1.1]); p.box(x + w - 9, y + 1.6, 6, 4, 0.6, "#c9793c", null, "#6b3315", 0.6); }
        p.shade(x + w * 0.6, y, w * 0.4, h, "r", ink, 0.3);
      }, ink, 1);
    });
    return -y;
  }

  // ---- Jeans in a lit gold cabinet ----
  function jean(p, col) { // 28 wide, 60 long, waist at y = 0
    const ink = dk(col, 0.66), d = "M-13 0L13 0C14.500 9 15.500 17 15.500 25L13.500 59L2.600 60L0.500 27L-0.500 27L-2.600 60L-13.500 59L-15.500 25C-15.500 17 -14.500 9 -13 0Z";
    p.at(2, 3, 1, () => soft(p, d, "rgba(80,24,30,.6)", 5));
    p.shape(d, p.lin(-14, 0, 14, 40, lt(col, 0.25), col, dk(col, 0.2)), () => {
      for (let i = -30; i < 66; i += 2.2) p.line(`M-17 ${i}L17 ${i + 20}`, "rgba(255,255,255,.09)", 0.6);
      soft(p, "M-7.500 14L-8 50M7.500 14L8 50", "rgba(226,240,255,.6)", 6, 4);
      soft(p, "M-1 26L-4 58M15 20L13 58", alpha(ink, 0.7), 4, 2);
      p.rect(-15, 0, 30, 4.6, dk(col, 0.14)); p.line("M-14 5L14 5", alpha(ink, 0.7), 0.8);
      p.line("M-13.500 5.500C-12 12 -9 14 -5 14M13.500 5.500C12 12 9 14 5 14M0 5L0 19C-2 22 -4 21 -4.600 18", "#ffb45e", 0.9, [1.6, 1]);
      p.line("M-9 0L-9 5.600M9 0L9 5.600", lt(col, 0.2), 1.8);
      p.rect(-16, 53.5, 32, 8, lt(col, 0.42)); p.line("M-15 53.500L15 53.500", alpha(ink, 0.5), 0.8);
    }, ink, 1.3);
    p.oval(0, 2.4, 1.3, 1.3, "#ffd27a", null, "#6b3315", 0.6);
  }
  const DENIM = ["#3f72b8", "#274f8c", "#7faee0", "#1f3a6b", "#5b93d4"];
  function shelves(p, q, w, h) {
    const x0 = -w / 2, x1 = w / 2, t = 0.085, top = -h + 25, base = -8, tall = 65, rows = Math.max(1, Math.round((base - top - tall) / 31)), rh = (base - top - tall) / rows;
    block(p, q, x0, -h, x1, 0, t, { front: goldX(p, x0, x1), top: "#e9b85c", side: "#9a5a20", ink: GOLD_INK }, null, 3);
    p.box(x0 + 3, -h + 3, w - 6, 19, 3, p.lin(0, -h + 3, 0, -h + 22, "#8f2c62", "#54113f"), null, "#ffe9a8", 1);
    p.box(x0 + 5, top, w - 10, base - top, 1, "#ffd9a4", () => {
      const cell = (y0, y1) => {
        const a = push(q, x0 + 5, y1, t), b = push(q, x1 - 5, y1, t), c = push(q, x0 + 5, y0, t);
        p.rect(x0, y0, w, y1 - y0, p.lin(0, y0, 0, y1, "#fff6d4", [0.35, "#ffdba4"], "#e79c6a"));
        p.fill(poly([x0 + 5, y1], [x1 - 5, y1], b, a), p.lin(0, a[1], 0, y1, "#c8775a", "#ffe6c4"));
        p.fill(poly([x0 + 5, y0], [a[0], c[1]], a, [x0 + 5, y1]), "rgba(150,62,40,.36)"); p.fill(poly([x1 - 5, y0], [b[0], c[1]], b, [x1 - 5, y1]), "rgba(150,62,40,.36)");
      };
      cell(top, top + tall);
      const n = w > 104 ? 3 : 3, k = (w - 16) / n;
      bar(p, x0 + 6, x1 - 6, top + 4, 2.6);
      [0, 2, 1].forEach((i) => p.at(x0 + 8 + k * (i + 0.5), top + 3.5, 0.92, () => { p.line("M-8 -2L-8 4M8 -2L8 4", "#ffe9a8", 1.6); jean(p, [DENIM[4], DENIM[1], DENIM[2]][i]); }));
      for (let j = 0; j < rows; j++) {
        const y0 = top + tall + j * rh, y1 = y0 + rh;
        cell(y0, y1);
        for (let i = 0; i < 3; i++) p.at(x0 + 8 + k * (i + 0.5), y1 - 4, 1, () => pile(p, k - 4, [DENIM[(i + j) % 5], DENIM[(i + j + 2) % 5], DENIM[(i * 2 + j + 1) % 5]].slice(0, rh > 27 ? 3 : 2), 1, 9 + i));
        p.box(x0 + 3, y0 - 2, w - 6, 4, 1, goldY(p, y0 - 2, y0 + 2), null, GOLD_INK, 0.8);
        lit(p, () => p.rect(x0 + 5, y0 + 2, w - 10, 7, p.lin(0, y0 + 2, 0, y0 + 9, "rgba(255,246,200,.85)", "rgba(255,246,200,0)")));
      }
      lit(p, () => p.rect(x0 + 5, top, w - 10, 16, p.lin(0, top, 0, top + 16, "rgba(255,246,200,.8)", "rgba(255,246,200,0)")));
    }, GOLD_INK, 1.2);
    p.box(x0 - 3, -h - 4, w + 6, 7, 2, goldY(p, -h - 4, -h + 3), null, GOLD_INK, 1);
    p.box(x0 - 2, -7, w + 4, 7, 1.5, goldY(p, -7, 0), null, GOLD_INK, 1);
  }

  // ---- Lingerie chest ----
  function bra(p, col) { // 44 wide, centred on (0, 0)
    const ink = dk(col, 0.6), s = "M-15 -8C-13 -17 -10 -22 -8 -25M15 -8C13 -17 10 -22 8 -25";
    p.line(s, ink, 2.6); p.line(s, col, 1.5);
    p.shape("M-22 -2L22 -2L20 7L-20 7Z", p.lin(0, -2, 0, 7, col, dk(col, 0.2)), null, ink, 1.1);
    [-1, 1].forEach((k) => p.at(0, 0, [k, 1], () => {
      p.shape("M0.500 4C1 -3 7 -8 15 -9C20 -5 21 2 18 8C12 12 3 11 0.500 4Z", p.rad(9, -2, 14, lt(col, 0.5), col, dk(col, 0.2)), () => { p.dots(0, -10, 22, 22, 4, 0.7, "rgba(255,255,255,.4)"); soft(p, "M5 0C8 -4 12 -5 15 -5", "rgba(255,255,255,.8)", 3, 1.6); }, ink, 1.2);
      p.line("M1.500 2C3 -4 8 -8 15 -9", "#fff1ea", 2.2, [1.4, 1.7]);
    }));
    p.fill("M0 2L-5 -1.500L-5 5ZM0 2L5 -1.500L5 5Z", "#fff1ea"); p.oval(0, 2, 1.4, 1.4, "#ffd27a", null, 0);
  }
  function brief(p, col) { // 28 wide
    p.shape("M-14 0L14 0C14 5 10 7 5 14C3 17 -3 17 -5 14C-10 7 -14 5 -14 0Z", p.lin(0, 0, 0, 16, lt(col, 0.35), col, dk(col, 0.2)), () => p.line("M-14 1.500L14 1.500", "#fff1ea", 2.4, [1.4, 1.6]), dk(col, 0.6), 1.2);
    p.fill("M0 2L-4 -0.500L-4 5ZM0 2L4 -0.500L4 5Z", "#fff1ea");
  }
  function chest(p, q) {
    const col = "#f6bfc9", ink = "#7c2f55", top = -68;
    const a = push(q, -47, top, 0.12), b = push(q, 47, top, 0.12);
    // side, legs, bombe front
    if (q.x > 60) { const e = push(q, 47, -12, 0.12); p.shape(poly([46, top + 4], b, e, [44, -12]), p.lin(44, 0, b[0], 0, "#c97f98", "#8c4670"), null, ink, 1.2); }
    if (q.x < -60) { const e = push(q, -47, -12, 0.12); p.shape(poly([-46, top + 4], a, e, [-44, -12]), p.lin(-44, 0, a[0], 0, "#c97f98", "#8c4670"), null, ink, 1.2); }
    [-1, 1].forEach((k) => p.at(0, 0, [k, 1], () => p.shape("M34 -16L46 -16C48 -8 44 -4 47 0L40 0C40 -5 36 -8 34 -16Z", goldY(p, -16, 0), null, GOLD_INK, 1)));
    const body = `M-45 ${top + 2}C-53 -44 -47 -26 -44 -12C-24 -7 -14 -15 0 -10C14 -15 24 -7 44 -12C47 -26 53 -44 45 ${top + 2}Z`;
    p.shape(body, p.lin(-48, 0, 48, 0, "#e39db0", [0.2, "#ffe4e2"], [0.42, "#f8c8cf"], [0.75, "#e79fb2"], [1, "#b8688a"]), () => {
      p.shade(-52, -34, 104, 26, "b", "#7c2f55", 0.4);
      soft(p, "M-36 -60C-40 -44 -38 -30 -36 -20", "rgba(255,255,255,.9)", 5, 3);
    }, ink, 1.6);
    [[-44, 17], [-25, 14]].forEach(([y, h], i) => {
      const w = i ? 78 : 84, d = rr(-w / 2, y, w, h, 3);
      p.fill(d, "rgba(255,255,255,.2)"); trim(p, d, 1.3);
      [-22, 22].forEach((x) => { ball(p, x, y + h / 2, 2.4); });
    });
    p.line("M-43 -12C-24 -7 -14 -15 0 -10C14 -15 24 -7 43 -12", GOLD_INK, 3.4); p.line("M-43 -12C-24 -7 -14 -15 0 -10C14 -15 24 -7 43 -12", "#f3c866", 2);
    // marble top
    p.shape(poly([-49, top], [49, top], [b[0] + 2, b[1]], [a[0] - 2, a[1]]), p.lin(0, a[1], 0, top, "#e9bcc2", "#fff6f0"), () => p.line(`M-40 ${top - 3}C-20 ${top - 12} 0 ${top - 6} 30 ${top - 16}M10 ${top - 2}L40 ${top - 12}`, "rgba(200,120,150,.5)", 0.9), ink, 1.2);
    p.box(-50, top, 100, 5, 2, p.lin(0, top, 0, top + 5, "#fffaf6", "#dba4b0"), null, ink, 1.1);
    // open top drawer, pulled towards the player
    p.rect(-41, top + 5, 82, 11, "#4b0d33");
    p.at(-26, -60, 1, () => { brief(p, "#ff5d8f"); }, -0.1);
    p.at(26, -59, 0.95, () => { brief(p, "#8c6be8"); }, 0.12);
    p.at(0, -55, 0.86, () => bra(p, "#fff0ea"), 0.02);
    [-13, 12, 38].forEach((x, i) => p.shape(`M${x - 7} -50C${x - 6} -60 ${x + 5} -61 ${x + 7} -50Z`, ["#ffd9e2", "#e02a48", "#ffb3c7"][i], () => p.line(`M${x - 6} -53C${x - 3} -59 ${x + 3} -59 ${x + 6} -53`, "#fff", 1.4, [1.2, 1.5]), "#8c2c50", 1));
    p.at(0, 3, 1, () => soft(p, rr(-46, -51, 92, 14, 3), "rgba(90,20,60,.6)", 5));
    p.box(-46, -52, 92, 15, 3, p.lin(-46, 0, 46, 0, "#f2b6c2", [0.25, "#fff0ec"], [0.6, "#f8c8cf"], "#cf8aa2"), () => p.shade(-46, -44, 92, 8, "b", "#a5506f", 0.4), ink, 1.4);
    trim(p, rr(-42, -49, 84, 9, 2), 1.1);
    [-22, 22].forEach((x) => ball(p, x, -44, 2.6));
    // satin bust wearing the best set, scent and roses beside it
    const ty = top - 9;
    p.at(2, ty, 1, () => {
      soft(p, oval(0, 0, 16, 4), "rgba(110,40,80,.6)", 5);
      p.shape("M-9 0C-9 -3 9 -3 9 0C9 3 -9 3 -9 0Z", goldX(p, -9, 9), null, GOLD_INK, 0.9); pole(p, 0, -9, 0, 3.6);
      p.shape("M-6 -48C-5 -44 -8 -41 -15 -38C-19 -36 -19 -31 -17 -26C-15 -20 -13 -16 -14 -8C-8 -5 8 -5 14 -8C13 -16 15 -20 17 -26C19 -31 19 -36 15 -38C8 -41 5 -44 6 -48Z", p.lin(-17, 0, 17, 0, "#e9b5a8", [0.3, "#fff4ea"], [0.65, "#f6d3c4"], "#c98a8c"), () => soft(p, "M-12 -20C-10 -14 -11 -10 -12 -8M12 -22C10 -14 11 -10 12 -8", "rgba(170,90,90,.6)", 4, 2), "#8c4a58", 1.3);
      ball(p, 0, -49, 3); p.at(0, -26, 0.86, () => bra(p, "#e0203f"));
    });
    p.at(-32, ty + 2, 1, () => { soft(p, oval(0, 0, 8, 2.4), "rgba(110,40,80,.6)", 4); p.box(-6, -13, 12, 13, 2.5, p.lin(-6, 0, 6, 0, "#ffd9a8", "#ff9fb8", "#d85f92"), () => p.rect(-4.5, -12, 2, 11, "rgba(255,255,255,.85)"), "#8c2c50", 1); p.box(-2.500, -17, 5, 4, 0.6, goldX(p, -2.5, 2.5), null, GOLD_INK, 0.7); ball(p, 0, -19, 3); });
    p.at(33, ty + 2, 0.62, () => vase(p, ["#ff8fb0", "#ffd9d6", "#e0476f"], 5, 6));
  }

  // ---- Jewelry in a glass case ----
  function gem(p, x, y, r, col) {
    p.shape(`M${x - r} ${y - r * 0.25}L${x - r * 0.55} ${y - r * 0.8}L${x + r * 0.55} ${y - r * 0.8}L${x + r} ${y - r * 0.25}L${x} ${y + r}Z`, p.lin(x - r, y - r, x + r, y + r, "#ffffff", lt(col, 0.4), col, dk(col, 0.2)), () => p.line(`M${x - r} ${y - r * 0.25}L${x + r} ${y - r * 0.25}M${x - r * 0.4} ${y - r * 0.25}L${x} ${y + r}L${x + r * 0.4} ${y - r * 0.25}`, "rgba(255,255,255,.8)", 0.6), dk(col, 0.5), 0.8);
  }
  function vitrine(p, q) {
    const x0 = -46, x1 = 46, base = -33, top = -98, t = 0.12, ink = "#3b0c30";
    block(p, q, x0 - 2, base, x1 + 2, -3, t, { front: p.lin(x0, 0, x1, 0, "#6a1a4c", [0.3, "#a53d78"], [0.6, "#7a2058"], "#48103a"), top: "#7a2058", side: "#48103a", ink }, () => { p.shade(x0 - 2, -16, 96, 14, "b", "#2b0824", 0.5); }, 2);
    trim(p, rr(x0 + 4, base + 5, 84, 21, 2), 1.4);
    p.box(x0 - 4, -5, 100, 5, 1.5, goldY(p, -5, 0), null, GOLD_INK, 1);
    // inside: back glass, velvet bed, light from the top
    const a = push(q, x0, top, t), b = push(q, x1, top, t), e = push(q, x1, base, t), f = push(q, x0, base, t);
    p.fill(poly(a, b, e, f), p.lin(0, a[1], 0, e[1], "rgba(255,240,214,.62)", "rgba(255,196,186,.4)"));
    p.fill(poly([x0, base], [x1, base], e, f), p.lin(0, f[1], 0, base, "#5a1240", "#b8447e"));
    p.line(poly(a, b, e, f), GOLD_INK, 2.4); p.line(poly(a, b, e, f), "#e6af4b", 1.4);
    lit(p, () => p.at((a[0] + b[0]) / 2, top + 6, [44, 66], () => { p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,240,200,.75)"], [1, "rgba(255,220,180,0)"]); p.c.fillRect(-1, -0.4, 2, 1.4); }));
    const m = push(q, 0, base, t * 0.5);
    p.at(m[0], m[1], 1, () => {
      soft(p, oval(0, 0, 20, 5), "rgba(40,2,28,.7)", 5);
      p.shape("M-7 -58C-6 -50 -8 -46 -17 -42C-25 -38 -25 -28 -20 -20C-16 -12 -14 -6 -15 0C-6 3 6 3 15 0C14 -6 16 -12 20 -20C25 -28 25 -38 17 -42C8 -46 6 -50 7 -58C3 -60 -3 -60 -7 -58Z", p.lin(-22, 0, 22, 0, "#4d0f3a", [0.28, "#a83674"], [0.55, "#7a1c56"], "#3b0a2c"), () => soft(p, "M-15 -36C-19 -30 -17 -20 -13 -12", "rgba(255,150,205,.75)", 5, 3), "#2b0824", 1.4);
      for (let i = 0; i <= 16; i++) { const k = i / 16, x = lerp(-13, 13, k), y = -45 + Math.sin(k * Math.PI) * 18; p.oval(x, y, 1.9, 1.9, p.rad(x - 0.6, y - 0.6, 2.6, "#ffffff", "#e6f3ff", "#a4c4f0"), null, "#5a6aa8", 0.5); }
      [-8, 8].forEach((x) => gem(p, x, -26, 3, "#59b8ff")); gem(p, 0, -21, 6, "#2f8cff");
    });
    // rings and a bracelet
    const l = push(q, -32, base, t * 0.38), r = push(q, 32, base, t * 0.38);
    p.at(l[0], l[1], 1, () => { p.shape("M-6 0L-2 -20C-1 -22 1 -22 2 -20L6 0Z", p.lin(-6, 0, 6, 0, "#fff6ee", "#e3aeb4"), null, "#8c4a68", 1); [[-6, 4.6], [-14, 3.4]].forEach(([y, rx]) => { p.oval(0, y, rx, 1.6, null, null, "#8a5218", 2.2); p.oval(0, y, rx, 1.6, null, null, "#ffe08a", 1.2); }); gem(p, 0, -15, 3.6, "#ff3f6e"); });
    p.at(r[0], r[1], 1, () => { p.box(-10, -8, 20, 9, 3, p.lin(0, -8, 0, 1, "#fff6ee", "#d99aa8"), null, "#8c4a68", 1); const d = oval(0, -9, 8, 6); p.line(d, "#8a5218", 4); p.line(d, "#f3c866", 2.8); p.at(-0.4, -0.5, 1, () => p.line(d, "#fffbe4", 0.8)); [-6, 0, 6].forEach((x) => gem(p, x, -4 + (x ? -1.5 : 0.6), 2.2, "#3fd0a0")); });
    // glass front, side and top with their streaks
    if (q.x > x1) p.shape(poly([x1, top], b, e, [x1, base]), "rgba(255,214,236,.16)", null, "#c98a34", 1);
    if (q.x < x0) p.shape(poly([x0, top], a, f, [x0, base]), "rgba(255,214,236,.16)", null, "#c98a34", 1);
    p.shape(poly([x0, top], [x1, top], b, a), p.lin(0, a[1], 0, top, "rgba(255,226,240,.5)", "rgba(255,255,255,.72)"), null, "#a5641f", 1.2);
    p.clip(rr(x0, top, 92, base - top, 0), () => {
      p.rect(x0, top, 92, 66, "rgba(255,220,240,.07)");
      p.fill(`M${x0 + 8} ${base}L${x0 + 36} ${top}L${x0 + 47} ${top}L${x0 + 19} ${base}Z`, "rgba(255,255,255,.2)"); p.fill(`M${x0 + 24} ${base}L${x0 + 52} ${top}L${x0 + 55} ${top}L${x0 + 27} ${base}Z`, "rgba(255,255,255,.26)"); p.fill(`M${x1 - 12} ${base}L${x1 + 6} ${top + 20}L${x1 + 6} ${base}Z`, "rgba(255,170,210,.16)");
    });
    pole(p, x0, top - 1, base + 1, 3.6); pole(p, x1, top - 1, base + 1, 3.6); bar(p, x0 - 2, x1 + 2, top, 4); bar(p, x0 - 4, x1 + 4, base, 5);
    star(p, m[0] - 3, m[1] - 24, 6, 0.95); star(p, l[0] + 3, l[1] - 17, 4, 0.9);
  }

  // ---- Socks in a gilded basket ----
  function sock(p, a, b, kind) { // about 24 x 38, cuff at the top, toe to the right
    const d = "M-7 -20L6 -20L6.500 0C7 6 17 6 18 13C18.500 19 9 21 1 18C-6 15 -8 8 -7.500 0Z";
    p.at(1, 2.5, 1, () => soft(p, d, "rgba(70,16,40,.55)", 4));
    p.shape(d, p.lin(-8, -20, 14, 20, lt(a, 0.35), a, dk(a, 0.2)), () => {
      if (kind === 1) p.stripes(-10, -11, 32, 26, 6, 2.8, b);
      if (kind === 2) p.dots(-9, -10, 30, 32, 6.4, 1.5, b);
      if (kind === 3) p.at(0, -1, 0.42, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, b)));
      p.fill("M11 4L22 4L22 24L9 24C13 17 13 10 11 4Z", b); p.fill("M-10 5C-3 5 0 10 -2 19L-10 20Z", b);
      p.rect(-9, -21, 18, 7.500, lt(b, 0.25)); p.stripes(-8, -21, 16, 7.500, 2.6, 0.8, alpha(dk(b, 0.6), 0.35), true);
      soft(p, "M-4 -12L-4 4C-3 10 2 13 9 14", "rgba(255,255,255,.7)", 3, 2);
      p.shade(-9, 6, 30, 16, "b", dk(a, 0.7), 0.35);
    }, dk(a, 0.62), 1.4);
  }
  function rolled(p, x, y, r, a, b) {
    p.oval(x, y, r, r * 0.88, p.rad(x - r * 0.35, y - r * 0.4, r * 1.5, lt(a, 0.5), a, dk(a, 0.35)), () => { p.line(`M${x - r} ${y - 1}C${x - r * 0.3} ${y - r * 0.7} ${x + r * 0.4} ${y - r * 0.6} ${x + r} ${y - 0.5}M${x - r} ${y + 3.5}C${x - r * 0.3} ${y - 0.6} ${x + r * 0.4} ${y} ${x + r} ${y + 4.5}`, b, 2.2); }, dk(a, 0.6), 1.3);
    p.line(`M${x + r * 0.2} ${y - r * 0.5}C${x + r * 0.8} ${y - r * 0.3} ${x + r * 0.7} ${y + r * 0.5} ${x + r * 0.1} ${y + r * 0.35}`, dk(a, 0.5), 1);
  }
  function basket(p) {
    const rx = 42, ry = 11, y0 = -45, bx = 33, by = 7;
    [-1, 1].forEach((k) => { ball(p, k * 24, -3, 4); });
    p.oval(0, y0, rx, ry, "#5a1c14", null, GOLD_INK, 1.4);
    [["#8f7be8", "#ffe9a8", -27, -51, 9], ["#38c4b0", "#fffaf0", -10, -55, 10], ["#ff8a5c", "#fff1d8", 11, -55, 10], ["#5aa9f0", "#fffaf0", 28, -51, 9]].forEach(([a, b, x, y, r]) => rolled(p, x, y, r, a, b));
    p.at(-17, -62, 0.92, () => sock(p, "#ff4f86", "#fff1e4", 1), -0.42);
    p.at(19, -61, 0.92, () => sock(p, "#ffd04d", "#e0476f", 2), 0.34);
    p.at(0, -59, 0.98, () => sock(p, "#fffaf4", "#e02a48", 3), -0.04);
    rolled(p, -27, -44, 9, "#ffd04d", "#e0476f"); rolled(p, 27, -44, 9, "#ff4f86", "#fff1e4"); rolled(p, -9, -42, 9, "#5aa9f0", "#fffaf0"); rolled(p, 10, -42, 9, "#38c4b0", "#ffe9a8");
    // woven front
    const body = new Path2D();
    body.ellipse(0, y0, rx, ry, 0, Math.PI, 0, true); body.lineTo(bx, -7); body.ellipse(0, -7, bx, by, 0, 0, Math.PI); body.closePath();
    p.shape(body, "#8a4a14", () => {
      const rows = 7;
      for (let j = 0; j < rows; j++) {
        const k = (j + 0.5) / rows, y = lerp(y0, -7, k), a = lerp(rx, bx, k), b = lerp(ry, by, k), n = 17;
        for (let i = 0; i < n; i++) {
          const g = ((i + (j % 2 ? 0.5 : 0)) / n) * Math.PI, x = -Math.cos(g) * a, yy = y + Math.sin(g) * b, ww = Math.max(1.6, Math.sin(g) * a * 0.2), l = 0.5 + 0.5 * Math.cos(g * 1.25 - 0.9);
          p.box(x - ww / 2, yy - 2.7, ww, 5.2, 2, p.lin(0, yy - 3, 0, yy + 3, mix("#b8772a", "#fff3c4", l), mix("#8a4e18", "#f0b94e", l), mix("#5f3010", "#c98a34", l)), null, "rgba(90,42,10,.75)", 0.6);
        }
      }
      p.shade(0, -50, 44, 56, "r", "#5a1c30", 0.45); p.shade(-44, -16, 88, 18, "b", "#5a1c30", 0.4);
    }, GOLD_INK, 1.6);
    // satin lining turned over the rim
    let d = `M${-rx} ${y0}`;
    const n = 9, pt = (i, dy) => { const g = Math.PI * (i / n); return [-Math.cos(g) * (rx + 1), y0 + Math.sin(g) * (ry + 0.5) + dy]; };
    const up = [];
    for (let i = 0; i <= n; i++) up.push(pt(i, -1));
    d = "M" + up.map((q) => q.join(" ")).join("L");
    for (let i = n; i > 0; i--) { const a = pt(i, 5), b = pt(i - 1, 5); d += `${i === n ? "L" + a.join(" ") : ""}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 9} ${b.join(" ")}`; }
    d += "Z";
    p.at(0, 2, 1, () => soft(p, d, "rgba(70,20,10,.6)", 4));
    p.shape(d, p.lin(-rx, 0, rx, 0, "#ff8fb4", [0.3, "#fff0f0"], [0.6, "#ff9fc0"], "#d8568c"), () => { for (let i = 1; i < n; i++) { const a = pt(i, 0); p.line(`M${a[0]} ${a[1] - 3}L${a[0]} ${a[1] + 8}`, "rgba(180,40,100,.4)", 1.2); } }, "#a52c64", 1.2);
    // bow
    p.at(0, y0 + 19, 1, () => { p.shape("M0 0C-5 -8 -14 -8 -14 -1C-14 6 -5 6 0 0C5 -8 14 -8 14 -1C14 6 5 6 0 0Z", p.lin(0, -7, 0, 6, "#ff8fb4", "#e0317a"), null, "#8c1c50", 1.2); p.oval(0, -0.5, 3, 3, "#ff5d98", null, "#8c1c50", 1); });
  }

  // ---- Earrings on a gold tree ----
  function earring(p, kind) {
    p.line("M0 0C2.400 -3 2.400 -5 0 -5", "#ffe08a", 1);
    if (kind === 0) { const d = oval(0, 9, 7.6, 8.4); p.line(d, GOLD_INK, 4); p.line(d, "#f0b94e", 2.8); p.at(-0.6, -0.5, 1, () => p.line(d, "#fffbe4", 0.9)); }
    if (kind === 1) { gem(p, 0, 3, 3.6, "#ff5d98"); p.shape("M0 7C5 12 6.500 17 0 22C-6.500 17 -5 12 0 7Z", p.lin(-5, 8, 5, 22, "#ffd0dc", "#ff2f5c", "#a30d38"), () => p.fill("M-2.500 13C-3.500 16 -3 18 -1.500 19C-1.500 16 -1.500 14 -2.500 13Z", "#fff"), "#6e0a2c", 1); p.line("M0 7C5 12 6.500 17 0 22C-6.500 17 -5 12 0 7Z", "#ffd27a", 0.7); }
    if (kind === 2) { p.shape("M-4.500 1L4.500 1L4.500 8L0 11L-4.500 8Z", p.lin(-4, 0, 4, 11, "#d8fff0", "#2fd09a", "#0f7a5c"), () => p.line("M-2 1L-2 9M2 1L2 9M-4 4L4 4", "rgba(255,255,255,.6)", 0.6), "#0d4a3c", 1); p.oval(0, 16, 4, 4, p.rad(-1.4, 14.5, 6, "#ffffff", "#fff0f0", "#d9a8c0"), null, "#8c5a78", 0.9); }
  }
  function tree(p) {
    // drum pedestal
    const w = 34;
    p.shape("M-34 -32L-34 -4C-34 5 34 5 34 -4L34 -32Z", p.lin(-w, 0, w, 0, "#c98a9c", [0.22, "#fff4ee"], [0.45, "#fbdcd8"], [0.75, "#dd9fb0"], "#9c587c"), () => { for (let i = -3; i <= 3; i++) p.line(`M${i * 9.6} -30L${i * 9.6} 6`, "rgba(150,70,110,.22)", 1.6); p.shade(-35, -14, 70, 18, "b", "#7c2f55", 0.35); }, "#7c2f55", 1.5);
    [[-30, 3.4], [-3, 3.4]].forEach(([y, lw]) => { const d = `M-34 ${y}C-34 ${y + 9} 34 ${y + 9} 34 ${y}`; p.line(d, GOLD_INK, lw + 1.2); p.line(d, "#e6af4b", lw); p.at(0, -0.8, 1, () => p.line(d, "#fff3c4", 1)); });
    p.oval(0, -34, 37, 9, p.lin(-36, 0, 36, 0, "#ffe9e4", "#fffaf6", "#e6b4be"), () => p.line("M-30 -34C-10 -39 6 -29 30 -36", "rgba(200,120,150,.5)", 1), "#7c2f55", 1.4);
    soft(p, oval(1, -34, 17, 4), "rgba(120,50,90,.6)", 5);
    p.oval(0, -36, 13, 3.6, goldX(p, -13, 13), null, GOLD_INK, 1);
    pole(p, 0, -112, -37, 4); ball(p, 0, -48, 3.6); ball(p, 0, -84, 3.6);
    const arm = (d, w2) => { p.line(d, GOLD_INK, w2 + 1.6); p.line(d, "#e6af4b", w2); p.at(-0.4, -0.7, 1, () => p.line(d, "#fffbe4", w2 * 0.35)); };
    arm("M0 -76C-10 -92 -30 -92 -34 -78M0 -76C10 -92 30 -92 34 -78", 2.8); arm("M0 -104C-6 -116 -17 -116 -19 -105M0 -104C6 -116 17 -116 19 -105", 2.4);
    [[-34, -76, 1], [34, -76, 1], [-17, -82, 0], [17, -82, 0], [-19, -103, 2], [19, -103, 2]].forEach(([x, y, k]) => p.at(x, y, k === 1 ? 1.2 : k ? 1.08 : 1.12, () => earring(p, k)));
    p.at(0, -118, 0.62, () => p.at(-72, -24, 1, () => p.shape(LOGO.heart, goldY(p, 12, 36), null, GOLD_INK, 1.8)));
    star(p, -31, -58, 5, 0.95); star(p, 20, -96, 4, 0.9); star(p, -23, -72, 3.4, 0.9);
  }

  // ---- Decor ----
  function rose(p, x, y, r, col) {
    const ink = alpha(dk(col, 0.55), 0.7);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + x; p.oval(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.46, r * 0.56, r * 0.52, p.rad(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.7, r * 0.9, lt(col, 0.35), col), null, ink, 0.7); }
    p.oval(x, y, r * 0.62, r * 0.58, p.rad(x - r * 0.2, y - r * 0.2, r * 0.8, lt(col, 0.2), dk(col, 0.22)), null, ink, 0.7);
    p.line(`M${x - r * 0.42} ${y}C${x - r * 0.3} ${y - r * 0.5} ${x + r * 0.4} ${y - r * 0.46} ${x + r * 0.4} ${y + r * 0.02}C${x + r * 0.34} ${y + r * 0.42} ${x - r * 0.2} ${y + r * 0.36} ${x - r * 0.2} ${y + r * 0.04}C${x - r * 0.14} ${y - r * 0.2} ${x + r * 0.16} ${y - r * 0.2} ${x + r * 0.16} ${y + r * 0.04}`, lt(col, 0.6), r * 0.12);
  }
  function vase(p, cols, n, seed) { // about 46 wide, 66 tall
    const r = rng(seed);
    soft(p, oval(1, 0, 14, 4), "rgba(70,10,50,.6)", 5);
    for (let i = 0; i < 16; i++) { const a = -Math.PI * (0.04 + 0.92 * r()), d = 12 + r() * 12; p.at(Math.cos(a) * d, -38 + Math.sin(a) * d * 0.8, 1, () => p.shape("M0 4C-6 0 -5 -8 0 -13C5 -8 6 0 0 4Z", ["#2f8a6a", "#4fae7c", "#1f6a58"][i % 3], () => p.line("M0 4L0 -11", "rgba(190,255,214,.5)", 0.7), "#134a42", 0.8), a + Math.PI / 2); }
    p.shape("M-7 -30C-6 -25 -14 -20 -14 -11C-14 -3 -9 0 -6 0L6 0C9 0 14 -3 14 -11C14 -20 6 -25 7 -30Z", goldX(p, -14, 14), () => p.shade(-14, -10, 28, 10, "b", "#5f3010", 0.4), GOLD_INK, 1.2);
    for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0.5; rose(p, (k - 0.5) * 36, -42 - Math.sin(k * Math.PI) * 14 + (i % 2) * 8, 8.5 + r() * 2, cols[i % cols.length]); }
    rose(p, -4, -38, 9, cols[1]); rose(p, 9, -36, 8, cols[0]);
  }
  function shopper(p, w, h, col, foil) { // gift bag with the logo
    const ink = dk(col, 0.62);
    p.shape("M" + w * 0.5 + " " + -h + "L" + (w * 0.5 + 7) + " " + (-h - 4) + "L" + (w * 0.5 + 7) + " -5L" + w * 0.5 + " 0Z", dk(col, 0.3), null, ink, 1.1);
    p.shape(`M${-w * 0.4} ${-h}L${-w * 0.3} ${-h - 9}L${-w * 0.1} ${-h - 3}L${w * 0.06} ${-h - 11}L${w * 0.24} ${-h - 3}L${w * 0.42} ${-h - 8}L${w * 0.46} ${-h}Z`, "#fff6f0", () => p.shade(-w, -h - 5, w * 2, 6, "b", "#d99aa8", 0.5), "#c98a9c", 0.9);
    const hd = `M${-w * 0.22} ${-h + 4}C${-w * 0.22} ${-h - 17} ${w * 0.22} ${-h - 17} ${w * 0.22} ${-h + 4}`;
    p.line(hd, GOLD_INK, 2.6); p.line(hd, "#f3c866", 1.5);
    p.box(-w / 2, -h, w, h, 0.8, p.lin(-w / 2, -h, w / 2, 0, lt(col, 0.3), col, dk(col, 0.14)), () => { p.shade(-w / 2, -h * 0.4, w, h * 0.4, "b", ink, 0.3); p.fill(`M${-w / 2} ${-h}L${-w * 0.2} ${-h}L${-w / 2} ${-h * 0.4}Z`, "rgba(255,255,255,.16)"); }, ink, 1.3);
    const s = (w * 0.8) / 420;
    p.at(-210 * s, -h * 0.5 - 60 * s, s, () => { LOGO.word.forEach((d) => p.line(d, foil, 17)); p.fill(LOGO.heart, foil); });
    ball(p, -w * 0.22, -h + 4, 1.4); ball(p, w * 0.22, -h + 4, 1.4);
  }
  // Evening gown on a dress form, 146 tall.
  function gown(p) {
    const col = "#ff9a86";
    p.line("M0 -30L0 -4M0 -7L-13 0M0 -7L13 0M0 -7L2 1", GOLD_INK, 4.4); p.line("M0 -30L0 -4M0 -7L-13 0M0 -7L13 0M0 -7L2 1", "#e6af4b", 3);
    p.shape("M-6 -136C-5 -130 -9 -127 -16 -124C-19 -121 -18 -114 -15 -108L15 -108C18 -114 19 -121 16 -124C9 -127 5 -130 6 -136Z", p.lin(-16, 0, 16, 0, "#d99aa0", "#fff4ea", "#e9b5a8"), null, "#8c4a58", 1.2);
    p.box(-6.5, -140, 13, 5, 2, goldY(p, -140, -135), null, GOLD_INK, 0.8); ball(p, 0, -143, 3.6);
    const d = "M-15 -118C-10 -113 -5 -113 0 -118C5 -113 10 -113 15 -118C16 -106 12 -98 9.500 -91C12 -72 22 -38 31 -14C24 -8 18 -13 11 -9C4 -13 -4 -8 -11 -10C-18 -13 -25 -8 -31 -14C-22 -38 -12 -72 -9.500 -91C-12 -98 -16 -106 -15 -118Z";
    p.shape(d, p.lin(-28, 0, 28, 0, "#e0476f", [0.3, "#ffc2b0"], [0.5, col], [0.8, "#e0476f"], "#9c2058"), () => {
      soft(p, "M-4 -88C-8 -60 -16 -34 -20 -12M4 -88C8 -60 14 -34 17 -12M0 -86L-2 -10", "rgba(130,16,66,.6)", 5, 3);
      soft(p, "M-7 -86C-12 -60 -21 -36 -25 -16M1 -84C2 -60 6 -36 7 -12", "rgba(255,240,226,.85)", 4, 2.4);
      p.rect(-14, -94, 28, 6, "#a3205c"); p.fill("M-1 -91L-8 -96L-8 -86ZM-1 -91L6 -96L6 -86Z", "#ffd27a");
      const r = rng(4); for (let i = 0; i < 90; i++) { const y = -116 + r() * 104, x = (r() - 0.5) * (18 + (y + 116) * 0.5); p.oval(x, y, 0.5 + r() * 0.7, 0.5 + r() * 0.7, r() < 0.5 ? "#fff" : "#ffe9a8", null, 0); }
    }, "#8c1c50", 1.5);
    star(p, -6, -106, 4, 0.9); star(p, 10, -52, 4.6, 0.85); star(p, -15, -34, 3.6, 0.8);
  }
  // Tall arched mirror on a gold stand, 60 x 158.
  function mirror(p) {
    const d = (g) => `M${-25 - g} ${-7 + g}L${-25 - g} -124C${-25 - g} ${-160 - g} ${25 + g} ${-160 - g} ${25 + g} -124L${25 + g} ${-7 + g}Z`;
    p.line("M-27 -10L-31 0M27 -10L31 0", GOLD_INK, 5); p.line("M-27 -10L-31 0M27 -10L31 0", "#e6af4b", 3.4);
    p.shape(d(0), p.lin(-25, -150, 25, 0, "#ffd3e4", [0.25, "#c77aa8"], [0.55, "#8c4684"], [0.8, "#d98aa0"], "#ffe0cc"), () => {
      p.rect(-26, -44, 52, 40, p.lin(0, -44, 0, -4, "#b8688a", "#f6d3cc")); p.rect(-26, -46, 52, 2.4, "#e6af4b");
      lit(p, () => { soft(p, "M-16 -112C-6 -118 6 -106 17 -114", "rgba(255,60,150,.9)", 9, 5); p.glow(12, -128, 22, WARM, 0.6); });
      p.fill("M-25 -40L6 -152L18 -152L-14 -4L-25 -4Z", "rgba(255,255,255,.26)"); p.fill("M-4 -4L25 -110L25 -92L2 -4Z", "rgba(255,255,255,.16)");
      soft(p, d(0), "rgba(60,8,50,.7)", 6, 3);
    }, "#6e2434", 1.2);
    trim(p, d(2.6), 5); p.line(d(5.8), "#8a5218", 0.8);
    p.shape("M-14 -152C-10 -162 -4 -158 0 -166C4 -158 10 -162 14 -152C6 -156 -6 -156 -14 -152Z", goldY(p, -166, -152), null, GOLD_INK, 1);
  }
  function pouf(p) { // buttoned velvet stool, 74 x 36
    [-26, 26].forEach((x) => p.shape(`M${x - 3} -8L${x + 3} -8L${x + 1.5} 0L${x - 1.5} 0Z`, goldX(p, x - 3, x + 3), null, GOLD_INK, 0.9));
    p.shape("M-37 -27L-35 -9C-33 -2 33 -2 35 -9L37 -27Z", p.lin(-37, 0, 37, 0, "#8c1c48", [0.28, "#f0688f"], [0.6, "#c2305f"], "#6e1238"), () => { for (let i = -4; i <= 4; i++) soft(p, `M${i * 8} -20L${i * 7.6} 0`, "rgba(70,4,40,.7)", 3, 1.6); }, "#5a0c30", 1.5);
    p.oval(0, -27, 37, 10, p.rad(-10, -32, 46, "#ff9ab4", "#d8436f", "#9c1f4c"), () => { [[-20, -28], [0, -31], [20, -28], [-10, -23], [11, -23]].forEach(([x, y]) => { soft(p, oval(x, y, 4, 1.8), "rgba(80,4,44,.8)", 3); p.oval(x, y, 1.6, 1, "#ffd27a", null, 0); }); }, "#5a0c30", 1.4);
    p.line("M-36.500 -24C-33 -14 33 -14 36.500 -24", "#8a5218", 3); p.line("M-36.500 -24C-33 -14 33 -14 36.500 -24", "#f3c866", 1.7);
  }
  function rug(p, v) {
    const { x, y, rx, ry } = v.rug;
    soft(p, oval(x, y + 2, rx, ry), "rgba(66,10,58,.6)", 8);
    p.at(x, y, [1, ry / rx], () => {
      for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU; p.line(`M${Math.cos(a) * rx} ${Math.sin(a) * rx}L${Math.cos(a + 0.01) * (rx + 7)} ${Math.sin(a + 0.01) * (rx + 7)}`, i % 2 ? "#f3c866" : "#c98a34", 2.4); }
      p.oval(0, 0, rx, rx, p.rad(-rx * 0.2, -rx * 0.4, rx * 1.3, "#b83a7c", "#7d1c58", "#4b0d38"), () => {
        const r = rng(8); for (let i = 0; i < 260; i++) { const a = r() * TAU, q = Math.sqrt(r()) * rx; p.line(`M${Math.cos(a) * q} ${Math.sin(a) * q}l${2 + r() * 5} ${2 + r() * 4}`, r() < 0.5 ? "rgba(255,150,205,.16)" : "rgba(40,2,30,.2)", 1.4); }
      }, "#3b0a2c", 1.4);
      [[0.9, 3.4], [0.82, 1.2], [0.44, 1.6]].forEach(([k, lw]) => p.oval(0, 0, rx * k, rx * k, null, null, "#e6af4b", lw));
      for (let i = 0; i < 16; i++) p.at(0, 0, 1, () => p.at(0, -rx * 0.63, rx / 105, () => { p.fill("M0 -13C8 -5 7 6 0 13C-7 6 -8 -5 0 -13Z", i % 2 ? "rgba(255,150,190,.55)" : "rgba(243,200,102,.7)"); }), (i / 16) * TAU);
      p.oval(0, 0, rx * 0.34, rx * 0.34, "rgba(255,150,190,.3)", null, 0);
    });
    lit(p, () => p.at(x, y - ry * 0.2, [rx * 0.8, ry * 0.7], () => { p.c.fillStyle = p.rad(0, 0, 1, [0, "rgba(255,90,170,.34)"], [1, "rgba(255,90,170,0)"]); p.c.fillRect(-1, -1, 2, 2); }));
  }

  // ---- The room ----
  A.rooms[3] = {
    ink: INK, h: 452, minW: 345,
    layout(W, H, bleed) {
      const wide = W >= 600, ex = Math.max(0, H - 452), cx = W / 2;
      // Short phones drop the floor line so the sign can sit under the chandelier and clear the side tags.
      const short = W < 600 && ex < 40;
      const F = (short ? 324 : 292) + ex * 0.58, back = F + 12, front = H - 6, mid = back + (front - back) * 0.51;
      const v = { W, H, F, ex, wide, back, mid, front, vp: { x: cx, y: F - 178 }, bleed: bleed || { t: 80, b: 120, l: 0, r: 0 } };
      const pw = wide ? lerp(290, 360, (W - 600) / 300) : Math.min(W - 40, 340), ph = pw * 0.44;
      // The shortest phone has no spare wall, so the sign drops to leave the chandelier in view.
      const py = wide ? 4 : short ? 42 : 2 + ex * 0.42;
      v.sign = { x: cx - pw / 2, y: py, w: pw, h: ph };
      // wide rooms spread out instead of stretching anything
      const s = (W - 600) / 304, g = W > 904 ? 1 + Math.min(0.32, ((W - 904) / 904) * 0.8) : 1;
      const at = (a, b) => lerp(a, b, s) * g;
      const xl = 54 + Math.max(0, W - 354) * 0.12, xr = W - xl;
      const spot = (x, y, w, h, up) => ({ x: x - w / 2, y: y - h, w, h, bx: x, by: y - up, cx: x, fy: y });
      const nw = wide ? lerp(150, 212, s) : 118, ny = py + ph + 13, nh = Math.min(wide ? 84 : 112, F - 36 - ny);
      const rh = wide ? 146 : 134 + ex * 0.1, sh = wide ? 152 : 150 + ex * 0.13;
      v.store = {
        bags: { x: cx - nw / 2, y: ny, w: nw, h: nh, bx: cx, by: ny + nh + 12 },
        shirts: spot(wide ? cx - at(190, 250) : xl, back, wide ? 118 : 100, rh, rh - 6),
        jeans: spot(wide ? cx + at(190, 250) : xr, back, wide ? 110 : 98, sh, sh - 12),
        underwear: spot(wide ? cx - at(245, 362) : xl - 2, mid, 100, 100, 11),
        jewelry: spot(wide ? cx + at(245, 362) : xr + 2, mid + 2, 100, 104, 8),
        socks: spot(wide ? cx - at(150, 208) : xl, front, 88, 84, 21),
        earrings: spot(wide ? cx + at(150, 206) : xr + 2, front, 82, 118, 15),
      };
      // "Underwear 0/4" is the longest tag, so on phones it sits a little further in.
      if (!wide) { v.store.underwear.bx = Math.max(xl, 61); v.store.jewelry.bx = Math.min(xr, W - 61); }
      v.rug = { x: cx, y: lerp(mid, front, wide ? 0.38 : 0.44), rx: wide ? at(110, 158) : 88 + (W - 345) * 0.2, ry: wide ? 34 : 25 + ex * 0.03 };
      // The open floor between the basket and the earring tree, so nobody hides behind the stock.
      v.lane = { x0: v.store.socks.x + 88 + 20, x1: v.store.earrings.x - 14, y0: mid + 16, y1: front - 10 };
      v.home = { x: cx - (wide ? 50 : 36), y: lerp(v.lane.y0, v.lane.y1, 0.7) };
      v.film = { x: cx + (wide ? 62 : 24), y: lerp(v.lane.y0, v.lane.y1, 0.4) };
      v.door = { x: W + 30, y: v.lane.y1 };
      // big pieces only where a wide room has space for them
      v.lamps = wide ? (W > 760 ? [-1, 1].map((k) => ({ x: cx + k * (pw / 2 + 58 * g), y: -8, s: 0.74 })) : []) : [{ x: cx, y: short ? 0 : ex > 60 ? 0 : -86, s: short ? 0.4 : ex > 60 ? 0.6 : 0.74 }];
      const bays = wide ? [-1, 1].map((k) => ({ x: cx + k * at(262, 382), w: 84 })) : [{ x: 12, w: 70 }, { x: W - 12, w: 70 }];
      if (W > 1160) [-1, 1].forEach((k) => bays.push({ x: cx + k * (at(262, 382) + 175), w: 84 }));
      v.bays = bays;
      return v;
    },
    paint(p, v) {
      wall(p, v);
      v.bays.forEach((b, i) => windowBay(p, v, b.x, b.w, 31 + i * 9));
      if (v.W > 820) [-1, 1].forEach((k) => pillar(p, v, v.vp.x + k * (v.sign.w / 2 + 34)));
      niches(p, v);
      sign(p, v);
      v.lamps.forEach((l) => p.at(l.x, l.y, l.s, () => chandelier(p, 60)));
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
      const { W, wide, mid, front, back, vp } = v, S = v.store, out = [];
      const add = (x, y, w, h, fn, foot, deep, s) => { const k = s || 1; out.push({ x: x - (w * k) / 2, y, w: w * k, h: h * k, foot: (foot || w) * k, deep, draw: (p) => p.at(x, y, k, () => fn(p, eye(v, x, y, k))) }); };
      add(S.shirts.cx, back, S.shirts.w + 24, S.shirts.h + 26, (p, q) => rail(p, q, S.shirts.w, S.shirts.h), S.shirts.w);
      add(S.jeans.cx, back, S.jeans.w + 26, S.jeans.h + 12, (p, q) => shelves(p, q, S.jeans.w, S.jeans.h), S.jeans.w + 6);
      add(S.underwear.cx, mid, 156, 134, chest, 98, 12);
      add(S.jewelry.cx, mid + 2, 156, 126, vitrine, 102, 12);
      add(S.socks.cx, front, 104, 100, basket, 80, 10);
      add(S.earrings.cx, front, 100, 132, tree, 76, 10, !wide && v.ex < 60 ? 0.86 : 1);
      if (wide) {
        const u = (S.jeans.cx - vp.x) / 250;
        if (W > 800) { add(vp.x - 140 * u, v.F + 34, 74, 152, gown, 50, 7, 0.96); add(vp.x + 146 * u, v.F + 22, 74, 172, mirror, 62, 6, 0.86); }
        if (W > 720) { add(vp.x + 116 * u, mid + 4, 84, 44, pouf, 74, 9); add(vp.x - 98 * u, mid - 8, 50, 60, (p) => shopper(p, 32, 38, "#fff0ec", "#d8315f"), 38, 6); }
      } else if (v.ex > 60) { add(vp.x - 50, back + 10, 74, 152, gown, 50, 7, 0.62); add(vp.x + 50, back + 8, 74, 172, mirror, 62, 6, 0.56); }
      else if (!wide) add(vp.x, v.mid - 8, 74, 152, gown, 46, 7, 0.4);
      return out;
    },
    // Cropped pieces close to the player, softer and darker than the room behind them.
    front(p, v) {
      const { W, H, wide } = v, y = H + v.bleed.b;
      const s = wide ? 1.5 : 1.15;
      p.at(wide ? 34 : 14, wide ? y + 6 : H + 74, s, () => vase(p, ["#ff6f93", "#ffd3d0", "#d8315f"], 6, 3));
      p.at(wide ? W - 70 : W - 40, wide ? y + 8 : H + 74, wide ? 1.25 : 1, () => shopper(p, 46, 52, "#ff7aa2", "#fff6e6"));
      p.at(wide ? W - 22 : W - 6, wide ? y + 12 : H + 84, wide ? 1.35 : 1.05, () => shopper(p, 40, 44, "#4b0d38", "#f3c866"));
      if (wide) {
        const col = "#8c1c48", top = -v.bleed.t - 4;
        soft(p, rr(-30, top, 44, y - top, 0), "rgba(20,0,16,.7)", 18); soft(p, rr(W - 14, top, 44, y - top, 0), "rgba(20,0,16,.7)", 18);
        cloth(p, () => -26, (t) => 22 - Math.sin(t * Math.PI) * 14, top, y + 6, 5, col, { seed: 3 });
        cloth(p, (t) => W - 22 + Math.sin(t * Math.PI) * 14, () => W + 26, top, y + 6, 5, col, { seed: 7 });
      }
    },
    live(p, v, t, still) {
      const s = v.sign, hum = still ? 0.5 : 0.5 + 0.35 * Math.sin(t * 1.7) + 0.15 * Math.sin(t * 5.3);
      A.halo(p, s.x + s.w * 0.36, s.y + s.h * 0.6, s.w * 0.36, NEON, 0.1 + hum * 0.1);
      A.halo(p, s.x + s.w * 0.72, s.y + s.h * 0.6, s.w * 0.3, NEON, 0.1 + hum * 0.1);
      v.lamps.forEach((l, j) => {
        for (let i = 0; i < 9; i++) {
          const a = still ? (i % 3 ? 0 : 0.8) : Math.pow(Math.max(0, Math.sin(t * (1.1 + (i % 4) * 0.3) + i * 2.4 + j)), 6);
          if (a > 0.05) star(p, l.x + ((i * 37) % 116 - 58) * l.s, l.y + (56 + ((i * 23) % 38)) * l.s, 7 * l.s * (0.5 + a * 0.6), a);
        }
      });
    },
    over(p, v, t, still) {
      if (still) return;
      A.motes(p, t, v.W * 0.1, v.sign.y + v.sign.h, v.W * 0.7, v.H - v.sign.h - v.sign.y, v.wide ? 18 : 9, "#ffd9e8");
      const S = v.store;
      [[S.jewelry.cx - 4, S.jewelry.fy - 62], [S.earrings.cx - 30, S.earrings.fy - 56], [S.earrings.cx + 20, S.earrings.fy - 94]].forEach(([x, y], i) => {
        const a = Math.pow(Math.max(0, Math.sin(t * 1.3 + i * 2.1)), 8);
        if (a > 0.05) star(p, x, y, 8 * a, a);
      });
    },
  };
})(window.LIUUArt);
