// The places. Every scene is a painted backdrop plus one piece of shop furniture per department.
// Levels 5, 8 and 11 use the three original hand-made rooms (room1.js to room3.js) through a small adapter.
(function (A) {
  "use strict";
  const { TAU, rng, dark, light, alpha, LOGO, mix } = A, Q = window.LIUUPeople, D = window.LIUULogic;
  const pic = Q.pic, lerp = (a, b, t) => a + (b - a) * t;
  const poly = (...pts) => "M" + pts.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L") + "Z";

  // ---------------------------------------------------------------- furniture looks
  const F = {
    card: { a: "#cf9a5e", b: "#a9743c", top: "#e3b67c", metal: "#8d6a48", tag: "tape" },
    suitcase: { a: "#9a5a3a", b: "#6f3c26", top: "#c98a5a", metal: "#d8b070", tag: "strap" },
    washer: { a: "#e8eef2", b: "#b4c4d0", top: "#ffffff", metal: "#8fa4b4", tag: "door" },
    crate: { a: "#b8824e", b: "#875a30", top: "#d4a46c", metal: "#6e5a48", tag: "slats" },
    pine: { a: "#e0b27c", b: "#b98448", top: "#f4d3a4", metal: "#4a4650", tag: "drawer" },
    tool: { a: "#d8503c", b: "#9c2f28", top: "#3c4250", metal: "#5a6270", tag: "drawer" },
    mint: { a: "#8fd6c4", b: "#4fa596", top: "#fff4e0", metal: "#e0a84a", tag: "plain" },
    shop: { a: "#7a4a78", b: "#52305a", top: "#f6dfc2", metal: "#d8a24a", tag: "panel" },
    steel: { a: "#dfeaf0", b: "#9db6c4", top: "#ffffff", metal: "#7f96a6", tag: "panel", glow: "#bff3ff" },
    studio: { a: "#f2ebe0", b: "#cdbfae", top: "#ffffff", metal: "#3b3a44", tag: "drawer" },
    gold: { a: "#6a2340", b: "#431428", top: "#f4dca6", metal: "#e0a93e", tag: "quilt", glow: "#ffd88a", lux: 1 },
    marble: { a: "#f4efe8", b: "#cfc4ba", top: "#ffffff", metal: "#d6a245", tag: "panel", glow: "#ffe6b0", lux: 1 },
    bamboo: { a: "#e8c684", b: "#b98a48", top: "#fff2cf", metal: "#a8743a", tag: "slats" },
    paris: { a: "#e9dcd0", b: "#bda894", top: "#fffaf2", metal: "#cf9f4c", tag: "panel", glow: "#ffe9c8", lux: 1 },
    runway: { a: "#3a3452", b: "#211d36", top: "#8f7cf0", metal: "#c9c4ea", tag: "light", glow: "#b49bff", lux: 1 },
    sky: { a: "#31465e", b: "#1d2c40", top: "#dff2ff", metal: "#9fd0ee", tag: "light", glow: "#9fdcff", lux: 1 },
    royal: { a: "#7a2450", b: "#4c1234", top: "#ffe9b4", metal: "#f0bb4a", tag: "quilt", glow: "#ffe08a", lux: 1 },
  };
  const metal = (p, x0, x1, c) => p.lin(x0, 0, x1, 0, dark(c, 0.3), light(c, 0.3), light(c, 0.75), c, dark(c, 0.35));
  const pole = (p, x, y0, y1, c, w) => p.box(x - w / 2, y0, w, y1 - y0, w / 2, metal(p, x - w / 2, x + w / 2, c), null, dark(c, 0.62), 1.2);
  const beam = (p, x0, x1, y, c, w) => p.box(x0, y - w / 2, x1 - x0, w, w / 2, p.lin(0, y - w / 2, 0, y + w / 2, light(c, 0.6), c, dark(c, 0.3)), null, dark(c, 0.62), 1.2);

  // A counter front, 96 wide, standing on y = 0.
  function body(p, f, w, h) {
    const ink = dark(f.b, 0.55), x = -w / 2;
    p.shape(poly([x, -h], [x + w, -h], [x + w - 7, -h - 9], [x + 7, -h - 9]), p.lin(0, -h - 9, 0, -h, dark(f.top, 0.08), f.top), null, ink, 1.5);
    p.box(x, -h, w, h, 3, p.lin(0, -h, 0, 0, light(f.a, 0.16), f.a, f.b), () => {
      if (f.tag === "slats") { p.grain(x, -h, w, h, f.a, 9); for (let y = -h + 12; y < 0; y += 13) { p.rect(x, y, w, 2, alpha(f.b, 0.9)); p.rect(x, y + 2, w, 1, alpha(light(f.a, 0.6), 0.5)); } }
      if (f.tag === "tape") { p.rect(-9, -h, 18, h, alpha(light(f.a, 0.6), 0.55)); p.line(`M${x} ${-h * 0.5}H${x + w}`, alpha(f.b, 0.7), 1.2); p.line(`M${x + 8} -6l6 -7l6 7M${x + 14} -13v10`, alpha(f.b, 0.9), 1.5); }
      if (f.tag === "strap") [x + 16, x + w - 22].forEach((q) => { p.rect(q, -h, 7, h, f.b); p.box(q - 1, -h * 0.6, 9, 9, 2, f.metal, null, ink, 1); });
      if (f.tag === "door") { p.oval(0, -h * 0.46, h * 0.34, h * 0.34, f.metal, null, ink, 1.5); p.oval(0, -h * 0.46, h * 0.25, h * 0.25, p.rad(-4, -h * 0.5, h * 0.3, "#d8f4ff", "#5fa8d0"), () => p.line(`M${-h * 0.2} ${-h * 0.5}q${h * 0.2} -8 ${h * 0.4} 0`, "#fff", 2), ink, 1.2); p.rect(x + 6, -h + 4, 22, 5, "#5f7688"); }
      if (f.tag === "drawer") [0.3, 0.72].forEach((q) => { p.box(x + 6, -h * (1 - q) - h * 0.16 - 3, w - 12, h * 0.34, 3, alpha(light(f.a, 0.3), 0.6), null, alpha(ink, 0.6), 1); p.oval(0, -h * (1 - q), 4, 2.4, f.metal, null, ink, 1); });
      if (f.tag === "panel") [-1, 1].forEach((s) => p.box(s < 0 ? x + 7 : 4, -h + 8, w / 2 - 11, h - 15, 3, alpha(dark(f.a, 0.1), 0.35), null, alpha(f.metal, 0.9), 1.5));
      if (f.tag === "quilt") { for (let i = -h; i < w; i += 13) p.line(`M${x + i} ${-h}l${h} ${h}M${x + i + h} ${-h}l${-h} ${h}`, alpha(light(f.a, 0.35), 0.5), 1); p.rect(x, -h + 2, w, 3, f.metal); p.rect(x, -7, w, 4, f.metal); }
      if (f.tag === "light") { p.rect(x, -h + 4, w, 3.5, f.top); p.glow(0, -h + 5, w * 0.6, f.glow, 0.7, 0.3); p.rect(x, -4, w, 2, alpha(f.top, 0.8)); }
      p.shade(w * 0.1, -h, w * 0.4, h, "r", ink, 0.25);
    }, ink, 1.7);
    p.rect(x + 1, -h, w - 2, 2, alpha("#ffffff", 0.55));
  }
  const seat = (p, w) => { p.ground(4, 1, w * 0.62, 10, 0.5); p.ground(0, 0, w * 0.5, 5, 0.5); };
  const stock = (cat) => D.CATS[cat].designs.map((d) => d[1]);

  function rail(p, f, cat, tier) {
    const all = stock(cat), hung = all.filter((a) => a.k && a.k !== "sock"), n = tier < 0 ? 0 : 3 + Math.min(3, tier), long = hung.some((a) => a.k === "gown" || a.k === "dress" || a.k === "coat" || a.k === "jeans"), top = -126;
    seat(p, 104);
    if (f.lux) { p.shape("M-50 0L-50 -112C-50 -150 50 -150 50 -112L50 0Z", p.lin(0, -140, 0, 0, light(f.a, 0.14), f.b), () => { p.glow(0, -96, 74, f.glow, 0.6); p.stripes(-50, -150, 100, 150, 12, 1, alpha(f.metal, 0.3), true); }, dark(f.b, 0.55), 1.7); p.line("M-45 -4L-45 -110C-45 -144 45 -144 45 -110L45 -4", f.metal, 2.4); }
    pole(p, -45, top, -4, f.metal, 5); pole(p, 45, top, -4, f.metal, 5);
    p.box(-52, -9, 104, 9, 3, p.lin(0, -9, 0, 0, f.top, f.a), null, dark(f.b, 0.55), 1.5);
    if (tier > 1) { p.at(-34, -9, 1, () => A.stack(p, 28, ["#ef6f8f", "#fff0dc", "#5aa0d8"].slice(0, tier), 5)); p.at(8, -9, 1, () => A.stack(p, 28, ["#ffcf5a", "#9b78f2", "#5fb88a"].slice(0, tier), 8)); }
    const s = long ? (hung.some((a) => a.k === "gown") ? 0.68 : 0.82) : 1.02;
    for (let i = 0; i < n; i++) {
      const a = hung.length && (i % 4 < hung.length || !all.length) ? hung[i % hung.length] : hung[i % Math.max(1, hung.length)], x = -33 + (66 * i) / (n - 1);
      if (a) p.at(x, top + 1, s, () => A.wear(p, a.k, i >= hung.length ? mix(a.c, ["#ffd070", "#6fd0c0", "#b090ff"][i % 3], 0.45) : a.c, { print: a.p, accent: a.a, metal: "#f2d28c", shadow: 0 }));
      else { const b = all[i % all.length]; p.line(`M${x} ${top}v8`, f.metal, 1.6); pic(p, b.i, x, top + 48, 42, b.tint); }
    }
    beam(p, -50, 50, top, f.metal, 5.5);
    [-50, 50].forEach((x) => p.oval(x, top, 4, 4, light(f.metal, 0.3), null, dark(f.metal, 0.6), 1.2));
  }
  function display(p, f, cat, tier) {
    const all = stock(cat), h = 40, put = (i, x, y, s) => { const a = all[i % all.length]; if (a.i) pic(p, a.i, x, y, s, a.tint); else p.at(x, y - s * 0.45, 1, () => Q.art(p, a, s)); };
    seat(p, 108);
    // back shelf
    const top = -h - 9, back = f.lux ? "M-46 " + top + "L-46 -112C-46 -146 46 -146 46 -112L46 " + top + "Z" : `M-46 ${top}L-46 -128L46 -128L46 ${top}Z`;
    p.shape(back, p.lin(0, -140, 0, top, light(f.a, 0.22), f.b), () => { if (f.glow) p.glow(0, -100, 70, f.glow, 0.7); p.shade(-50, -150, 100, 26, "t", "#2a0f1a", 0.25); }, dark(f.b, 0.55), 1.7);
    if (f.lux) p.line(`M-42 ${top}L-42 -111C-42 -140 42 -140 42 -111L42 ${top}`, f.metal, 2.2);
    p.box(-44, -88, 88, 5, 1.5, f.top, null, dark(f.b, 0.55), 1.3);
    const up = tier < 0 ? 0 : 1 + Math.min(2, tier), low = tier < 0 ? 0 : 2 + Math.min(1, tier);
    for (let i = 0; i < up; i++) put(i + 1, (i - (up - 1) / 2) * 29, -87, 31);
    for (let i = 0; i < low; i++) put(i + (tier > 1 ? 0 : 2), (i - (low - 1) / 2) * 29, top + 2, 32);
    body(p, f, 100, h);
  }
  function basket(p, f, cat, tier) {
    const all = stock(cat), r = rng(4), n = tier < 0 ? 0 : 5 + tier * 3;
    seat(p, 96);
    for (let i = 0; i < n; i++) { const a = all[i % 4], row = i % 3; p.at(-32 + r() * 62, -62 - row * 9 + r() * 5 - tier * 3, 0.95, () => A.sock(p, a.c, a.a, a.p), (r() - 0.5) * 1.4); }
    p.shape("M-47 -46L47 -46L40 0L-40 0Z", p.lin(0, -46, 0, 0, light(f.a, 0.14), f.a, f.b), () => {
      if (f.tag === "slats" || f.tag === "drawer" || f.tag === "panel") { for (let y = -38; y < 0; y += 10) p.line(`M-50 ${y}H50`, alpha(f.b, 0.8), 2); for (let x = -44; x < 50; x += 11) p.line(`M${x} -46V0`, alpha(light(f.a, 0.5), 0.5), 1.6); }
      if (f.tag === "tape") p.rect(-8, -46, 16, 46, alpha(light(f.a, 0.6), 0.5));
      if (f.tag === "door") for (let x = -40; x < 45; x += 10) for (let y = -38; y < -4; y += 9) p.oval(x, y, 2.4, 2.4, alpha(f.b, 0.9), null, 0);
      p.shade(10, -50, 40, 50, "r", dark(f.b, 0.5), 0.3);
    }, dark(f.b, 0.55), 1.8);
    p.box(-51, -52, 102, 10, 5, p.lin(0, -52, 0, -42, f.top, f.a), null, dark(f.b, 0.55), 1.6);
  }
  function sewing(p, f, cat, tier) {
    seat(p, 108);
    if (tier > 0) { p.at(-44, -49, 0.9, () => A.stack(p, 28, ["#ef6f8f", "#ffcf5a", "#5aa0d8", "#9b78f2"].slice(0, 1 + tier), 3)); }
    if (tier > 1) pic(p, "scissors", 38, -76, 26);
    const ink = "#2b1c2e", c = "#35304a";
    p.box(-14, -56, 56, 8, 3, p.lin(0, -56, 0, -48, light(c, 0.3), c), null, ink, 1.5);
    p.shape("M28 -56L28 -82C28 -94 20 -98 8 -98L-10 -98C-16 -98 -17 -92 -17 -84L-17 -76L-7 -76L-7 -82L10 -82C14 -82 15 -80 15 -76L15 -56Z", p.lin(0, -98, 0, -56, light(c, 0.4), c, dark(c, 0.3)), () => p.line("M-12 -93H10C20 -93 23 -88 23 -80", "rgba(255,255,255,.45)", 2.5), ink, 1.7);
    p.line("M-12 -76V-57", "#cfd8e0", 2); p.oval(33, -80, 7, 9, "#e0a84a", null, ink, 1.4); pic(p, "thread", 9, -97, 17);
    p.shape("M-32 -50L-2 -56L0 -50L-8 -30L-30 -34Z", "#f58aa8", () => p.dots(-36, -56, 50, 40, 7, 1.2, "#fff"), dark("#f58aa8", 0.6), 1.4);
    body(p, f, 100, 40);
  }
  function dummies(p, f, cat, tier) {
    const all = stock(cat).filter((a) => a.k), n = tier < 0 ? 0 : tier > 1 ? 3 : 2;
    seat(p, 112);
    p.box(-54, -9, 108, 9, 4, p.lin(0, -9, 0, 0, f.top, f.a), null, dark(f.b, 0.55), 1.5);
    if (f.glow) p.glow(0, -80, 84, f.glow, 0.34);
    for (let i = 0; i < n; i++) {
      const a = all[i % all.length], x = n === 3 ? (i - 1) * 34 : (i - 0.5) * 46, s = (a.k === "gown" ? 0.8 : 0.98) * (n === 3 && i !== 1 ? 0.92 : 1), y = -9 - (a.k === "gown" ? 139 : 128) * s;
      pole(p, x, -40, -8, f.metal, 3.5); p.oval(x, -9, 11, 3, light(f.metal, 0.2), null, dark(f.metal, 0.6), 1.2);
      p.at(x, y, s, () => {
        p.shape("M-4.5 14L-4 2C-7 -2 -7 -12 0 -14C7 -12 7 -2 4 2L4.5 14Z", p.lin(-6, 0, 6, 0, "#fff4e4", "#e2c6a8"), null, "#7a5038", 1.4);
        p.shape("M-15 16C-6 8 6 8 15 16L12 40L-12 40Z", "#f0dabf", null, "#7a5038", 1.3);
        A.wear(p, a.k, i === 2 ? mix(a.c, "#ffd070", 0.5) : a.c, { bare: true, print: a.p, accent: a.a, shadow: 0 });
      });
    }
  }
  const KIND = { socks: basket, custom: sewing, shirts: rail, jackets: rail, pyjamas: rail, jeans: rail, undies: rail, swim: rail, scarves: rail, dresses: dummies, couture: dummies };
  function locked(p, f) {
    seat(p, 96);
    p.shape("M-44 0C-46 -40 -42 -84 -30 -92C-12 -100 14 -99 30 -92C42 -84 46 -40 44 0C36 -5 30 4 22 -1C14 4 6 -4 -2 1C-10 4 -18 -4 -26 0C-32 3 -38 -4 -44 0Z", p.lin(0, -98, 0, 0, "#fffaf2", "#e6d8d2", "#c2aeb4"), () => {
      p.line("M-30 -90C-36 -60 -30 -30 -35 0M-8 -94C-12 -60 -4 -30 -8 0M16 -94C12 -66 22 -30 16 0M33 -88C38 -60 30 -40 36 0", "rgba(120,86,104,.34)", 3);
    }, "#7d6070", 1.7);
    pic(p, "locked", 0, -34, 34);
  }
  // state: "shut", or how full the rack is: -1 empty, 0 nearly empty, 1 half, 2 full.
  function furnish(p, f, cat, state) {
    if (state === "shut") return locked(p, f);
    (KIND[cat] || display)(p, f, cat, state);
  }

  // ---------------------------------------------------------------- backdrop parts
  const sky = (p, v, ...c) => p.rect(0, 0, v.W, v.F + 2, p.lin(0, 0, 0, v.F, ...c));
  const wall = (p, v, a, b) => p.rect(0, 0, v.W, v.F + 2, p.lin(0, 0, 0, v.F, a, b));
  function floorLines(p, v, color, gap, w) { // boards running to the horizon
    const d = v.H - v.F, vy = v.F - 150;
    for (let x = v.cx % gap - gap * 12; x < v.W + gap * 12; x += gap) { const k = (v.H + 6 - vy) / 150; p.line(`M${x} ${v.F}L${v.cx + (x - v.cx) * k} ${v.H + 6}`, color, w); }
    return d;
  }
  function rows(p, v, color, n, w) { for (let i = 1; i < n; i++) { const y = v.F + (v.H - v.F) * Math.pow(i / n, 1.7); p.line(`M0 ${y}H${v.W}`, color, w * (0.5 + i / n)); } }
  function ground(p, v, a, b) { p.rect(0, v.F, v.W, v.H - v.F + 8, p.lin(0, v.F, 0, v.H, a, b)); }
  function checker(p, v, a, b, gap) {
    ground(p, v, a, a); const vy = v.F - 150, n = 7;
    for (let j = 0; j < n; j++) {
      const y0 = v.F + (v.H + 8 - v.F) * Math.pow(j / n, 1.6), y1 = v.F + (v.H + 8 - v.F) * Math.pow((j + 1) / n, 1.6), k0 = (y0 - vy) / 150, k1 = (y1 - vy) / 150;
      for (let i = -14; i < 14; i++) if ((i + j) & 1) p.fill(poly([v.cx + i * gap * k0, y0], [v.cx + (i + 1) * gap * k0, y0], [v.cx + (i + 1) * gap * k1, y1], [v.cx + i * gap * k1, y1]), b);
    }
    p.rect(0, v.F, v.W, 60, p.lin(0, v.F, 0, v.F + 60, "rgba(50,16,40,.34)", "rgba(50,16,40,0)"));
  }
  function gloss(p, v, c) { for (let i = 0; i < 4; i++) { const x = v.W * (0.12 + i * 0.25); p.fill(poly([x, v.F], [x + 30, v.F], [x + 6, v.H], [x - 46, v.H]), p.lin(0, v.F, 0, v.H, alpha(c, 0.34), alpha(c, 0))); } }
  function bricks(p, x, y, w, h, c, seed) {
    const r = rng(seed || 3);
    p.clip(`M${x} ${y}h${w}v${h}h${-w}Z`, () => {
      p.rect(x, y, w, h, dark(c, 0.34));
      for (let j = 0, q = y; q < y + h; j++, q += 12) for (let i = x - (j % 2) * 13; i < x + w; i += 26) { const t = r(); p.box(i + 1, q + 1, 24, 10, 2, t < 0.3 ? dark(c, 0.14) : t < 0.6 ? light(c, 0.12) : c, null, 0); if (t > 0.6) p.rect(i + 3, q + 2, 16, 1.6, "rgba(255,240,220,.22)"); }
    });
  }
  function skyline(p, x, w, base, h, c, lit, seed) {
    const r = rng(seed || 5);
    for (let q = x; q < x + w;) { const bw = 20 + r() * 26, bh = h * (0.4 + r() * 0.6); p.rect(q, base - bh, bw, bh, p.lin(0, base - bh, 0, base, light(c, 0.1), c)); p.rect(q, base - bh, 1.6, bh, alpha(light(c, 0.5), 0.3)); if (lit) for (let a = q + 4; a < q + bw - 4; a += 6) for (let b = base - bh + 6; b < base - 6; b += 9) if (r() < 0.45) p.rect(a, b, 3, 4.4, r() < 0.8 ? lit : "#fff6dc"); q += bw + (r() < 0.3 ? 5 : 0); }
  }
  function cloud(p, x, y, s, a) { p.at(x, y, s, () => p.fill("M-34 10C-46 8 -44 -8 -30 -7C-28 -22 -6 -25 0 -13C10 -22 28 -16 27 -4C42 -5 43 10 31 10Z", `rgba(255,255,255,${a || 0.9})`)); }
  function stars(p, v, n) { const r = rng(8); for (let i = 0; i < n; i++) p.oval(r() * v.W, r() * v.F * 0.6, 0.6 + r(), 0.6 + r(), `rgba(255,246,214,${0.4 + r() * 0.6})`, null, 0); }
  function lampPost(p, x, y, h) { pole(p, x, y - h, y, "#3c3f52", 5); p.box(x - 7, y - 6, 14, 7, 3, "#3c3f52", null, "#1c1b2b", 1.3); p.shape(`M${x - 9} ${y - h}L${x + 9} ${y - h}L${x + 6} ${y - h - 20}L${x - 6} ${y - h - 20}Z`, "#ffe9a0", null, "#1c1b2b", 1.6); p.box(x - 9, y - h - 25, 18, 6, 2, "#3c3f52", null, "#1c1b2b", 1.3); p.glow(x, y - h - 8, 95, "#ffc860", 0.75); }
  function frame(p, x, y, w, h, c, inner, lw) { p.box(x, y, w, h, 3, "#9fd4ec", inner, dark(c, 0.55), 2); p.line(`M${x + 2} ${y + 2}h${w - 4}v${h - 4}h${4 - w}Z`, c, lw || 5); p.line(`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, c, (lw || 5) * 0.7); p.line(`M${x} ${y}h${w}v${h}h${-w}Z`, dark(c, 0.55), 1.6); }
  function tallWindow(p, x, y, w, h, c, view) { const d = `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`; p.shape(d, "#9fd4ec", view, 0); p.line(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.4}H${x + w}M${x} ${y + h * 0.7}H${x + w}`, c, 2.4); p.line(d, dark(c, 0.5), 7); p.line(d, c, 4.6); p.line(d, alpha(light(c, 0.7), 0.7), 1.2); }
  function column(p, x, y0, y1, w, c) { p.box(x - w / 2, y0, w, y1 - y0, 2, p.lin(x - w / 2, 0, x + w / 2, 0, dark(c, 0.12), light(c, 0.5), c, dark(c, 0.26)), () => p.stripes(x - w / 2, y0, w, y1 - y0, w / 5, 1.2, alpha(dark(c, 0.5), 0.2), true), dark(c, 0.5), 1.3); [[y0, 1], [y1 - 11, 0]].forEach(([y]) => p.box(x - w / 2 - 5, y, w + 10, 11, 3, p.lin(0, y, 0, y + 11, light(c, 0.5), c), null, dark(c, 0.5), 1.3)); }
  function drape(p, x, y, w, h, c, left) { p.shape(`M${x} ${y}H${x + w}C${x + w * (left ? 0.9 : 1)} ${y + h * 0.4} ${left ? x + w * 0.5 : x + w} ${y + h * 0.6} ${left ? x + w * 0.55 : x + w} ${y + h}H${left ? x : x + w * 0.45}C${left ? x : x + w * 0.5} ${y + h * 0.6} ${x + (left ? 0 : w * 0.1)} ${y + h * 0.4} ${x} ${y}Z`, p.lin(x, 0, x + w, 0, dark(c, 0.3), light(c, 0.15), dark(c, 0.2), c, dark(c, 0.3)), () => { for (let i = 1; i < 6; i++) p.line(`M${x + (w * i) / 6} ${y}q${left ? -w * 0.1 : w * 0.1} ${h * 0.5} ${left ? -w * 0.16 : w * 0.16} ${h}`, alpha(dark(c, 0.6), 0.3), 2); }, dark(c, 0.55), 1.6); }
  function chandelier(p, x, y, s) { p.at(x, y, s, () => { p.line("M0 -60V0", "#a8702a", 2.6); [-34, -18, 0, 18, 34].forEach((q) => { p.line(`M0 2Q${q} 20 ${q} 2`, "#5f3010", 4); p.line(`M0 2Q${q} 20 ${q} 2`, "#e8b04a", 2.4); p.box(q - 2, -9, 4, 11, 1, "#fff6e0", null, "#8a6030", 0.8); p.oval(q, -12, 2.4, 4, "#ffe27a", null, 0); }); for (let i = -4; i < 5; i++) p.oval(i * 8, 20 - Math.abs(i) * 2.4, 2, 3.4, "#f2fbff", null, "#9ab4c8", 0.8); p.glow(0, 0, 90, "#ffd070", 0.55); }); }
  function spot(p, x, y, to, c) { p.fill(poly([x - 6, y], [x + 6, y], [x + 52, to], [x - 52, to]), p.lin(0, y, 0, to, alpha(c, 0.42), alpha(c, 0))); p.shape(`M${x - 9} ${y - 9}h18l5 12h-28Z`, "#3a3448", null, "#17141f", 1.3); p.oval(x, y + 3, 12, 3, "#fff8dc", null, 0); }
  function puddle(p, x, y, r) { p.oval(x, y, r, r * 0.22, p.lin(0, y - r * 0.2, 0, y + r * 0.2, "#7a88b8", "#48527e"), () => p.oval(x - r * 0.3, y - r * 0.06, r * 0.3, r * 0.05, "rgba(255,255,255,.5)", null, 0), "rgba(30,30,60,.5)", 1); }
  function rug(p, v, c1, c2, c3) { const y = v.rug.y, r = v.rug.rx; [[1, dark(c1, 0.3)], [0.95, c1], [0.78, c2], [0.7, c1], [0.44, c3], [0.34, c1]].forEach(([k, c]) => p.oval(v.rug.x, y, r * k, r * 0.2 * k, c, null, 0)); }

  // ---------------------------------------------------------------- the sign, which gets richer with the brand
  function sign(p, v, s) {
    const k = v.sign.s, w = 470, h = 196, word = (c, lw) => LOGO.word.forEach((d) => p.line(d, c, lw));
    p.at(v.sign.x, v.sign.y, k, () => p.at(-w / 2, 0, 1, () => {
      const ink = dark(s.b || s.a, 0.55), on = (fn) => p.at(25, 34, 1, fn);
      if (s.kind === "card") {
        p.at(5, 8, 1, () => p.fill(A.rr(0, 0, w, h, 4), "rgba(20,8,20,.35)"));
        p.shape(`M6 8L${w * 0.4} 2L${w - 8} 9L${w - 2} ${h * 0.6}L${w - 12} ${h - 4}L${w * 0.5} ${h - 9}L4 ${h - 2}L10 ${h * 0.4}Z`, p.lin(0, 0, 0, h, light(s.a, 0.16), s.a, dark(s.a, 0.14)), () => { p.stripes(0, 0, w, h, 9, 1, alpha(dark(s.a, 0.5), 0.18), true); p.line(`M0 ${h * 0.52}H${w}`, alpha(dark(s.a, 0.5), 0.4), 2); }, ink, 3);
        on(() => { LOGO.word.forEach((d, i) => A.brush(p, d, 11, s.c, 4 + i)); p.fill(LOGO.heart, "#ef3f5a"); });
        [[10, 6, -0.5], [w - 12, 8, 0.5]].forEach(([x, y, a]) => p.at(x, y, 1, () => p.rect(-26, -8, 52, 17, "rgba(255,244,200,.8)"), a));
      } else if (s.kind === "neon") {
        p.box(0, 0, w, h, 26, p.lin(0, 0, 0, h, light(s.a, 0.08), s.a), null, s.b, 7);
        on(() => { p.c.save(); p.c.shadowColor = s.c; p.c.shadowBlur = 42 * k; word(s.c, 13); p.c.restore(); word(light(s.c, 0.2), 9); word("#fff6fb", 4); p.fill(LOGO.heart, "#ff6f9f"); });
      } else {
        p.at(4, 9, 1, () => p.fill(A.rr(0, 0, w, h, 22), "rgba(30,8,24,.34)"));
        p.box(0, 0, w, h, 22, p.lin(0, 0, 0, h, light(s.b, 0.5), s.b, dark(s.b, 0.34)), null, ink, 3);
        p.box(11, 11, w - 22, h - 22, 14, p.lin(0, 0, 0, h, light(s.a, 0.14), s.a, dark(s.a, 0.16)), () => { if (s.kind === "wood") p.grain(0, 0, w, h, s.a, 12); if (s.kind === "quilt") for (let i = -h; i < w; i += 26) p.line(`M${i} 0l${h} ${h}M${i + h} 0l${-h} ${h}`, alpha(light(s.a, 0.3), 0.4), 1.6); p.shade(0, h * 0.5, w, h * 0.5, "b", "#20081c", 0.25); }, alpha(ink, 0.8), 2);
        on(() => { p.at(2, 5, 1, () => word("rgba(30,8,24,.45)", 13)); word(dark(s.c, 0.5), 14); word(s.c, 10); p.at(-1, -2, 1, () => word(light(s.c, 0.75), 3)); p.fill(LOGO.heart, "#ef3f5a"); p.line(LOGO.heart, dark(s.c, 0.5), 2); });
        if (s.crown) pic(p, "crown", w / 2, 18, 84);
      }
    }));
  }

  // ---------------------------------------------------------------- one entry per new place
  const S = {};
  S[1] = { f: "card", ink: "#3a2238", sign: { kind: "card", a: "#c9945c", c: "#5a1d40" },
    wall(p, v) {
      sky(p, v, "#1d1c44", "#4a3a78", "#c0668a"); stars(p, v, 46); pic(p, "crescent-moon", v.W * 0.9, 52, 34);
      skyline(p, v.W * 0.32, v.W * 0.36, v.F, v.F * 0.66, "#2b2856", "#ffd37a", 6);
      bricks(p, -4, 0, v.W * 0.36, v.F, "#8c4f56", 2); bricks(p, v.W * 0.64, 0, v.W * 0.37, v.F, "#7c4660", 7);
      [[v.W * 0.36, 1], [v.W * 0.64, -1]].forEach(([x, s]) => p.rect(x - (s > 0 ? 16 : 0), 0, 16, v.F, p.lin(x - (s > 0 ? 16 : 0), 0, x + (s > 0 ? 0 : 16), 0, s > 0 ? "rgba(20,10,40,0)" : "rgba(20,10,40,.6)", s > 0 ? "rgba(20,10,40,.6)" : "rgba(20,10,40,0)")));
      pole(p, v.W * 0.075, 0, v.F, "#5f6a86", 8);
      p.at(v.W * 0.84, v.F - 92, 0.34, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#f06a98")));
    },
    floor(p, v) { ground(p, v, "#585878", "#3c3a58"); rows(p, v, "rgba(20,16,44,.5)", 5, 1.6); floorLines(p, v, "rgba(20,16,44,.4)", 62, 1.5); puddle(p, v.W * 0.62, v.H - 26, 46); puddle(p, v.W * 0.16, v.F + 46, 26); p.rect(0, v.F - 2, v.W, 7, "#8a88a8"); },
    stuff(add, v) { add("wastebasket", v.W * 0.5 - 92, v.F + 16, 50); add("package", v.W * 0.5 + 92, v.F + 18, 46); add("newspaper", v.W * 0.5 + 20, v.F + 28, 24); },
    lights(p, v) { p.fill(poly([v.cx - 8, 0], [v.cx + 8, 0], [v.cx + v.W * 0.3, v.H], [v.cx - v.W * 0.3, v.H]), p.lin(0, 0, 0, v.H, "rgba(255,214,120,.34)", "rgba(255,190,110,.1)")); }, night: 0.5 };
  S[2] = { f: "suitcase", ink: "#3c2a20", sign: { kind: "card", a: "#d8a86c", c: "#2f6a4a" },
    wall(p, v) {
      sky(p, v, "#6fc8f0", "#bfe9f6", "#fff0cf"); pic(p, "sun", v.W * 0.12, 74, 54); cloud(p, v.W * 0.3, 50, 1, 0.9); cloud(p, v.W * 0.8, 36, 1.2, 0.9);
      skyline(p, 0, v.W, v.F - 26, v.F * 0.4, "#9ec3d8", null, 9);
      for (let i = 0; i < 9; i++) pic(p, i % 3 ? "deciduous-tree" : "evergreen-tree", (v.W * (i + 0.3)) / 8.4, v.F + 2, 78 + (i % 3) * 20);
      p.rect(0, v.F - 14, v.W, 18, p.lin(0, v.F - 14, 0, v.F + 4, "#7cc15a", "#559a42"));
    },
    floor(p, v) { ground(p, v, "#86c95e", "#4f9a46"); p.fill(`M${v.cx - 60} ${v.F}C${v.cx - 90} ${v.F + 40} ${-v.W * 0.1} ${v.H - 60} ${-20} ${v.H + 8}L${v.W + 20} ${v.H + 8}C${v.W * 1.1} ${v.H - 60} ${v.cx + 90} ${v.F + 40} ${v.cx + 60} ${v.F}Z`, p.lin(0, v.F, 0, v.H, "#ecd2a0", "#d4ac74")); const r = rng(3); for (let i = 0; i < 40; i++) { const x = r() * v.W, y = v.F + 6 + r() * (v.H - v.F); p.line(`M${x} ${y}l-2 -6M${x} ${y}l2 -7M${x} ${y}l5 -4`, "rgba(40,110,50,.5)", 1.3); } },
    stuff(add, v) { add("fountain", v.cx, v.F + 8, 58); add("bicycle", v.W - 46, v.F + 22, 62); add("tulip", 20, v.F + 24, 32); add("sunflower", v.W * 0.5 - 76, v.F + 14, 30); }, day: 1 };
  S[3] = { f: "washer", ink: "#2f3a4c", sign: { kind: "card", a: "#f2e2c4", c: "#2a78a8" },
    wall(p, v) {
      wall(p, v, "#a9dfe0", "#7fc4cc"); for (let y = v.F - 78; y < v.F; y += 13) for (let x = 0; x < v.W; x += 13) p.box(x + 0.7, y + 0.7, 11.6, 11.6, 1.5, (x + y) % 3 < 1 ? "#ffffff" : "#eefafa", null, 0);
      p.rect(0, v.F - 82, v.W, 5, "#3f9aa8");
      const n = Math.floor(v.W / 62); for (let i = 0; i < n; i++) { const x = (v.W / n) * (i + 0.5); p.box(x - 27, v.F - 156, 54, 66, 5, p.lin(0, v.F - 156, 0, v.F - 90, "#f6fafc", "#c4d4de"), () => p.rect(x - 22, v.F - 151, 44, 7, "#7d95a6"), "#4a6070", 1.7); p.oval(x, v.F - 118, 19, 19, "#8fa6b6", null, "#4a6070", 1.5); p.oval(x, v.F - 118, 14, 14, p.rad(x - 4, v.F - 124, 18, "#e6f8ff", ["#f0a0b8", "#8ab8e0", "#f0cc70", "#9fd0a8"][i % 4]), () => p.line(`M${x - 12} ${v.F - 114}q12 -9 24 2`, "rgba(255,255,255,.8)", 3), "#4a6070", 1.4); }
    },
    floor(p, v) { checker(p, v, "#f2f6f4", "#86c6cc", 34); gloss(p, v, "#ffffff"); },
    stuff(add, v) { add("soap", v.cx - 40, v.F + 16, 28); add("bucket", v.cx + 46, v.F + 20, 34); add("broom", v.W - 14, v.F + 20, 54); } };
  S[4] = { f: "crate", ink: "#3a2a2c", sign: { kind: "card", a: "#bf8a58", c: "#7a1f3c" },
    wall(p, v) {
      wall(p, v, "#a8a07e", "#8a8068"); p.c.globalAlpha = 0.5; for (let x = 8; x < v.W; x += 30) p.stripes(x, 0, 9, v.F, 400, v.F, "#958c6c"); p.c.globalAlpha = 1;
      const hole = `M${v.W * 0.7} ${v.F - 120}L${v.W * 0.78} ${v.F - 136}L${v.W * 0.88} ${v.F - 118}L${v.W * 0.9} ${v.F - 74}L${v.W * 0.8} ${v.F - 56}L${v.W * 0.71} ${v.F - 76}Z`; p.clip(hole, () => bricks(p, v.W * 0.68, v.F - 140, v.W * 0.26, 100, "#a8564a", 5)); p.line(hole, "#5a4a3c", 2.4);
      p.line(`M${v.W * 0.3} 0l9 34l-12 26l14 30l-6 22M${v.W * 0.3 + 2} 60l-22 16M${v.W * 0.94} 0l-10 40l8 22`, "#4f4536", 2.4);
      frame(p, v.W * 0.07, v.F - 146, 74, 88, "#8a6a4c", () => { p.rect(0, 0, v.W, v.F, p.lin(0, v.F - 146, 0, v.F - 58, "#5c6c96", "#a6a8c4")); skyline(p, 0, 140, v.F - 58, 46, "#4a5478", "#ffd37a", 4); for (let i = 0; i < 16; i++) p.line(`M${v.W * 0.07 + i * 5} ${v.F - 144 + (i * 37) % 70}l-3 12`, "rgba(220,235,255,.6)", 1); });
      p.line(`M${v.W * 0.07 + 20} ${v.F - 146}l16 30l-10 20l24 36`, "rgba(255,255,255,.8)", 1.3);
      p.fill(`M${v.cx + 20} 0C${v.cx + 30} 24 ${v.cx + 66} 26 ${v.cx + 80} 0Z`, "rgba(80,58,34,.4)");
      p.rect(0, v.F - 9, v.W, 11, "#6a5640");
    },
    floor(p, v) { ground(p, v, "#8a6444", "#6a4630"); floorLines(p, v, "rgba(40,20,14,.6)", 30, 1.7); rows(p, v, "rgba(40,20,14,.24)", 4, 1.2); puddle(p, v.cx + 52, v.F + 44, 24); },
    stuff(add, v) { add("bucket", v.cx + 50, v.F + 36, 38); add("ladder", v.W * 0.5 - 70, v.F + 14, 76); add("rat", v.W - 24, v.F + 18, 24); },
    drip: (v) => [v.cx + 50, 6, v.F + 8] };
  S[6] = { f: "pine", ink: "#4a3324", sign: { kind: "wood", a: "#fbf0dc", b: "#d8a46a", c: "#e0507a" },
    wall(p, v) {
      wall(p, v, "#fbe3d3", "#f4c9b8"); const w = Math.min(120, v.W * 0.2); [0.05, 0.75].forEach((k, i) => frame(p, v.W * k, v.F - 158, w, 112, "#ffffff", () => { p.rect(0, 0, v.W, v.F, p.lin(0, v.F - 158, 0, v.F - 46, "#8fd0f4", "#ffe6c8")); cloud(p, v.W * k + 50, v.F - 132, 0.6); skyline(p, v.W * k, w, v.F - 46, 64, "#c98f8c", "#fff0c0", 7 + i); }));
      pic(p, "framed-picture", v.W * 0.33, v.F - 84, 40); p.rect(0, v.F - 12, v.W, 14, "#fff6ec"); p.line(`M0 ${v.F - 12}H${v.W}`, "#d8a890", 1.6);
    },
    floor(p, v) { ground(p, v, "#e6b483", "#c98a54"); floorLines(p, v, "rgba(120,62,30,.45)", 32, 1.4); rows(p, v, "rgba(120,62,30,.14)", 4, 1); rug(p, v, "#f4f0e8", "#ef8fa8", "#ffd27a"); },
    stuff(add, v) { add("couch-and-lamp", v.cx, v.F + 24, 104); add("potted-plant", v.W - 20, v.F + 24, 58); add("television", v.cx - 84, v.F + 16, 42); } };
  S[7] = { f: "tool", ink: "#2c2a34", sign: { kind: "metal", a: "#2f3a52", b: "#c4ced8", c: "#ffcf4a" },
    wall(p, v) {
      wall(p, v, "#8d97a8", "#737d90"); const w = Math.min(330, v.W * 0.54), x = v.cx - w / 2; p.rect(x - 8, v.F - 186, w + 16, 190, "#4a5268"); for (let y = v.F - 180; y < v.F; y += 20) { p.box(x, y, w, 18, 2, p.lin(0, y, 0, y + 18, "#eef2f6", "#b6c0cc"), null, "#566074", 1.2); }
      for (let i = 0; i < 4; i++) p.box(x + 14 + (i * (w - 20)) / 4, v.F - 116, (w - 60) / 4, 26, 3, p.lin(0, v.F - 116, 0, v.F - 90, "#bfe6f8", "#7fb8d8"), null, "#566074", 1.5);
      [v.W * 0.08, v.W * 0.92].forEach((q, j) => { p.box(q - 34, v.F - 150, 68, 72, 3, "#c99a62", () => p.dots(q - 34, v.F - 150, 68, 72, 9, 1, "#8a6238"), "#5a3c20", 1.7); pic(p, j ? "scissors" : "toolbox", q - 13, v.F - 112, 28); pic(p, j ? "straight-ruler" : "scissors", q + 15, v.F - 100, 28); });
      pole(p, v.W * 0.24, 0, 26, "#4a5268", 3); p.rect(0, v.F - 6, v.W, 8, "#4a5268");
    },
    floor(p, v) { ground(p, v, "#a6acb8", "#7f8796"); rows(p, v, "rgba(40,46,64,.3)", 4, 1.6); p.oval(v.W * 0.3, v.H - 38, 40, 9, "rgba(40,40,60,.35)", null, 0); [0.08, 0.92].forEach((k) => p.line(`M${v.cx + (v.W * k - v.cx) * 0.7} ${v.F}L${v.cx + (v.W * k - v.cx) * 1.5} ${v.H}`, "#f4c84a", 5)); },
    stuff(add, v) { add("toolbox", v.cx - 20, v.F + 18, 42); add("radio", v.cx + 34, v.F + 16, 34); add("bicycle", v.cx - 84, v.F + 18, 54); } };
  S[9] = { f: "mint", ink: "#3a2c34", sign: { kind: "metal", a: "#ef5f86", b: "#fff2dc", c: "#fff6e6" }, sy: 30,
    wall(p, v) {
      sky(p, v, "#ff9d7a", "#ffc58c", "#ffe9b8"); cloud(p, v.W * 0.14, 40, 1, 0.6); cloud(p, v.W * 0.88, 60, 0.9, 0.6); skyline(p, 0, v.W, v.F, v.F * 0.55, "#b0687c", "#ffe08a", 12);
      const w = Math.min(v.W * 0.86, 560), x = v.cx - w / 2, y = v.F - 196, h = 190;
      p.ground(v.cx, v.F + 10, w * 0.56, 16, 0.5);
      p.box(x, y, w, h, [26, 40, 8, 8], p.lin(0, y, 0, y + h, "#a5f0e2", "#55c4b4", "#35998e"), () => { p.rect(x, y + h - 42, w, 10, "#fff4e0"); p.rect(x, y + 6, w, 4, "rgba(255,255,255,.5)"); }, "#1c5a58", 2.4);
      const sw = w * 0.74, sx = v.cx - sw / 2; p.box(sx, y + 74, sw, 74, 5, "#4a2f4a", () => p.glow(v.cx, y + 90, sw * 0.5, "#ffd07a", 0.9, 0.5), "#1c5a58", 2);
      const n = Math.round(sw / 26); for (let i = 0; i < n; i++) p.shape(`M${sx + (sw * i) / n} ${y + 64}h${sw / n}v17a${sw / n / 2} ${sw / n / 2.6} 0 0 1 ${-sw / n} 0Z`, i % 2 ? "#fff6ea" : "#ef5f86", null, "#8a2f50", 1.4);
      [x + 54, x + w - 54].forEach((q) => { p.oval(q, v.F - 2, 24, 24, "#33303e", null, "#16141e", 2); p.oval(q, v.F - 2, 11, 11, "#dfe6ee", null, "#16141e", 1.6); });
    },
    floor(p, v) { ground(p, v, "#8b7f96", "#5f566e"); p.rect(0, v.F - 2, v.W, 6, "#d8c8c0"); for (let i = -4; i < 14; i++) p.fill(poly([i * 84, v.H - 40], [i * 84 + 46, v.H - 40], [i * 84 + 38, v.H - 32], [i * 84 - 10, v.H - 32]), "rgba(255,240,200,.75)"); gloss(p, v, "#ffb890"); },
    stuff(add, v) { add("potted-plant", 16, v.F + 22, 50); add("hot-beverage", v.W - 16, v.F + 24, 30); } };
  S[10] = { f: "shop", ink: "#3c2436", sign: { kind: "wood", a: "#5a2c58", b: "#e0ad55", c: "#ffe2a0" },
    wall(p, v) {
      wall(p, v, "#f9dfc0", "#f0c49c"); p.stripes(0, 0, v.W, v.F, 30, 12, "rgba(226,150,110,.24)", true);
      p.rect(0, v.F - 62, v.W, 64, p.lin(0, v.F - 62, 0, v.F, "#8a5a86", "#643c66")); for (let x = 6; x < v.W; x += 58) p.box(x, v.F - 52, 46, 42, 3, "rgba(255,255,255,.08)", null, "rgba(40,16,44,.5)", 1.4); p.rect(0, v.F - 66, v.W, 6, "#e0ad55");
      const w = Math.min(130, v.W * 0.21); [10, v.W - w - 10].forEach((x, i) => { frame(p, x, v.F - 190, w, 122, "#e0ad55", () => { p.rect(0, 0, v.W, v.F, p.lin(0, v.F - 190, 0, v.F - 68, "#a6def6", "#eaf8f4")); skyline(p, x, w, v.F - 68, 80, "#c48a7a", "#fff2c4", 3 + i); pic(p, "deciduous-tree", x + w * 0.3, v.F - 66, 52); }, 6); });
    },
    floor(p, v) { ground(p, v, "#c98a5a", "#9c5c36"); floorLines(p, v, "rgba(80,32,20,.5)", 28, 1.4); gloss(p, v, "#ffe2b0"); rug(p, v, "#8a3a68", "#f2c068", "#f6dfc2"); },
    stuff(add, v) { add("potted-plant", v.cx - 66, v.F + 20, 60); add("bouquet", v.cx + 62, v.F + 20, 42); add("mirror", v.cx + 2, v.F + 18, 66); } };
  S[12] = { f: "steel", ink: "#24384a", sign: { kind: "metal", a: "#1fa0b4", b: "#dfeef4", c: "#ffffff" },
    wall(p, v) {
      wall(p, v, "#e8f6fa", "#b9dbe6"); const n = 4, w = v.W / n;
      for (let i = 0; i < n; i++) { const x = i * w; p.box(x + 5, 26, w - 10, v.F - 32, 4, p.lin(0, 26, 0, v.F, "#d8f4ff", "#8cc4da"), () => { const c = ["#f58aa8", "#ffcf5a", "#9b78f2", "#5fc4a8"][i]; p.rect(x, v.F - 128, w, 130, "rgba(255,255,255,.45)"); p.stripes(x + 5, v.F - 138, w, 16, 18, 9, c, true); p.box(x + 16, v.F - 104, w * 0.44, 96, 2, alpha(c, 0.5), null, 0); pic(p, ["dress", "high-heeled-shoe", "teddy-bear", "handbag"][i], x + w * 0.72, v.F - 12, 46); p.fill(poly([x + 10, v.F], [x + w * 0.5, 20], [x + w * 0.66, 20], [x + w * 0.24, v.F]), "rgba(255,255,255,.3)"); }, "#4a7a92", 2); }
      for (let i = 0; i <= n; i++) column(p, i * w, 0, v.F, 16, "#dcecf2"); p.box(-5, 0, v.W + 10, 22, 0, p.lin(0, 0, 0, 22, "#ffffff", "#a8ccd8"), null, "#4a7a92", 1.6);
      // the escalator
      p.at(v.cx, v.F, 1, () => { p.shape("M-46 0L18 -122L58 -122L8 0Z", "#8aa4b4", () => { for (let y = 0; y > -122; y -= 9) p.rect(-60, y, 140, 3, "rgba(30,50,66,.35)"); }, "#3c5a6c", 2); p.line("M-50 -14L14 -138M12 -14L62 -138", "#26343f", 6); p.line("M-50 -14L14 -138M12 -14L62 -138", "#5c7482", 2.4); });
    },
    floor(p, v) { checker(p, v, "#f4fafc", "#bcdde6", 42); gloss(p, v, "#ffffff"); rug(p, v, "#1f8fa4", "#dff6fa", "#5fd0dc"); },
    stuff(add, v) { add("potted-plant", v.cx - 76, v.F + 20, 54); add("shopping-cart", v.cx + 84, v.F + 20, 46); } };
  S[13] = { f: "studio", ink: "#3a3236", sign: { kind: "metal", a: "#fffaf0", b: "#3b3a44", c: "#e0507a" },
    wall(p, v) {
      bricks(p, 0, 0, v.W, v.F, "#e9ddd2", 4); p.rect(0, 0, v.W, v.F, "rgba(255,250,242,.35)");
      const w = Math.min(150, v.W * 0.25); [12, v.W - w - 12].forEach((x) => { frame(p, x, v.F - 186, w, 132, "#3b3a44", () => { p.rect(0, 0, v.W, v.F, p.lin(0, v.F - 186, 0, v.F - 54, "#bfe8f8", "#fff4dc")); skyline(p, x, w, v.F - 54, 60, "#a8b4c8", null, 11); }, 4); [1, 2].forEach((k) => p.line(`M${x + (w * k) / 4 + (k > 1 ? w / 4 : 0)} ${v.F - 186}v132`, "#3b3a44", 2)); });
      [["#ef6f8f", "dress"], ["#5aa0d8", "coat"], ["#ffcf5a", "handbag"]].forEach(([c, n], i) => p.at(v.cx - 56 + i * 56, v.F - 62, 1, () => { p.box(-20, -50, 40, 52, 2, "#fffdf6", () => p.rect(-20, -50, 40, 7, c), "#8a7a70", 1.3); pic(p, n, 0, 0, 34); }, (i - 1) * 0.06));
      beam(p, 0, v.W, 20, "#4a4854", 7); for (let x = 50; x < v.W; x += 96) { p.line(`M${x} 20v24`, "#2c2a34", 2); p.shape(`M${x - 13} 54Q${x} 36 ${x + 13} 54Z`, "#2c2a34", null, "#17161c", 1.4); p.glow(x, 56, 44, "#ffd890", 0.5); }
    },
    floor(p, v) { ground(p, v, "#d9b48c", "#b0835a"); floorLines(p, v, "rgba(90,52,30,.4)", 30, 1.3); const r = rng(6); for (let i = 0; i < 26; i++) { const x = r() * v.W, y = v.F + 16 + r() * (v.H - v.F - 20); p.at(x, y, 1, () => p.rect(-4, -1.5, 8, 3, ["#ef6f8f", "#5aa0d8", "#ffcf5a", "#9b78f2"][i % 4]), r() * 3); } rug(p, v, "#ef7f9c", "#fff4e4", "#5fb8b0"); },
    stuff(add, v) { add("artist-palette", v.cx - 68, v.F + 18, 40); add("thread", v.cx + 66, v.F + 18, 44); add("yarn", v.cx + 20, v.F + 20, 32); } };
  S[14] = { f: "gold", ink: "#3a1c1c", sign: { kind: "quilt", a: "#3c1830", b: "#e6b04c", c: "#ffe19a" },
    wall(p, v) {
      wall(p, v, "#fff6e6", "#f2dcb8"); const n = v.W > 560 ? 5 : 3, w = v.W / n;
      for (let i = 0; i < n; i++) if (n === 3 ? i !== 1 : i !== 2) tallWindow(p, i * w + 12, 40, w - 24, v.F - 44, "#d9a441", () => { p.rect(0, 0, v.W, v.F, p.lin(0, 40, 0, v.F, "#2f2a6a", "#8a5a9c", "#f09a7a")); stars(p, v, 50); skyline(p, i * w, w, v.F, v.F * 0.5, "#2e2856", "#ffd880", 3 + i * 3); });
      for (let i = 0; i <= n; i++) column(p, i * w, 12, v.F, 17, "#f3e4cc"); p.box(-5, 0, v.W + 10, 16, 0, p.lin(0, 0, 0, 16, "#ffe9a8", "#c98a30"), null, "#7a4a16", 1.5);
      chandelier(p, v.W * 0.2, 56, 0.72); chandelier(p, v.W * 0.8, 56, 0.72);
    },
    floor(p, v) { checker(p, v, "#fffaf0", "#e6c894", 46); gloss(p, v, "#ffffff"); rug(p, v, "#7c1c3c", "#e6b04c", "#a83058"); },
    stuff(add, v) { add("potted-plant", v.cx - 62, v.F + 18, 58); add("bouquet", v.cx + 60, v.F + 18, 44); } };
  S[15] = { f: "marble", ink: "#3c2c30", sign: { kind: "metal", a: "#0f5a50", b: "#e6b85c", c: "#ffeab4" },
    wall(p, v) {
      wall(p, v, "#dff0e4", "#bfe0cf");
      // glass dome
      p.shape(`M0 0H${v.W}V74Q${v.cx} -6 0 74Z`, p.lin(0, 0, 0, 74, "#9fe0f4", "#e8fbf6"), () => { for (let i = -7; i < 8; i++) p.line(`M${v.cx} -60L${v.cx + i * 74} 90`, "#c99a44", 2); p.line(`M0 40Q${v.cx} -34 ${v.W} 40`, "#c99a44", 2); }, "#8a6220", 2.5);
      const n = v.W > 520 ? 6 : 4, w = v.W / n; [v.F - 92, v.F].forEach((base, f) => { for (let i = 0; i < n; i++) { const x = i * w; p.shape(`M${x + 8} ${base}V${base - 52}A${w / 2 - 8} 22 0 0 1 ${x + w - 8} ${base - 52}V${base}Z`, p.lin(0, base - 74, 0, base, "#fff2cc", f ? "#f0b878" : "#e8c0a0"), () => { pic(p, ["dress", "top-hat", "handbag", "coat", "gem-stone", "high-heeled-shoe"][(i + f * 2) % 6], x + w / 2, base - 4, 36); p.glow(x + w / 2, base - 46, 40, "#ffe6a0", 0.5); }, "#8a6220", 1.8); } p.box(-5, base - 84 + (f ? 0 : -4), v.W + 10, 9, 0, p.lin(0, base - 84, 0, base - 75, "#fffdf6", "#d8cdb8"), null, "#8a7448", 1.3); });
      for (let i = 0; i <= n; i++) column(p, i * w, 74, v.F, 12, "#f8f2e6");
    },
    floor(p, v) { checker(p, v, "#fffdf8", "#2f7f70", 48); gloss(p, v, "#ffffff"); rug(p, v, "#b8244c", "#f0c468", "#d84468"); },
    stuff(add, v) { add("fountain", v.cx, v.F + 22, 82); add("potted-plant", v.cx - 72, v.F + 18, 46); add("potted-plant", v.cx + 72, v.F + 18, 46); } };
  S[16] = { f: "bamboo", ink: "#4a3020", sign: { kind: "wood", a: "#d9a868", b: "#a86f38", c: "#fff8e6" }, day: 1,
    wall(p, v) {
      const sea = v.F - 70; sky(p, v, "#38b6ee", "#a6e6f6", "#fff2cf"); pic(p, "sun", v.W * 0.86, 76, 56); cloud(p, v.W * 0.2, 46, 1.2); cloud(p, v.W * 0.68, 34, 0.9);
      p.rect(0, sea, v.W, 76, p.lin(0, sea, 0, v.F, "#1f9fd0", "#49d3d6", "#a6f2e2")); for (let i = 0; i < 16; i++) p.line(`M${(i * 71) % v.W} ${sea + 8 + (i * 17) % 50}q8 -4 16 0t16 0`, "rgba(255,255,255,.6)", 1.6);
      pic(p, "desert-island", v.W * 0.16, sea + 12, 60); pic(p, "sailboat", v.W * 0.5, sea + 14, 44); pic(p, "motor-boat", v.W * 0.76, sea + 24, 44);
      [[v.W * 0.2, 232, 0], [v.W * 0.81, 246, 1]].forEach(([x, s, f]) => pic(p, "palm-tree", x, v.F + 8, s, null, f));
    },
    floor(p, v) { ground(p, v, "#ffe9b0", "#f0c478"); p.fill(`M0 ${v.F}H${v.W}V${v.F + 7}Q${v.W * 0.75} ${v.F + 15} ${v.cx} ${v.F + 8}T0 ${v.F + 9}Z`, "rgba(255,255,255,.85)"); p.specks(0, v.F + 10, v.W, v.H - v.F, 150, ["rgba(190,130,70,.35)", "rgba(255,255,255,.6)"], 1.3, 5); p.at(v.rug.x, v.rug.y, 1, () => { p.shape(poly([-74, -9], [66, -13], [80, 11], [-62, 15]), "#fff6ea", () => p.stripes(-90, -20, 190, 50, 20, 10, "#ef6f8f", true), "#a8506a", 1.5); }); },
    stuff(add, v) { add("umbrella-on-ground", v.cx - 70, v.F + 22, 74); add("flamingo", v.cx + 74, v.F + 18, 52); add("coconut", v.cx + 20, v.F + 18, 22); add("tropical-drink", v.W - 14, v.F + 30, 32); } };
  S[17] = { f: "paris", ink: "#3c2c30", sign: { kind: "quilt", a: "#f7ece2", b: "#d8a850", c: "#a8204c" },
    wall(p, v) {
      wall(p, v, "#f6e4e2", "#e8ccca"); const w = Math.min(104, v.W * 0.19);
      for (let x = w + 26, k = 0; x < v.W - w - 60; x += 70, k++) p.box(x, 24, 58, v.F - 92, 4, "rgba(255,255,255,.28)", null, "#d8a850", 1.8);
      p.rect(0, v.F - 58, v.W, 60, p.lin(0, v.F - 58, 0, v.F, "#fff6f0", "#e2c8c0")); p.rect(0, v.F - 61, v.W, 4, "#d8a850"); for (let x = 8; x < v.W; x += 72) p.box(x, v.F - 48, 60, 38, 3, null, null, "#d8a850", 1.5);
      [16, v.W - w - 16].forEach((x, i) => { tallWindow(p, x, 34, w, v.F - 40, "#ffffff", () => { p.rect(0, 0, v.W, v.F, p.lin(0, 34, 0, v.F, "#ffc4a0", "#ffe6cc", "#cfe0ea")); skyline(p, x, w, v.F, 62, "#c0a0a8", "#fff0c8", 5 + i); if (i) { const tx = x + w / 2, b = v.F - 30; p.line(`M${tx - 22} ${b}Q${tx - 5} ${b - 50} ${tx} ${b - 128}Q${tx + 5} ${b - 50} ${tx + 22} ${b}M${tx - 13} ${b - 30}H${tx + 13}M${tx - 7} ${b - 66}H${tx + 7}M${tx - 15} ${b - 24}L${tx + 9} ${b - 60}M${tx + 15} ${b - 24}L${tx - 9} ${b - 60}`, "#7a5a68", 3.4); } }); drape(p, x - 14, 20, 34, v.F - 24, "#c8446c", true); drape(p, x + w - 20, 20, 34, v.F - 24, "#c8446c", false); });
      chandelier(p, v.cx - v.W * 0.2, 52, 0.66); chandelier(p, v.cx + v.W * 0.2, 52, 0.66);
    },
    floor(p, v) { ground(p, v, "#dca878", "#b47a4a"); const vy = v.F - 150; for (let j = 0; j < 6; j++) for (let i = -12; i < 12; i++) { const y = v.F + (v.H - v.F) * Math.pow(j / 6, 1.5), y2 = v.F + (v.H - v.F) * Math.pow((j + 1) / 6, 1.5), a = (y - vy) / 150, b = (y2 - vy) / 150; p.line(`M${v.cx + i * 40 * a} ${y}L${v.cx + (i * 40 + 20) * b} ${y2}L${v.cx + (i * 40 + 40) * a} ${y}`, "rgba(110,58,30,.4)", 1.4); } gloss(p, v, "#fff0d8"); rug(p, v, "#b83860", "#f2dcb4", "#d86a8a"); },
    stuff(add, v) { add("mirror", v.cx, v.F + 18, 74); add("bouquet", v.cx - 62, v.F + 20, 44); add("bottle-with-popping-cork", v.cx + 62, v.F + 20, 40); } };
  S[18] = { f: "runway", ink: "#1b1730", sign: { kind: "neon", a: "#1b1636", b: "#8f7cf0", c: "#ff4fa8" }, night: 0.3,
    wall(p, v) {
      wall(p, v, "#241c4a", "#4a2c74"); drape(p, -4, 0, v.W * 0.24, v.F, "#6a2a8a", true); drape(p, v.W * 0.76 + 4, 0, v.W * 0.24, v.F, "#6a2a8a", false);
      p.box(v.cx - v.W * 0.25, 20, v.W * 0.5, v.F - 20, 6, p.lin(0, 20, 0, v.F, "#3a2a7a", "#c04a9c"), () => { p.glow(v.cx, v.F * 0.55, v.W * 0.3, "#ff9fd0", 0.6); for (let i = 0; i < 9; i++) p.line(`M${v.cx} ${v.F}L${v.cx + (i - 4) * 90} 0`, "rgba(255,255,255,.1)", 16); }, "#b49bff", 3);
      // the front row, in shadow
      for (let i = 0; i < 14; i++) { const x = (v.W * (i + 0.5)) / 14; if (Math.abs(x - v.cx) < v.W * 0.16) continue; p.oval(x, v.F - 24, 9, 10, "#150f2c", null, 0); p.fill(`M${x - 15} ${v.F + 4}Q${x - 14} ${v.F - 15} ${x} ${v.F - 15}Q${x + 14} ${v.F - 15} ${x + 15} ${v.F + 4}Z`, "#150f2c"); if (i % 3 === 0) { pic(p, "camera-with-flash", x + 9, v.F - 12, 20); p.glow(x + 9, v.F - 22, 34, "#ffffff", 0.6); } }
      beam(p, 0, v.W, 12, "#54506c", 9); for (let i = 0; i < 6; i++) spot(p, (v.W * (i + 0.5)) / 6, 20, v.F + 60, ["#ff8fd0", "#9fc4ff", "#fff0b0"][i % 3]);
    },
    floor(p, v) { ground(p, v, "#2a2048", "#191230"); const a = v.W * 0.2, b = v.W * 0.4; p.shape(poly([v.cx - a, v.F], [v.cx + a, v.F], [v.cx + b, v.H + 6], [v.cx - b, v.H + 6]), p.lin(0, v.F, 0, v.H, "#f6eaff", "#b79cf0"), () => gloss(p, v, "#ffffff"), "#ff8fd0", 4); for (let i = 0; i < 7; i++) { const k = Math.pow(i / 6, 1.4), y = lerp(v.F + 5, v.H - 6, k); [-1, 1].forEach((s) => { const x = v.cx + s * lerp(a, b, k); p.oval(x, y, 3 + k * 3, 2 + k * 2, "#fff6c0", null, 0); p.glow(x, y, 20 + k * 20, "#ff9fd8", 0.6); }); } },
    stuff(add, v) { add("movie-camera", v.cx - v.W * 0.2 - 10, v.F + 30, 42); add("mirror-ball", v.cx, v.F - 118, 40); } };
  S[19] = { f: "sky", ink: "#16243a", sign: { kind: "neon", a: "#14263e", b: "#9fd8f4", c: "#45c8ff" }, night: 0.2,
    wall(p, v) {
      sky(p, v, "#12204c", "#3c4c9a", "#d87aa0", "#ffbe84"); stars(p, v, 70); cloud(p, v.W * 0.2, v.F - 40, 1.6, 0.25); cloud(p, v.W * 0.75, v.F - 56, 1.9, 0.25);
      skyline(p, 0, v.W, v.F + 2, 96, "#28306a", "#ffd684", 14); skyline(p, 0, v.W, v.F + 2, 56, "#1b2250", "#9fe0ff", 21); pic(p, "helicopter", v.W * 0.84, 92, 50); pic(p, "crescent-moon", v.W * 0.1, 66, 32);
      for (let i = 0; i <= 5; i++) { const x = (v.W * i) / 5; p.rect(x - 3, 0, 6, v.F, p.lin(x - 3, 0, x + 3, 0, "#9fd0ee", "#3c5a7c")); } p.rect(0, v.F * 0.62, v.W, 3, "rgba(159,208,238,.7)"); p.rect(0, 0, v.W, 12, p.lin(0, 0, 0, 12, "#dff2ff", "#5c7c9c"));
      [0.1, 0.48, 0.78].forEach((k) => p.fill(poly([v.W * k, v.F], [v.W * k + 90, 0], [v.W * k + 130, 0], [v.W * k + 40, v.F]), "rgba(255,255,255,.07)"));
    },
    floor(p, v) { checker(p, v, "#33496a", "#26385a", 52); gloss(p, v, "#ffb890"); rug(p, v, "#3fb4e8", "#e8f8ff", "#2a6a9c"); },
    stuff(add, v) { add("chart-increasing", v.cx - 64, v.F + 18, 46); add("globe-showing-europe-africa", v.cx + 62, v.F + 18, 46); add("trophy", v.cx, v.F + 18, 46); } };
  S[20] = { f: "royal", ink: "#3c1430", sign: { kind: "quilt", a: "#8c1f54", b: "#f4c454", c: "#fff0b4", crown: 1 }, sy: 22,
    wall(p, v) {
      wall(p, v, "#ffe9c4", "#f6c8a0"); const n = v.W > 560 ? 5 : 3, w = v.W / n;
      for (let i = 0; i < n; i++) { const mid = i === (n - 1) / 2; if (mid) { p.shape(`M${i * w + 14} ${v.F}V${40 + w / 2}A${w / 2 - 14} ${w / 2 - 14} 0 0 1 ${(i + 1) * w - 14} ${40 + w / 2}V${v.F}Z`, p.lin(0, 40, 0, v.F, "#b02c68", "#6a1644"), () => { p.glow(v.cx, v.F * 0.6, w * 0.6, "#ffd070", 0.6); p.stripes(i * w, 0, w, v.F, 16, 2, "rgba(255,214,120,.3)", true); }, "#f4c454", 5); } else tallWindow(p, i * w + 16, 44, w - 32, v.F - 48, "#f4c454", () => { p.rect(0, 0, v.W, v.F, p.lin(0, 40, 0, v.F, "#86c8f4", "#ffe2e0")); cloud(p, i * w + w * 0.5, 96, 0.9); pic(p, "castle", i * w + w / 2, v.F - 26, 70); p.rect(0, v.F - 30, v.W, 32, "#86c070"); for (let q = 0; q < 6; q++) pic(p, "rose", i * w + 24 + q * 20, v.F - 2, 26); }); }
      for (let i = 0; i <= n; i++) { column(p, i * w, 12, v.F, 20, "#fff4de"); } p.box(-5, 0, v.W + 10, 18, 0, p.lin(0, 0, 0, 18, "#fff0b0", "#d8962c"), null, "#8a5010", 1.6);
      chandelier(p, v.W * 0.17, 60, 0.9); chandelier(p, v.W * 0.83, 60, 0.9);
    },
    floor(p, v) { checker(p, v, "#fff8ea", "#f0c0b0", 50); gloss(p, v, "#ffffff"); const a = v.W * 0.11, b = v.W * 0.3; p.shape(poly([v.cx - a, v.F], [v.cx + a, v.F], [v.cx + b, v.H + 6], [v.cx - b, v.H + 6]), p.lin(0, v.F, 0, v.H, "#b02458", "#d83c74"), () => p.dots(v.cx - b, v.F, b * 2, v.H - v.F, 24, 2, "rgba(255,220,140,.7)"), "#f4c454", 5); },
    stuff(add, v) { add("peacock", v.cx - 70, v.F + 20, 64); add("trophy", v.cx + 68, v.F + 20, 56); } };

  // ---------------------------------------------------------------- the shared room contract used by game.js
  // `level` tells how far each department is, so furniture fills up as it grows.
  function layout(W, H, cats, s) {
    const n = cats.length, narrow = W < 430, v = { W, H, cx: W / 2, store: {}, slots: [] };
    const tall = Math.max(0, H - 400);
    v.F = narrow ? H * 0.5 + 6 : H - 168 - tall * 0.3;
    const ss = Math.min(0.5, (W * 0.5) / 470, (v.F - 130) / 196 + (narrow ? 0.14 : 0));
    v.sign = { x: v.cx, y: s.sy || 12, s: Math.max(0.3, ss) };
    const back = narrow ? Math.min(n, 3) : n <= 4 ? n : n === 5 ? 3 : 4;
    const plan = narrow && n === 4 ? [2, 0, 2] : narrow && n === 5 ? [3, 0, 2] : narrow && n === 6 ? [2, 2, 2] : n === 4 && W < 520 ? [2, 0, 2] : n === 2 || n === 3 || n === 4 ? [n, 0, 0] : [back, 0, n - back];
    const yb = v.F + 20, yf = H - 12, ym = lerp(yb, yf, 0.5);
    let i = 0;
    plan.forEach((m, row) => {
      for (let k = 0; k < m; k++) {
        const wide = Math.min(1.16, Math.max(0.74, (W - 16) / Math.max(m, narrow ? 2.9 : 4) / 116)), sc = wide * [1, 1, 1.04][row];
        const edge = 56 * sc + 6, span = W - edge * 2;
        // A row of back furniture spreads out; with two rows, front pieces sit in the corners.
        let x = m === 1 ? v.cx : edge + (span * k) / (m - 1);
        if (row === 0 && m === 2 && !narrow && n <= 3) x = v.cx + (k ? 1 : -1) * W * 0.3;
        const y = [yb, ym, yf][row], cat = cats[i++];
        v.slots.push({ cat, x, y, s: sc });
        v.store[cat] = { x: x - 52 * sc, y: y - 132 * sc, w: 104 * sc, h: 132 * sc, bx: x, by: y - 8 * sc, lift: 140 * sc };
      }
    });
    const sides = plan[2] ? 104 * 1.04 * Math.min(1, W / 480) : 24;
    v.lane = { x0: sides, x1: W - sides, y0: v.F + 48, y1: H - 14 };
    v.home = { x: v.cx, y: lerp(v.lane.y0, v.lane.y1, 0.62) };
    v.rug = { x: v.cx, y: lerp(v.F, H, 0.66), rx: Math.min(140, W * 0.24) };
    return v;
  }
  function make(n, s) {
    const f = F[s.f];
    return {
      ink: s.ink, h: 400, minW: 340,
      layout: (W, H) => layout(W, H, D.LEVELS[n - 1].cats, s),
      paint(p, v) {
        s.wall(p, v); s.floor(p, v); sign(p, v, s.sign);
        if (s.lights) s.lights(p, v);
        A.vignette(p, v.W, v.H, s.night ? "#150a30" : "#4a1420", s.night || (s.day ? 0.14 : 0.24));
        A.paper(p.c, p.c.canvas.width, p.c.canvas.height);
      },
      props(v, depts) {
        const out = [];
        // Loose decoration only where no furniture stands in front of it.
        s.stuff((name, x, y, size) => { const gap = Math.min(...v.slots.map((q) => (q.y < v.F + 40 ? Math.abs(q.x - x) - 52 * q.s - size * 0.32 : 99))); if (gap > -6 || y < v.F - 40) out.push({ x: x - size / 2, y, w: size, h: size, draw: (p) => { if (y > v.F - 20) p.ground(x, y - 1, size * 0.42, 5, 0.45); pic(p, name, x, y, size); } }); }, v);
        v.slots.forEach((q) => out.push({ cat: q.cat, x: q.x - 62 * q.s, y: q.y, w: 124 * q.s, h: 158 * q.s, draw: (p) => p.at(q.x, q.y, q.s, () => furnish(p, f, q.cat, depts[q.cat])) }));
        return out;
      },
      live(p, v, t, still) {
        if (still || !s.drip) return;
        const [x, y0, y1] = s.drip(v), q = (t % 2.4) / 2.4; if (q < 0.5) { const y = y0 + (y1 - y0) * (q * 2) ** 2; p.oval(x, y, 1.8, 3.4, "rgba(170,220,245,.95)", null, 0); }
      },
      over(p, v, t, still) { if (!still) A.motes(p, t, v.W * 0.08, 30, v.W * 0.8, v.H - 60, 12, s.night ? "#ffe6a0" : "#fff8dc"); },
    };
  }

  // The original rooms keep their painting; only the extra departments are added to their layout.
  const spotAt = (x, y, w, h) => ({ x: x - w / 2, y: y - h, w, h, bx: x, by: y - 10, lift: h + 6 });
  const EXTRA = {
    1: (v) => ({ pyjamas: spotAt(v.bed.x + (v.phone ? 74 : 96) * v.bed.s, v.bed.y + 4, 150 * v.bed.s, 96 * v.bed.s), custom: spotAt(v.sew.x + 46 * v.sew.s, v.sew.y, 112 * v.sew.s, 108 * v.sew.s) }),
    2: (v) => ({ hats: spotAt(v.o.counter.x + v.o.counter.w * v.o.counter.s * 0.5 + (v.wide ? 12 : 4), v.o.counter.y, v.o.counter.w * 0.9, 92) }),
    3: () => ({}),
  };
  function adapt(n) {
    const r = A.rooms[n];
    return Object.assign({}, r, {
      static: true,
      layout(W, H) {
        const v = r.layout(W, H, { t: 40, b: 40, l: 0, r: 0 });
        Object.assign(v.store, EXTRA[n](v));
        if (v.store.underwear) v.store.undies = v.store.underwear; // the old rooms' name for the same shelf
        Object.values(v.store).forEach((q) => { q.lift = q.lift || q.h; });
        return v;
      },
    });
  }
  const OLD = { 5: 1, 8: 2, 11: 3 };
  window.LIUUScenes = {
    get(level) {
      const room = S[level] ? make(level, S[level]) : adapt(OLD[level]);
      // The 16-bit style is being tried out on the first place only.
      return level === 1 && window.LIUU_PIXEL && window.LIUUPixel ? window.LIUUPixel.sample(room) : room;
    },
    furnish, F,
  };
})(window.LIUUArt);
