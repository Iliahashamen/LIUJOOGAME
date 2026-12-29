// Level 1: a small attic bedroom. Patched, crowded and warm.
(function (A) {
  "use strict";
  const { TAU, rng, dark, light, alpha, LOGO, wear, sock, stack, shoe } = A;
  const OAK = "#b9773f", PINE = "#d39a57";

  // ---- perspective helpers ----
  // Every object is drawn in its own space, so the vanishing point is handed over in that space too.
  const put = (p, v, x, y, s, fn, ...rest) => p.at(x, y, s, () => fn(p, [(v.cx - x) / s, (v.vy - y) / s], ...rest));
  const poly = (pts) => "M" + pts.map((q) => q[0].toFixed(2) + " " + q[1].toFixed(2)).join("L") + "Z";
  const toward = (vp, k) => (x, y) => [vp[0] + (x - vp[0]) * k, vp[1] + (y - vp[1]) * k];
  const deep = (vp, top, d) => Math.max(0.84, 1 - d / Math.max(60, top - vp[1]));
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // Maps the unit square onto a four-sided face: a-b along u, d-c opposite.
  const face = (a, b, c, d) => (u, w) => lerp(lerp(a, b, u), lerp(d, c, u), w);

  // Tight contact shadow plus a long soft one falling away from the window.
  function shadow(p, x, y, rx, ry, a) {
    p.ground(x + rx * 0.22, y + ry * 0.55, rx * 1.22, ry * 1.5, a * 0.5);
    p.ground(x, y, rx, ry, a);
  }
  // A box standing at y with its front face at x..x+w. d is how much of its top shows.
  function solid(p, vp, x, y, w, h, d, col, o) {
    const q = o || {}, t = y - h, k = deep(vp, t, d), f = toward(vp, k), ink = q.ink || dark(col, 0.62);
    const right = x > vp[0], ex = right ? x : x + w;
    if ((right || x + w < vp[0]) && q.side !== 0) {
      const a = f(ex, t), b = f(ex, y);
      p.shape(poly([[ex, t], [ex, y], b, a]), p.lin(ex, 0, a[0], 0, dark(col, right ? 0.12 : 0.3), dark(col, right ? 0.32 : 0.5)), () => {
        if (q.wood !== 0) for (let i = 1; i < 7; i++) p.line(poly([lerp([ex, t], [ex, y], i / 7), lerp(a, b, i / 7 + 0.02)]), alpha(dark(col, 0.7), 0.2), 0.7);
        p.shade(Math.min(ex, a[0]), y - h * 0.5, Math.abs(ex - a[0]), h * 0.5, "b", "#2a0f10", 0.35);
      }, ink, 1.3);
    }
    if (t > vp[1]) {
      const a = f(x, t), b = f(x + w, t);
      p.shape(poly([[x, t], [x + w, t], b, a]), p.lin(0, a[1], 0, t, light(col, 0.16), light(col, 0.44)), () => {
        if (q.wood !== 0) p.grain(x - 60, a[1], w + 120, t - a[1], col, 7 + Math.round(w));
        if (q.top) q.top(face([x, t], [x + w, t], b, a));
      }, ink, 1.3);
    }
    p.box(x, t, w, h, q.r == null ? 1.4 : q.r, p.lin(x, t, x + w * 0.25, y, light(col, 0.14), col, dark(col, 0.18)), () => {
      if (q.wood !== 0) p.grain(x, t, w, h, col, q.seed || Math.round(w + h), q.vertical);
      if (q.front) q.front(x, t, w, h);
      p.rect(x, t, w, 1.5, alpha(light(col, 0.8), 0.75));
      p.rect(x, t, 1.2, h, alpha(light(col, 0.7), 0.4));
      p.rect(x + w - 1.6, t, 1.6, h, alpha(dark(col, 0.7), 0.3));
      p.rect(x, y - 2, w, 2, alpha(dark(col, 0.7), 0.38));
    }, ink, q.lw || 1.6);
  }

  // ---- the room itself ----
  function shell(p, v) {
    const { cx, vy, F, W, bl } = v, c = p.c, f = (s) => toward([cx, vy], s);
    const L = v.gable; // back wall outline: floor left, knee left, ceiling left, then mirrored
    const S = 3.2;
    const R = (q) => [2 * cx - q[0], q[1]];
    const back = poly([L[0], L[1], L[2], R(L[2]), R(L[1]), R(L[0])]);
    p.clip(back, () => {
      wallpaper(p, v);
      const w = v.win;
      p.glow(w.x + 42 * w.s, w.y + 60 * w.s, 190, "#ffcf70", 0.42);
      p.shade(cx, -bl.t, W / 2 + 40, F + bl.t, "r", "#7a3a2c", 0.22);
      p.shade(-20, F - 90, W + 40, 90, "b", "#7a3a22", 0.2);
      p.shade(-20, L[2][1], W + 40, 60, "t", "#5c2616", 0.28);
      // tide mark from the leak, on the open wall above the bucket
      const lx = v.phone ? v.buck.x + 4 : v.cx + 118;
      p.fill(`M${lx - 14} ${v.signB + 2}C${lx - 20} ${v.signB + 36} ${lx - 6} ${F - 36} ${lx - 16} ${F - 2}L${lx + 18} ${F - 2}C${lx + 8} ${F - 32} ${lx + 22} ${v.signB + 30} ${lx + 12} ${v.signB + 2}Z`, "rgba(138,84,40,.28)");
      p.line(`M${lx - 2} ${v.signB + 6}C${lx - 6} ${v.signB + 44} ${lx + 3} ${F - 28} ${lx} ${F - 6}`, "rgba(110,64,30,.34)", 1.6);
      // the slopes throw a soft shadow down the wall
      [L, L.map(R)].forEach((q) => { for (let i = 0; i < 5; i++) p.line(poly([q[1], q[2], q[1]]), "rgba(88,38,20,.09)", 6 + i * 9); });
    });
    // knee walls, running towards the viewer
    [0, 1].forEach((m) => {
      const Q = m ? L.map(R) : L, o = f(S), near = Q.map((q) => o(q[0], q[1]));
      const wall = poly([Q[0], Q[1], near[1], near[0]]);
      p.shape(wall, m ? "#d79e66" : "#b97e55", () => {
        for (let i = 1; i < 16; i++) {
          const s = 1 + i * 0.045, a = f(s)(...Q[0]), b = f(s)(...Q[1]);
          p.line(poly([a, b]), "rgba(150,92,48,.32)", 2 + i * 0.3);
        }
        const g = f(1.3)(...Q[0]);
        p.rect(Math.min(Q[0][0], g[0]) - 4, vy - 200, Math.abs(g[0] - Q[0][0]) + 8, 700, p.lin(Q[0][0], 0, g[0], 0, "rgba(90,40,24,.34)", "rgba(70,28,20,.08)"));
      }, "#7a4426", 1.4);
      // skirting on the knee wall
      const sk = [Q[0], [Q[0][0], Q[0][1] - 13]], n = sk.map((q) => o(...q));
      p.shape(poly([sk[0], sk[1], n[1], n[0]]), "#c79a68", null, "#7a4426", 1.2);

      // sloping boards
      const A0 = Q[1], B0 = Q[2], n1 = near[1], n2 = near[2];
      p.shape(poly([A0, B0, n2, n1]), "#a86a40", () => {
        const N = v.phone ? 7 : 8;
        for (let i = 0; i < N; i++) {
          const a = lerp(A0, B0, i / N), b = lerp(A0, B0, (i + 1) / N), tone = ["#c4844c", "#b47440", "#d09058", "#aa6a3a"][(i * 3 + m) % 4];
          p.fill(poly([a, b, o(...b), o(...a)]), tone);
          for (let g = 1; g < 6; g++) { const e = lerp(a, b, g / 6 + 0.03 * Math.sin(i * 7 + g)); p.line(poly([e, o(...e)]), g % 3 ? "rgba(72,32,12,.2)" : "rgba(255,220,170,.28)", 0.8); }
          p.line(poly([a, o(...a)]), "rgba(56,22,8,.62)", 1.5);
          const hi = lerp(a, b, 0.09);
          p.line(poly([hi, o(...hi)]), "rgba(255,224,176,.42)", 1.1);
        }
        p.fill(poly([A0, B0, n2, n1]), p.lin(B0[0], B0[1], A0[0], A0[1], "rgba(70,28,12,.28)", "rgba(70,28,12,.04)"));
      }, "#5a3018", 1.4);

      // rafters: the same slope repeated nearer and nearer
      const inn = (q, s, depth) => { const z = f(s)(...q), dir = [cx - z[0], F - 40 - z[1]], l = Math.hypot(...dir); return [z[0] + (dir[0] / l) * depth, z[1] + (dir[1] / l) * depth]; };
      v.rafters.slice().forEach((s) => {
        const th = 0.055 * s, dp = 8 * s;
        const a = f(s)(...A0), b = f(s)(...B0), a1 = f(s + th)(...A0), b1 = f(s + th)(...B0);
        const ai = inn(A0, s, dp), bi = inn(B0, s, dp), ai1 = inn(A0, s + th, dp), bi1 = inn(B0, s + th, dp);
        p.fill(poly([a, b, lerp(b, f(s - th * 1.6)(...B0), 1), lerp(a, f(s - th * 1.6)(...A0), 1)]), "rgba(48,16,8,.26)");
        p.shape(poly([a, b, bi, ai]), p.lin(a[0], a[1], ai[0], ai[1], "#b06a3c", "#8a4e28"), null, "#4a2412", 1.2);
        p.shape(poly([ai, bi, bi1, ai1]), p.lin(ai[0], ai[1], ai1[0], ai1[1], "#c8884c", "#e0a462"), () => {
          for (let g = 1; g < 5; g++) p.line(poly([lerp(ai, ai1, g / 5), lerp(bi, bi1, g / 5 + 0.05)]), "rgba(90,42,16,.28)", 0.8);
          p.line(poly([ai1, bi1]), "rgba(255,232,186,.82)", 2.2);
        }, "#4a2412", 1.4);
        [0.18, 0.5, 0.82].forEach((t) => { const e = lerp(lerp(ai, ai1, 0.5), lerp(bi, bi1, 0.5), t); p.oval(e[0], e[1], 1.3 * s, 1.3 * s, "#54321f", null, 0); });
      });
    });
    // flat strip of ceiling between the slopes
    const tl = L[2], tr = R(tl), o = f(S), ntl = o(...tl), ntr = o(...tr);
    p.shape(poly([tl, tr, ntr, ntl]), "#9a5c34", () => {
      const N = 12;
      for (let i = 0; i <= N; i++) { const e = lerp(tl, tr, i / N); p.line(poly([e, o(...e)]), "rgba(56,22,8,.48)", 1.6); }
      [1.12, 1.4].forEach((s) => { const a = f(s)(...tl), b = f(s + 0.09)(...tr); p.rect(a[0], b[1], b[0] - a[0], a[1] - b[1], p.lin(0, b[1], 0, a[1], "#d09458", "#a06638")); });
      p.shade(tl[0] - 300, tl[1] - 80, 1400, 80, "b", "#3a160c", 0.32);
      // damp patch where the roof leaks, left of the hanger so the sign does not hide it
      const dx = v.cx - (v.phone ? 28 : 46), dy = (tl[1] + ntl[1]) / 2 + 4;
      p.oval(dx, dy, v.phone ? 26 : 38, v.phone ? 11 : 14, "rgba(96,52,24,.42)", null, 0);
      p.oval(dx + 3, dy + 2, v.phone ? 14 : 20, v.phone ? 6 : 8, "rgba(70,36,16,.34)", null, 0);
      p.oval(dx - 8, dy - 2, 7, 4, "rgba(255,230,190,.18)", null, 0);
    }, "#5a3018", 1.4);
    // trim where the wall meets the ceiling
    const trim = `M${L[1]}L${L[2]}L${R(L[2])}L${R(L[1])}`;
    p.line(trim, "#4a2412", 9); p.line(trim, "#a5683a", 6.4);
    c.save(); c.translate(-0.8, -1.4); p.line(trim, "rgba(255,216,160,.55)", 1.5); c.restore();
    // cobweb
    const cw = lerp(L[1], L[2], 0.72);
    p.at(2 * cx - cw[0] - 5, cw[1] + 6, 0.9, () => p.line("M0 0L-20 15M0 0L-6 17M0 0L10 13M-5 4C-3 6 1 6 3.500 4M-10 7.500C-7 11 1 11 6.500 8M-15 11.500C-11 17 1 17 9.500 12", "rgba(255,255,255,.5)", 0.6));
  }

  function floor(p, v) {
    const { W, F, cx, vy, bot, bl } = v, d0 = F - vy, sEnd = (bot - vy) / d0 + 0.04, r = rng(41);
    const at = (x, s) => [cx + (x - cx) * s, vy + d0 * s];
    const bw = v.phone ? 25 : 27, half = Math.ceil((W / 2 + bl.l + 30) / bw);
    p.rect(-bl.l - 40, F, W + bl.l + bl.r + 80, bot - F + 4, "#9c5f31");
    const tones = ["#d69652", "#c68644", "#e2a462", "#bc7840", "#d08c4c"];
    for (let i = -half; i < half; i++) {
      const x0 = cx + (i + 0.5) * bw, x1 = x0 + bw;
      if (cx + Math.min(Math.abs(x0 - cx), Math.abs(x1 - cx)) > cx + W / 2 + bl.l + 20) continue;
      let s = 1;
      const step = 0.5 + r() * 0.25;
      let n = 1 + r() * step;
      while (s < sEnd) {
        const e = Math.min(n, sEnd), a = at(x0, s), b = at(x1, s), g = at(x1, e), h = at(x0, e);
        const tone = tones[Math.floor(r() * 5)];
        p.clip(poly([a, b, g, h]), () => {
          const lo = Math.min(a[0], h[0]), hi = Math.max(b[0], g[0]);
          p.rect(lo - 1, a[1], hi - lo + 2, h[1] - a[1], p.lin(0, a[1], 0, h[1], dark(tone, 0.06), light(tone, 0.1), dark(tone, 0.05)));
          for (let k = 0; k < 9; k++) {
            const u = r() * bw, u2 = u + (r() - 0.5) * 2.4, w0 = s + (e - s) * r() * 0.5, w1 = w0 + (e - w0) * (0.4 + r() * 0.6);
            const q0 = at(x0 + u, w0), q1 = at(x0 + (u + u2) / 2 + (r() - 0.5) * 1.5, (w0 + w1) / 2), q2 = at(x0 + u2, w1);
            p.line(`M${q0}Q${q1} ${q2}`, r() < 0.3 ? "rgba(255,222,164,.28)" : `rgba(84,36,12,${0.14 + r() * 0.2})`, 0.5 * w1 + r() * 0.5);
          }
          if (r() < 0.42) {
            const sk = s + (e - s) * (0.3 + r() * 0.4), kn = at(x0 + bw * (0.3 + r() * 0.4), sk);
            for (let q = 3; q > 0; q--) p.oval(kn[0], kn[1], 1.5 * q * sk, 1.1 * q * sk, null, null, "rgba(84,36,12,.32)", 0.8);
          }
          p.rect(lo, h[1] - 2.2 * e, hi - lo, 2.2 * e, "rgba(66,26,10,.24)");
          p.rect(lo, a[1], hi - lo, 1.2 * s, "rgba(255,228,176,.36)");
        });
        p.line(poly([h, g]), "rgba(58,22,8,.75)", 0.9 * e);
        [0.2, 0.8].forEach((u) => { const q = at(x0 + bw * u, e - 0.03 * e); p.oval(q[0], q[1], 1 * e, 0.7 * e, "rgba(58,22,8,.7)", null, 0); });
        s = e; n = e + step + r() * 0.35;
      }
      const a = at(x0, 1), h = at(x0, sEnd);
      p.fill(poly([[a[0] - 0.5, a[1]], [a[0] + 0.5, a[1]], [h[0] + 1.4, h[1]], [h[0] - 1.4, h[1]]]), "rgba(54,20,8,.72)");
      p.fill(poly([[a[0] + 0.6, a[1]], [a[0] + 1.2, a[1]], [h[0] + 3.2, h[1]], [h[0] + 1.6, h[1]]]), "rgba(255,226,170,.3)");
    }
    // further back is cooler and darker
    p.rect(-bl.l - 40, F, W + bl.l + bl.r + 80, 70, p.lin(0, F, 0, F + 70, "rgba(74,26,24,.32)", "rgba(74,26,24,0)"));
    // skirting board with a lit top edge
    const x0 = v.gable[0][0], w = 2 * (cx - x0);
    solid(p, [cx, vy], x0, F + 1, w, 14, 3, "#e2c390", { side: 0, seed: 90, front: (x, t) => p.line(`M${x} ${t + 5}h${w}`, "rgba(140,94,50,.5)", 1) });
  }
  const BL = "#4d9c98", BLT = "#7cc4b8";
  // The old family wardrobe, painted once and chipped ever since. w x h, standing on y = 0.
  function wardrobe(p, vp, w, h, o) {
    const HINGE = -h + 12, LOW = -12, iw = w - 14, ix = 7, iy = -h + 17, ih = h - 17 - 48;
    shadow(p, w / 2, 3, w * 0.78, 13, 0.62);
    p.at(9, 5, 1, () => p.fill(A.rr(-4, -h - 4, w + 10, h, 5), "rgba(70,26,20,.3)"));
    p.at(17, 9, 1, () => p.fill(A.rr(-4, -h - 2, w + 8, h - 4, 8), "rgba(70,26,20,.16)"));
    [4, w - 17].forEach((x) => solid(p, vp, x, 2, 13, 13, 4, "#3a7672", { seed: 3 }));
    // top and the side facing the middle of the room, so the wardrobe reads as a box
    const tk = deep(vp, -h - 9, 12), tf = toward(vp, tk);
    if (-h - 9 > vp[1]) {
      const ta = tf(0, -h - 9), tb = tf(w, -h - 9);
      p.shape(poly([[0, -h - 9], [w, -h - 9], tb, ta]), p.lin(0, ta[1], 0, -h - 9, "#c8f0e4", "#7ec8be"), () => {
        p.grain(0, ta[1], w, (-h - 9) - ta[1] + 2, BL, 11);
        p.line(poly([ta, tb]), "rgba(240,255,248,.7)", 1.4);
      }, "#1f4a4c", 1.5);
    }
    if (w / 2 > vp[0]) {
      const sa = tf(0, -h + 2), sb = tf(0, -8);
      p.shape(poly([[0, -h + 2], [0, -8], sb, sa]), p.lin(0, 0, sa[0], 0, "#3d8480", "#2a6462"), () => {
        for (let i = 1; i < 6; i++) p.line(poly([lerp([0, -h + 2], [0, -8], i / 6), lerp(sa, sb, i / 6)]), "rgba(16,50,52,.28)", 0.8);
      }, "#1f4a4c", 1.4);
    }
    p.box(0, -h + 2, w, h - 10, 2.5, p.lin(0, -h, w * 0.6, 0, "#86ccc0", BL, "#3b827f"), () => {
      p.grain(0, -h, w, h, BL, 21, true);
      p.rect(0, -h, 2, h, "rgba(226,255,240,.6)");
      p.shade(w * 0.6, -h, w * 0.4, h, "r", "#123c44", 0.34);
    }, "#1f4a4c", 2.2);
    // inside
    p.box(ix, iy, iw, ih, 2, "#4a2217", () => {
      const m = 9, bx = ix + m, bw = iw - 2 * m, by = iy + 7, bh = ih - 18;
      p.rect(bx, by, bw, bh, p.lin(0, by, 0, by + bh, "#b9713e", "#8f5030", "#6d3822"));
      for (let x = bx; x < bx + bw; x += bw / 5) { p.line(`M${x} ${by}v${bh}`, "rgba(56,20,10,.55)", 1); p.line(`M${x + 1.1} ${by}v${bh}`, "rgba(255,206,146,.22)", 0.8); }
      p.fill(poly([[ix, iy], [bx, by], [bx, by + bh], [ix, iy + ih]]), p.lin(ix, 0, bx, 0, "#7a4228", "#4e2718"));
      p.fill(poly([[ix + iw, iy], [bx + bw, by], [bx + bw, by + bh], [ix + iw, iy + ih]]), p.lin(ix + iw, 0, bx + bw, 0, "#a2603a", "#6b3822"));
      p.fill(poly([[bx, by + bh], [bx + bw, by + bh], [ix + iw, iy + ih], [ix, iy + ih]]), p.lin(0, by + bh, 0, iy + ih, "#9a5c36", "#d39658"));
      p.glow(ix + iw * 0.5, iy + 16, iw * 0.8, "#ffbf62", 0.62);
      const sc = Math.min(1.04, (ih - 24) / 68), ry = iy + 11;
      const n = o.items.length, pad = 25 * sc;
      p.line(`M${ix} ${ry + 4}H${ix + iw}`, "rgba(40,12,6,.4)", 3);
      p.line(`M${ix} ${ry}H${ix + iw}`, "#6b4316", 4.4);
      p.line(`M${ix} ${ry - 0.6}H${ix + iw}`, "#e9bd63", 2.4);
      p.line(`M${ix} ${ry - 1.2}H${ix + iw}`, "#fff0b8", 0.8);
      const room = ih - 14 - 68 * sc;
      if (room > 18) [["#e8586a", "#fff0dc", "#5b8fd0"], ["#f0c457", "#c986b8", "#7fb8a4"]].forEach((cols, i) => p.at(ix + iw * (i ? 0.53 : 0.07), iy + ih - 5, 1, () => { p.ground(iw * 0.2, 0, iw * 0.24, 3, 0.5); stack(p, iw * 0.41, cols.slice(0, room > 28 ? 3 : 2), 5 + i); }));
      o.items.forEach(([kind, col, pr, ac], i) => p.at(ix + pad + (i * (iw - 2 * pad)) / (n - 1), ry, sc, () => {
        p.at(4, 5, 1, () => p.fill("M-28 34C-23 17 -17 14 -7 11L7 11C20 15 28 26 30 34L17 66L-17 66Z", "rgba(44,12,8,.34)"));
        wear(p, kind, col, { print: pr, accent: ac, metal: "#efc987", shadow: 0 });
      }));
      p.shade(ix, iy, iw, 10, "t", "#2c0c06", 0.55);
    }, "#17393c", 2);
    p.box(ix - 2.4, iy - 2.4, iw + 4.8, ih + 4.8, 3, null, null, "rgba(214,250,234,.6)", 1.3);
    // drawer, kept plain because the counter hangs here
    p.box(6, -45, w - 12, 34, 2.5, p.lin(0, -45, 0, -11, "#94d6c8", "#62b0a8", "#458f8c"), () => {
      p.grain(6, -45, w - 12, 34, BL, 9);
      p.box(10, -41, w - 20, 26, 2, null, null, "rgba(24,76,78,.5)", 1.4);
      p.box(10.8, -40, w - 21.6, 26, 2, null, null, "rgba(230,255,244,.42)", 1);
      p.rect(6, -45, w - 12, 1.7, "rgba(240,255,248,.75)");
    }, "#1f4a4c", 1.6);
    [14, w - 14].forEach((x) => p.oval(x, -28, 3.2, 3.2, p.rad(x - 1, -29.4, 5, "#fff3c0", "#d99b3c", "#8a5418"), null, "#5a3416", 1.1));
    // chipped paint
    [[1, -h * 0.4, 4, 9], [w - 5, -h * 0.62, 4, 12], [w - 4, -26, 3, 8], [2, -20, 4, 7], [w * 0.4, -11.5, 9, 3]].forEach(([x, y, a, b]) => p.shape(`M${x} ${y}l${a} ${b * 0.2}l${-a * 0.3} ${b * 0.4}l${a * 0.2} ${b * 0.4}l${-a} ${-b * 0.1}Z`, "#b9824c", null, "rgba(28,70,70,.7)", 0.7));
    // open doors, swinging out towards us
    [0, 1].forEach((side) => {
      const x = side ? w : 0, dw = side ? o.dr : o.dl, X = side ? w + dw : -dw, g = (y) => vp[1] + (y - vp[1]) * 1.085;
      const pt = face([x, HINGE], [X, g(HINGE)], [X, g(LOW)], [x, LOW]);
      p.fill(poly([[x, LOW], [X, g(LOW)], [X + 10, g(LOW) + 7], [x + 8, LOW + 9]]), "rgba(52,18,16,.34)");
      p.shape(poly([pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)]), p.lin(x, 0, X, 0, side ? "#7cc6bc" : "#2f7476", side ? "#a6e0d2" : "#5fada6"), () => {
        for (let i = 1; i < 6; i++) p.line(poly([pt(i / 6, 0), pt(i / 6 + 0.03, 1)]), "rgba(18,66,70,.2)", 0.8);
        [[0.05, 0.44], [0.52, 0.94]].forEach(([a, b], j) => {
          const q = [pt(0.18, a), pt(0.82, a), pt(0.82, b), pt(0.18, b)];
          p.shape(poly(q), side ? "#8ed2c6" : "#4a9994", () => p.shade(Math.min(x, X), q[0][1], dw, 14, "t", "#0f3b40", 0.4), "rgba(20,66,68,.75)", 1.2);
          p.line(`M${pt(0.18, b)}L${pt(0.82, b)}`, "rgba(232,255,246,.75)", 1.2);
          if (!side && j === 0) {
            p.shape(poly([pt(0.24, a + 0.03), pt(0.76, a + 0.03), pt(0.76, b - 0.03), pt(0.24, b - 0.03)]), p.lin(X, 0, x, 60, "#fdf1cf", "#a9d6dc", "#e8f4ea"), () => p.fill(poly([pt(0.2, a + 0.24), pt(0.8, a + 0.06), pt(0.8, a + 0.13), pt(0.2, a + 0.31)]), "rgba(255,255,255,.75)"), "#c99a4a", 1.6);
          }
          if (side && j === 0) [["#ffd27a", 0.11, -0.12], ["#f3a0b0", 0.27, 0.1]].forEach(([c, y, rot]) => { const z = pt(0.5, y); p.at(z[0], z[1], [dw / 30, 1], () => { p.box(-7, -9, 14, 18, 0.8, "#fffaf0", () => { p.rect(-5, -7, 10, 10, c); p.oval(0, -1.500, 2.6, 3, "#3d3148", null, 0); p.fill("M-2.600 -2L-2.400 -6L0 -4L2.400 -6L2.600 -2Z", "#3d3148"); }, "#7a5a44", 0.9); }, rot); });
        });
      }, "#1f4a4c", 2);
      const e0 = pt(1, 0), e1 = pt(1, 1), th = side ? 3 : -3;
      p.shape(poly([e0, [e0[0] + th, e0[1] + 1], [e1[0] + th, e1[1] - 1], e1]), side ? "#3f8a88" : "#a5e0d2", null, "#1f4a4c", 1.4);
      [0.12, 0.86].forEach((t) => { const z = pt(0.02, t); p.box(z[0] - 2, z[1] - 4, 4, 8, 1, "#d9a44c", null, "#5a3416", 0.9); });
      const kn = pt(0.92, 0.5);
      p.oval(kn[0], kn[1], 2.6, 3, p.rad(kn[0] - 1, kn[1] - 1, 4, "#fff3c0", "#c98a34"), null, "#5a3416", 1);
    });
    // scarf thrown over the left door
    const sx = -o.dl * 0.56, sy = vp[1] + (HINGE - vp[1]) * 1.045;
    p.shape(`M${sx - 6} ${sy - 2}C${sx - 2} ${sy - 6} ${sx + 4} ${sy - 5} ${sx + 6} ${sy - 1}L${sx + 7} ${sy + 46}L${sx - 4} ${sy + 50}C${sx - 7} ${sy + 30} ${sx - 5} ${sy + 14} ${sx - 6} ${sy - 2}Z`, "#e8586a", () => { p.stripes(sx - 12, sy + 6, 26, 50, 9, 3.4, "#ffe6c0"); p.shade(sx, sy - 6, 9, 60, "r", "#5c1026", 0.4); }, "#7c2136", 1.4);
    p.line(`M${sx - 3} ${sy + 49}v5M${sx + 1} ${sy + 48}v5M${sx + 5} ${sy + 47}v5`, "#e8586a", 1.6);
    // crown moulding
    solid(p, vp, -4, -h + 5, w + 8, 7, 5, "#5aaaa3", { side: 0, seed: 6 });
    p.box(-8, -h - 9, w + 16, 9, 3, p.lin(0, -h - 9, 0, -h, "#b4e8da", "#6fbcb1", "#3f8a88"), () => { p.grain(-8, -h - 9, w + 16, 9, BL, 5); p.rect(-8, -h - 9, w + 16, 1.7, "rgba(250,255,250,.85)"); }, "#1f4a4c", 2);
    p.at(w / 2, -h - 9, 1, () => {
      p.shape("M-26 0C-20 -9 -8 -8 0 -14C8 -8 20 -9 26 0Z", p.lin(0, -14, 0, 0, "#b4e8da", BL), null, "#1f4a4c", 1.8);
      p.at(0, -4.6, 0.42, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#f2c14b")));
    });
  }

  // A pair of socks balled up the way everyone does it: toe one end, ribbed cuff folded over the other.
  function roll(p, R, col, ac, kind) {
    const ink = dark(col, 0.62), cuff = light(ac, 0.12);
    p.shape(`M${-R * 1.15} ${R * 0.1}C${-R * 1.2} ${-R * 0.7} ${-R * 0.5} ${-R * 0.86} ${R * 0.1} ${-R * 0.8}C${R * 0.9} ${-R * 0.78} ${R * 1.2} ${-R * 0.4} ${R * 1.15} ${R * 0.12}C${R * 1.1} ${R * 0.7} ${R * 0.5} ${R * 0.8} ${-R * 0.1} ${R * 0.8}C${-R * 0.7} ${R * 0.84} ${-R * 1.1} ${R * 0.7} ${-R * 1.15} ${R * 0.1}Z`, p.lin(0, -R, 0, R, light(col, 0.34), col, dark(col, 0.26)), () => {
      if (kind === "stripe") for (let i = -2; i < 2; i++) p.line(`M${i * R * 0.42} ${-R}Q${i * R * 0.42 - R * 0.24} 0 ${i * R * 0.42} ${R}`, ac, R * 0.17);
      if (kind === "dots") p.dots(-R * 1.1, -R, R * 2, R * 2, R * 0.5, R * 0.1, ac);
      p.oval(-R * 1.12, R * 0.1, R * 0.48, R * 0.7, ac, null, alpha(ink, 0.5), 0.9);
      const f = `M${R * 0.26} ${-R}C${R * 0.02} ${-R * 0.4} ${R * 0.02} ${R * 0.4} ${R * 0.26} ${R}L${R * 1.3} ${R}L${R * 1.3} ${-R}Z`;
      p.line(`M${R * 0.2} ${-R}C${-R * 0.06} ${-R * 0.4} ${-R * 0.06} ${R * 0.4} ${R * 0.2} ${R}`, alpha(ink, 0.45), R * 0.18);
      p.fill(f, cuff);
      p.clip(f, () => { for (let i = -4; i < 5; i++) p.line(`M${R * 0.04} ${i * R * 0.2}Q${R * 0.6} ${i * R * 0.22} ${R * 1.2} ${i * R * 0.15}`, alpha(ink, 0.3), R * 0.06); });
      p.oval(R * 1.02, R * 0.04, R * 0.15, R * 0.34, alpha(ink, 0.6), null, light(cuff, 0.5), 1);
      p.shade(-R * 1.2, 0, R * 2.4, R, "b", ink, 0.38);
      p.line(`M${-R * 0.7} ${-R * 0.5}Q${-R * 0.3} ${-R * 0.68} ${R * 0.08} ${-R * 0.64}`, "rgba(255,255,255,.6)", R * 0.13);
    }, ink, 1.5);
  }
  // Big woven basket, heaped with socks. 124 wide, centred on x = 0.
  function basket(p) {
    const RX = 58, RY = 15, HT = 66;
    shadow(p, 2, -3, 62, 16, 0.72);
    const ring = (t) => ({ rx: RX - 13 * t * t - 2 * t, ry: RY - 3 * t, y: -HT + (HT - 13) * t });
    const at = (t, a) => { const q = ring(t); return [-Math.cos(a) * q.rx, q.y + Math.sin(a) * q.ry]; };
    // back of the rim, then the dark inside
    p.oval(0, -HT, RX + 3, RY + 3, "#a8672e", null, "#5a2f12", 2);
    p.oval(0, -HT + 1, RX - 4, RY - 2, "#4a2310", null, 0);
    const edge = [];
    for (let i = 0; i <= 24; i++) edge.push(at(0, (i / 24) * Math.PI));
    for (let i = 24; i >= 0; i--) edge.push(at(1, (i / 24) * Math.PI));
    // socks heaped inside
    // [x, y, colour, accent, pattern, turn, mirrored]
    [[-40, -70, "#7fb8a4", "#fff3da", "stripe", 2.72, 1], [-20, -80, "#5b8fd0", "#fff3da", "stripe", 3.05, 0], [4, -86, "#f0c457", "#d9594e", "dots", 3.25, 1], [27, -80, "#e8586a", "#ffe6c0", "stripe", 3.1, 0], [45, -68, "#c986b8", "#fff3da", "stripe", 3.6, 1]].forEach(([x, y, c, d, k, rot, m]) => p.at(x, y, [m ? -1.16 : 1.16, 1.16], () => sock(p, c, d, k), m ? -rot : rot));
    [[-36, -68, 12, "#f0c457", "#d9594e", "", -0.5], [36, -68, 12, "#5b8fd0", "#f7d25c", "dots", 0.5], [-14, -76, 13, "#ee8fa4", "#fff3ea", "dots", 0.2], [15, -75, 13, "#4fa89c", "#fff3da", "stripe", -0.25], [-23, -61, 14, "#e8586a", "#ffe6c0", "stripe", -0.12], [25, -60, 14, "#f08a4a", "#fff3da", "", 0.2], [1, -58, 14, "#5f7fd0", "#fff3da", "stripe", 0.05]].forEach(([x, y, R, c, d, k, rot]) => p.at(x, y, 1, () => { p.ground(1, R * 0.5, R * 1.25, R * 0.6, 0.45); roll(p, R, c, d, k); }, rot));
    p.shape(poly(edge), "#8f5222", () => {
      const rows = 8, N = 20;
      for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) {
        const t0 = j / rows, t1 = (j + 1) / rows, over = (i + j) % 2;
        const a0 = ((i - (over ? 0.12 : -0.1)) / N) * Math.PI, a1 = ((i + 1 + (over ? 0.12 : -0.1)) / N) * Math.PI;
        const [A1, B1, C1, D1] = [at(t0 + 0.008, a0), at(t0 + 0.008, a1), at(t1 - 0.008, a1), at(t1 - 0.008, a0)];
        const mx = (A1[0] + B1[0]) / 2, hh = C1[1] - B1[1], base = over ? ["#f0c07a", "#e8b266", "#f5ca8a"][(i * 3 + j) % 3] : "#bd7f3e";
        const d = `M${A1[0]} ${A1[1] + hh * 0.2}Q${mx} ${(A1[1] + B1[1]) / 2 - hh * (over ? 0.12 : 0)} ${B1[0]} ${B1[1] + hh * 0.2}L${C1[0]} ${C1[1] - hh * 0.15}Q${mx} ${(C1[1] + D1[1]) / 2 + hh * (over ? 0.14 : 0)} ${D1[0]} ${D1[1] - hh * 0.15}Z`;
        p.shape(d, p.lin(0, A1[1], 0, D1[1], light(base, 0.3), base, dark(base, 0.3)), () => {
          p.line(`M${A1[0]} ${A1[1] + hh * 0.5}Q${mx} ${(A1[1] + B1[1]) / 2 + hh * 0.42} ${B1[0]} ${B1[1] + hh * 0.5}`, "rgba(110,58,20,.3)", 0.7);
        }, "rgba(92,46,16,.75)", 0.9);
      }
      p.shade(4, -HT - 4, RX, HT + 20, "r", "#4a1c14", 0.5);
      p.shade(-RX, -26, RX * 2, 30, "b", "#4a1c14", 0.45);
      p.shade(-RX, -HT, RX * 0.7, HT, "l", "#fff0bc", 0.3);
      for (let i = 0; i <= 24; i++) p.oval(...at(0.06, (i / 24) * Math.PI), 6, 4, "rgba(60,22,10,.16)", null, 0);
    }, "#5a2f12", 2.2);
    // plaited rim
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * Math.PI, x = -Math.cos(a) * (RX + 1), y = -HT + Math.sin(a) * (RY + 1);
      p.at(x, y, 1, () => p.oval(0, 0, 5.4, 4.3, p.lin(0, -4, 0, 4, "#ffe0a4", "#e6ac5e", "#a8662c"), () => p.line("M-4 1Q0 -2 4 -1", "rgba(110,58,20,.4)", 0.8), "#6b3a16", 1.2), 0.5 - Math.cos(a) * 0.5);
    }
    // rope handles
    [-1, 1].forEach((m) => {
      const d = `M${m * 57} -62C${m * 74} -60 ${m * 74} -36 ${m * 54} -38`;
      p.line(d, "#5a2f12", 7); p.line(d, "#e9c98c", 4.4); p.line(d, "rgba(130,80,34,.6)", 4.4, [1.4, 2.6]);
    });
    // two that got away
    p.at(-41, -58, 0.95, () => { p.at(3, 3, 1, () => p.fill("M-6 0L6 0L6 17C7 22 16 23 16.500 29C17 34 9 35.500 2 33C-5 30 -7 24 -6.400 17Z", "rgba(60,22,10,.34)")); sock(p, "#e8586a", "#ffe6c0", "stripe"); }, 0.12);
    p.at(44, -57, [-0.95, 0.95], () => { p.at(-3, 3, 1, () => p.fill("M-6 0L6 0L6 17C7 22 16 23 16.500 29C17 34 9 35.500 2 33C-5 30 -7 24 -6.400 17Z", "rgba(60,22,10,.34)")); sock(p, "#5b8fd0", "#f7d25c", "dots"); }, 0.1);
  }

  // 178 long, against the back wall. The top of the bed shows, and the quilt spills over the edge.
  function bed(p, vp) {
    const k = deep(vp, -52, 24), f = toward(vp, k), G = "#b06a38";
    shadow(p, 92, 2, 104, 12, 0.62);
    p.rect(8, -24, 162, 24, p.lin(0, -24, 0, 0, "rgba(40,14,10,.92)", "rgba(60,26,18,.66)"));
    p.at(18, 0, 1, () => solid(p, vp, 0, 0, 38, 14, 5, "#c79a62", { wood: 0, side: 0, front: () => p.rect(16, -14, 6, 14, "rgba(240,216,160,.8)") }));
    p.at(78, 0, 1, () => shoe(p, "#d9594e", "#f2d27a"));
    p.at(104, 1, 1, () => shoe(p, "#d9594e", "#f2d27a"));
    // headboard, seen from inside
    const hb = [[9, -90], [9, -30], f(9, -30), f(9, -90)];
    p.shape(poly(hb), p.lin(9, 0, hb[2][0], 0, "#b9713c", "#7d4524"), () => {
      const q = face(hb[0], hb[3], hb[2], hb[1]);
      p.shape(poly([q(0.16, 0.12), q(0.86, 0.12), q(0.86, 0.7), q(0.16, 0.7)]), "#c98549", null, "rgba(74,32,12,.7)", 1.2);
      p.at(...q(0.5, 0.36), 0.4, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#8a4a26")));
    }, "#4a2413", 1.6);
    solid(p, vp, 8, -20, 164, 13, 4, OAK, { seed: 12, side: 0 });
    // sheet: top, then side
    const S = [[8, -52], [170, -52], f(170, -52), f(8, -52)];
    p.shape(poly(S), p.lin(0, S[2][1], 0, -52, "#e4d3c0", "#fffaf0"), null, "#8a5a4a", 1.4);
    p.box(8, -53, 162, 21, 6, p.lin(0, -53, 0, -32, "#fffaf0", "#dfcdb8"), () => { p.stripes(8, -56, 164, 26, 8, 2, "rgba(120,160,190,.4)", true); p.shade(8, -44, 164, 12, "b", "#7a5a4a", 0.4); }, "#7a4a34", 1.7);
    // pillow
    p.at(f(9, -60)[0] - 6 > 14 ? 16 : 12, -56, 1, () => {
      p.ground(24, 0, 28, 6, 0.3);
      p.shape("M0 -4C-3 -18 8 -25 24 -24C40 -25 50 -19 48 -5C47 3 38 3 24 3C10 3 2 4 0 -4Z", p.lin(0, -25, 26, 4, "#ffffff", "#fbeedd", "#dcc3ae"), () => {
        p.stripes(-4, -28, 60, 34, 7, 1.8, "rgba(222,110,110,.38)", true);
        p.line("M6 -2C12 -6 16 -8 20 -14M42 -3C38 -7 36 -9 34 -13", "rgba(150,100,90,.45)", 1.7);
        p.line("M6 -17C14 -22 30 -22 42 -17", "rgba(255,255,255,.9)", 2.4);
      }, "#8a5a4a", 1.6);
    });
    // patchwork: one grid over the top, one down the side
    const cols = ["#e0605e", "#f8e6c2", "#5f9cc4", "#f0b548", "#76b08a", "#ee9aa4", "#8f70b0"], r = rng(9);
    const QX = 54, QW = 120, N = 8, top = face([QX, -56], [QX + QW, -56], f(QX + QW, -58), f(QX + 2, -58));
    const wave = (u) => -17 + Math.sin(u * 22) * 2.6 + Math.sin(u * 9 + 1) * 1.4, side = (u, w) => [QX + QW * u + (w * w) * (u - 0.5) * 5, -56 + (wave(u) + 56) * w];
    const hem = [];
    for (let i = 0; i <= 40; i++) hem.push(side(i / 40, 1));
    const outline = poly([top(0, 1), top(1, 1), top(1, 0), ...hem.reverse(), top(0, 0)]);
    p.at(2, 5, 1, () => p.fill(outline, "rgba(52,18,16,.4)"));
    p.shape(outline, "#e9c08a", () => {
      [[top, 2, 0], [side, 3, 2]].forEach(([M, rows, off]) => {
        for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) {
          const jj = M === top ? 1 - j : j, u0 = i / N, u1 = (i + 1) / N, w0 = jj / rows, w1 = (jj + 1) / rows;
          const cell = (a, b) => M(u0 + (u1 - u0) * a, w0 + (w1 - w0) * b);
          const d = poly([cell(0, 0), cell(1, 0), cell(1, 1), cell(0, 1)]), col = cols[(i * 3 + (j + off) * 2 + Math.floor(r() * 2)) % 7], kk = (i + (j + off) * 2) % 5, pale = "rgba(255,250,235,.7)";
          p.fill(d, col);
          p.clip(d, () => {
            if (kk === 0) for (let a = 0.2; a < 1; a += 0.3) for (let b = 0.2; b < 1; b += 0.3) p.oval(...cell(a, b), 1.1, M === top ? 0.7 : 1.1, pale, null, 0);
            if (kk === 1) for (let a = 0.15; a < 1; a += 0.24) p.line(poly([cell(a, 0), cell(a, 1)]), pale, 1.5);
            if (kk === 2) for (let a = 0.17; a < 1; a += 0.33) { p.line(poly([cell(a, 0), cell(a, 1)]), "rgba(255,250,235,.42)", 2.4); p.line(poly([cell(0, a), cell(1, a)]), "rgba(255,250,235,.42)", 2); }
            if (kk === 3) p.at(...cell(0.5, 0.5), [0.42, M === top ? 0.26 : 0.42], () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, pale)));
          });
          p.line(poly([cell(0.1, 0.12), cell(0.9, 0.12), cell(0.9, 0.88), cell(0.1, 0.88)]), "rgba(255,248,226,.8)", 0.7, [2, 1.6]);
          p.line(d, "rgba(92,40,34,.28)", 0.8);
        }
      });
      // folds, rounded edge, light along the top
      for (let i = 1; i < 7; i++) { const u = i / 7 + 0.02 * Math.sin(i * 5), a = side(u, 0.25), b = side(u, 1); p.line(`M${a}Q${a[0] + 3} ${(a[1] + b[1]) / 2} ${b}`, "rgba(70,24,28,.32)", 3.4); p.line(`M${a[0] + 4} ${a[1]}Q${a[0] + 7} ${(a[1] + b[1]) / 2} ${b[0] + 4} ${b[1]}`, "rgba(255,246,226,.36)", 2); }
      p.line(`M${QX} -56H${QX + QW}`, "rgba(255,250,230,.6)", 4);
      p.shade(QX - 6, -44, QW + 14, 32, "b", "#4a1420", 0.46);
    }, "#6d2f26", 2);
    // stock and a one-eyed rabbit
    p.at(116, -62, 1, () => { p.ground(18, 0, 24, 4, 0.4); stack(p, 36, ["#e8586a", "#f4e2c4", "#5b8fd0", "#f0c457"], 11); });
    p.at(88, -61, 0.92, () => {
      const F_ = "#e2c8aa", I = "#6d4a34";
      p.ground(0, 0, 14, 4, 0.4);
      p.shape("M-9 0C-11 -10 -6 -15 0 -15C6 -15 11 -10 9 0Z", p.lin(-9, 0, 9, 0, "#efdac0", "#c2a384"), () => p.oval(0, -4, 5, 5, "#f8ead6", null, 0), I, 1.5);
      p.shape("M-5 -27C-8 -38 -6 -44 -3 -43C0 -42 -1 -34 -1 -28Z", F_, null, I, 1.5);
      p.shape("M4 -27C8 -34 14 -34 15 -30C15 -27 9 -25 6 -23Z", "#cbae8e", null, I, 1.5);
      p.oval(0, -21, 9, 8, p.rad(-3, -24, 13, "#f6e4cc", "#c2a384"), null, I, 1.5);
      p.oval(-3, -22, 1.2, 1.5, "#33221c", null, 0);
      p.line("M2 -23L5 -20M5 -23L2 -20", "#33221c", 1.2);
      p.fill("M-1 -19L1 -19L0 -17.600Z", "#d9737c");
      p.shape("M-8 -14C-3 -11 3 -11 8 -14L8 -11C3 -8 -3 -8 -8 -11Z", "#e8586a", null, "#7c2136", 1);
    });
    // footboard end and the posts
    const post = (x, h) => {
      solid(p, vp, x, 0, 10, h, 6, G, { vertical: true, seed: x + 5 });
      p.oval(x + 5, -h - 5, 6.4, 6.4, p.rad(x + 3, -h - 8, 10, light(OAK, 0.65), OAK, dark(OAK, 0.35)), null, "#4a2413", 1.6);
      p.line(`M${x} ${-h + 7}h10M${x} ${-h + 10}h10`, "rgba(60,24,8,.55)", 1.1);
    };
    post(0, 92);
    const fb = [[178, -56], [178, -18], f(178, -18), f(178, -56)];
    p.shape(poly(fb), p.lin(178, 0, fb[2][0], 0, "#8f522b", "#6a381c"), null, "#4a2413", 1.4);
    post(168, 62);
  }

  // 40 wide orange crate as a bedside table, lamp on top. About 88 tall.
  function crateLamp(p, vp) {
    shadow(p, 20, 1, 27, 7, 0.6);
    solid(p, vp, 0, 0, 40, 35, 4, "#4a2614", { wood: 0 });
    [["#5b8fd0", 5, 7], ["#e9b04e", 12.4, 5], ["#d9594e", 17.8, 8], ["#7fae86", 26, 6]].forEach(([c, x, w]) => p.box(x, -28, w, 24, 1, p.lin(x, 0, x + w, 0, light(c, 0.3), c, dark(c, 0.3)), () => p.rect(x, -24, w, 2, "rgba(255,246,220,.7)"), "#2c140a", 1));
    [-34, -22, -10].forEach((y, i) => p.wood(0, y, 40, 9, 1, PINE, 14 + i));
    p.wood(-1, -35, 6, 35, 1, "#c08347", 5, true);
    p.wood(35, -35, 6, 35, 1, "#c08347", 6, true);
    [[2, -30], [2, -18], [2, -6], [38, -30], [38, -18], [38, -6]].forEach(([x, y]) => p.oval(x, y, 0.9, 0.9, "#5a3a26", null, 0));
    p.letters("ORANGES", 20, -15.2, 4.4, "rgba(110,40,20,.75)", 1.6);
    solid(p, vp, -3, -34, 46, 5, 11, "#c98d4e", { seed: 7 });
    p.glow(14, -42, 26, "#ffd070", 0.6, 0.35);
    p.at(14, -43, 1.08, () => {
      p.ground(3, 0, 13, 3.4, 0.5);
      p.shape("M-7 0C-9 -4 -10 -9 -6 -13C-3 -16 -2 -18 -2 -20L2 -20C2 -18 3 -16 6 -13C10 -9 9 -4 7 0Z", p.lin(-9, 0, 9, 0, "#f39a86", "#d9594e", "#8a2a2c"), () => {
        p.line("M-8 -6C-3 -4 3 -4 8 -6M-6 -11C-2 -10 2 -10 6 -11", "rgba(255,236,200,.7)", 1.2);
        p.line("M-4.500 -12C-7 -9 -6 -4 -5 -2", "rgba(255,255,255,.85)", 1.8);
      }, "#5c1a1c", 1.6);
      p.rect(-1.2, -24, 2.4, 5, "#c9973e");
      p.oval(0, -23, 15.6, 3, "#fff2b8", null, "#8a5a24", 1);
      p.shape("M-16 -24L-10 -45C-3 -47 3 -47 10 -45L16 -24C6 -21 -6 -21 -16 -24Z", p.lin(-16, 0, 16, 0, "#ffe49a", "#fffbe2", "#ffd070"), () => {
        p.line("M-10 -23L-6 -46M-3 -22L-2 -47M4 -22L3 -47M11 -23L7 -46", "rgba(214,136,44,.4)", 1);
        p.stripes(-17, -27, 34, 3, 9, 2.4, "#d9594e");
        p.box(3, -38, 8, 7, 0, "#e79a7a", null, "rgba(120,50,30,.7)", 0.8);
        p.line("M3 -38h8v7h-8Z", "#fff6e0", 0.7, [1.2, 1.2]);
      }, "#8a5a24", 1.6);
    });
    p.at(34, -40, 1, () => {
      p.ground(1, 0, 8, 2.4, 0.5);
      p.line("M-4 -1L-6 0M4 -1L6 0", "#7a2a24", 2);
      p.oval(-4, -14.5, 2.6, 2, "#e0b04c", null, "#6a3a16", 1); p.oval(4, -14.5, 2.6, 2, "#e0b04c", null, "#6a3a16", 1);
      p.oval(0, -7.5, 6.8, 6.8, p.rad(-2, -10, 10, "#8fd0d8", "#3f8a98", "#24606c"), null, "#1d4650", 1.4);
      p.oval(0, -7.5, 4.8, 4.8, "#fff8e8", null, "#1d4650", 0.8);
      p.line("M0 -7.500L0 -10.600M0 -7.500L2.400 -6.400", "#33221c", 1);
    });
  }

  // Table with the sewing machine. 112 wide, front edge of the top at -74.
  function sewing(p, vp) {
    const T = "#c08347", k = deep(vp, -74, 17), f = toward(vp, k);
    shadow(p, 56, 1, 64, 10, 0.55);
    const leg = (x, a) => p.shape(`M${x - 4.5} -62L${x + 4.5} -62C${x + 2} -54 ${x + 6} -48 ${x + 3.5} -38C${x + 1} -26 ${x + 4.5} -14 ${x + 2.5} 0L${x - 2.5} 0C${x - 4.5} -14 ${x - 1} -26 ${x - 3.5} -38C${x - 6} -48 ${x - 2} -54 ${x - 4.5} -62Z`, p.lin(x - 5, 0, x + 5, 0, dark("#e0a467", a), dark("#b87843", a), dark("#7a4526", a)), null, "#4a2413", 1.6);
    [14, 98].forEach((x) => { const q = f(x, 0); p.at(q[0] - x * 0.96, q[1], 0.96, () => leg(x, 0.42)); });
    solid(p, vp, 14, -14, 84, 5, 12, "#9a5f38", { seed: 8 });
    p.at(26, -24, 0.95, () => stack(p, 34, ["#6fa0bd", "#eab04a", "#e79a9f"], 5));
    p.at(66, -23, 0.95, () => { p.box(0, -15, 24, 15, 1.5, p.lin(0, -15, 0, 0, "#f5b7c0", "#d9737c"), () => p.rect(0, -11, 24, 2, "rgba(120,30,50,.4)"), "#7c2f40", 1.3); });
    leg(12, 0); leg(100, 0);
    solid(p, vp, 4, -52, 104, 14, 3, "#a4693b", { seed: 9, side: 0 });
    p.box(38, -64.5, 36, 10, 1.5, p.lin(0, -64, 0, -54, "#d1945a", "#a86d3c"), () => p.grain(38, -64, 36, 10, "#a4693b", 4), "#4a2413", 1.3);
    p.oval(56, -59, 2.2, 2.2, p.rad(55, -60, 3, "#fff0b8", "#c98a34"), null, "#5a3416", 1);
    solid(p, vp, -3, -66, 118, 8, 17, T, { seed: 10 });
    // cloth across the top and over the front edge
    const c0 = f(8, -74), c1 = f(46, -74);
    p.shape(`M${c0}L${c1}L58 -79L50 -75C40 -73 36 -74 34 -73C36 -60 33 -50 34 -40C28 -36 24 -41 19 -37C13 -34 9 -39 3 -36C1 -50 4 -62 2 -73Z`, p.lin(0, -90, 0, -36, "#ffb3c0", "#f08aa0", "#cf5f7c"), () => {
      p.dots(-10, -96, 80, 66, 7, 1.2, "#fff3ea");
      p.line("M10 -72C9 -58 11 -48 9 -37M19 -72C20 -58 17 -48 19 -38M28 -72C27 -58 29 -50 27 -39", "rgba(120,30,50,.36)", 2);
      p.line("M1 -73H36", "rgba(255,255,255,.55)", 2.4);
    }, "#8d3f52", 1.5);
    p.at(62, -80, 1.06, () => {
      p.ground(6, 1, 32, 5, 0.5);
      p.box(-22, -7, 52, 7, 1.4, p.lin(0, -7, 0, 0, "#b5703c", "#6d3a1e"), () => p.rect(-22, -7, 52, 1.4, "rgba(255,224,170,.7)"), "#3d1d10", 1.5);
      p.shape("M-18 -7L-18 -10L-14 -10L-14 -29C-14 -36 -9 -38 -3 -37L16 -37C26 -38 28 -32 27 -24L27 -7L13 -7L13 -20C13 -25 9 -26 4 -26L-7 -26L-7 -10L-3 -10L-3 -7Z", p.lin(0, -38, 0, -6, "#7a7090", "#3a3348", "#211c28"), () => {
        p.line("M-10 -35C0 -37 10 -37 23 -34", "rgba(255,255,255,.85)", 2);
        p.line("M-9 -30C2 -32 12 -32 21 -30M20 -25L20 -11M-16 -8.500L-5 -8.500", "#f4c964", 1.2);
        p.line("M4 -29C7 -31 9 -27 12 -29", "#f4c964", 1);
        p.shade(18, -38, 10, 34, "r", "#ffb86a", 0.4);
      }, "#15101a", 1.8);
      p.oval(30, -24, 4.4, 9.4, p.metal(26, 0, 34, 0, "steel"), null, "#2c2834", 1.4);
      p.oval(30, -24, 1.4, 3, "#4a4454", null, 0);
      p.line("M-10.500 -26L-10.500 -9", "#e6e9ee", 1.6);
      p.box(-13, -13, 5, 3, 0.6, "#cfd3da", null, "#2c2834", 0.8);
      p.box(5, -45, 6, 8, 1, p.lin(5, 0, 11, 0, "#ff8a7a", "#c23c3a"), () => p.stripes(5, -45, 6, 8, 1.6, 0.6, "rgba(90,16,16,.5)"), "#5c1c1c", 1);
      p.line("M8 -45C0 -48 -8 -45 -10.500 -30", "#e8586a", 0.9);
    });
    [["#eab04a", 101], ["#6fa0bd", 109]].forEach(([c, x], i) => p.at(x, -76 - i * 3, 1.1, () => {
      p.ground(0, 0, 6, 2, 0.4);
      p.box(-3.4, -8, 6.8, 6.4, 0.5, p.lin(-3, 0, 3, 0, light(c, 0.4), c, dark(c, 0.3)), () => p.stripes(-4, -8, 8, 7, 1.6, 0.5, "rgba(50,30,20,.4)"), dark(c, 0.6), 0.9);
      p.rect(-4, -9, 8, 1.6, "#f4dfb0"); p.rect(-4, -1.6, 8, 1.6, "#e9d3a2");
    }));
  }
  function stool(p) {
    shadow(p, 17, 0, 21, 6, 0.5);
    p.line("M6 0L10 -36M28 0L24 -36M8 -14L26 -14", "#4a2413", 6);
    p.line("M6 0L10 -36M28 0L24 -36M8 -14L26 -14", "#c98a4e", 3.4);
    p.line("M5.400 0L9.400 -36M27.400 0L23.400 -36", "rgba(255,226,170,.6)", 1);
    p.oval(17, -40, 17, 6, "#a4693b", null, "#4a2413", 1.6);
    p.shape("M0 -43C0 -52 8 -54 17 -54C26 -54 34 -52 34 -43C30 -37 4 -37 0 -43Z", p.lin(0, -54, 0, -38, "#a9d4e8", "#6fa0bd", "#41718e"), () => { p.check(0, -56, 36, 20, 4, "rgba(255,255,255,.34)"); p.line("M6 -51C12 -53 22 -53 28 -51", "rgba(255,255,255,.7)", 2); }, "#2f5168", 1.5);
  }

  // A parcel ready to post: taped, corded or labelled.
  function parcel(p, vp, w, h, o) {
    const K = o.col || "#cf9c5f";
    solid(p, vp, 0, 0, w, h, o.d || 14, K, {
      wood: 0, lw: 1.8, ink: "#6d4220",
      top: (M) => {
        p.fill(poly([M(0.42, 0), M(0.58, 0), M(0.58, 1), M(0.42, 1)]), "rgba(255,240,196,.85)");
        p.line(poly([M(0.5, 0), M(0.5, 1)]), "rgba(150,104,50,.5)", 0.8);
        if (o.cord) { p.line(poly([M(0.2, 0), M(0.2, 1)]), "#d9414e", 2.4); p.line(poly([M(0, 0.5), M(1, 0.5)]), "#d9414e", 2); }
      },
      front: (x, t) => {
        p.stripes(x, t, w, h, 3.4, 0.8, "rgba(110,64,26,.14)", true);
        p.shape(`M${w * 0.42} ${t}h${w * 0.16}v${h * 0.34}l${-w * 0.04} -2l${-w * 0.04} 2l${-w * 0.04} -2l${-w * 0.04} 2Z`, "rgba(255,240,196,.85)", null, "rgba(150,104,50,.55)", 0.8);
        if (o.cord) { p.line(`M${w * 0.2} ${t}V0M0 ${t + h * 0.55}H${w}`, "#8f2434", 3); p.line(`M${w * 0.2} ${t}V0M0 ${t + h * 0.55}H${w}`, "#e8586a", 1.8); }
        p.shade(0, -h * 0.45, w, h * 0.45, "b", "#4a2110", 0.4);
        if (o.label) p.at(w * (o.lx || 0.62), -h * (o.ly || 0.34), 1, () => { p.box(-w * 0.27, -h * 0.17, w * 0.54, h * 0.34, 1, "#fff8e6", () => { p.letters(o.label, 0, h * 0.075, h * 0.16, "#8d2343", 1.6); }, "#a07848", 1); }, -0.04);
        if (o.arrows) p.at(w * 0.8, -h * 0.26, h / 60, () => p.line("M-6 6L-6 -6M-10 -2L-6 -7L-2 -2M6 6L6 -6M2 -2L6 -7L10 -2M-11 9L11 9", "rgba(110,52,30,.6)", 2));
      },
    });
  }

  function wallpaper(p, v) {
    const { W, F, bl } = v;
    p.rect(-20, -bl.t, W + 40, F + bl.t, p.lin(0, 0, 0, F, "#f0d49a", "#f8e4b8", "#efd09a"));
    p.stripes(0, 0, W, F, 22, 11, "rgba(214,164,96,.2)", true);
    const r = rng(12), c = p.c;
    for (let j = 0, y = 14; y < F; y += 23, j++) {
      for (let x = (j % 2) * 22 + 5.5; x < W + 10; x += 44) {
        p.at(x + (r() - 0.5) * 1.4, y + (r() - 0.5) * 1.4, 0.9 + r() * 0.12, () => {
          p.line("M0 9C1 5 0 3 0 0M0 6C-3 5 -5 3 -6 0M0 5C3 4 5 2 6 -1", "rgba(116,142,92,.62)", 1.1);
          p.fill("M-6 0C-9 -1 -9 -4 -8 -5C-5 -4 -5 -2 -6 0ZM6 -1C9 -2 9 -5 8 -6C5 -5 5 -3 6 -1Z", "rgba(128,156,100,.62)");
          c.fillStyle = "rgba(206,104,92,.66)";
          c.beginPath(); c.arc(0, -3, 3.4, 0, TAU); c.fill();
          p.line("M-1.600 -3C-1.400 -5 1.600 -5 1.500 -3C1.400 -1.600 -0.600 -1.800 -0.400 -3", "rgba(255,226,196,.75)", 0.8);
        });
      }
    }
    // pasted seams, a tide mark from the leak
    for (let x = 66; x < W; x += 88) {
      p.line(`M${x} 0L${x + 0.6} ${F}`, "rgba(140,86,40,.24)", 0.9);
      p.line(`M${x + 1.2} 0L${x + 1.8} ${F}`, "rgba(255,244,214,.4)", 0.8);
    }
  }
  // Plaster gone, bricks showing, a tongue of wallpaper curling away. 58 x 66.
  function bricks(p) {
    p.shape("M4 2L22 0L30 4L46 1L58 6L58 60L44 62L36 54L22 58L14 48L6 46L8 34L0 26L6 14Z", "#f4e8cf", () => p.shade(0, 40, 60, 24, "b", "#8a5a34", 0.3), "#8a5a34", 1.4);
    p.shape("M9 6L24 5L31 9L46 6L60 10L60 54L45 56L37 48L23 52L17 44L11 42L13 32L5 25L11 15Z", "#e3cfae", () => {
      for (let y = 4, j = 0; y < 58; y += 9.4, j++) for (let x = (j % 2) * -10 - 2; x < 62; x += 20) p.box(x, y, 18.600, 8, 1.2, ["#c4684a", "#b4583e", "#cf7a56"][(j * 2 + Math.round(x / 10)) % 3 < 0 ? 0 : (j * 2 + Math.abs(Math.round(x / 10))) % 3], () => p.specks(x, y, 19, 8, 5, ["rgba(255,220,190,.4)", "rgba(70,20,10,.3)"], 0.9, j * 9 + 2), "rgba(96,38,22,.55)", 0.8);
      p.shade(0, 0, 60, 14, "t", "#38170f", 0.4);
    }, "#8a5a34", 1.2);
    p.shape("M14 47C20 52 26 55 33 53C36 62 34 74 27 82C22 86 17 80 19 74C22 66 14 58 14 47Z", p.lin(16, 50, 32, 82, "#f6e3b8", "#d2ad74"), () => p.shade(14, 60, 22, 26, "b", "#7a4a26", 0.3), "#8a5a34", 1.3);
  }
  function curtains(p) {
    const one = () => {
      const d = "M-13 -5L17 -5C16 18 11 40 1 56C3 74 3 92 1 112L-14 114C-17 74 -17 32 -13 -5Z";
      p.cast(d, 3, 3, 0.15);
      p.shape(d, "#f6e6cb", () => {
        p.check(-18, -8, 40, 126, 4.6, "rgba(214,86,72,.42)");
        p.line("M-7 -4C-8 24 -9 40 -10 54M2 -4C2 20 -2 40 -7 55M10 -4C9 18 4 38 -4 55M-9 62C-10 80 -10 98 -10 112M-3 62C-3 82 -4 98 -4 112", "rgba(122,40,34,.34)", 1.7);
        p.line("M-11 -4C-12 24 -12 40 -12 54M6 -4C5 20 0 40 -5 55", "rgba(255,255,255,.6)", 1.5);
      }, "#8f3f36", 1.6);
      p.shape("M-15 54C-9 50 -2 51 4 56L3 62C-3 58 -9 58 -15 61Z", "#d9594e", null, "#8f3f36", 1.4);
    };
    p.at(0, 0, 1, one);
    p.at(84, 0, [-1, 1], one);
    p.at(0, 0, 1, () => {
      p.line("M-19 -8L103 -11", p.ink, 5);
      p.line("M-19 -8L103 -11", "#c08347", 3);
      p.oval(-20, -8, 3.6, 3.6, "#d79a55");
      p.oval(104, -11, 3.6, 3.6, "#d79a55");
      for (let x = -11; x < 100; x += (x > 14 && x < 60 ? 52 : 6)) p.oval(x, -8.4 - x * 0.024, 1.8, 3.2, null, null, "#7a6a58", 1);
    });
  }
  // 84 x 104, origin at the top left of the frame.
  function windowPane(p) {
    p.cast(A.rr(0, 0, 84, 104, 3), 5, 6, 0.2);
    p.box(0, 0, 84, 104, 3, "#efe0c0", () => p.grain(0, 0, 84, 104, "#dcc498", 3, true), "#7a4a2a", 2);
    p.box(7, 7, 70, 90, 1, p.lin(0, 7, 0, 97, "#7cc4ea", "#bfe4ee", "#ffe6b4"), () => {
      p.glow(20, 22, 40, "#fff0b0", 0.85);
      p.oval(20, 22, 7, 7, "#fff6d2", null, 0);
      p.fill("M40 30C40 25 47 24 49 27C52 22 60 24 60 29C66 28 67 34 62 35L42 35C37 35 37 30 40 30Z", "rgba(255,255,255,.95)");
      p.fill("M10 50C11 46 16 46 18 49C21 46 27 48 26 52L10 53Z", "rgba(255,255,255,.8)");
      p.fill("M0 78C16 66 32 72 44 70C58 66 70 70 84 64L84 100L0 100Z", "#a9cf9a");
      [[8, 74, 20, "#e8c9a0", "#c9584a"], [30, 68, 18, "#f3dfc0", "#d9794a"], [50, 73, 24, "#d9b48c", "#b04a44"]].forEach(([x, y, w, wall, roof]) => {
        p.shape(`M${x} ${y}h${w}v30h${-w}Z`, wall, null, "#7a4a2a", 0.9);
        p.shape(`M${x - 3} ${y + 1}L${x + w / 2} ${y - 11}L${x + w + 3} ${y + 1}Z`, roof, () => p.stripes(x - 4, y - 11, w + 8, 14, 3, 0.8, "rgba(90,20,16,.4)"), "#7a4a2a", 0.9);
        p.rect(x + w * 0.3, y + 6, 4, 5, "#fff0b8");
        p.rect(x + w * 0.62, y + 6, 4, 5, "#86b8cc");
      });
      p.line("M56 16C58 14 60 14 61 16C62 14 64 14 66 16", "#5c6d7c", 1);
      p.fill("M7 70L38 7L48 7L14 97L7 97Z", "rgba(255,255,255,.22)");
      p.fill("M50 97L78 40L78 54L62 97Z", "rgba(255,255,255,.18)");
    }, "#7a4a2a", 1.6);
    p.wood(39.5, 7, 5, 90, 0, "#efe0c0", 4, true);
    p.wood(7, 48, 70, 5, 0, "#efe0c0", 6);
    // one pane is cracked and taped
    p.line("M52 62L62 74L74 70M62 74L58 90M62 74L72 86", "rgba(255,255,255,.95)", 1.1);
    p.at(63, 75, 1, () => { p.fill("M-10 -2.500L10 -2.500L10 2.500L-10 2.500Z", "rgba(246,226,150,.85)"); }, 0.7);
    p.at(63, 75, 1, () => { p.fill("M-10 -2.500L10 -2.500L10 2.500L-10 2.500Z", "rgba(246,226,150,.85)"); }, -0.8);
    p.wood(-7, 103, 98, 8, 2, "#e6cfa2", 9);
    // a seedling in a tin
    p.at(62, 103, 1, () => {
      p.line("M0 -11C0 -18 -1 -22 0 -27", "#4f8a48", 1.6);
      p.shape("M0 -20C-7 -20 -9 -26 -9 -29C-3 -29 0 -25 0 -20Z", "#7fbf62", null, "#3d6b38", 1);
      p.shape("M0 -24C6 -25 9 -30 8 -34C2 -33 0 -29 0 -24Z", "#94d072", null, "#3d6b38", 1);
      p.box(-6, -12, 12, 12, 1, p.metal(-6, 0, 6, 0, "steel"), () => { p.rect(-6, -9, 12, 6, "#d9594e"); p.stripes(-6, -12, 12, 12, 4, 0.7, "rgba(60,60,70,.4)"); }, "#4c4a52", 1.2);
    });
    curtains(p);
  }
  // A poster worth keeping: the mascot as a star. 56 x 74.
  function poster(p) {
    p.cast(A.rr(0, 0, 56, 74, 1), 2.5, 3.5, 0.2);
    p.box(0, 0, 56, 74, 1, "#fff3da", () => {
      p.box(4, 4, 48, 52, 0, "#ef9f4a", () => {
        for (let i = 0; i < 16; i += 2) {
          const a = (i / 16) * TAU, b = ((i + 1) / 16) * TAU;
          p.fill(`M28 34L${28 + Math.cos(a) * 60} ${34 + Math.sin(a) * 60}L${28 + Math.cos(b) * 60} ${34 + Math.sin(b) * 60}Z`, "#ffd27a");
        }
        p.shape("M10 58C10 48 18 46 28 46C38 46 46 48 46 58Z", "#d9414e", null, "#4a2a33", 1.2);
        p.shape("M12 34L13 15L23 23C26 22 30 22 33 23L43 15L44 34C46 46 38 51 28 51C18 51 10 46 12 34Z", "#3d3148", () => {
          p.fill("M15 19L16 28L21 24ZM41 19L40 28L35 24Z", "#ef9aa8");
          p.fill("M20 43C20 38 25 37 28 39C31 37 36 38 36 43C36 48 20 48 20 43Z", "#fff0dc");
        }, "#231a2c", 1.3);
        p.oval(20.5, 34, 4, 4.6, "#c7e86a", null, "#231a2c", 1);
        p.oval(35.5, 34, 4, 4.6, "#c7e86a", null, "#231a2c", 1);
        p.oval(20.8, 34.4, 1.7, 3.2, "#231a2c", null, 0);
        p.oval(35.2, 34.4, 1.7, 3.2, "#231a2c", null, 0);
        p.fill("M26 40L30 40L28 42.500Z", "#ef7f92");
        p.line("M28 42.500C27 45 25 45 24 44M28 42.500C29 45 31 45 32 44M17 42L8 40M17 44L9 46M39 42L48 40M39 44L47 46", "#231a2c", 0.8);
        p.shape("M19 17L21 8L25 13L28 6L31 13L35 8L37 17Z", "#ffd24a", null, "#7a4a1c", 1.1);
      }, "#7a4a2a", 1);
      p.letters("MEOW", 28, 68.5, 9, "#b0353f", 2);
      p.line("M0 40L56 38", "rgba(120,80,40,.18)", 1);
      p.shade(0, 40, 56, 34, "b", "#7a4a26", 0.16);
    }, "#8a5a34", 1.3);
    [[2, 2, -0.75], [54, 2, 0.75], [54, 72, -0.7]].forEach(([x, y, a]) => p.at(x, y, 1, () => p.shape("M-8 -3L8 -3L8 3L-8 3Z", "rgba(250,232,164,.9)", null, "rgba(150,110,50,.5)", 0.7), a));
  }
  // Pencil sketches for the first dress. 44 x 56.
  function sketch(p) {
    p.cast(A.rr(0, 0, 44, 56, 1), 2, 3, 0.18);
    p.box(0, 0, 44, 56, 1, "#fffaf0", () => {
      p.at(17, 9, 0.38, () => {
        p.fill("M-11 11C-8 21 -9 27 -13.500 34C-10.500 42 -9.500 47 -9.500 52C-16 70 -23 90 -26 107C-10 113 10 113 26 107C23 90 16 70 9.500 52C9.500 47 10.500 42 13.500 34C9 27 8 21 11 11L6.500 10C5 19 -5 19 -6.500 10Z", "rgba(240,138,160,.75)");
        p.line("M-11 11C-8 21 -9 27 -13.500 34C-10.500 42 -9.500 47 -9.500 52C-16 70 -23 90 -26 107C-10 113 10 113 26 107C23 90 16 70 9.500 52C9.500 47 10.500 42 13.500 34C9 27 8 21 11 11M-9 52L9 52M-4 58L-14 106M4 58L14 106M0 58L0 109M-6 10C-6 0 6 0 6 10M0 -2C-7 -2 -7 -16 0 -16C7 -16 7 -2 0 -2M-13 34C-24 44 -26 56 -24 66M13 34C24 44 26 56 24 66", "#5d5470", 2.2);
      });
      p.line("M31 14L39 14M31 18L37 18M31 22L39 22M31 40L36 40", "#9a93a8", 0.9);
      [["#ef8aa0", 28], ["#8bb7e0", 34]].forEach(([c, y]) => p.box(31, y, 8, 4.5, 0.6, c, null, "#5d5470", 0.7));
      p.line("M28 26L23 30", "#9a93a8", 0.8);
    }, "#8a5a34", 1.2);
    p.oval(22, 2.5, 2.6, 2.6, p.rad(21, 1.5, 4, "#ffb0a8", "#d8413c"), null, "#7c1c1c", 0.9);
  }
  // The first dollar the shop ever made. 38 x 26.
  function firstDollar(p) {
    p.cast(A.rr(0, 0, 38, 26, 1), 2, 3, 0.2);
    p.wood(0, 0, 38, 26, 1.5, "#a9693a", 5);
    p.box(4, 4, 30, 18, 0.5, "#fff6e0", () => {
      p.box(7, 7.5, 24, 11, 0.6, "#a8cf9c", () => p.stripes(7, 7, 24, 12, 2.4, 0.5, "rgba(60,110,60,.3)"), "#4e7a50", 0.8);
      p.oval(19, 13, 4, 4, "#d6ecc8", null, "#4e7a50", 0.8);
      p.letters("$", 19, 15.6, 5, "#3f6a42", 1.6);
    }, "#7a4a2a", 0.9);
  }
  function suitcase(p) {
    p.box(0, -24, 54, 24, 4, p.lin(0, -24, 0, 0, "#c2694a", "#a24f38", "#86402e"), () => {
      p.specks(0, -24, 54, 24, 40, ["rgba(255,220,180,.18)", "rgba(60,16,8,.2)"], 0.9);
      p.rect(10, -26, 5, 28, "#6d3324"); p.rect(39, -26, 5, 28, "#6d3324");
      p.shade(0, -10, 54, 10, "b", "#38170f", 0.3);
    }, "#4f2016", 1.7);
    p.line("M20 -24C20 -30 34 -30 34 -24", "#4f2016", 3.4);
    p.line("M20 -24C20 -30 34 -30 34 -24", "#c98a5a", 1.4);
    p.box(9, -17, 7, 5, 1, "#e6b85c", null, "#5a3416", 1); p.box(38, -17, 7, 5, 1, "#e6b85c", null, "#5a3416", 1);
    p.at(27, -10, 1, () => p.shape("M-8 -5L8 -5L8 5L-8 5Z", "#8fc4c0", () => p.fill("M-8 5L-2 -2L2 2L5 -1L8 5Z", "#f6e2b0"), "#fff3da", 1), 0.1);
  }
  // Oval braided rug, lying flat.
  function rug(p, rx, ry) {
    const cols = ["#b9534c", "#e9cf9c", "#5d8aa6", "#e9cf9c", "#d58f4a", "#7c9f78", "#b9534c"];
    p.ground(0, 2, rx * 1.05, ry * 1.18, 0.34);
    cols.forEach((col, i) => {
      const k = 1 - i * 0.135;
      p.oval(0, 0, rx * k, ry * k, col, null, i ? alpha(dark(col, 0.5), 0.55) : "#5e2a22", i ? 0.9 : 1.7);
      const n = Math.round(74 * k);
      for (let j = 0; j < n; j++) {
        const a = (j / n) * TAU, q = 0.93 * k;
        p.line(`M${Math.cos(a) * rx * k} ${Math.sin(a) * ry * k}L${Math.cos(a + 0.06) * rx * (q - 0.055)} ${Math.sin(a + 0.06) * ry * (q - 0.055)}`, alpha(dark(col, 0.55), 0.32), 1);
      }
      p.line(`M${-rx * k * 0.94} ${-ry * k * 0.28}C${-rx * k * 0.6} ${-ry * k * 0.92} ${rx * k * 0.1} ${-ry * k * 0.98} ${rx * k * 0.5} ${-ry * k * 0.82}`, "rgba(255,250,232,.3)", 1.5);
    });
  }
  function bucket(p) {
    p.ground(14, 1, 19, 5, 0.46);
    p.line("M2 -25C2 -40 26 -40 26 -25", "#57606a", 1.6);
    p.shape("M0 -26L28 -26L24 0L4 0Z", p.metal(0, 0, 28, 0, "steel"), () => {
      p.stripes(0, -20, 28, 14, 11, 1.4, "rgba(70,80,92,.4)");
      p.shade(0, -14, 28, 14, "b", "#2a3440", 0.4);
    }, "#48525e", 1.7);
    p.oval(14, -26, 14, 3.4, "#7fb9d0", () => p.line("M6 -26C10 -28 18 -28 22 -26", "rgba(255,255,255,.8)", 1), "#48525e", 1.5);
  }
  function yarn(p) {
    p.ground(8, 1, 13, 3.6, 0.42);
    p.line("M14 -3C24 2 34 -6 46 -1", "#c9546c", 1.5);
    p.oval(8, -8.5, 9, 8.8, p.rad(5, -12, 13, "#f0909f", "#d9607a", "#a83c58"), () => p.line("M-1 -12C4 -18 12 -18 17 -11M-1 -7C5 -14 13 -13 17 -6M1 -2C6 -9 12 -9 16 -2M4 -17C0 -10 1 -4 5 0M11 -17C16 -10 15 -4 11 0", "rgba(110,24,50,.5)", 1), "#6d2438", 1.5);
    p.line("M2 -21L15 0M17 -20L4 0", "#7a4a26", 2.6);
    p.line("M2 -21L15 0M17 -20L4 0", "#e2b472", 1.2);
  }
  // Cardboard sign on a wire hanger. Local size is the logo's own 420 x 134 plus the board around it.
  function sign(p) {
    p.at(210, 0, 1.12, () => p.at(-210, -8, 1, () => {
      p.line(LOGO.hanger, "#5b5148", 5.4);
      p.line(LOGO.hanger, "#b9b2a8", 3);
      p.at(-0.6, -0.9, 1, () => p.line(LOGO.hanger, "rgba(255,255,255,.7)", 0.9));
    }));
    const board = "M-34 -20L58 -26L63 -21L70 -26L214 -22L330 -27L446 -22L455 -14L452 48L457 58L452 66L455 138L430 158L300 153L292 158L284 153L150 157L-26 153L-36 144L-33 70L-38 62L-33 54Z";
    p.cast(board, 9, 12, 0.24);
    p.at(5, 8, 1, () => p.shape(board, "#8d5a2c", null, "#5f3516", 2.8));
    p.shape(board, p.lin(0, -26, 60, 158, "#e0b67e", "#d3a467", "#c08d51"), () => {
      p.stripes(-40, -30, 500, 190, 5.2, 1.1, "rgba(122,74,32,.13)");
      p.stripes(-40, -27.6, 500, 190, 5.2, 0.8, "rgba(255,238,200,.2)");
      p.specks(-40, -30, 500, 190, 150, ["rgba(110,64,28,.22)", "rgba(255,236,196,.3)"], 1.1, 5);
      p.at(402, 122, 1, () => {
        p.box(-22, -18, 44, 36, 3, null, null, "rgba(110,52,30,.4)", 2);
        p.line("M-10 9L-10 -9M-15 -3L-10 -10L-5 -3M10 9L10 -9M5 -3L10 -10L15 -3M-15 13L15 13", "rgba(110,52,30,.42)", 2.2);
      }, 0.05);
      p.letters("FRAGILE", 312, 148, 12, "rgba(110,52,30,.34)", 1.6, "left");
      p.line("M318 -30C314 30 320 90 315 160", "rgba(96,54,22,.32)", 2);
      p.line("M321 -30C317 30 323 90 318 160", "rgba(255,240,205,.4)", 1.4);
      p.shade(-40, 100, 500, 60, "b", "#5c2f12", 0.24);
      p.shade(-40, -30, 500, 40, "t", "#fff2cf", 0.4);
    }, "#7a4a26", 2.8);
    p.line("M-24 156.500" + Array.from({ length: 41 }, (_, i) => `Q${-21.25 + i * 11} ${i % 2 ? 161 : 152} ${-13 + i * 11} 156.500`).join(""), "rgba(112,64,28,.55)", 1.5);
    p.shape("M455 138L430 158L427 134Z", p.lin(428, 134, 446, 152, "#f0d2a0", "#c79757"), null, "#7a4a26", 1.8);
    p.at(1.6, 2.6, 1, () => LOGO.word.forEach((d) => p.line(d, "rgba(74,30,24,.3)", 18)));
    LOGO.word.forEach((d, i) => A.brush(p, d, 17.5, "#8d2343", 21 + i * 7));
    p.at(75, 22, 1.3, () => p.at(-72, -24, 1, () => {
      p.fill(LOGO.heart, "#dc3a40");
      p.line("M63.500 18C63 21 65 24 67.500 26.500", "rgba(255,214,204,.85)", 1.6);
    }));
    p.line("M136 100L136 111M285 118L284 131", "#8d2343", 4.2);
    p.fill("M133.600 110C133.600 115 138.400 115 138.400 110ZM281.600 130C281.600 136 286.800 136 286.800 130Z", "#8d2343");
    p.specks(-10, 104, 60, 40, 9, ["#8d2343"], 1.7, 9);
    p.specks(400, 4, 40, 30, 6, ["#8d2343"], 1.5, 4);
    [[96, -24, -0.06], [324, -26, 0.08]].forEach(([x, y, a]) => p.at(x, y, 1.15, () => {
      p.shape("M-6 -22L6 -22L5 16L1 20L-1 20L-5 16Z", p.lin(-6, 0, 6, 0, "#f3d49a", "#dcae68", "#b98643"), () => {
        p.line("M0 -22L0 20", "rgba(90,48,20,.55)", 1.2);
        p.line("M-3.500 -18L-3 12", "rgba(255,246,220,.7)", 1);
      }, "#7a4a26", 1.6);
      p.line("M-7 -4L7 -4M-7 -1L7 -1", "#8f8a86", 1.8);
    }, a));
    [[-30, -10, -0.7], [448, -12, 0.66], [-26, 146, 0.6]].forEach(([x, y, a]) => p.at(x, y, 1, () => {
      const d = "M-26 -8L-23 -5L-26 -2L-23 1L-26 4L-23 8L24 8L26 5L23 2L26 -1L23 -4L26 -8Z";
      p.cast(d, 1.5, 2, 0.14);
      p.shape(d, "rgba(246,226,150,.88)", () => {
        p.stripes(-26, -8, 54, 18, 5, 1.6, "rgba(255,255,255,.3)", true);
        p.rect(-26, -8, 54, 2.4, "rgba(255,255,255,.5)");
      }, "rgba(160,120,50,.55)", 1);
    }, a));
  }

  const TOPS = [["tee", "#e8586a", "stripe", "#fff0dc"], ["shirt", "#5f9cc4", "check", "#e2f0f6"], ["tee", "#f6c64e", "cat", "#4a3350"], ["knit", "#b879c0"], ["tee", "#ff7f5e", "star", "#fff0b8"]];

  A.rooms[1] = {
    ink: "#56301f", h: 372, minW: 322,
    layout(W, H, bleed) {
      const phone = W < 470, cx = W / 2;
      const floorH = phone ? Math.max(156, Math.min(215, H * 0.385)) : 142;
      const F = H - floorH, vy = F - (phone ? 150 : 138), bl = Object.assign({ t: 70, b: 95, l: 0, r: 0 }, bleed);
      const v = { W, H, F, cx, vy, phone, bl, bot: H + bl.b };
      const ss = phone ? Math.min(0.6, 0.46 + (H - 380) * 0.0009) : Math.min(0.7, (W * 0.5) / 494);
      v.sign = { x: phone ? cx : cx - 8, y: 12 + 26 * ss, s: ss };
      v.signB = v.sign.y + 158 * ss;
      // back wall outline, left half
      v.gable = phone ? [[9, F], [9, Math.min(F - 90, v.signB + 40)], [66, -34]] : [[34, F], [34, F - 128], [150, -22]];
      v.rafters = phone ? [1.02, 1.16] : [1.1, 1.3, 1.62];
      if (phone) {
        const wh = Math.min(214, F + 20 - v.signB - 24);
        v.ward = { x: 176, y: F + 20, w: 104, h: wh, dl: 20, dr: 14 };
        v.bed = { x: -20, y: F + 26, s: 0.82 };
        v.lampAt = { x: 116, y: F + 28, s: 0.82 };
        const ws = Math.min(0.92, (F - 44 - v.signB - 12) / 104);
        v.win = { x: 24, y: v.signB + 12, s: ws };
        const low = floorH * 0.55;
        v.bask = { x: 72, y: F + low + 6, s: Math.min(1, 0.86 + (floorH - 156) * 0.003) };
        v.sew = { x: W - 101, y: F + low + 22, s: 0.84 };
        v.buck = { x: 148, y: F + 54, s: 0.86 };
        v.rug = { x: 172, y: F + floorH * 0.78, rx: 96, ry: 25 };
        v.lane = { x0: 34, x1: W - 34, y0: v.sew.y + 4, y1: H - 6 };
        v.home = { x: 168, y: v.sew.y + 14 };
        // Open rug, right of the cat, so filming never covers the basket or wardrobe tags.
        v.film = { x: 198, y: v.lane.y0 + (v.lane.y1 - v.lane.y0) * 0.58 };
        v.dollar = { x: 122, y: v.signB + 18, s: 0.9 };
      } else {
        const g = (W - 744) / 2;
        v.ward = { x: W - 162 - g * 0.6, y: F + 22, w: 122, h: 196, dl: 34, dr: 26 };
        v.bed = { x: 34 + g * 0.4, y: F + 24, s: 1.06 };
        v.win = { x: 92 + g * 0.4, y: 40, s: 0.94 };
        v.lampAt = { x: 232 + g * 0.5, y: F + 22, s: 1.02 };
        v.sew = { x: cx + 24, y: F + 30, s: 0.95 };
        v.stool = { x: cx + 88, y: F + 46, s: 1 };
        v.bask = { x: cx - 66, y: F + 78, s: 1.18 };
        v.buck = { x: cx + 158, y: F + 62, s: 1 };
        v.rug = { x: cx + 32, y: F + 104, rx: 150, ry: 27 };
        v.lane = { x0: 70, x1: W - 70, y0: F + 86, y1: H - 6 };
        v.home = { x: cx + 48, y: F + 108 };
        // Far enough right of the cat that a filming visitor stays clear, still left of the wardrobe.
        v.film = { x: cx + 150, y: F + 118 };
        v.dollar = { x: cx - 10, y: v.signB + 8, s: 1.1 };
      }
      v.door = { x: -30, y: v.lane.y1 - 14 };
      const b = v.bask, w = v.ward;
      v.store = {
        socks: { x: b.x - 64 * b.s, y: b.y - 108 * b.s, w: 128 * b.s, h: 112 * b.s, bx: b.x, by: b.y - 27 * b.s },
        shirts: { x: w.x - w.dl, y: w.y - w.h - 10, w: w.w + w.dl + w.dr, h: w.h + 14, bx: w.x + w.w / 2, by: w.y - 28 },
      };
      v.lamp = { x: v.lampAt.x + 14 * v.lampAt.s, y: v.lampAt.y - 80 * v.lampAt.s };
      return v;
    },
    paint(p, v) {
      const { F, phone, cx, win } = v;
      floor(p, v);
      shell(p, v);
      if (!phone) p.at(v.ward.x - 82, v.signB + 8, 0.8, () => bricks(p));
      // fairy lights along the trim
      const wire = lights(v);
      p.line(wire.d, "#4c5a3c", 1.4);
      wire.bulbs.forEach(([x, y], i) => p.at(x, y, 1.1, () => {
        p.rect(-1.3, -0.5, 2.6, 3, "#4c5a3c");
        p.oval(0, 5, 2.6, 3.5, BULB[i % 4], () => p.oval(-0.8, 4, 0.8, 1.4, "rgba(255,255,255,.9)", null, 0), "rgba(120,60,30,.6)", 0.7);
      }));
      p.at(win.x, win.y, win.s, () => windowPane(p));
      p.at(v.dollar.x, v.dollar.y, v.dollar.s, () => firstDollar(p), -0.03);
      if (!phone) {
        p.at(cx + 60, v.signB + 6, 0.8, () => sketch(p), -0.05);
        p.at(cx + 102, v.signB + 8, 0.74, () => sketch(p), 0.06);
      } else if (F - v.signB > 190) p.at(118, v.signB + 56, 0.72, () => poster(p), 0.04);
      p.at(v.sign.x, v.sign.y, v.sign.s, () => p.at(-210, 0, 1, () => sign(p)), -0.014);

      put(p, v, v.bed.x, v.bed.y, v.bed.s, bed);
      put(p, v, v.lampAt.x, v.lampAt.y, v.lampAt.s, crateLamp);
      if (!phone) put(p, v, v.sew.x, v.sew.y, v.sew.s, sewing);
      const w = v.ward;
      if (!phone) p.at(w.x + 8, w.y - w.h - 8, 1, () => suitcase(p));
      put(p, v, w.x, w.y, 1, wardrobe, w.w, w.h, { dl: w.dl, dr: w.dr, items: phone ? [TOPS[0], TOPS[1], TOPS[2], TOPS[4]] : TOPS });
      p.at(v.rug.x, v.rug.y, 1, () => rug(p, v.rug.rx, v.rug.ry));
      sun(p, v);
      A.paper(p.c, p.c.canvas.width, p.c.canvas.height);
    },
    props(v) {
      const it = (x, y, w, h, draw) => ({ x, y, w, h, draw });
      const b = v.bask, k = v.buck, s = v.sew, out = [];
      out.push(it(b.x - 80 * b.s, b.y, 170 * b.s, 126 * b.s, (p) => p.at(b.x, b.y, b.s, () => basket(p))));
      out.push(it(k.x - 8, k.y, 50, 46, (p) => p.at(k.x, k.y, k.s, () => bucket(p))));
      if (v.phone) out.push(it(s.x - 14, s.y, 130, 116, (p) => put(p, v, s.x, s.y, s.s, sewing)));
      if (v.stool) out.push(it(v.stool.x - 8, v.stool.y, 60, 62, (p) => put(p, v, v.stool.x, v.stool.y, v.stool.s, stool)));
      return out;
    },
    // Cropped pieces right in front of the lens.
    front(p, v) {
      const { W, H, phone } = v, s = phone ? 0.8 : 1.15, y = H + (phone ? 34 : 38);
      const low = { cx: v.cx, vy: v.vy };
      put(p, low, -34 * s, y, s, (q, vp) => { shadow(q, 50, 2, 66, 12, 0.6); parcel(q, vp, 92, 58, { d: 20, cord: 1, label: "MOM", ly: phone ? 0.68 : 0.34 }); });
      if (!phone) p.at(66 * s, y + 2, s * 1.15, () => yarn(p));
      put(p, low, W - 66 * s, y + 6, s, (q, vp) => { shadow(q, 50, 2, 66, 12, 0.6); parcel(q, vp, 104, 50, { d: 20, label: "TEES", lx: 0.31, ly: phone ? 0.7 : 0.34 }); });
      put(p, low, W - 52 * s, y - 55 * s, s, (q, vp) => parcel(q, vp, 70, 26, { d: 13, col: "#d8a86c" }));
    },
    // Evening sun in the air. Drawn behind the moving layer, so sprite pixels stay whole.
    over(p, v, t, still) {
      const c = p.c, b = beam(v);
      c.save();
      c.globalCompositeOperation = "destination-over";
      c.globalAlpha = still ? 1 : 0.9 + 0.1 * Math.sin(t * 0.5);
      b.shafts.forEach((d) => p.fill(d, b.paint || (b.paint = p.lin(b.x0, b.y0, b.x1, b.y1, "rgba(255,210,120,.24)", "rgba(255,146,80,.08)", "rgba(255,170,80,0)"))));
      if (!still) A.motes(p, t, v.win.x + 20, v.win.y + 10, v.phone ? 170 : 300, v.H - v.win.y - 30, v.phone ? 18 : 34, "#fff0bc");
      c.restore();
    },
    live(p, v, t, still) {
      const wire = v.wire || (v.wire = lights(v));
      wire.bulbs.forEach(([x, y], i) => {
        const a = still ? 0.6 : 0.42 + 0.3 * Math.sin(t * 1.7 + i * 1.9) + 0.1 * Math.sin(t * 5.3 + i);
        A.halo(p, x, y + 5, 14, BULB[i % 4], Math.max(0.1, a));
      });
      if (still) return;
      A.halo(p, v.lamp.x, v.lamp.y, 66, "#ffbe5c", 0.1 + 0.03 * Math.sin(t * 2.3) + 0.02 * Math.sin(t * 7.1));
      const k = v.buck, x = k.x + 14 * k.s, y0 = v.gable[2][1] + 10, y1 = k.y - 26 * k.s, q = (t % 2.6) / 2.6;
      if (q < 0.45) { const y = y0 + (y1 - y0) * (q / 0.45) ** 2; p.fill(`M${x} ${y - 6}C${x + 2.6} ${y} ${x + 2.4} ${y + 3} ${x} ${y + 3}C${x - 2.4} ${y + 3} ${x - 2.6} ${y} ${x} ${y - 6}Z`, "rgba(160,216,240,.95)"); }
      else if (q < 0.75) { const f = (q - 0.45) / 0.3; p.c.globalAlpha = 1 - f; p.oval(x, y1, 2 + f * 9, 0.6 + f * 2, null, null, "rgba(255,255,255,.95)", 0.9); p.c.globalAlpha = 1; }
    },
  };

  // Where the low sun lands: the window's own shape, stretched along the boards.
  function beam(v) {
    if (v.beam) return v.beam;
    const { win, F, H, phone } = v, w = 84 * win.s, h = 104 * win.s;
    const fy = F + (H - F) * (phone ? 0.58 : 0.36), fb = F + (H - F) * 0.98, dx = phone ? 70 : 128, wide = phone ? 104 : 168;
    const x0 = win.x + 8 * win.s, x1 = win.x + w - 8 * win.s;
    const pt = (u, q) => { const y = fy + (fb - fy) * q; return [x0 + dx * (0.55 + 0.6 * q) + wide * (0.82 + 0.3 * q) * u, y]; };
    const top = win.y + 10 * win.s, mid = win.y + h * 0.9;
    const shafts = [[0, 0.44], [0.54, 1]].map(([a, b]) => poly([[x0 + (x1 - x0) * a, top], [x0 + (x1 - x0) * b, top], [x0 + (x1 - x0) * b, mid], pt(b, 0.75), pt(a, 0.95)]));
    return (v.beam = { pt, shafts, x0, y0: top, x1: x0 + dx + wide * 0.6, y1: fb });
  }
  function sun(p, v) {
    const { W, H, lamp } = v, c = p.c, b = beam(v);
    p.glow(b.pt(0.5, 0.5)[0], b.pt(0.5, 0.5)[1], v.phone ? 128 : 220, "#ffb04a", 0.4, 0.46);
    c.save();
    [[0, 0, 0.45, 0.45], [0.54, 0, 1, 0.45], [0, 0.55, 0.45, 1], [0.54, 0.55, 1, 1]].forEach(([u0, w0, u1, w1]) => {
      const q = poly([b.pt(u0, w0), b.pt(u1, w0), b.pt(u1, w1), b.pt(u0, w1)]);
      c.globalCompositeOperation = "soft-light"; p.fill(q, "rgba(255,196,140,.98)");
      c.globalCompositeOperation = "lighter"; p.fill(q, "rgba(255,140,70,.4)"); p.line(q, "rgba(255,180,80,.16)", 8); p.line(q, "rgba(255,180,80,.12)", 3.5);
    });
    c.restore();
    p.glow(lamp.x, lamp.y, v.phone ? 104 : 128, "#ffb04c", 0.58);
    p.glow(lamp.x, lamp.y + 6, 42, "#ffe6a0", 0.5);
    A.vignette(p, W, H, "#4a1420", 0.28);
  }

  const BULB = ["#ffd76a", "#ff9d7a", "#fff0b0", "#8fd6c8"];
  function lights(v) {
    const G = v.gable, a0 = lerp(G[1], G[2], 0.1), a1 = lerp(G[1], G[2], v.phone ? 0.62 : 0.94), bulbs = [], R = (q) => [2 * v.cx - q[0], q[1]];
    let d = "";
    const run = (a, b, sag, n) => {
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag];
      d += `M${a}Q${m} ${b}`;
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, w = 1 - u; bulbs.push([w * w * a[0] + 2 * w * u * m[0] + u * u * b[0], w * w * a[1] + 2 * w * u * m[1] + u * u * b[1]]); }
    };
    const mid = lerp(a0, a1, 0.5), n = v.phone ? 3 : 5;
    [(q) => q, R].forEach((g) => { run(g(a0), g(mid), 12, n); run(g(mid), g(a1), 12, n); });
    // bulbs that end up behind the sign or the wardrobe
    const s = v.sign, w = v.ward, hid = ([x, y]) => (Math.abs(x - s.x) < 236 * s.s && y > s.y - 26 * s.s && y < v.signB) || (x > w.x - 8 && x < w.x + w.w + 10 && y > w.y - w.h - 24);
    return { d, bulbs: bulbs.filter((q) => !hid(q)) };
  }
})(window.LIUUArt);
