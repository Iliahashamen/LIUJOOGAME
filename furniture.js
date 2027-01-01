// Racks, tills and signs in pixel art. Every rack shows the real stock: state is "shut", -1 empty, 0 few, 1 half, 2 full.
(() => {
  "use strict";
  const X = window.LIUUPixel, L = window.LIUULogic, { kit, once, mix, sprite, BLACK } = X;
  // a body, hi light edge, top counter top, lo shade, m metal, mh its light, bg cloth behind the clothes, tag front pattern
  const T = {
    card: { a: "#a36d3e", hi: "#c98a50", top: "#e0b27c", lo: "#683c34", m: "#c98a50", mh: "#e0b27c", tag: "tape" },
    suitcase: { a: "#8a4a34", hi: "#b8683f", top: "#c98a50", lo: "#4e2a24", m: "#ccac68", mh: "#ffdba5", tag: "strap" },
    washer: { a: "#cce2e1", hi: "#ffffff", top: "#ffffff", lo: "#8babbf", m: "#8babbf", mh: "#ffffff", tag: "door" },
    crate: { a: "#a36d3e", hi: "#c98a50", top: "#ccac68", lo: "#5a3428", m: "#566a89", mh: "#8babbf", tag: "slats" },
    pine: { a: "#e0b27c", hi: "#ffdba5", top: "#ffe9c4", lo: "#a8744a", m: "#37446e", mh: "#8babbf", tag: "drawer" },
    tool: { a: "#d22f1e", hi: "#ff8142", top: "#566a89", lo: "#800c53", m: "#37446e", mh: "#8babbf", tag: "drawer" },
    market: { a: "#839740", hi: "#c9ec85", top: "#ffdba5", lo: "#3f5a34", m: "#683c34", mh: "#a36d3e", tag: "slats" },
    mint: { a: "#45b8b3", hi: "#8cffde", top: "#fff4dc", lo: "#2c5b6d", m: "#f4b03c", mh: "#ffda45", tag: "plain" },
    shop: { a: "#663b93", hi: "#8b72de", top: "#ffdba5", lo: "#38002c", m: "#f4b03c", mh: "#ffda45", tag: "panel" },
    velvet: { a: "#800c53", hi: "#ab1f65", top: "#ffdba5", lo: "#38002c", m: "#f4b03c", mh: "#ffda45", bg: "#ab1f65", tag: "quilt" },
    steel: { a: "#cce2e1", hi: "#ffffff", top: "#ffffff", lo: "#8babbf", m: "#566a89", mh: "#cce2e1", bg: "#a8e6f4", tag: "panel" },
    studio: { a: "#f4ead8", hi: "#ffffff", top: "#ffffff", lo: "#ccac68", m: "#341e1a", mh: "#566a89", tag: "drawer" },
    gold: { a: "#2b2148", hi: "#46305c", top: "#ffda45", lo: "#14102a", m: "#f4b03c", mh: "#ffda45", bg: "#46305c", tag: "quilt" },
    marble: { a: "#f4ead8", hi: "#ffffff", top: "#ffffff", lo: "#c9b8b0", m: "#f4b03c", mh: "#ffda45", bg: "#e8c8b8", tag: "panel" },
    bamboo: { a: "#e0b27c", hi: "#ffdba5", top: "#fff4dc", lo: "#a8744a", m: "#a36d3e", mh: "#e0b27c", tag: "slats" },
    paris: { a: "#f4ead8", hi: "#ffffff", top: "#ffffff", lo: "#ccac9a", m: "#f4b03c", mh: "#ffda45", bg: "#ffc4d2", tag: "panel" },
    runway: { a: "#2b2148", hi: "#663b93", top: "#8b72de", lo: "#14102a", m: "#8babbf", mh: "#ffffff", bg: "#663b93", tag: "light" },
    sky: { a: "#222a5c", hi: "#3368dc", top: "#a8e6f4", lo: "#14102a", m: "#8babbf", mh: "#cce2e1", bg: "#2c5b6d", tag: "light" },
    royal: { a: "#800c53", hi: "#e6336a", top: "#ffda45", lo: "#38002c", m: "#f4b03c", mh: "#ffda45", bg: "#ab1f65", tag: "quilt" },
  };
  const W = 46, H = 64, design = (cat, i, s) => sprite(cat + (i % 4) + "@" + s);

  // A counter front from y to y + h.
  function front(k, t, x, y, w, h) {
    k.r(x, y, w, h, BLACK).r(x + 1, y, w - 2, h - 1, t.a).r(x + 1, y + h - 3, w - 2, 2, t.lo).r(x + 1, y, 1, h - 1, t.hi).r(x + w - 2, y, 1, h - 1, t.lo);
    const m = x + Math.floor(w / 2);
    if (t.tag === "tape") k.r(m - 4, y, 8, h - 1, t.hi).r(x + 1, y + Math.floor(h / 2), w - 2, 1, t.lo).r(x + 5, y + h - 8, 1, 4, t.lo).r(x + 4, y + h - 7, 3, 1, t.lo).r(x + 9, y + h - 8, 1, 4, t.lo).r(x + 8, y + h - 7, 3, 1, t.lo);
    if (t.tag === "strap") [x + 7, x + w - 11].forEach((q) => k.r(q, y, 4, h - 1, t.lo).r(q, y + 4, 4, 4, t.m).r(q + 1, y + 5, 2, 2, t.lo));
    if (t.tag === "slats") { for (let q = y + 4; q < y + h - 2; q += 5) k.r(x + 1, q, w - 2, 1, t.lo).r(x + 1, q + 1, w - 2, 1, t.hi); k.r(x + 5, y, 1, h - 1, t.lo).r(x + w - 6, y, 1, h - 1, t.lo); }
    if (t.tag === "drawer") { const n = Math.floor((w - 4) / 2); [x + 2, x + 2 + n].forEach((q) => k.r(q, y + 2, n - 1, h - 6, t.lo).r(q + 1, y + 3, n - 3, h - 8, t.hi).r(q + 1, y + 4, n - 3, h - 9, t.a).r(q + Math.floor(n / 2) - 3, y + Math.floor(h / 2) - 1, 5, 2, t.m)); }
    if (t.tag === "panel") { const n = Math.floor((w - 4) / 2); [x + 3, x + 2 + n].forEach((q) => k.r(q, y + 2, n - 2, h - 6, t.m).r(q + 1, y + 3, n - 4, h - 8, t.a)); }
    if (t.tag === "quilt") { for (let q = y + 1; q < y + h - 3; q++) for (let i = x + 1; i < x + w - 1; i++) if ((i + q) % 6 === 0 || (i - q + 600) % 6 === 0) k.r(i, q, 1, 1, t.hi); k.r(x + 1, y + 1, w - 2, 1, t.m).r(x + 1, y + h - 4, w - 2, 1, t.m); }
    if (t.tag === "light") k.r(x + 1, y + 2, w - 2, 1, t.top).r(x + 1, y + 3, w - 2, 1, t.hi).r(x + 1, y + h - 4, w - 2, 1, t.hi);
    if (t.tag === "door") k.oval(m, y + Math.floor(h / 2), 6, 6, "#566a89").oval(m, y + Math.floor(h / 2), 4, 4, "#3dabea").r(m - 2, y + Math.floor(h / 2) - 2, 2, 1, "#ffffff").r(x + 3, y + 2, 6, 2, "#566a89").r(x + w - 6, y + 2, 2, 2, "#46c657");
  }
  const counter = (k, t, x, y, w) => k.r(x, y, w, 5, BLACK).r(x + 1, y + 1, w - 2, 3, t.top).r(x + 1, y + 3, w - 2, 1, mix(t.top, t.lo, 0.45));
  // Gold-edged alcove behind the clothes of the richer shops.
  function alcove(k, t, y) {
    const top = (x) => 10 - Math.round(Math.sqrt(1 - ((x - 22.5) / 22.6) ** 2) * 9), at = (x) => (x < 1 || x > W - 2 ? 12 : top(x));
    for (let x = 1; x < W - 1; x++) k.r(x, top(x) - 1, 1, y - top(x) + 1, BLACK);
    for (let x = 2; x < W - 2; x++) { const a = Math.max(top(x), at(x - 1) - 1, at(x + 1) - 1); k.r(x, a, 1, y - a, t.mh).r(x, a + 1, 1, y - a - 1, x === 2 || x === W - 3 ? t.m : t.bg); }
    k.r(3, y - 5, W - 6, 5, mix(t.bg, "#000000", 0.25));
    for (let q = 7; q < W - 5; q += 6) k.r(q, 10, 1, y - 10, mix(t.bg, "#000000", 0.14));
    k.r(21, 0, 4, 2, t.mh);
  }
  const pole = (k, t, x, y, h) => k.r(x, y, 4, h, BLACK).r(x + 1, y, 2, h, t.m).r(x + 1, y, 1, h, t.mh);

  function rail(k, t, cat, n) {
    if (t.bg) alcove(k, t, H - 6);
    const y = t.bg ? 12 : 8;
    pole(k, t, 2, y, H - y - 5); pole(k, t, W - 6, y, H - y - 5);
    k.r(0, y - 2, W, 4, BLACK).r(1, y - 1, W - 2, 2, t.m).r(1, y - 1, W - 2, 1, t.mh);
    // folded spares on the bottom shelf
    if (n > 0) for (let i = 0; i < n + 1; i++) { const q = 8 + i * 11, c = ["#e6336a", "#3dabea", "#f4b03c"][i]; k.r(q, H - 14, 9, 9, BLACK).r(q + 1, H - 13, 7, 3, c).r(q + 1, H - 10, 7, 3, mix(c, "#ffffff", 0.45)).r(q + 1, H - 7, 7, 1, c); }
    counter(k, t, 0, H - 6, W); k.r(1, H - 2, W - 2, 2, BLACK).r(2, H - 2, W - 4, 1, t.lo);
    const count = n < 0 ? 0 : [2, 3, 4][n];
    for (let i = 0; i < count; i++) { const q = Math.round((n === 0 ? 2 : -1) + (i * (n === 0 ? 14 : 20)) / Math.max(1, count - 1)); k.put(design(cat, i, 28), q, y); }
  }
  function shelf(k, t, cat, n) {
    const y = 23;
    if (t.bg) alcove(k, t, H - 16); else { k.r(1, 0, W - 2, H - 15, BLACK).r(2, 1, W - 4, H - 17, mix(t.a, "#1b1638", 0.42)).r(2, 1, W - 4, 2, t.hi).r(2, 1, 2, H - 17, t.hi).r(W - 4, 1, 2, H - 17, t.lo); }
    k.r(2, y, W - 4, 4, BLACK).r(3, y + 1, W - 6, 2, t.top).r(3, y + 2, W - 6, 1, mix(t.top, t.lo, 0.4)).see(0.3, () => k.r(4, y + 4, W - 8, 2, BLACK));
    front(k, t, 1, H - 15, W - 2, 15);
    counter(k, t, 0, H - 18, W);
    const row = (base, from) => { const m = n < 0 ? 0 : n + 1, gap = m > 2 ? 12 : 19; for (let i = 0; i < m; i++) k.put(design(cat, from + i, 20), 13 + Math.round((i - (m - 1) / 2) * gap), base - 19); };
    row(y, 0); row(H - 18, 2);
  }
  function basket(k, t, cat, n) {
    const count = n < 0 ? 0 : [3, 5, 8][n], top = H - 24;
    for (let i = count - 1; i >= 0; i--) { const row = Math.floor(i / 3); k.put(design(cat, i * 3 + row, 28), [-3, 7, 16][i % 3] + (row % 2) * 4 - row, top - 19 - row * 6 - ((i * 5) % 3) * 2, i % 2); }
    front(k, t, 2, top + 2, W - 4, 22);
    counter(k, t, 0, top, W);
    if (!count) k.r(3, top + 1, W - 6, 2, BLACK);
  }
  function dummies(k, t, cat, n) {
    if (t.bg) alcove(k, t, H - 6);
    counter(k, t, 0, H - 6, W); k.r(1, H - 2, W - 2, 2, BLACK).r(2, H - 2, W - 4, 1, t.lo);
    const spots = n < 0 ? [] : [[23], [12, 33], [10, 35, 23]][n];
    if (n < 0) pole(k, t, 21, 24, H - 30);
    spots.forEach((x, i) => {
      const y = i === 2 ? 19 : 14;
      k.r(x - 1, y + 28, 3, H - y - 34, BLACK).r(x, y + 28, 1, H - y - 34, t.mh).r(x - 4, H - 8, 9, 3, BLACK).r(x - 3, H - 7, 7, 1, t.mh);
      k.put(design(cat, i, 34), x - 17, y + 1);
      k.oval(x, y - 1, 4, 5, BLACK).oval(x, y - 1, 3, 4, "#ffdba5").r(x - 2, y - 4, 2, 2, "#ffffff").r(x - 2, y + 3, 5, 5, BLACK).r(x - 1, y + 3, 3, 5, "#e0b27c");
    });
  }
  const MACHINE = ["..###############...", ".#hhhhhhhhhhhhhhh#..", ".#hccccccccccccccc#.", ".#cccccccccccccccc#.", ".#ccc#####cccgcccc#.", "..#m#....#ccgygccc##", "..#m#....#cccgcccc#y", "..#m#....#cccccccc##", "..###....#cccccccc#.", "...w.....#cccccccc#.", "...w.....#cccccccc#.", "...w..####cccccccc#.", "#####################", "#hhhhhhhhhhhhhhhhhhh#", "#lllllllllllllllllll#", "#####################"];
  function sewing(k, t, cat, n) {
    k.r(1, 2, W - 2, 20, BLACK).r(2, 3, W - 4, 18, "#c98a50").r(2, 3, W - 4, 1, "#e0b27c"); for (let y = 6; y < 20; y += 4) for (let x = 5; x < W - 3; x += 4) k.r(x, y, 1, 1, "#a36d3e");
    if (n >= 0) for (let i = 0; i <= n; i++) k.put(design(cat, i, 20), n ? 2 + i * (n === 1 ? 20 : 11) : 13, 2);
    front(k, t, 1, H - 21, W - 2, 21); counter(k, t, 0, H - 24, W);
    const ink = { "#": BLACK, h: "#8b72de", c: "#46305c", l: "#2b2148", m: "#8babbf", w: "#cce2e1", g: "#f4b03c", y: "#ffda45" };
    MACHINE.forEach((row, j) => [...row].forEach((ch, i) => { if (ink[ch]) k.r(19 + i, H - 39 + j, 1, 1, ink[ch]); }));
    k.r(5, H - 29, 16, 6, BLACK).r(6, H - 28, 14, 4, "#e6336a").r(6, H - 28, 14, 1, "#ff8fb0").r(8, H - 26, 1, 1, "#ffffff").r(12, H - 27, 1, 1, "#ffffff").r(16, H - 26, 1, 1, "#ffffff");
    [["#f4b03c", 4], ["#3dabea", 10]].forEach(([c, x]) => k.r(x, H - 35, 5, 7, BLACK).r(x + 1, H - 34, 3, 5, c).r(x + 1, H - 34, 3, 1, "#ffdba5"));
  }
  function shut(k, t) {
    const cloth = t.bg ? mix(t.bg, "#ffffff", 0.55) : "#cce2e1", fold = mix(cloth, "#37446e", 0.4);
    k.r(11, 15, 24, H - 15, BLACK).r(6, 24, 34, H - 24, BLACK).r(4, 40, 38, H - 40, BLACK).r(12, 16, 22, H - 18, cloth).r(7, 25, 32, H - 27, cloth).r(5, 41, 36, H - 43, cloth).r(13, 16, 20, 1, "#ffffff").r(8, 26, 2, H - 30, "#ffffff");
    [[13, 24], [20, 20], [28, 22], [35, 28]].forEach(([x, y]) => k.r(x, y, 1, H - y - 3, fold)); for (let x = 6; x < 40; x += 6) k.r(x, H - 2, 3, 2, BLACK);
    k.r(17, 36, 12, 5, BLACK).r(18, 35, 10, 1, BLACK).r(19, 37, 8, 4, cloth).box(15, 40, 16, 13, "#f4b03c", "#ffda45", "#a36d3e").r(22, 44, 2, 5, BLACK);
  }
  const KIND = { socks: basket, custom: sewing, shirts: rail, jackets: rail, pyjamas: rail, jeans: rail, undies: rail, swim: rail, dresses: dummies, couture: dummies };
  const rack = (style, cat, state) => once("rack" + style + cat + state, () => { const k = kit(W, H), t = T[style]; if (state === "shut") shut(k, t); else (KIND[cat] || shelf)(k, t, cat, state); return k.el; });
  const till = (style) => once("till" + style, () => {
    const k = kit(36, 31), t = T[style], rich = !!t.bg;
    front(k, t, 1, 13, 34, 18); counter(k, t, 0, 10, 36);
    k.box(17, 1, 14, 10, rich ? t.lo : "#566a89", rich ? t.m : "#8babbf", "#37446e").r(19, 3, 10, 3, "#c9ec85").r(20, 4, 4, 1, "#158968").r(19, 7, 2, 2, "#ffffff").r(22, 7, 2, 2, "#ffffff").r(25, 7, 2, 2, "#ffffff").r(28, 7, 1, 2, "#e6336a");
    k.r(5, 6, 8, 5, BLACK).r(6, 5, 6, 1, BLACK).r(6, 6, 6, 3, "#f4b03c").r(6, 6, 4, 1, "#ffda45").r(6, 9, 6, 1, "#ffdba5").r(8, 3, 2, 2, BLACK);
    return k.el;
  });
  // s: { kind, a board, b frame, c letters }
  function sign(k, m, y, s) {
    const w = 94, h = 36, x = Math.round(m - w / 2), ly = y + 3, lx = x + 6, lg = (c, dx, dy, heart) => k.put(X.logo(c, heart || c), lx + dx, ly + dy), hi = mix(s.a, "#ffffff", 0.35), lo = mix(s.a, "#1b1638", 0.35);
    k.see(0.4, () => k.r(x + 2, y + 3, w, h, BLACK));
    if (s.kind === "card") {
      k.box(x, y, w, h, s.a, hi, lo); for (let q = y + 4; q < y + h - 2; q += 4) k.r(x + 1, q, w - 2, 1, mix(s.a, "#1b1638", 0.14));
      [x - 3, x + w - 9].forEach((q) => k.box(q, y - 2, 12, 6, "#cce2e1", "#ffffff"));
      return lg(mix(s.a, "#1b1638", 0.2), 1, 1), lg(s.c, 0, 0, "#d22f1e");
    }
    [x + 12, x + w - 14].forEach((q) => k.r(q, 0, 2, y, BLACK));
    if (s.kind === "neon") {
      k.r(x - 1, y - 1, w + 2, h + 2, BLACK).box(x, y, w, h, s.a, s.b, s.b).r(x + 1, y + 1, 1, h - 2, s.b).r(x + w - 2, y + 1, 1, h - 2, s.b);
      k.see(0.16, () => k.oval(m, y + 18, 42, 15, s.c).oval(m, y + 18, 30, 11, s.c));
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => lg(mix(s.c, s.a, 0.25), a, b)); return lg("#ffffff", 0, 0, "#ff8fb0");
    }
    const fh = mix(s.b, "#ffffff", 0.5), fl = mix(s.b, "#1b1638", 0.4);
    k.r(x + 1, y - 1, w - 2, h + 2, BLACK).r(x - 1, y + 1, w + 2, h - 2, BLACK).r(x, y, w, h, s.b).r(x, y, w, 1, fh).r(x, y, 1, h, fh).r(x, y + h - 1, w, 1, fl).r(x + w - 1, y, 1, h, fl).r(x + 2, y + 2, w - 4, h - 4, fl).r(x + 3, y + 3, w - 6, h - 6, s.a);
    if (s.kind === "wood") for (let q = y + 7; q < y + h - 4; q += 6) k.r(x + 3, q, w - 6, 1, lo).r(x + 3, q + 1, w - 6, 1, hi);
    if (s.kind === "quilt") for (let j = y + 3; j < y + h - 3; j++) for (let i = x + 3; i < x + w - 3; i++) if ((i + j) % 8 === 0 || (i - j + 800) % 8 === 0) k.r(i, j, 1, 1, mix(s.a, "#ffffff", 0.16));
    if (s.kind === "metal") [[4, 4], [w - 6, 4], [4, h - 6], [w - 6, h - 6]].forEach(([a, b]) => k.r(x + a, y + b, 2, 2, fh).r(x + a + 1, y + b + 1, 1, 1, fl));
    lg(mix(s.a, "#1b1638", 0.6), 1, 1); lg(s.c, 0, 0, "#e6336a");
    if (s.crown) k.pic("crown", m, y + 6);
  }
  window.LIUUFurniture = { T, rack, till, sign, W, H };
})();
