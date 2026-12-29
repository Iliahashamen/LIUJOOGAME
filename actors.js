// The mascot cat and the visiting influencers, drawn from the original sprite sheets.
// Basic version: the characters area replaces this file.
(() => {
  "use strict";
  const FRAME = 48;
  // Sheets are single rows of 48 x 48 frames facing right. Units are room units per sprite pixel.
  const CAT_SCALE = 2.25, GUEST_SCALE = 2.95;
  const CAST = [
    { id: 1, handle: "@tinyhanger", sheet: 3 },
    { id: 2, handle: "@stallstar", sheet: 6 },
    { id: 3, handle: "@blockpartyfit", sheet: 4 },
  ];
  const $ = (id) => document.getElementById(id);

  const sheets = {};
  function sheet(path) {
    if (!sheets[path]) {
      const img = sheets[path] = new Image();
      img.src = "./" + path + ".png";
    }
    return sheets[path];
  }

  let view = null;
  const cat = { x: 0, y: 0, tx: 0, ty: 0, face: 1, mode: "Idle", t: 0, rest: 2 };
  let guest = null;

  function place(who, x, y) { who.x = who.tx = x; who.y = who.ty = y; }
  // The cat keeps to the left part of the floor and guests to the right, so taps never clash.
  function spot(left) {
    const { x0, x1, y0, y1 } = view.lane, w = x1 - x0;
    return [left ? x0 + w * 0.5 * Math.random() : x0 + w * (0.66 + 0.3 * Math.random()), y0 + (y1 - y0) * Math.random()];
  }
  function walk(who, dt, speed) {
    const dx = who.tx - who.x, dy = who.ty - who.y, far = Math.hypot(dx, dy);
    if (far < 1) return true;
    const step = Math.min(far, dt * speed);
    who.x += (dx / far) * step;
    who.y += (dy / far) * step;
    if (Math.abs(dx) > 1) who.face = dx > 0 ? 1 : -1;
    return false;
  }

  function updateCat(dt) {
    cat.t += dt;
    if (cat.mode === "Attack" || cat.mode === "Hurt") {
      if (cat.t > 0.9) { cat.mode = "Idle"; cat.t = 0; cat.rest = 2; }
      return;
    }
    if (walk(cat, dt, 58)) {
      if (cat.mode === "Walk") { cat.mode = "Idle"; cat.t = 0; }
      cat.rest -= dt;
      if (cat.rest <= 0 && !window.LIUU.still) { [cat.tx, cat.ty] = spot(true); cat.rest = 2 + Math.random() * 4; }
    } else cat.mode = "Walk";
  }
  function updateGuest(dt) {
    if (!guest) return;
    guest.t += dt;
    if (guest.phase === "film") {
      guest.mode = walk(guest, dt, 76) ? "Special" : "Walk";
      return;
    }
    const there = walk(guest, dt, 76);
    guest.mode = there ? "Idle" : "Walk";
    if (there && guest.phase === "leave") guest = null;
  }

  function drawSprite(c, path, who, scale, fps, only) {
    const img = sheet(path);
    c.fillStyle = "rgba(52,22,30,.3)";
    c.beginPath();
    c.ellipse(who.x, who.y, scale * 9, scale * 2.4, 0, 0, Math.PI * 2);
    c.fill();
    if (!img.complete || !img.naturalWidth) return;
    const frames = only || img.naturalWidth / FRAME, f = Math.floor(who.t * fps) % frames, s = FRAME * scale;
    c.imageSmoothingEnabled = false;
    c.translate(who.x, who.y);
    c.scale(who.face, 1);
    c.drawImage(img, f * FRAME, 0, FRAME, FRAME, -s * 0.36, -s + scale, s, s);
  }
  function hit(el, x, y, w, h) {
    const v = view;
    el.hidden = false;
    el.style.left = v.ox + (x - w / 2) * v.k + "px";
    el.style.top = v.oy + (y - h) * v.k + "px";
    el.style.width = w * v.k + "px";
    el.style.height = h * v.k + "px";
  }

  window.LIUUActors = {
    CAST,
    init() {
      const G = window.LIUU;
      ["Idle", "Walk", "Attack", "Hurt"].forEach((n) => sheet("cat/" + n));
      $("catHit").addEventListener("click", () => {
        cat.mode = G.act.catAd() ? "Attack" : "Hurt";
        cat.t = 0;
        if (cat.mode === "Hurt") {
          G.sfx("deny");
          G.fx.toast("Mascot is resting · " + G.L.fmtWait(G.state.catCdLeft));
        }
      });
      $("infHit").addEventListener("click", () => G.act.film());
      G.on("level", () => {
        guest = null;
        place(cat, view.home.x, view.home.y);
        const { sheet: n } = CAST[G.state.stage - 1];
        ["Idle", "Walk", "Special"].forEach((s) => sheet("influencers/" + n + "/" + s));
      });
      G.on("visit", ({ id, phase }) => {
        if (phase === "enter") {
          guest = { sheet: CAST[id - 1].sheet, face: -1, mode: "Walk", t: 0, phase };
          place(guest, view.door.x, view.door.y);
          [guest.tx, guest.ty] = spot(false);
        } else if (guest) {
          guest.phase = phase;
          guest.t = 0;
          if (phase === "leave") { guest.tx = view.door.x; guest.ty = view.door.y; }
          if (phase === "film" && view.film) { guest.tx = view.film.x; guest.ty = view.film.y; }
        }
      });
    },
    layout(v) {
      const old = view;
      view = v;
      if (!old || old.n !== v.n) return;
      // Keep everyone at the same relative place when the window changes.
      [cat, guest].forEach((who) => {
        if (!who) return;
        who.x *= v.W / old.W; who.tx *= v.W / old.W;
        who.y *= v.H / old.H; who.ty *= v.H / old.H;
      });
    },
    update(dt) {
      updateCat(dt);
      updateGuest(dt);
      hit($("catHit"), cat.x, cat.y + 4, 62, 54);
      if (guest && guest.phase === "enter") hit($("infHit"), guest.x, guest.y + 4, 58, 108);
      else $("infHit").hidden = true;
    },
    items() {
      const list = [{ y: cat.y, draw: (c) => drawSprite(c, "cat/" + cat.mode, cat, CAT_SCALE, cat.mode === "Walk" ? 11 : 5, cat.mode === "Hurt" ? 1 : 0) }];
      if (guest) list.push({ y: guest.y, draw: (c) => drawSprite(c, "influencers/" + guest.sheet + "/" + guest.mode, guest, GUEST_SCALE, 8) });
      return list;
    },
    // Head-and-shoulders picture for the album. Silhouette until they have visited.
    portrait(id, canvas, met) {
      const img = sheet("influencers/" + CAST[id - 1].sheet + "/Idle"), c = canvas.getContext("2d");
      const paint = () => {
        c.imageSmoothingEnabled = false;
        c.clearRect(0, 0, canvas.width, canvas.height);
        c.drawImage(img, 0, 12, 30, 36, 0, 0, canvas.width, canvas.height);
        if (met) return;
        c.globalCompositeOperation = "source-in";
        c.fillStyle = "#5a4050";
        c.fillRect(0, 0, canvas.width, canvas.height);
      };
      if (img.complete) paint();
      else img.addEventListener("load", paint, { once: true });
    },
  };
})();
