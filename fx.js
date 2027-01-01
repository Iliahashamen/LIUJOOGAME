// Screen effects: floating numbers, coins, confetti, toasts and counting numbers. All from fixed pools.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  let G = { still: false, sfx() {} };
  const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  function make(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    if (tag === "button") el.type = "button";
    return el;
  }
  function replay(el, cls, ms) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el["_" + cls]);
    el["_" + cls] = setTimeout(() => el.classList.remove(cls), ms);
  }
  function middle(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  const BITS = 170, FLOATS = 12;
  const bits = Array.from({ length: BITS }, () => ({ life: 0 }));
  const HUES = { coin: ["#fff2a6", "#ffd040", "#f6991c"], love: ["#ffbdd6", "#ff5f98", "#e2387a"], star: ["#fffbe0", "#ffe07a", "#ffbb2b"], confetti: ["#ff5f98", "#ffd040", "#5fcb3f", "#45aef2", "#9b78f2", "#ff8a4c"] };
  let next = 0, live = 0, pen = null, coin = null;
  const floats = [];
  let floatAt = 0;

  function bit(o) {
    const b = bits[next];
    next = (next + 1) % BITS;
    if (b.life <= 0) live++;
    Object.assign(b, { life: 1, wait: 0, fade: 1.4, spin: 0, turn: 0, size: 6, drag: 1, gravity: 700, path: null }, o);
  }
  function float(text, x, y, kind) {
    let n = floats[floatAt];
    if (!n) $("floats").appendChild(n = floats[floatAt] = make("div"));
    floatAt = (floatAt + 1) % FLOATS;
    n.className = "float-num " + (kind || "");
    n.textContent = text;
    const half = n.offsetWidth / 2, px = Math.max(half + 8, Math.min(innerWidth - half - 8, x == null ? innerWidth / 2 : x)) - half, py = (y == null ? innerHeight * 0.45 : y) - 14;
    const at = (dy, s) => `translate(${px}px,${py + dy}px) scale(${s})`;
    if (G.still) n.animate([{ opacity: 1, transform: at(0, 1) }, { opacity: 1, transform: at(0, 1), offset: 0.8 }, { opacity: 0, transform: at(0, 1) }], 1200);
    else n.animate([
      { opacity: 0, transform: at(12, 0.4) }, { opacity: 1, transform: at(-10, 1.25), offset: 0.16 }, { opacity: 1, transform: at(-16, 1), offset: 0.3 },
      { opacity: 1, transform: at(-48, 1), offset: 0.75 }, { opacity: 0, transform: at(-70, 0.9) },
    ], { duration: 1150, easing: "ease-out" });
  }
  function burst(x, y, kind, count) {
    if (G.still) return;
    const colours = HUES[kind] || HUES.star;
    for (let i = 0, n = count || 18; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, v = 130 + Math.random() * 230;
      bit({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, drag: 0.94, fade: 1.3 + Math.random() * 0.7, size: 5 + Math.random() * 6, turn: a, spin: (Math.random() - 0.5) * 12,
        shape: kind === "coin" ? "coin" : kind === "love" ? "heart" : kind === "confetti" ? "paper" : i % 3 ? "star" : "dot", colour: colours[i % colours.length],
      });
    }
  }
  function confetti() {
    if (G.still) return;
    for (let i = 0; i < 84; i++) {
      const left = i % 2;
      bit({
        x: left ? -8 : innerWidth + 8, y: innerHeight * (0.45 + Math.random() * 0.25), vx: (left ? 1 : -1) * innerWidth * (0.2 + Math.random() * 1.1), vy: -innerHeight * (0.5 + Math.random() * 0.75),
        wait: Math.random() * 0.35, drag: 0.975, gravity: 560, fade: 0.36 + Math.random() * 0.12, size: 7 + Math.random() * 6, turn: Math.random() * 6, spin: (Math.random() - 0.5) * 16, shape: "paper", colour: HUES.confetti[i % 6],
      });
    }
  }
  // Coins hop out of `from`, then arc into the wallet (or `to`). Both can be an element or { x, y }.
  function coins(from, to, count) {
    const a = from && from.nodeType ? middle(from) : from || { x: innerWidth / 2, y: innerHeight / 2 };
    const end = to && to.nodeType ? middle(to) : to || middle(document.querySelector(".coin-ico"));
    if (G.still) return;
    for (let i = 0, n = count || 8; i < n; i++) {
      const x = a.x + (Math.random() - 0.5) * 60, y = a.y + (Math.random() - 0.5) * 34;
      bit({ x, y, wait: i * 0.045, size: 11, fade: 1.55, shape: "coin", spin: 9, turn: i, path: { x, y, cx: (x + end.x) / 2 + (Math.random() - 0.5) * 160, cy: Math.min(y, end.y) + Math.abs(y - end.y) * 0.25 - 40, ex: end.x, ey: end.y, home: !to } });
    }
  }
  function shape(c, b) {
    const s = b.size;
    c.fillStyle = b.colour;
    if (b.shape === "coin") return c.drawImage(coin, -s, -s, s * 2, s * 2);
    if (b.shape === "paper") return c.fillRect(-s / 2, -s / 3, s, s * 0.66);
    c.beginPath();
    if (b.shape === "dot") c.arc(0, 0, s / 2, 0, 7);
    else if (b.shape === "heart") { c.moveTo(0, s * 0.8); c.bezierCurveTo(-s * 1.5, -s * 0.2, -s * 0.6, -s * 1.1, 0, -s * 0.35); c.bezierCurveTo(s * 0.6, -s * 1.1, s * 1.5, -s * 0.2, 0, s * 0.8); }
    else for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.45 : s, a = (i * Math.PI) / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.fill();
  }
  function prepare() {
    pen = $("fx").getContext("2d");
    coin = document.createElement("canvas");
    coin.width = coin.height = 48;
    const c = coin.getContext("2d"), g = c.createLinearGradient(0, 2, 0, 46);
    g.addColorStop(0, "#fff2a6"); g.addColorStop(0.5, "#ffd040"); g.addColorStop(1, "#f6991c");
    [[24, "#86420b"], [20.5, g], [14, "#e58d16"], [12, "#ffc42e"]].forEach(([r, fill]) => { c.fillStyle = fill; c.beginPath(); c.arc(24, 24, r, 0, 7); c.fill(); });
    c.fillStyle = "#b65a0c"; c.fillRect(21.5, 16, 5, 16);
    c.strokeStyle = "#fffbe0"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.arc(24, 24, 17, 3.5, 4.8); c.stroke();
  }
  function drawBits(dt) {
    if (!live) return;
    const cv = $("fx"), d = Math.min(2, devicePixelRatio || 1), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, w, h);
    live = 0;
    const step = Math.min(dt, 0.05);
    for (const b of bits) {
      if (b.life <= 0) continue;
      live++;
      if (b.wait > 0) { b.wait -= step; continue; }
      b.life -= step * b.fade;
      b.turn += b.spin * step;
      if (b.path) {
        const p = b.path, k = 1 - Math.max(0, b.life), t = k * k * (3 - 2 * k), u = 1 - t;
        b.x = u * u * p.x + 2 * u * t * p.cx + t * t * p.ex;
        b.y = u * u * p.y + 2 * u * t * p.cy + t * t * p.ey;
        if (b.life <= 0 && p.home) { G.sfx("coin"); replay(document.querySelector(".coin-ico"), "bump", 300); }
      } else {
        const drag = Math.pow(b.drag, step * 60);
        b.vx *= drag; b.vy = b.vy * drag + b.gravity * step;
        b.x += b.vx * step; b.y += b.vy * step;
      }
      if (b.life <= 0) continue;
      const flip = b.shape === "coin" || b.shape === "paper" ? Math.max(0.2, Math.abs(Math.cos(b.turn))) : 1;
      pen.setTransform(d, 0, 0, d, b.x * d, b.y * d);
      if (b.shape !== "coin") pen.rotate(b.turn);
      pen.scale(b.shape === "coin" ? flip : 1, b.shape === "paper" ? flip : 1);
      pen.globalAlpha = b.path ? 1 : Math.min(1, b.life * 2.5);
      shape(pen, b);
    }
    pen.globalAlpha = 1;
  }

  let toastTimer = 0;
  function toast(text) {
    const box = $("toast");
    box.replaceChildren(make("span", "", text));
    box.hidden = false;
    document.body.classList.add("toasting");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.hidden = true; document.body.classList.remove("toasting"); }, 2300);
  }

  const counts = new Map();
  function countUp(el, to, text) { counts.set(el, { to, text, t: G.still ? 1 : 0 }); el.textContent = text(G.still ? to : 0); }
  function tickCounts(dt) {
    counts.forEach((c, el) => {
      c.t = Math.min(1, c.t + dt / 1.1);
      put(el, c.text(c.to * (1 - Math.pow(1 - c.t, 3))));
      if (c.t === 1) counts.delete(el);
    });
  }

  window.LIUUFx = { init(g) { G = g; prepare(); }, frame(dt) { tickCounts(dt); drawBits(dt); }, float, burst, coins, confetti, toast, countUp, put, make, replay, middle };
})();
