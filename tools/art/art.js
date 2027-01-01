// Drawing kit for the 2D rooms. One unit is one centimetre, so every piece keeps
// its real proportions and each room only decides where things stand.
(function (root) {
  "use strict";
  const TAU = Math.PI * 2;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rgb = (c) => {
    const n = parseInt(c.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  };
  const mix = (a, b, t) => {
    const p = rgb(a), q = rgb(b);
    return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join("");
  };
  const dark = (c, t) => mix(c, "#38170f", t);
  const light = (c, t) => mix(c, "#fff4de", t);
  const alpha = (c, a) => "rgba(" + rgb(c).join(",") + "," + a + ")";

  function rr(x, y, w, h, r) {
    const d = new Path2D();
    const [a, b, e, f] = (Array.isArray(r) ? r : [r, r, r, r]).map((v) => Math.min(v, w / 2, h / 2));
    d.moveTo(x + a, y);
    d.arcTo(x + w, y, x + w, y + h, b);
    d.arcTo(x + w, y + h, x, y + h, e);
    d.arcTo(x, y + h, x, y, f);
    d.arcTo(x, y, x + w, y, a);
    d.closePath();
    return d;
  }

  // Walks an "M C C ..." path and returns evenly spaced points with normals.
  function trace(d, step) {
    const runs = [];
    let run = null, x = 0, y = 0;
    d.replace(/([MCL])([^MCL]*)/g, (_, cmd, args) => {
      const n = (args.match(/-?\d*\.?\d+/g) || []).map(Number);
      if (cmd === "M") {
        run = [[n[0], n[1]]];
        runs.push(run);
        [x, y] = n;
        return "";
      }
      const size = cmd === "C" ? 6 : 2;
      for (let i = 0; i < n.length; i += size) {
        const q = n.slice(i, i + size);
        const [x1, y1, x2, y2, x3, y3] = cmd === "C" ? q : [x, y, q[0], q[1], q[0], q[1]];
        const len = Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
        const steps = Math.max(2, Math.ceil(len / step));
        for (let k = 1; k <= steps; k++) {
          const t = k / steps, u = 1 - t;
          run.push([
            u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
            u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
          ]);
        }
        x = x3; y = y3;
      }
      return "";
    });
    runs.forEach((pts) => pts.forEach((pt, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      pt.push(-(b[1] - a[1]) / l, (b[0] - a[0]) / l);
    }));
    return runs;
  }

  class Pen {
    constructor(c, ink) {
      this.c = c;
      this.ink = ink || "#56301f";
      this.lw = 1.7;
      c.lineCap = c.lineJoin = "round";
    }
    at(x, y, s, fn, rot) {
      const c = this.c;
      c.save();
      c.translate(x, y);
      if (rot) c.rotate(rot);
      if (Array.isArray(s)) c.scale(s[0], s[1]);
      else if (s !== 1) c.scale(s, s);
      fn(this);
      c.restore();
    }
    path(d) { return typeof d === "string" ? new Path2D(d) : d; }
    fill(d, paint, a) {
      const c = this.c;
      if (a != null) { c.save(); c.globalAlpha *= a; }
      c.fillStyle = paint;
      c.fill(this.path(d));
      if (a != null) c.restore();
    }
    line(d, paint, w, dash) {
      const c = this.c;
      c.strokeStyle = paint || this.ink;
      c.lineWidth = w || this.lw;
      if (dash) c.setLineDash(dash);
      c.stroke(this.path(d));
      if (dash) c.setLineDash([]);
    }
    clip(d, fn) {
      this.c.save();
      this.c.clip(this.path(d));
      fn(this);
      this.c.restore();
    }
    // Every object goes through here: base colour, inner texture and shading, then outline.
    shape(d, paint, inner, line, w) {
      const path = this.path(d);
      if (paint) { this.c.fillStyle = paint; this.c.fill(path); }
      if (inner) this.clip(path, inner);
      if (line !== 0) this.line(path, line || this.ink, w);
      return path;
    }
    box(x, y, w, h, r, paint, inner, line, lw) { return this.shape(rr(x, y, w, h, r), paint, inner, line, lw); }
    oval(x, y, rx, ry, paint, inner, line, lw) {
      const d = new Path2D();
      d.ellipse(x, y, rx, ry, 0, 0, TAU);
      return this.shape(d, paint, inner, line, lw);
    }
    rect(x, y, w, h, paint) { this.c.fillStyle = paint; this.c.fillRect(x, y, w, h); }
    grad(g, stops) {
      stops.forEach((s, i) => (Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s)));
      return g;
    }
    lin(x0, y0, x1, y1, ...stops) { return this.grad(this.c.createLinearGradient(x0, y0, x1, y1), stops); }
    rad(x, y, r, ...stops) { return this.grad(this.c.createRadialGradient(x, y, 0, x, y, r), stops); }

    // Shading laid over the current clip, fading in towards one side.
    shade(x, y, w, h, side, color, a) {
      const to = alpha(color, a), from = alpha(color, 0);
      const g = side === "r" ? this.lin(x, 0, x + w, 0, from, to)
        : side === "l" ? this.lin(x, 0, x + w, 0, to, from)
          : side === "t" ? this.lin(0, y, 0, y + h, to, from)
            : this.lin(0, y, 0, y + h, from, to);
      this.rect(x, y, w, h, g);
    }
    // Soft contact shadow for anything standing on the floor.
    ground(x, y, rx, ry, a) {
      this.at(x, y, [rx, ry], () => {
        this.c.fillStyle = this.rad(0, 0, 1, [0, `rgba(48,20,18,${a})`], [0.55, `rgba(48,20,18,${a * 0.62})`], [1, "rgba(48,20,18,0)"]);
        this.c.beginPath();
        this.c.arc(0, 0, 1, 0, TAU);
        this.c.fill();
      });
    }
    // Shadow an object throws on the wall behind it.
    cast(d, dx, dy, a) { this.at(dx, dy, 1, () => this.fill(d, `rgba(56,24,20,${a})`)); }
    glow(x, y, r, color, a, sy) {
      const c = this.c;
      c.save();
      c.globalCompositeOperation = "lighter";
      c.translate(x, y);
      if (sy) c.scale(1, sy);
      c.fillStyle = this.rad(0, 0, r, [0, alpha(color, a)], [0.4, alpha(color, a * 0.42)], [1, alpha(color, 0)]);
      c.fillRect(-r, -r, r * 2, r * 2);
      c.restore();
    }

    // Wood grain running along x (or y with vertical = true), drawn over a base colour.
    grain(x, y, w, h, base, seed, vertical) {
      const r = rng(seed || 7), c = this.c;
      const len = vertical ? h : w, span = vertical ? w : h;
      const pt = (u, v) => (vertical ? [x + v, y + u] : [x + u, y + v]);
      const n = Math.max(3, Math.round(span / 2.6));
      for (let i = 0; i < n; i++) {
        let v = (i + r()) * (span / n);
        c.beginPath();
        let u = r() < 0.4 ? r() * len * 0.5 : -2;
        c.moveTo(...pt(u, v));
        const end = r() < 0.4 ? len * (0.5 + r() * 0.5) : len + 2;
        while (u < end) {
          const nu = u + 16 + r() * 26, nv = v + (r() - 0.5) * 1.8;
          const [ax, ay] = pt(u + (nu - u) / 2, v + (r() - 0.5) * 2), [bx, by] = pt(nu, nv);
          c.quadraticCurveTo(ax, ay, bx, by);
          u = nu; v = nv;
        }
        c.strokeStyle = r() < 0.26 ? alpha(light(base, 0.5), 0.34) : alpha(dark(base, 0.55), 0.13 + r() * 0.2);
        c.lineWidth = 0.4 + r() * 0.8;
        c.stroke();
      }
      const knots = Math.floor((len * span) / 2600 + r() * 0.8);
      for (let k = 0; k < knots; k++) {
        const [kx, ky] = pt(len * (0.12 + r() * 0.76), span * (0.25 + r() * 0.5));
        for (let q = 3; q > 0; q--) {
          c.beginPath();
          c.ellipse(kx, ky, (vertical ? 1.1 : 2) * q, (vertical ? 2 : 1.1) * q, 0, 0, TAU);
          c.strokeStyle = alpha(dark(base, 0.6), 0.16 + (3 - q) * 0.1);
          c.lineWidth = 0.7;
          c.stroke();
        }
      }
    }
    // A wooden part: outlined, grained, lit from the top left.
    wood(x, y, w, h, r, base, seed, vertical) {
      return this.box(x, y, w, h, r, this.lin(x, y, x, y + h, light(base, 0.12), base, dark(base, 0.1)), () => {
        this.grain(x, y, w, h, base, seed || Math.round(x * 7 + y * 13 + w), vertical);
        this.rect(x, y, w, 1.6, alpha(light(base, 0.7), 0.55));
        this.rect(x, y + h - 2, w, 2, alpha(dark(base, 0.6), 0.28));
        if (vertical) this.shade(x + w * 0.5, y, w * 0.5, h, "r", "#38170f", 0.2);
      });
    }
    specks(x, y, w, h, n, colors, size, seed) {
      const r = rng(seed || 3), c = this.c;
      for (let i = 0; i < n; i++) {
        c.fillStyle = colors[Math.floor(r() * colors.length)];
        c.beginPath();
        c.arc(x + r() * w, y + r() * h, size * (0.4 + r() * 0.8), 0, TAU);
        c.fill();
      }
    }
    stripes(x, y, w, h, gap, width, color, vertical) {
      this.c.fillStyle = color;
      if (vertical) for (let i = x; i < x + w; i += gap) this.c.fillRect(i, y, width, h);
      else for (let i = y; i < y + h; i += gap) this.c.fillRect(x, i, w, width);
    }
    dots(x, y, w, h, gap, r, color) {
      this.c.fillStyle = color;
      let odd = 0;
      for (let j = y; j < y + h + gap; j += gap * 0.8, odd ^= 1) {
        for (let i = x + (odd ? gap / 2 : 0); i < x + w + gap; i += gap) {
          this.c.beginPath();
          this.c.arc(i, j, r, 0, TAU);
          this.c.fill();
        }
      }
    }
    check(x, y, w, h, s, color) {
      this.stripes(x, y, w, h, s * 2, s, color, true);
      this.stripes(x, y, w, h, s * 2, s, color, false);
    }
    // Polished metal along x: "gold", "steel" or "brass".
    metal(x0, y0, x1, y1, kind) {
      const m = {
        gold: ["#8f5a1c", "#f4cf74", "#fff3c0", "#d99a35", "#8a5418"],
        brass: ["#7d5422", "#d8ab58", "#f6dfa0", "#b98236", "#75491c"],
        steel: ["#6e7a88", "#cfd8e0", "#ffffff", "#9caab6", "#616d7a"],
        rose: ["#9a5648", "#eeb7a4", "#ffe6da", "#d08c78", "#8d4a3e"],
      }[kind];
      return this.lin(x0, y0, x1, y1, ...m);
    }
    glass(x, y, w, h) {
      this.rect(x, y, w, h, this.lin(x, y, x + w, y + h, "rgba(214,240,250,.5)", "rgba(160,206,226,.2)", "rgba(214,240,250,.42)"));
      this.fill(`M${x + w * 0.1} ${y + h}L${x + w * 0.46} ${y}L${x + w * 0.62} ${y}L${x + w * 0.26} ${y + h}Z`, "rgba(255,255,255,.3)");
      this.fill(`M${x + w * 0.34} ${y + h}L${x + w * 0.7} ${y}L${x + w * 0.75} ${y}L${x + w * 0.39} ${y + h}Z`, "rgba(255,255,255,.24)");
    }
    // Hand lettering for tags and boards, so nothing in the room uses a system font.
    letters(text, x, y, size, color, w, align) {
      const k = size / 10;
      const wide = [...text].reduce((n, ch) => n + ((GLYPHS[ch] || GLYPHS[" "])[0] + 2.4) * k, -2.4 * k);
      let cx = align === "left" ? x : x - wide / 2;
      for (const ch of text) {
        const [gw, d] = GLYPHS[ch] || GLYPHS[" "];
        if (d) this.at(cx, y, k, () => this.line(d, color, (w || 1.5)));
        cx += (gw + 2.4) * k;
      }
    }
  }

  // Stroke letters on a 10-unit cap height, baseline at 0.
  const GLYPHS = {
    " ": [3.5, ""],
    A: [7, "M0 0L3.5 -10L7 0M1.4 -3.6L5.6 -3.6"], B: [6, "M0 0L0 -10C7 -10 7 -5.2 0 -5.2C8 -5.2 7.4 0 0 0"],
    C: [6.4, "M6.4 -8.4C4.4 -11 0 -10.4 0 -5C0 0.6 4.6 1 6.4 -1.4"], D: [6.6, "M0 0L0 -10C8.6 -10 8.6 0 0 0"],
    E: [5.6, "M5.6 -10L0 -10L0 0L5.6 0M0 -5.2L4.6 -5.2"], F: [5.4, "M5.4 -10L0 -10L0 0M0 -5.2L4.4 -5.2"],
    G: [6.8, "M6.4 -8.6C4.4 -11 0 -10.4 0 -5C0 1 6.8 1 6.8 -4L4 -4"], H: [6.4, "M0 0L0 -10M6.4 0L6.4 -10M0 -5L6.4 -5"],
    I: [0.6, "M0.3 0L0.3 -10"], J: [5, "M5 -10L5 -3C5 1 0 1 0 -2.4"], K: [6.2, "M0 0L0 -10M6 -10L0 -4.4M2 -6L6.2 0"],
    L: [5.2, "M0 -10L0 0L5.2 0"], M: [8, "M0 0L0.6 -10L4 -3.6L7.4 -10L8 0"], N: [6.6, "M0 0L0 -10L6.6 0L6.6 -10"],
    O: [7, "M3.5 -10C-1.2 -10 -1.2 0 3.5 0C8.2 0 8.2 -10 3.5 -10"], P: [6, "M0 0L0 -10C7.6 -10 7.6 -4.6 0 -4.6"],
    R: [6.2, "M0 0L0 -10C7.4 -10 7.4 -5 0 -5M2.6 -5L6.2 0"], S: [6, "M5.8 -8.6C4 -11 0.2 -10.2 0.4 -7.6C0.6 -4.6 6 -5.6 5.8 -2.4C5.6 0.8 1.4 0.8 0 -1.6"],
    T: [6.8, "M0 -10L6.8 -10M3.4 -10L3.4 0"], U: [6.4, "M0 -10L0 -3.4C0 1.1 6.4 1.1 6.4 -3.4L6.4 -10"],
    V: [6.8, "M0 -10L3.4 0L6.8 -10"], W: [9, "M0 -10L2.2 0L4.5 -7L6.8 0L9 -10"], X: [6.4, "M0 -10L6.4 0M6.4 -10L0 0"], Y: [6.4, "M0 -10L3.2 -5L6.4 -10M3.2 -5L3.2 0"],
    0: [6, "M3 -10C-1 -10 -1 0 3 0C7 0 7 -10 3 -10"], 1: [2.4, "M0 -8L2.4 -10L2.4 0"], 2: [5.8, "M0 -8C0.6 -11 6 -10.6 5.4 -7C5 -4.6 0 -2 0 0L5.8 0"],
    3: [5.6, "M0.2 -9C2 -11 5.6 -10 5 -7.2C4.6 -5.4 2.4 -5.4 2.4 -5.4C6 -5.4 6.6 -1.6 4 -0.3C2.4 0.4 0.6 -0.2 0 -1.6"], 4: [6.2, "M4.6 0L4.6 -10L0 -3L6.2 -3"],
    5: [5.6, "M5.2 -10L0.8 -10L0.4 -5.6C3 -7 6 -5.6 5.6 -2.8C5.2 0.6 1.2 0.6 0 -1.4"], 6: [5.8, "M5 -9.6C1 -9.4 0 -5.6 0 -3C0 1 5.8 1 5.8 -3C5.8 -6.4 1.4 -6.6 0.2 -3.6"],
    7: [5.6, "M0 -10L5.6 -10L2 0"], 8: [5.8, "M2.9 -5.4C-0.8 -6 -0.2 -10 2.9 -10C6 -10 6.6 -6 2.9 -5.4C-1.4 -4.8 -1 0 2.9 0C6.8 0 7.2 -4.8 2.9 -5.4"], 9: [5.8, "M5.6 -6.4C4.4 -3.4 0 -3.6 0 -7C0 -11 5.8 -11 5.8 -7C5.8 -4.4 4.8 -0.6 0.8 -0.4"],
    $: [5.8, "M5.6 -8C4 -10.4 0.2 -9.6 0.4 -7.2C0.6 -4.6 5.8 -5.6 5.6 -2.6C5.4 0.2 1.4 0.2 0 -1.8M2.9 -11.4L2.9 1.4"],
    "%": [7.4, "M6.8 -10L0.6 0M1.6 -9.8C-0.6 -9.8 -0.6 -6 1.6 -6C3.8 -6 3.8 -9.8 1.6 -9.8M5.8 -4C3.6 -4 3.6 0 5.8 0C8 0 8 -4 5.8 -4"],
    "-": [3.4, "M0 -4.6L3.4 -4.6"], "&": [6.6, "M6.4 0L1.6 -6.6C0 -9 3.4 -11 4.4 -8.6C5 -6.6 0 -5 0 -2.4C0 0.8 5 1 6.6 -3.8"],
    "!": [0.8, "M0.4 -10L0.4 -3.4M0.4 -0.4L0.4 0"], "+": [5, "M0 -4.6L5 -4.6M2.5 -7L2.5 -2.2"], "'": [0.6, "M0.3 -10L0.1 -7.6"], ".": [0.6, "M0.3 -0.3L0.3 0"],
  };

  // The LIUU JOO logo: one hand-drawn centre line, used by every sign, the HUD and the icon.
  const LOGO = {
    w: 420, h: 134,
    word: [
      "M46 30C52 14 40 3 30 11C20 20 22 44 20 66C19 84 13 98 2 97C9 86 26 99 42 99C56 99 65 88 71 74M71 46C70 62 68 78 70 88C72 99 84 101 93 91C98 85 101 80 104 74M105 46C103 62 101 76 103 86C107 104 130 101 136 84C139 74 140 58 140 46C139 62 138 76 140 87C142 99 154 101 163 91C167 86 170 80 172 74M173 46C171 62 169 76 171 86C175 104 198 101 204 84C207 74 208 58 208 46C207 62 206 76 208 87C210 99 221 101 229 90",
      "M247 38C243 18 265 9 281 14C293 17 303 16 311 9M294 17C292 50 292 78 285 102C277 132 239 134 199 126C159 118 108 117 62 131",
      "M338 47C322 42 312 58 313 74C314 92 324 101 334 99C347 97 354 82 352 66C350 52 342 44 332 47C336 60 354 62 367 58M392 47C376 42 366 58 367 74C368 92 378 101 388 99C401 97 408 82 406 66C404 52 396 44 386 47C390 60 408 62 420 50",
    ],
    heart: "M72 35C62 28 57 21 62 14.500C66 10 71 13 72 18C73 13 78 10 82 14.500C87 21 82 28 72 35Z",
    hanger: "M200 -52C199 -64 217 -68 220 -56C222 -47 211 -46 211 -35L66 -6C58 -4 56 6 64 9M211 -35L356 -6C364 -4 366 6 358 9",
  };

  // Painted with a loaded brush: uneven pressure, dry streaks, a couple of drips.
  function brush(p, d, width, color, seed) {
    const r = rng(seed), c = p.c;
    trace(d, 1.6).forEach((pts) => {
      const n = pts.length;
      const press = (i) => width * (0.9 + 0.13 * Math.sin(i * 0.085 + seed) + 0.05 * Math.sin(i * 0.31)) * Math.min(1, 0.74 + Math.min(i, n - 1 - i) * 0.05);
      c.fillStyle = color;
      pts.forEach((q, i) => { c.beginPath(); c.arc(q[0], q[1], press(i) / 2, 0, TAU); c.fill(); });
      for (let k = 0; k < 7; k++) {
        const off = (k / 6 - 0.5) * 0.86;
        const pale = k < 3;
        c.strokeStyle = pale ? alpha(light(color, 0.55), 0.34) : alpha(dark(color, 0.45), 0.26);
        c.lineWidth = width * (0.05 + r() * 0.06);
        let on = false;
        c.beginPath();
        pts.forEach((q, i) => {
          if (i % 9 === 0) { const now = r() < (pale ? 0.5 : 0.62); if (now && !on) c.moveTo(q[0] + q[2] * press(i) * off, q[1] + q[3] * press(i) * off); on = now; }
          if (on) c.lineTo(q[0] + q[2] * press(i) * off, q[1] + q[3] * press(i) * off);
        });
        c.stroke();
      }
    });
  }

  // Clothes. Origin is the point where the hook meets the rail; one shared set for all rooms.
  const BODY = {
    tee: "M-7 11C-4 15.500 4 15.500 7 11L17 14.500C23 17 27 26 30 34L19.500 39.500L15.500 32C15 44 16 55 17 66C6 69 -6 69 -17 66C-16 55 -15 44 -15.500 32L-19.500 39.500L-30 34C-27 26 -23 17 -17 14.500Z",
    knit: "M-8 10C-4 14 4 14 8 10L17 14C23 17 25 30 27.500 50C28.500 58 28.500 64 28 69L20 70C19 58 18 46 15.500 36C15 48 16 58 16.500 68C6 71 -6 71 -16.500 68C-16 58 -15 48 -15.500 36C-18 46 -19 58 -20 70L-28 69C-28.500 64 -28.500 58 -27.500 50C-25 30 -23 17 -17 14Z",
    dress: "M-11 11C-8 21 -9 27 -13.500 34C-10.500 42 -9.500 47 -9.500 52C-16 70 -23 90 -26 107C-10 113 10 113 26 107C23 90 16 70 9.500 52C9.500 47 10.500 42 13.500 34C9 27 8 21 11 11L6.500 10C5 19 -5 19 -6.500 10Z",
    gown: "M-9 11C-8 20 -11 25 -14 32C-11 42 -8.500 48 -8.500 55C-12 78 -24 110 -31 134C-12 141 14 141 32 134C24 110 12 78 8.500 55C8.500 48 11 42 14 32C11 25 8 20 9 11C6 21 -6 21 -9 11Z",
    jeans: "M-15 13L15 13C16.500 24 17.500 34 17.500 44L14.500 98L3 99L0.500 46L-0.500 46L-3 99L-14.500 98L-17.500 44C-17.500 34 -16.500 24 -15 13Z",
    skirt: "M-12 13L12 13C15 30 21 44 25 57C10 62 -10 62 -25 57C-21 44 -15 30 -12 13Z",
    boxers: "M-15 13L15 13L20 42L4 45L0.500 31L-0.500 31L-4 45L-20 42Z",
    cami: "M-10 11C-9 17 -12 21 -13 26C-11 36 -13 44 -15 54C-6 58 6 58 15 54C13 44 11 36 13 26C12 21 9 17 10 11L7 10C6 19 4 21 0 22C-4 21 -6 19 -7 10Z",
    coat: "M-9 10C-4 13 4 13 9 10L18 14C24 18 26 36 28.500 58C29 66 29 74 28.500 80L20.500 81C19.500 66 18.500 52 16 40C16 62 18 84 20 102C7 106 -7 106 -20 102C-18 84 -16 62 -16 40C-18.500 52 -19.500 66 -20.500 81L-28.500 80C-29 74 -29 66 -28.500 58C-26 36 -24 18 -18 14Z",
  };
  function print(p, kind, a) {
    const x = -32, w = 64, h = 140;
    if (kind === "stripe") p.stripes(x, 20, w, h, 8.4, 3.6, a);
    else if (kind === "pin") p.stripes(x, 6, w, h, 5, 1, a, true);
    else if (kind === "dots") p.dots(x, 14, w, h, 9, 1.7, a);
    else if (kind === "check") { p.c.globalAlpha = 0.6; p.check(x, 8, w, h, 5.4, a); p.c.globalAlpha = 1; }
    else if (kind === "heart") p.at(0, 38, 0.95, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, a)));
    else if (kind === "hearts") {
      for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) p.at(x + 5 + i * 11 + (j % 2) * 5.5, 23 + j * 9, 0.22, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, a)));
    }
    else if (kind === "star") p.fill("M0 27L3 34.400L11 35L5 40L7 48L0 43.600L-7 48L-5 40L-11 35L-3 34.400Z", a);
    else if (kind === "cat") {
      p.fill("M-9 32L-7 25L-2 29.500L2 29.500L7 25L9 32C11 42 6 47 0 47C-6 47 -11 42 -9 32Z", a);
      p.line("M-4 37L-4 38.500M4 37L4 38.500M-1.500 41.500L0 43L1.500 41.500", "#fff6e6", 1.4);
    } else if (kind === "band") { p.rect(x, 34, w, 11, a); p.rect(x, 48, w, 3.4, a); }
    else if (kind === "flower") {
      const r = rng(5);
      for (let i = 0; i < 46; i++) {
        const fx = x + r() * w, fy = 12 + r() * 124;
        p.c.fillStyle = a;
        for (let k = 0; k < 5; k++) { p.c.beginPath(); p.c.arc(fx + Math.cos(k * 1.257) * 1.8, fy + Math.sin(k * 1.257) * 1.8, 1.25, 0, TAU); p.c.fill(); }
        p.c.fillStyle = "#ffe9a8"; p.c.beginPath(); p.c.arc(fx, fy, 0.9, 0, TAU); p.c.fill();
      }
    }
  }
  function hanger(p, metal) {
    const d = "M0 9.500L0 6C0 3.500 3.600 3.200 3.600 0C3.600 -3.800 -3 -3.800 -3 0M-15 18C-10 14 -4 12 0 9.500C4 12 10 14 15 18";
    p.line(d, p.ink, 3);
    p.line(d, metal || "#c9905a", 1.5);
  }
  // Draws one garment. kind: tee, shirt, knit, dress, gown, jeans, skirt, coat.
  function wear(p, kind, color, o) {
    const opt = o || {};
    const body = BODY[kind === "shirt" ? "tee" : kind];
    const ink = opt.ink || dark(color, 0.62);
    if (opt.shadow !== 0) p.cast(body, opt.shadow || -3.500, 2.5, 0.16);
    if (!opt.bare) hanger(p, opt.metal);
    if (kind === "jeans" || kind === "skirt" || kind === "boxers") p.line("M-9 10L-9 16M9 10L9 16", "#d8d2c8", 3);
    const long = kind === "dress" || kind === "gown" ? 140 : 104;
    p.shape(body, p.lin(-24, 8, 24, long, light(color, 0.2), color, dark(color, 0.14)), () => {
      if (opt.print) print(p, opt.print, opt.accent || light(color, 0.62));
      if (kind === "tee" || kind === "knit" || kind === "shirt" || kind === "coat") {
        p.fill("M-8 10C-4 7 4 7 8 10C4 15 -4 15 -8 10Z", dark(color, 0.5));
        p.line("M-7.400 11.500C-4 16.800 4 16.800 7.400 11.500", light(color, 0.3), 1.9);
      }
      if (kind === "tee" || kind === "shirt") {
        p.line("M-28 31L-18 36.500M28 31L18 36.500M-16.500 62C-6 65 6 65 16.500 62", alpha(ink, 0.5), 0.9, [1.8, 1.4]);
        p.line("M-15.500 31C-16 25 -16.500 20 -17 15M15.500 31C16 25 16.500 20 17 15", alpha(ink, 0.4), 1);
      }
      if (kind === "shirt") {
        p.fill("M-8 9L0 17L-6 23L-12 13Z M8 9L0 17L6 23L12 13Z", light(color, 0.42));
        p.line("M-8 9L0 17L-6 23L-12 13M8 9L0 17L6 23L12 13", alpha(ink, 0.8), 1);
        p.line("M0 17L0 68", alpha(ink, 0.5), 1);
        for (let y = 24; y < 64; y += 9) p.fill(`M1.400 ${y}h2.200v2.200h-2.200Z`, "#fff6e2");
        p.box(-12, 28, 8.500, 9, 1.5, light(color, 0.12), null, alpha(ink, 0.5), 0.8);
      }
      if (kind === "knit") {
        p.stripes(-20, 63.500, 40, 8, 2.2, 0.9, alpha(ink, 0.35), true);
        [-8, 0, 8].forEach((x) => { for (let y = 20; y < 62; y += 6) p.line(`M${x - 2} ${y}C${x + 3} ${y + 2} ${x + 3} ${y + 4} ${x - 2} ${y + 6}M${x + 2} ${y}C${x - 3} ${y + 2} ${x - 3} ${y + 4} ${x + 2} ${y + 6}`, alpha(ink, 0.3), 0.9); });
        p.line("M-27.500 63.500L-19.500 64.500M27.500 63.500L19.500 64.500", alpha(ink, 0.55), 1);
      }
      if (kind === "coat") {
        p.fill("M-9 10L0 34L-9 32L-15 17Z M9 10L0 34L9 32L15 17Z", light(color, 0.2));
        p.line("M-9 10L0 34L-9 32L-15 17M9 10L0 34L9 32L15 17M0 34L0 104", alpha(ink, 0.75), 1.1);
        [44, 58, 72].forEach((y) => p.oval(5, y, 1.9, 1.9, "#f2d28c", null, alpha(ink, 0.8), 0.8));
        p.rect(-17, 64, 34, 5.500, dark(color, 0.26));
        p.box(-3.500, 62.500, 8, 8.500, 1.4, null, null, "#f2d28c", 1.6);
      }
      if (kind === "dress" || kind === "gown") {
        p.fill("M-12 47C-4 51 4 51 12 47L12 54C4 57 -4 57 -12 54Z", opt.belt || dark(color, 0.32));
        p.line("M-5 57C-8 74 -13 92 -15 108M4 57C6 76 10 94 13 110M0 57C0 78 -1 96 -2 112", alpha(ink, 0.3), 1.5);
        p.line("M-8 58C-13 76 -18 92 -21 104M8 58C11 72 17 90 19 104", "rgba(255,255,255,.26)", 2);
        const y = kind === "gown" ? 133 : 104;
        p.line(`M-34 ${y - 1}C-12 ${y + 6} 12 ${y + 6} 34 ${y - 1}`, opt.trim || light(color, 0.55), 2.6);
      }
      if (kind === "gown") p.specks(-30, 60, 60, 76, 60, ["rgba(255,255,255,.75)", "rgba(255,232,170,.8)"], 0.9, 8);
      if (kind === "jeans") {
        for (let i = -40; i < 150; i += 2.6) p.line(`M-20 ${i}L20 ${i + 26}`, alpha(light(color, 0.6), 0.16), 0.7);
        p.at(-8.500, 52, [5, 26], () => p.fill("M-1 0C-1 -1.300 1 -1.300 1 0C1 1.300 -1 1.300 -1 0Z", alpha(light(color, 0.75), 0.3)));
        p.at(8.500, 52, [5, 26], () => p.fill("M-1 0C-1 -1.300 1 -1.300 1 0C1 1.300 -1 1.300 -1 0Z", alpha(light(color, 0.75), 0.3)));
        p.rect(-18, 12, 36, 5, dark(color, 0.16));
        p.line("M-16 18L16 18", alpha(ink, 0.6), 0.9);
        p.line("M-14 18.500C-13 25 -10 27.500 -5 27.500M14 18.500C13 25 10 27.500 5 27.500M0 18L0 33C-2 36 -4 36 -5 33", "#e8a95a", 0.95, [1.8, 1]);
        p.line("M-10 12L-10 18M10 12L10 18M0 12L0 18", dark(color, 0.4), 1.6);
        p.oval(0, 15, 1.4, 1.4, "#e8b35e", null, alpha(ink, 0.7), 0.6);
        p.rect(-18, 91, 36, 9, alpha(light(color, 0.55), 0.55));
        p.line("M-16 91L-3 91.500M16 91L3 91.500", alpha(ink, 0.6), 1);
      }
      if (kind === "boxers") {
        p.rect(-20, 12, 40, 5.500, opt.belt || light(color, 0.6));
        p.line("M-17 18L17 18M0 18L0 31", alpha(ink, 0.55), 1);
        p.line("M-21 38L-4 41.500M21 38L4 41.500", alpha(ink, 0.5), 0.9, [1.8, 1.4]);
      }
      if (kind === "cami") {
        p.line("M-15 50C-6 54 6 54 15 50", opt.trim || "#fff6e6", 3.4, [2.4, 2.2]);
        p.line("M-7 11C-6 20 -4 22 0 23C4 22 6 20 7 11", opt.trim || "#fff6e6", 1.6);
      }
      if (kind === "skirt") {
        p.rect(-14, 12, 28, 5, dark(color, 0.25));
        p.line("M-9 18L-17 60M-3.500 18L-6 62M3.500 18L6 62M9 18L17 60", alpha(ink, 0.42), 1.2);
      }
      p.shade(0, 8, 32, long, "r", ink, 0.34);
      p.line(kind === "jeans" ? "M-12 40C-11 60 -11 78 -10 90" : "M-11 22C-12 36 -11 50 -12 62", "rgba(255,255,255,.3)", 2);
      p.line(kind === "jeans" ? "M10 36C8 44 6 46 2 46" : "M10 30C8 40 11 50 9 63M-5 66C-6 58 -4 50 -6 42", alpha(ink, 0.24), 1.6);
    }, ink, 1.5);
  }
  // One sock hanging by its cuff, toe pointing right.
  function sock(p, color, accent, kind) {
    p.shape("M-6 0L6 0L6 17C7 22 16 23 16.500 29C17 34 9 35.500 2 33C-5 30 -7 24 -6.400 17Z", p.lin(-6, 0, 12, 30, light(color, 0.22), color, dark(color, 0.12)), () => {
      if (kind === "stripe") p.stripes(-8, 8, 26, 22, 5, 2.3, accent);
      if (kind === "dots") p.dots(-8, 9, 26, 26, 6, 1.2, accent);
      p.fill("M11 20L20 20L20 37L8 37C12 32 12 26 11 20Z", accent);
      p.fill("M-8 22C-3 21 0 25 -1 31L-8 34Z", accent);
      p.rect(-8, 0, 18, 6.500, light(color, 0.38));
      p.stripes(-7, 0, 16, 6.500, 2.4, 0.8, alpha(dark(color, 0.6), 0.28), true);
      p.line("M-7 6.500L7 6.500", alpha(dark(color, 0.6), 0.45), 0.9);
      p.shade(0, 0, 18, 36, "b", dark(color, 0.7), 0.26);
    }, dark(color, 0.62), 1.5);
  }
  // A neat pile of folded clothes sitting on y = 0. Returns its height.
  function stack(p, w, colors, seed) {
    const r = rng(seed || 4);
    let y = 0;
    colors.forEach((col, i) => {
      const h = 6.4 + r() * 2, dx = (r() - 0.5) * 2.4, ww = w - r() * 3;
      y -= h;
      const ink = dark(col, 0.6);
      p.box(dx, y, ww, h, [3.2, 2, 2, 3.2], p.lin(0, y, 0, y + h, light(col, 0.3), col, dark(col, 0.16)), () => {
        if (i % 3 === 1) p.stripes(dx + 4, y - 1, ww, h + 2, 5, 1.8, alpha(light(col, 0.75), 0.7), true);
        if (i % 4 === 2) p.dots(dx + 3, y + 1, ww, h, 4.4, 0.8, alpha(light(col, 0.8), 0.8));
        p.line(`M${dx + ww} ${y + h * 0.36}L${dx + 5} ${y + h * 0.4}C${dx + 1.500} ${y + h * 0.42} ${dx + 1.500} ${y + h * 0.7} ${dx + 5} ${y + h * 0.7}L${dx + ww} ${y + h * 0.7}`, alpha(ink, 0.5), 0.8);
        p.shade(dx + ww * 0.6, y, ww * 0.4, h, "r", ink, 0.24);
      }, ink, 1.3);
    });
    return -y;
  }
  // Side view trainer, 26 wide, heel at x = 0.
  function shoe(p, color, accent) {
    p.shape("M0.500 -11C3 -13 7 -13 9 -10C12 -7 18 -6.500 23 -5C26 -4 27 -2 26 0L0 0C-1 -4 -0.500 -8 0.500 -11Z", p.lin(0, -12, 0, 0, light(color, 0.2), dark(color, 0.08)), () => {
      p.rect(-2, -3, 30, 4, "#fff4e2");
      p.line("M-2 -3L28 -3", alpha(dark(color, 0.6), 0.5), 0.8);
      p.fill("M2 -11L6 -11L8 -3L3 -3Z", accent);
      p.line("M9.500 -9L12 -6M12 -8L14.500 -5.500", "#fff4e2", 1.1);
    }, dark(color, 0.6), 1.4);
  }
  // Clothes on a rail: spread evenly, each overlapping the last.
  function hang(p, x, y, w, items, metal) {
    const step = items.length > 1 ? w / (items.length - 1) : 0;
    items.forEach(([kind, color, print_, accent, extra], i) => p.at(x + i * step, y, 1, () => {
      const o = Object.assign({ print: print_, accent, metal }, extra);
      if (kind === "sock") sock(p, color, accent, print_);
      else wear(p, kind, color, o);
    }));
  }

  // Positions for pieces of the given widths, evenly spaced from x0 to x1.
  function spread(x0, x1, widths) {
    const gap = (x1 - x0 - widths.reduce((a, b) => a + b, 0)) / (widths.length - 1 || 1);
    let x = x0;
    return widths.map((w) => { const at = x; x += w + gap; return at; });
  }
  function vignette(p, W, H, color, a) {
    const c = p.c;
    c.save();
    c.translate(W / 2, H * 0.48);
    c.scale(W * 0.78, H * 0.78);
    c.fillStyle = p.rad(0, 0, 1, [0, alpha(color, 0)], [0.6, alpha(color, 0)], [1, alpha(color, a)]);
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  // Fine paper grain, so flat colour never looks like a plain fill.
  let tile = null;
  function paper(c, w, h) {
    if (!tile) {
      tile = document.createElement("canvas");
      tile.width = tile.height = 128;
      const t = tile.getContext("2d"), img = t.createImageData(128, 128), r = rng(99);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = r() < 0.5 ? 255 : 0;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = r() * 11;
      }
      t.putImageData(img, 0, 0);
    }
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = c.createPattern(tile, "repeat");
    c.fillRect(0, 0, w, h);
    c.restore();
  }
  // Moving glows reuse one small sprite per colour instead of a gradient per frame.
  const halos = {};
  function halo(p, x, y, r, color, a) {
    let s = halos[color];
    if (!s) {
      s = halos[color] = document.createElement("canvas");
      s.width = s.height = 64;
      const q = new Pen(s.getContext("2d"));
      q.rect(0, 0, 64, 64, q.rad(32, 32, 32, [0, alpha(color, 1)], [0.3, alpha(color, 0.5)], [1, alpha(color, 0)]));
    }
    const c = p.c;
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = Math.max(0, Math.min(1, a));
    c.drawImage(s, x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }
  // Dust drifting through a beam of light.
  function motes(p, t, x, y, w, h, n, color) {
    const c = p.c;
    c.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const u = (i * 0.618 + t * (0.006 + (i % 5) * 0.0016)) % 1;
      const k = (i * 0.377 + Math.sin(t * 0.21 + i * 2.1) * 0.05 + t * 0.004) % 1;
      const a = Math.sin(u * Math.PI) * (0.35 + 0.3 * Math.sin(t * 0.9 + i * 1.7));
      if (a < 0.04) continue;
      c.globalAlpha = a;
      c.beginPath();
      c.arc(x + ((k + 1) % 1) * w + u * w * 0.24, y + u * h, 0.7 + (i % 3) * 0.45, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  root.LIUUArt = { TAU, rng, mix, dark, light, alpha, rr, trace, brush, Pen, LOGO, GLYPHS, wear, hanger, sock, stack, shoe, hang, spread, vignette, paper, halo, motes, rooms: {} };
})(window);
