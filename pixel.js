// 16-bit look: one pixel is U room units everywhere, colours come from the palette of the character sprites,
// and everything has the same one-pixel black outline. So far this covers one place, the cardboard corner.
(function (A) {
  "use strict";
  const U = 2.5, CELL = 48, Q = window.LIUUPeople, L = window.LIUULogic, BLACK = "#000000";
  const PAL = "#000000 #158968 #1f1faa #222a5c #2c5b6d #3368dc #341e1a #37446e #38002c #3dabea #45b8b3 #46c657 #566a89 #5becf1 #663b93 #683c34 #800c53 #839740 #8b72de #8babbf #8cffde #a36d3e #ab1f65 #c9ec85 #ccac68 #cce2e1 #d22f1e #e6336a #f4b03c #ff8142 #ffda45 #ffdba5 #ffffff #1b1638 #14102a #2b2148 #46305c #5f3a5e #7a4a62 #c98a50 #e0b27c".split(" ");
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), RGB = PAL.map(rgb);
  const snap = (v) => Math.round(v / U) * U;
  function canvas(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  // A small drawing kit on whole pixels.
  function kit(w, h) {
    const el = canvas(w, h), c = el.getContext("2d", { willReadFrequently: true });
    const k = {
      el, c, w: el.width, h: el.height,
      r(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return k; },
      // Box with a black outline, a light top edge and a dark bottom edge.
      box(x, y, w, h, col, hi, lo) { k.r(x, y, w, h, BLACK).r(x + 1, y + 1, w - 2, h - 2, col); if (hi) k.r(x + 1, y + 1, w - 2, 1, hi); if (lo) k.r(x + 1, y + h - 2, w - 2, 1, lo); return k; },
      // Two colours mixed with a 4x4 dither, t from 0 (a) to 1 (b) top to bottom.
      fade(x, y, w, h, a, b) { const M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; k.r(x, y, w, h, a); c.fillStyle = b; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((j / h) * 16 > M[(j % 4) * 4 + (i % 4)] + 0.5) c.fillRect(x + i, y + j, 1, 1); return k; },
      map(x, y, rows, cols) { rows.forEach((row, j) => [...row].forEach((ch, i) => { if (cols[ch]) k.r(x + i, y + j, 1, 1, cols[ch]); })); return k; },
      put(img, x, y) { c.drawImage(img, Math.round(x), Math.round(y)); return k; },
    };
    return k;
  }
  // Turns any smooth drawing into pixel art: shrink, match the palette, add the outline.
  function pixelate(fn, w, h, line) {
    const z = 6, big = canvas(w * z, h * z), p = new A.Pen(big.getContext("2d"), BLACK), out = kit(w, h);
    p.c.scale(z, z); fn(p);
    const src = big.getContext("2d").getImageData(0, 0, big.width, big.height).data, img = out.c.createImageData(w, h), on = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let n = 0, s = [0, 0, 0];
      for (let j = 1; j < z; j += 2) for (let i = 1; i < z; i += 2) { const q = ((y * z + j) * big.width + x * z + i) * 4, a = src[q + 3] / 255; n += a; for (let e = 0; e < 3; e++) s[e] += src[q + e] * a; }
      on.push(n > 4);
      if (n <= 4) continue;
      const col = s.map((e) => e / n); let best = 0, gap = 1e9;
      RGB.forEach((r, i) => { const d = (r[0] - col[0]) ** 2 * 0.9 + (r[1] - col[1]) ** 2 * 1.3 + (r[2] - col[2]) ** 2 * 0.8; if (d < gap) { gap = d; best = i; } });
      const q = (y * w + x) * 4; img.data[q] = RGB[best][0]; img.data[q + 1] = RGB[best][1]; img.data[q + 2] = RGB[best][2]; img.data[q + 3] = 255;
    }
    if (line !== false) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on[y * w + x] && ((x && on[y * w + x - 1]) || (x < w - 1 && on[y * w + x + 1]) || (y && on[(y - 1) * w + x]) || (y < h - 1 && on[(y + 1) * w + x]))) img.data[(y * w + x) * 4 + 3] = 255;
    out.c.putImageData(img, 0, 0);
    return out.el;
  }
  const memo = {}, once = (key, fn) => memo[key] || (memo[key] = fn());
  const garment = (id, size) => once(id + size, () => pixelate((p) => p.at(size / 2, size / 2, 1, () => Q.art(p, L.DESIGN[id].art, size - 2)), size, size));
  const picture = (name, size) => once(name + size, () => pixelate((p) => Q.pic(p, name, size / 2, size - 1, size - 2), size, size));
  // Draws a pixel canvas in the room, its bottom centre at x, y.
  function blit(c, img, x, y, flip) {
    c.save(); c.imageSmoothingEnabled = false; c.translate(snap(x), snap(y)); if (flip) c.scale(-1, 1);
    c.drawImage(img, -Math.floor(img.width / 2) * U, -img.height * U, img.width * U, img.height * U);
    c.restore();
  }

  // ---------------------------------------------------------------- people: the original sprites in several outfits

  const WALKERS = [[3, 15], [4, 16], [6, 16], [9, 15], [11, 16], [12, 16], [2, 15], [5, 16], [10, 17]];
  const SWAPS = [{},
    { "#3368dc": "#e6336a", "#3dabea": "#ff8142", "#1f1faa": "#800c53", "#222a5c": "#38002c", "#158968": "#663b93", "#46c657": "#8b72de", "#ffda45": "#5becf1", "#f4b03c": "#3dabea", "#566a89": "#ab1f65", "#37446e": "#800c53" },
    { "#3368dc": "#158968", "#3dabea": "#46c657", "#1f1faa": "#2c5b6d", "#222a5c": "#2c5b6d", "#158968": "#683c34", "#46c657": "#a36d3e", "#ffda45": "#ffffff", "#f4b03c": "#cce2e1", "#e6336a": "#ffda45", "#ab1f65": "#f4b03c", "#566a89": "#839740", "#37446e": "#2c5b6d" },
    { "#3368dc": "#ffda45", "#3dabea": "#ffffff", "#1f1faa": "#f4b03c", "#158968": "#ab1f65", "#46c657": "#e6336a", "#ffda45": "#8cffde", "#f4b03c": "#45b8b3", "#d22f1e": "#3368dc", "#800c53": "#1f1faa", "#e6336a": "#683c34", "#ab1f65": "#341e1a", "#566a89": "#8b72de", "#37446e": "#663b93" }];
  const sheets = {};
  function sheet(dir, mode, swap) {
    const key = dir + mode + swap;
    if (sheets[key]) return sheets[key].ok;
    const e = sheets[key] = { ok: null }, img = new Image();
    img.onload = () => {
      const k = kit(img.width, img.height); k.put(img, 0, 0);
      const d = k.c.getImageData(0, 0, k.w, k.h), m = Object.fromEntries(Object.entries(SWAPS[swap]).map(([a, b]) => [rgb(a).join(), rgb(b)]));
      for (let i = 0; i < d.data.length; i += 4) { const to = m[d.data[i] + "," + d.data[i + 1] + "," + d.data[i + 2]]; if (to && d.data[i + 3]) [d.data[i], d.data[i + 1], d.data[i + 2]] = to; }
      k.c.putImageData(d, 0, 0); e.ok = k.el;
    };
    img.src = "./influencers/" + dir + "/" + mode + ".png";
    return null;
  }
  function person(c, seed, x, y, walk, flip, t) {
    const [dir, feet] = WALKERS[seed % WALKERS.length], swap = Math.floor(seed / WALKERS.length) % SWAPS.length, mode = walk == null ? "Idle" : "Walk", img = sheet(dir, mode, swap);
    if (!img) return;
    const n = img.width / CELL, f = Math.floor(walk == null ? t * 4 + seed : walk * n) % n;
    c.save(); c.imageSmoothingEnabled = false; c.translate(snap(x), snap(y)); if (flip) c.scale(-1, 1);
    c.drawImage(img, f * CELL, 0, CELL, CELL, -feet * U, -CELL * U, CELL * U, CELL * U);
    c.restore();
  }
  function shadow(c, x, y, w) { c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(snap(x - w / 2), snap(y) - U, snap(w), U * 2); c.fillRect(snap(x - w / 2) + U * 2, snap(y) - U * 2, snap(w) - U * 4, U * 4); }
  const BUB = { "": ["#ffffff", "#8babbf"], pay: ["#c9ec85", "#158968"], sad: ["#ffdba5", "#d22f1e"], star: ["#ffffff", "#e6336a"], vip: ["#ffda45", "#a36d3e"], cat: ["#ffdba5", "#f4b03c"] };
  function bubble(c, x, y, tone, name, o) {
    const q = o || {}, [a, b] = BUB[tone] || BUB[""];
    const img = once("bub" + tone + name + (q.cross ? "x" : ""), () => { const k = kit(17, 19); k.r(2, 0, 13, 15, BLACK).r(0, 2, 17, 11, BLACK).r(1, 1, 15, 13, BLACK).r(2, 1, 13, 13, a).r(1, 2, 15, 11, a).r(1, 12, 15, 1, b).r(2, 13, 13, 1, b).r(6, 14, 5, 2, BLACK).r(7, 14, 3, 2, b).r(7, 16, 3, 1, BLACK).r(8, 16, 1, 1, b).r(8, 17, 1, 1, BLACK).put(picture(name, 13), 2, 1); if (q.cross) for (let i = 0; i < 10; i++) k.r(3 + i, 2 + i, 2, 1, "#d22f1e").r(12 - i, 2 + i, 2, 1, "#d22f1e"); return k.el; });
    blit(c, img, x, y + 20);
    if (q.ring != null) { const w = 11, n = Math.max(0, Math.round(w * q.ring)), x0 = snap(x) - 6 * U, y0 = snap(y + 20) - 22 * U; c.fillStyle = BLACK; c.fillRect(x0, y0, (w + 2) * U, 4 * U); c.fillStyle = q.ring > 0.4 ? "#46c657" : "#d22f1e"; c.fillRect(x0 + U, y0 + U, n * U, 2 * U); }
  }

  // ---------------------------------------------------------------- the cardboard corner

  const S = { a: "#a36d3e", hi: "#c98a50", top: "#e0b27c", lo: "#683c34" };
  function street(v) {
    const w = Math.ceil(v.W / U), h = Math.ceil(v.H / U), F = Math.round(v.F / U), k = kit(w, h), r = A.rng(11), mid = Math.round(w / 2), gapW = Math.round(Math.min(56, w * 0.36)), x0 = mid - gapW / 2, x1 = mid + gapW / 2;
    // night sky and the city at the end of the alley
    k.fade(x0, 0, gapW, F, "#14102a", "#46305c");
    for (let i = 0; i < 26; i++) k.r(x0 + r() * gapW, r() * F * 0.6, 1, 1, r() < 0.3 ? "#ffffff" : "#8b72de");
    k.r(x1 - 13, 44, 7, 9, "#ffdba5").r(x1 - 14, 45, 9, 7, "#ffdba5").r(x1 - 14, 44, 5, 6, "#1b1638");
    let x = x0;
    [["#1b1638", 30, 13], ["#2b2148", 20, 9]].forEach(([col, top, step], row) => { for (x = x0 - 3; x < x1; x += step) { const hh = top + r() * 26, bw = step - 1 + row; k.r(x, F - hh, bw, hh, col); for (let j = F - hh + 3; j < F - 2; j += 4) for (let i = x + 2; i < x + bw - 1; i += 3) if (r() < 0.42) k.r(i, j, 1, 2, r() < 0.75 ? "#ffda45" : "#ff8142"); } });
    // brick walls
    const wall = (a, b, lit) => {
      k.r(a, 0, b - a, F, "#38002c");
      for (let y = 0, row = 0; y < F; y += 6, row++) for (let i = a - (row % 2) * 6; i < b; i += 12) {
        const q = r(), base = q < 0.12 ? "#7a4a62" : q < 0.3 ? "#46305c" : "#5f3a5e", s = Math.max(a, i), e = Math.min(b, i + 11);
        if (e > s) { k.r(s, y, e - s, 5, base).r(s, y, e - s, 1, q < 0.3 ? "#7a4a62" : "#7a4a62").r(s, y + 4, e - s, 1, "#46305c"); }
      }
      k.r(lit ? b - 2 : a, 0, 2, F, BLACK);
    };
    wall(0, x0, true); wall(x1, w, false);
    k.r(x0 - 2, 0, 1, F, "#7a4a62"); k.r(0, F - 5, x0, 5, "#37446e").r(x1, F - 5, w - x1, 5, "#37446e").r(0, F - 5, x0, 1, "#566a89").r(x1, F - 5, w - x1, 1, "#566a89");
    // paste-ups and a pipe
    const poster = (px, py, c1, c2) => { k.box(px, py, 15, 20, c1, "#ffffff").r(px + 3, py + 4, 9, 7, c2).r(px + 3, py + 13, 9, 1, BLACK).r(px + 3, py + 15, 6, 1, BLACK); };
    if (x0 > 42) { poster(x0 - 22, F - 50, "#ffdba5", "#e6336a"); poster(x1 + 6, F - 46, "#cce2e1", "#3368dc"); }
    k.r(4, 0, 5, F, BLACK).r(5, 0, 3, F, "#566a89").r(5, 0, 1, F, "#8babbf"); for (let y = 14; y < F; y += 30) k.box(3, y, 7, 4, "#566a89", "#8babbf");
    // pavement in rows that get taller towards us
    k.r(0, F, w, h - F, "#37446e"); k.r(0, F, w, 2, BLACK).r(0, F + 2, w, 3, "#8babbf").r(0, F + 5, w, 2, "#566a89").r(0, F + 7, w, 1, BLACK);
    for (let y = F + 8, n = 0, t = 7; y < h; y += t, t += 3, n++) { k.r(0, y + t - 1, w, 1, "#222a5c"); const s = 20 + n * 5; for (let i = (n % 2) * s * 0.5 - s; i < w; i += s) { k.r(i + (mid - i) * 0.0, y, 1, t, "#222a5c"); if (r() < 0.4) k.r(i + 2, y + 1, s - 4, 1, "#566a89"); } for (let q = 0; q < w / 9; q++) k.r(r() * w, y + r() * t, 1 + r() * 2, 1, r() < 0.5 ? "#2c5b6d" : "#566a89"); }
    // lamp light as a dithered cone
    const lx = Math.round(w * 0.5); k.c.globalAlpha = 0.16; k.c.fillStyle = "#ffda45";
    for (let y = 24; y < h; y++) { const half = (y - 20) * 0.42; for (let i = Math.round(lx - half); i < lx + half; i++) if ((i + y) % 2 === 0) k.c.fillRect(i, y, 1, 1); } k.c.globalAlpha = 1;
    // puddle
    const py = F + 30, pxx = Math.round(w * 0.24); k.r(pxx, py, 26, 5, "#2c5b6d").r(pxx + 3, py - 1, 20, 7, "#2c5b6d").r(pxx + 6, py + 1, 9, 1, "#5becf1").r(pxx + 11, py + 3, 8, 1, "#3dabea");
    // the cardboard sign
    const sw = Math.min(w - 28, 92), sx = Math.round(mid - sw / 2), sy = 5, sh = 34;
    k.r(sx + 2, sy + 3, sw, sh, "rgba(0,0,0,.45)").box(sx, sy, sw, sh, "#c98a50", "#ffdba5", "#683c34");
    for (let y = sy + 4; y < sy + sh - 2; y += 4) k.r(sx + 1, y, sw - 2, 1, "#a36d3e");
    [[sx - 3, sy - 2], [sx + sw - 9, sy - 2]].forEach(([a, b]) => k.box(a, b, 12, 6, "#cce2e1", "#ffffff"));
    const ls = (sw - 14) / 420, logo = pixelate((p) => p.at(1, 1, ls, () => { A.LOGO.word.forEach((d) => p.line(d, "#800c53", 13)); p.fill(A.LOGO.heart, "#d22f1e"); }), sw - 10, Math.ceil(134 * ls) + 3, false);
    k.put(logo, sx + 6, sy + Math.round((sh - logo.height) / 2));
    // street things
    const can = (a, b) => k.box(a, b - 15, 12, 15, "#566a89", "#cce2e1", "#37446e").box(a - 1, b - 18, 14, 4, "#8babbf", "#ffffff").r(a + 3, b - 12, 1, 10, "#37446e").r(a + 6, b - 12, 1, 10, "#37446e").r(a + 9, b - 12, 1, 10, "#37446e");
    can(Math.round(x0 + 3), F + 9);
    k.box(Math.round(x1 - 16), F - 4, 14, 12, S.a, S.top, S.lo).r(Math.round(x1 - 11), F - 3, 4, 10, "#e0b27c");
    return k.el;
  }
  // What a rack looks like: a shut one under a sheet, or the real stock in it.
  function rack(cat, state) {
    return once("rack" + cat + state, () => {
      const k = kit(52, 62), y = 60;
      if (state === "shut") {
        const M = (x, w, t) => k.r(x, t, w, y - t, BLACK).r(x + 1, t + 1, w - 2, y - t - 2, "#cce2e1");
        M(12, 28, 22); M(8, 36, 30); k.r(13, 23, 26, 12, "#cce2e1").r(14, 23, 20, 1, "#ffffff").r(14, 30, 2, 27, "#8babbf").r(22, 26, 1, 31, "#8babbf").r(31, 28, 2, 29, "#8babbf").r(39, 33, 2, 24, "#8babbf").r(10, 32, 2, 26, "#ffffff");
        k.r(21, 38, 10, 4, BLACK).r(22, 37, 8, 1, BLACK).r(23, 38, 6, 4, "#cce2e1").box(19, 41, 14, 11, "#f4b03c", "#ffda45", "#a36d3e").r(25, 45, 2, 4, BLACK);
        return k.el;
      }
      if (cat === "socks") {
        const n = state < 0 ? 0 : [3, 5, 8][state];
        for (let i = 0; i < n; i++) k.put(garment("socks" + (i % 4), 19), 2 + ((i * 7) % 33), y - 42 - (i % 3) * 4);
        k.r(4, y - 24, 44, 24, BLACK).r(5, y - 23, 42, 22, S.a).r(5, y - 23, 42, 2, S.top).r(5, y - 3, 42, 2, S.lo).r(22, y - 21, 8, 20, S.hi).r(5, y - 12, 42, 1, S.lo).r(1, y - 27, 50, 5, BLACK).r(2, y - 26, 48, 3, S.top).r(8, y - 9, 1, 5, S.lo).r(7, y - 8, 3, 1, S.lo).r(12, y - 9, 1, 5, S.lo).r(11, y - 8, 3, 1, S.lo);
        if (!n) k.r(5, y - 26, 42, 2, "#341e1a");
      } else {
        k.r(3, 9, 3, y - 9, BLACK).r(46, 9, 3, y - 9, BLACK).r(4, 9, 1, y - 11, "#e0b27c").r(47, 9, 1, y - 11, "#e0b27c").r(1, 8, 50, 4, BLACK).r(2, 9, 48, 2, "#c98a50").r(2, 9, 48, 1, "#e0b27c").box(0, y - 6, 52, 6, S.a, S.top, S.lo);
        const n = state < 0 ? 0 : [2, 3, 4][state];
        for (let i = 0; i < n; i++) k.put(garment(cat + (i % 4), 28), Math.round(3 + (i * 19) / Math.max(1, n - 1) * (n > 2 ? 1 : 0.9)), 9);
      }
      return k.el;
    });
  }
  const till = (hired) => once("till" + hired, () => { const k = kit(34, 30); k.box(1, 12, 32, 18, S.a, S.top, S.lo).r(2, 20, 30, 1, S.lo).r(8, 23, 1, 4, S.lo).r(20, 15, 8, 3, S.hi).box(0, 9, 34, 5, S.top, "#ffdba5", S.a).box(16, 1, 13, 9, "#566a89", "#8babbf", "#37446e").r(18, 3, 9, 3, "#c9ec85").r(18, 7, 2, 1, "#ffffff").r(21, 7, 2, 1, "#ffffff").r(24, 7, 2, 1, "#ffffff").r(5, 6, 6, 4, BLACK).r(6, 6, 4, 3, "#f4b03c").r(6, 6, 4, 1, "#ffda45"); return k.el; });

  const sample = (base) => Object.assign({}, base, {
    layout(W, H) { const v = base.layout(W, H); v.pixel = true; WALKERS.forEach(([dir]) => SWAPS.forEach((_, i) => { sheet(dir, "Walk", i); sheet(dir, "Idle", i); })); return v; },
    paint(p, v) { p.c.imageSmoothingEnabled = false; const img = street(v); p.c.drawImage(img, 0, 0, img.width * U, img.height * U); },
    props: (v, looks) => v.slots.map((q) => ({ cat: q.cat, x: q.x - 65, y: q.y, w: 130, h: 158, draw: (p) => { shadow(p.c, q.x, q.y, 120); blit(p.c, rack(q.cat, looks[q.cat]), q.x, q.y); } })),
    live: null, over: null,
  });
  window.LIUUPixel = { U, sample, person, bubble, shadow, blit, garment, picture, till };
})(window.LIUUArt);
