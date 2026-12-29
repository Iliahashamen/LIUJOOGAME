// Level 3: the boutique. Placeholder that shows how each layer of a room plugs in.
(function (A) {
  "use strict";
  const { dark, light, LOGO } = A;
  const LOOK = { shirts: "#c94f7c", jeans: "#5b6fb8", underwear: "#e08aa8", bags: "#c98a3a", socks: "#7a4fa0", earrings: "#d9a44a", jewelry: "#4f9a94" };

  // A labelled cabinet standing on the floor, with a front, a lighter top and rounded edges.
  function cabinet(p, x, y, w, h, color) {
    p.ground(x + w / 2, y, w * 0.6, 8, 0.45);
    p.box(x, y - h, w, h, 6, p.lin(x, y - h, x, y, light(color, 0.15), color, dark(color, 0.3)), () => {
      p.rect(x, y - h, w, 9, light(color, 0.45));
      p.shade(x, y - 24, w, 24, "b", "#2a0a20", 0.4);
    }, dark(color, 0.55), 2);
    p.box(x + 8, y - h + 16, w - 16, h - 28, 4, "rgba(255,244,250,.18)", null, light(color, 0.4), 1.2);
  }

  A.rooms[3] = {
    ink: "#3d1430", h: 452, minW: 345,
    layout(W, H) {
      const floorH = Math.min(230, 176 + (H - 452) * 0.5), F = H - floorH;
      const v = { W, H, F, sign: { x: W / 2, y: 58, s: Math.min(0.62, (W * 0.86) / 540) }, store: {} };
      const row = (cats, y, w, h, x0, x1, lift) => cats.forEach((cat, i) => {
        const x = x0 + ((x1 - x0 - w) * i) / (cats.length - 1);
        v.store[cat] = { x, y: y - h, w, h, bx: x + w / 2, by: y - (i % 2 ? lift : 18), foot: y };
      });
      const wide = W > 600;
      row(["shirts", "jeans", "underwear", "bags"], F + 14, wide ? 116 : 76, 116, wide ? 60 : 8, W - (wide ? 60 : 8), 62);
      row(["socks", "earrings", "jewelry"], F + 80, wide ? 92 : 80, 54, wide ? 150 : 14, W - (wide ? 150 : 14), 18);
      v.lane = { x0: 40, x1: W - 40, y0: F + 104, y1: H - 10 };
      v.home = { x: W * 0.4, y: F + floorH * 0.8 };
      v.door = { x: W + 30, y: F + floorH * 0.8 };
      return v;
    },
    paint(p, v) {
      const { W, H, F, bleed } = v, s = v.sign;
      p.rect(-2, -bleed.t - 2, W + 4, F + bleed.t + 2, p.lin(0, -bleed.t, 0, F, "#5a2148", "#8a3a66", "#a85a80"));
      p.stripes(0, -bleed.t, W, F + bleed.t, 26, 1.2, "rgba(255,220,236,.16)", true);
      p.rect(0, F - 12, W, 12, p.metal(0, F - 12, 0, F, "gold"));
      p.rect(-2, F, W + 4, H - F + bleed.b + 2, p.lin(0, F, 0, H + bleed.b, "#c99ab0", "#f0d4dc"));
      for (let i = -14; i <= 14; i++) p.line(`M${W / 2 + i * 26} ${F}L${W / 2 + i * 78} ${H + bleed.b}`, "rgba(110,40,80,.3)", 1.2);
      p.at(s.x, s.y, s.s, () => p.at(-210, 0, 1, () => {
        p.box(-60, -92, 540, 268, 16, "#451330", null, "#d9a44a", 6);
        const c = p.c;
        c.shadowColor = "#ff3d9a";
        c.shadowBlur = 22;
        LOGO.word.forEach((d) => p.line(d, "#ff5aa8", 9));
        p.line(LOGO.hanger, "#ffb347", 6);
        p.line(LOGO.heart, "#ff5a5a", 5);
        c.shadowBlur = 0;
        LOGO.word.forEach((d) => p.line(d, "#fff0f8", 3.4));
      }));
    },
    props(v) {
      return Object.keys(v.store).map((cat) => {
        const s = v.store[cat];
        return { x: s.x, y: s.foot, w: s.w, h: s.h, draw: (p) => cabinet(p, s.x, s.foot, s.w, s.h, LOOK[cat]) };
      });
    },
    over(p, v, t, still) {
      if (!still) A.motes(p, t, 10, 60, v.W * 0.8, v.H - 90, 12, "#ffe0f0");
    },
  };
})(window.LIUUArt);
