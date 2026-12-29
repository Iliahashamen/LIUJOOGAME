// The mascot cat and the visiting influencers.
// Art: the owner's CraftPix sheets, one row of 48 px frames facing right.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LIUUActors = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  const CELL = 48;

  // `ax` is the body centre inside a frame, `art` the drawn height in sprite pixels, `tall` the
  // height wanted in room units. `step` is how far the planted foot travels per frame in the sheet,
  // and `beat` how many frames pass between poses the walk can stop on.
  const CAT = {
    dir: "./cat/", tall: 45, art: 19.5, ax: 18,
    clips: {
      Idle: { ms: [300, 190, 300, 190] },
      Walk: { ms: [100, 100, 100, 100, 100, 100], step: 5.5, beat: 6 },
      Attack: { ms: [120, 120, 120, 120] },
      Hurt: { ms: [70, 70] },
      // Set `on` to true once cat/Death.png is in the repo. Any frame count works.
      Death: { ms: [130], on: false },
    },
  };
  const person = (id, handle, step, special) => ({
    id, handle, dir: "./influencers/" + id + "/", tall: 100, art: 34, ax: 15.5,
    clips: {
      Idle: { ms: [240, 200, 240, 200] },
      Walk: { ms: [120, 120, 120, 120, 120, 120], step, beat: 3 },
      Special: special,
    },
  });
  const CAST = {
    1: person(3, "@tinyhanger", 17 / 6, { ms: [110, 110, 130, 170, 130, 110] }),
    2: person(6, "@stallstar", 13 / 6, { ms: [170, 230, 260, 380, 230, 170] }),
    3: person(4, "@blockpartyfit", 18 / 6, { ms: [150, 150, 170, 520, 170, 150], seq: [0, 1, 2, 3, 2, 1] }),
    4: person(2, "@mallmuse", 16 / 6, { ms: [150, 170, 190, 160] }),
    5: Object.assign(person(10, "@flagshipfit", 14 / 4, { ms: [140, 140, 170, 320, 170, 140] }), {
      clips: {
        Idle: { ms: [240, 200, 240, 200] },
        Walk: { ms: [120, 120, 120, 120], step: 14 / 4, beat: 2 },
        Special: { ms: [140, 140, 170, 320, 170, 140] },
      },
    }),
  };

  const LIGHT = {
    1: { mul: [1.08, 0.98, 0.88], ink: [52, 22, 32], rim: [255, 206, 128], back: [255, 150, 104], bk: 0.14, shade: "86,34,28", glow: "255,206,128" },
    2: { mul: [1.07, 1.04, 1], ink: [30, 26, 56], rim: [255, 244, 204], back: [128, 224, 220], bk: 0.16, shade: "74,40,60", glow: "255,240,190" },
    3: { mul: [1.02, 0.94, 1.04], ink: [40, 12, 50], rim: [255, 212, 164], back: [255, 104, 192], bk: 0.42, shade: "52,12,58", glow: "255,196,226" },
    4: { mul: [1.04, 1.02, 1.06], ink: [28, 42, 62], rim: [220, 244, 255], back: [120, 210, 230], bk: 0.22, shade: "36,52,74", glow: "186,230,246" },
    5: { mul: [1.03, 0.98, 0.94], ink: [42, 28, 22], rim: [255, 232, 176], back: [255, 196, 120], bk: 0.28, shade: "62,38,24", glow: "255,220,150" },
  };

  // ---------------------------------------------------------------- timing

  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const pop = (t) => { const u = clamp(t, 0, 1) - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };

  function frameAt(clip, t) {
    let left = ((t % sum(clip.ms)) + sum(clip.ms)) % sum(clip.ms);
    let i = 0;
    while (i < clip.ms.length - 1 && left >= clip.ms[i]) left -= clip.ms[i++];
    return clip.seq ? clip.seq[i] : i;
  }

  // Each key is [ms, clip, frame, forward, hop]. `forward` is where the key ends, in sprite pixels.
  // Neighbouring keys with the same hop height share one arc.
  const ACTS = {
    pounce: {
      keys: [
        [620, "Idle", null, 0], [90, "Attack", 0, -1], [90, "Attack", 0, 1], [90, "Attack", 0, -1], [90, "Attack", 0, 0],
        [120, "Attack", 1, 6, 7], [150, "Attack", 2, 16, 7], [150, "Attack", 2, 17], [150, "Attack", 3, 17],
      ],
      wiggle: [1, 4],
    },
    // The second Hurt frame is solid red, so it only flickers past.
    hurt: { keys: [[60, "Hurt", 1, -1, 5], [210, "Hurt", 0, -4, 5], [130, "Hurt", 0, -4]] },
    ad: {
      keys: [
        [110, "Attack", 0, 0], [90, "Attack", 1, 0, 3], [90, "Attack", 1, 0, 3], [400, "Attack", 1, 0], [440, "Attack", 2, 0],
        [80, "Attack", 1, 0, 3], [80, "Attack", 1, 0, 3], [460, "Attack", 1, 0], [150, "Attack", 3, 0],
      ],
      flash: [90, 690],
    },
    dead: { keys: [] },
  };
  const actMs = (act) => act.keys.reduce((n, k) => n + k[0], 0);

  function sampleAct(act, t) {
    let at = 0, from = 0;
    for (let i = 0; i < act.keys.length; i++) {
      const [ms, clip, frame, fwd, hop] = act.keys[i];
      if (t < at + ms) {
        let lift = 0;
        if (hop) {
          let a = i, b = i, start = at;
          while (a > 0 && act.keys[a - 1][4] === hop) start -= act.keys[--a][0];
          let span = 0;
          for (b = a; b < act.keys.length && act.keys[b][4] === hop; b++) span += act.keys[b][0];
          const p = (t - start) / span;
          lift = 4 * hop * p * (1 - p);
        }
        const snap = act.wiggle && i >= act.wiggle[0] && i <= act.wiggle[1];
        return { clip, frame, x: snap ? fwd : mix(from, fwd, (t - at) / ms), lift, done: false };
      }
      at += ms;
      from = fwd;
    }
    return { clip: "Idle", frame: 0, x: from, lift: 0, done: true };
  }

  function deadAct(frames) {
    const keys = [];
    for (let i = 0; i < frames; i++) keys.push([i === frames - 1 ? 1900 : 130, "Death", i, 0]);
    for (let i = frames - 2; i >= 0; i--) keys.push([90, "Death", i, 0]);
    return { keys };
  }

  // ---------------------------------------------------------------- walking

  // The floor is seen from low down, so a step up the screen covers more ground than one across it.
  const SLOPE = 2;
  const ground = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * SLOPE);
  const beatLen = (clip, unit) => clip.step * clip.beat * unit;

  // A path takes a whole number of beats, so the feet never slide and it always ends on a standing pose.
  function planWalk(points, clip, unit) {
    const legs = [];
    let len = 0;
    for (let i = 1; i < points.length; i++) {
      const d = ground(points[i - 1], points[i]);
      if (d < 0.01) continue;
      legs.push({ a: points[i - 1], b: points[i], at: len, d });
      len += d;
    }
    const beats = Math.max(1, Math.round(len / beatLen(clip, unit)));
    return { legs, len, beats, ms: beats * clip.beat * clip.ms[0], t: 0 };
  }

  function walkAt(walk, t) {
    const go = walk.len * clamp(t / walk.ms, 0, 1);
    const leg = walk.legs.find((l) => go <= l.at + l.d) || walk.legs[walk.legs.length - 1];
    const p = clamp((go - leg.at) / leg.d, 0, 1);
    return { x: mix(leg.a.x, leg.b.x, p), y: mix(leg.a.y, leg.b.y, p), dx: leg.b.x - leg.a.x };
  }

  // Slides the last point along its leg so the path is an exact number of beats long.
  function fitEnd(points, clip, unit, inside) {
    const a = points[points.length - 2], b = points[points.length - 1];
    const last = ground(a, b), len = planWalk(points, clip, unit).len, beat = beatLen(clip, unit);
    if (last < 0.01) return points;
    for (const n of [Math.round(len / beat), Math.floor(len / beat), Math.ceil(len / beat)]) {
      const k = (last + n * beat - len) / last;
      const end = { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) };
      if (n > 0 && k > 0 && inside(end)) return points.slice(0, -1).concat(end);
    }
    return points;
  }

  function crosses(a, b, r) {
    let t0 = 0, t1 = 1;
    const dx = b.x - a.x, dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x - r.x0], [dx, r.x1 - a.x], [-dy, a.y - r.y0], [dy, r.y1 - a.y]]) {
      if (Math.abs(p) < 1e-9) { if (q <= 0) return false; continue; }
      const t = q / p;
      if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      if (t0 >= t1) return false;
    }
    return true;
  }
  const within = (p, r) => p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1;

  // Shortest way round the furniture, over the corners of what is in the way.
  function route(from, to, blocks, lane) {
    const solid = blocks.filter((r) => !within(from, r) && !within(to, r));
    const clear = (a, b) => !solid.some((r) => crosses(a, b, r));
    if (clear(from, to)) return [from, to];
    const nodes = [from, to];
    for (const r of solid) {
      for (const p of [{ x: r.x0, y: r.y0 }, { x: r.x1, y: r.y0 }, { x: r.x0, y: r.y1 }, { x: r.x1, y: r.y1 }]) {
        if (p.x >= lane.x0 && p.x <= lane.x1 && p.y >= lane.y0 && p.y <= lane.y1 && !solid.some((o) => within(p, o))) nodes.push(p);
      }
    }
    const best = nodes.map(() => Infinity), prev = [], done = new Set();
    best[0] = 0;
    while (done.size < nodes.length) {
      let i = -1;
      nodes.forEach((_, j) => { if (!done.has(j) && (i < 0 || best[j] < best[i])) i = j; });
      if (best[i] === Infinity) return null;
      if (i === 1) break;
      done.add(i);
      nodes.forEach((p, j) => {
        if (done.has(j)) return;
        const d = best[i] + ground(nodes[i], p);
        if (d < best[j] && clear(nodes[i], p)) { best[j] = d; prev[j] = i; }
      });
    }
    const path = [];
    for (let i = 1; i !== undefined; i = prev[i]) path.unshift(nodes[i]);
    return path;
  }

  // ---------------------------------------------------------------- light

  // Whole device pixels per sprite pixel. People stay about twice the cat, even when rounding would drift.
  const pixelScale = (who, perUnit) => Math.max(1, Math.round((who.tall * perUnit) / who.art));
  function fitScale(who, perUnit) {
    const own = pixelScale(who, perUnit);
    if (who === CAT) return own;
    const catH = pixelScale(CAT, perUnit) * CAT.art;
    let best = own, score = Infinity;
    for (const n of [own - 1, own, own + 1]) {
      if (n < 1) continue;
      const tall = (n * who.art) / perUnit;
      if (Math.abs(tall - who.tall) / who.tall > 0.18) continue;
      const ratio = (n * who.art) / catH;
      const next = Math.abs(ratio - 2) * 2 + Math.abs(tall - who.tall) / who.tall;
      if (next < score) { score = next; best = n; }
    }
    return best;
  }

  function flip(src, w, h) {
    const out = new Uint8ClampedArray(src.length);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const f = x - (x % CELL), i = (y * w + x) * 4, j = (y * w + f + CELL - 1 - (x - f)) * 4;
        for (let q = 0; q < 4; q++) out[j + q] = src[i + q];
      }
    }
    return out;
  }

  // Grades a sheet into a room's light without moving or removing a pixel. Black outlines become dark
  // tints of the colour beside them, and pixels just inside the lit edge catch the key light.
  // `glow` is the same light on its own, added on top when a flash or ring light is on.
  function relight(src, w, h, L) {
    const base = new Uint8ClampedArray(src.length), glow = new Uint8ClampedArray(src.length);
    const at = (f, x, y) => (x < f || x >= f + CELL || y < 0 || y >= h ? -1 : (y * w + x) * 4);
    const open = (f, x, y) => { const i = at(f, x, y); return i < 0 ? y < h : !src[i + 3]; };
    const black = (i) => i >= 0 && src[i + 3] > 0 && src[i] + src[i + 1] + src[i + 2] < 24;
    const lit = (f, x, y, dx, dy) => (open(f, x + dx, y + dy) || (black(at(f, x + dx, y + dy)) && open(f, x + 2 * dx, y + 2 * dy)) ? 1 : 0);
    let top = 0;
    while (top < h - 1 && !src.subarray(top * w * 4, (top + 1) * w * 4).some((v, i) => i % 4 === 3 && v)) top++;
    for (let y = top; y < h; y++) {
      const k = mix(1.12, 0.88, (y - top) / (h - top));
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (!src[i + 3]) continue;
        const f = x - (x % CELL), ink = black(i), c = [0, 0, 0];
        let e = 0;
        if (ink) {
          let n = 0;
          const near = [0, 0, 0];
          for (let b = -1; b <= 1; b++) {
            for (let a = -1; a <= 1; a++) {
              const j = at(f, x + a, y + b);
              if (j < 0 || !src[j + 3] || black(j)) continue;
              n++;
              for (let q = 0; q < 3; q++) near[q] += src[j + q];
            }
          }
          e = 0.5 * open(f, x, y - 1) + 0.3 * open(f, x - 1, y - 1) + 0.2 * open(f, x - 1, y);
          for (let q = 0; q < 3; q++) c[q] = mix(L.ink[q] * 0.5 + (n ? (near[q] / n) * 0.16 : 0), L.rim[q], e * 0.14);
        } else {
          e = Math.min(1, 0.55 * lit(f, x, y, 0, -1) + 0.45 * lit(f, x, y, -1, -1) + 0.4 * lit(f, x, y, -1, 0));
          const r = e ? 0 : Math.min(1, 0.7 * lit(f, x, y, 1, 0) + 0.3 * lit(f, x, y, 1, 1));
          for (let q = 0; q < 3; q++) {
            c[q] = (src[i + q] * L.mul[q] + L.ink[q] * 0.12 * (1 - src[i + q] / 255)) * k;
            c[q] = r ? mix(c[q] * 0.88, L.back[q], r * L.bk) : mix(c[q], L.rim[q], e * 0.42);
          }
        }
        for (let q = 0; q < 3; q++) { base[i + q] = c[q]; glow[i + q] = mix(L.rim[q], 255, 0.4); }
        base[i + 3] = src[i + 3];
        glow[i + 3] = ink ? 90 * e : 46 + 150 * e;
      }
    }
    return { base, glow };
  }

  // One soft shadow per frame: dark right under the planted feet, then the figure's own shape falling
  // away from the light. Row SHADE.y is the floor line.
  const SHADE = { w: 84, h: 28, x: 12, y: 8 };
  function shadow(src, w, frame) {
    const { w: W, h: H } = SHADE;
    let far = new Float32Array(W * H);
    const near = new Float32Array(W * H);
    for (let y = 0; y < CELL; y++) {
      for (let x = 0; x < CELL; x++) {
        if (!src[(y * w + frame * CELL + x) * 4 + 3]) continue;
        const up = CELL - 1 - y;
        const sx = Math.round(SHADE.x + x + up * 0.5), sy = Math.round(SHADE.y + up * 0.3);
        if (sx < W && sy < H) far[sy * W + sx] = Math.max(far[sy * W + sx], 0.42 * (1 - up / 52));
        if (up < 3) for (let q = -1; q <= 2; q++) near[(SHADE.y + q) * W + SHADE.x + x] = Math.max(near[(SHADE.y + q) * W + SHADE.x + x], up ? 0.62 : 1);
      }
    }
    const blur = (a, rx, ry) => {
      const out = new Float32Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        let n = 0;
        for (let b = -ry; b <= ry; b++) for (let c = -rx; c <= rx; c++) {
          const px = x + c, py = y + b;
          if (px >= 0 && px < W && py >= 0 && py < H) n += a[py * W + px];
        }
        out[y * W + x] = n / ((2 * rx + 1) * (2 * ry + 1));
      }
      return out;
    };
    far = blur(blur(far, 1, 1), 1, 1);
    const tight = blur(near, 1, 1);
    return far.map((v, i) => Math.min(0.88, v * 1.15 + tight[i]));
  }

  // ---------------------------------------------------------------- choosing places

  const overlap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

  // Things a character should not stand on or hide: furniture feet, counter tags and the sign.
  // On short screens they may step a little below the lane to get their head out from behind a tag.
  const SPARE = 14;
  // Page layout fills these in. Node tests leave them empty and use the nominal size.
  let view = null, cat = null;
  // Drawn reach from the anchor, in sprite pixels. A Special pose is wider than the idle body.
  const drawnHalf = (who, unit) => (who === CAT ? 14 : 12) * unit;
  function unitOf(who) {
    if (!view) return who.tall / who.art;
    const per = (view.k || 1) * (view.d || 1);
    return fitScale(who, per) / per;
  }
  // Live plates are fitted to their words, and the bedroom plates hang a string above the box.
  function tagBoxes(v) {
    const k = v.k || 1, ox = v.ox || 0, oy = v.oy || 0;
    if (typeof document !== "undefined") {
      const live = [...document.querySelectorAll(".store-tag")];
      if (live.length) {
        const hang = v.n === 1 ? 12 : 3;
        return live.map((el) => {
          const r = el.getBoundingClientRect();
          return { x0: (r.left - ox) / k - 3 / k, x1: (r.right - ox) / k + 3 / k, y0: (r.top - hang - oy) / k, y1: (r.bottom + 4 - oy) / k };
        });
      }
    }
    const tagW = 62 / k, tagH = 20 / k, hang = (v.n === 1 ? 12 : 4) / k;
    return Object.values(v.store || {}).map((s) => ({ x0: s.bx - tagW, x1: s.bx + tagW, y0: s.by - tagH - hang, y1: s.by + tagH }));
  }
  function readRoom(v, props) {
    const k = v.k || 1, H = v.H || v.lane.y1, W = v.W || v.lane.x1;
    // Step below the lane only while the feet stay inside the room. Past that they slide under the bottom buttons.
    const spare = Math.min(SPARE, Math.max(0, H - v.lane.y1 - 2));
    const ox = v.ox || 0, screen = v.w || W * k;
    return {
      sign: 64 / k, lane: { ...v.lane, y1: v.lane.y1 + spare }, floor: v.lane.y1, home: v.home, door: v.door, film: v.film ? { x: v.film.x, y: v.film.y } : null, W, H,
      edge0: Math.max(0, -ox / k), edge1: Math.min(W, (screen - ox) / k),
      tags: tagBoxes(v),
      feet: props.filter((p) => p.w && p.y > v.lane.y0 && p.y < v.lane.y1 + 30).map((p) => ({ x0: p.x, x1: p.x + p.w, y0: p.y - Math.min(26, p.w * 0.35), y1: p.y + 3 })),
      // Tall pieces the feet can stand in front of. A body that shares their depth reads as standing inside them.
      props: props.filter((p) => p.w && p.h).map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y })),
    };
  }
  const blocksFor = (room, pad) => room.feet.map((r) => ({ x0: r.x0 - pad, x1: r.x1 + pad, y0: r.y0 - 3, y1: r.y1 + 3 }));
  const inLane = (lane, pad) => (p) => p.x >= lane.x0 + pad && p.x <= lane.x1 - pad && p.y >= lane.y0 && p.y <= lane.y1;
  // Feet stay a little inside the lane. The body may reach past the lane edge, and is checked against the tags at its full width.
  const standHalf = (half, lane) => Math.min(8, Math.max(0, (lane.x1 - lane.x0) / 2 - 1));

  // How bad it is to stand at `p`: covering tags, standing in furniture, crowding someone.
  // The space above the head (`halo`) holds the tap sign or the phone, and should stay clear too.
  const bodyAt = (p, half, tall) => ({ x0: p.x - half, x1: p.x + half, y0: p.y - tall, y1: p.y });
  const covered = (room, p, half, tall) => room.tags.some((t) => overlap(bodyAt(p, half, tall), t) > 0);
  // The 48 px frame reaches farther than the body half, and a left-facing cat leads with that wider side.
  const frameReach = (who, unit) => Math.max(who.ax, CELL - who.ax) * unit;
  const onScreen = (room, p, reach) => p.x - reach >= (room.edge0 ?? 0) + 1 && p.x + reach <= (room.edge1 ?? room.W) - 1;
  function cost(room, p, half, tall, others, halo, reach) {
    let n = Math.max(0, p.y - room.floor) * 3;
    for (const t of room.tags) {
      const o = overlap(bodyAt(p, half, tall), t);
      // A counter tag over the body beats every other reason to stand somewhere.
      if (o) n += 4000 + o / 10;
      if (halo) {
        const h = overlap(bodyAt(p, halo.half, halo.tall), t);
        // The tap sign sits above the head. Keep it off a counter tag when a clear spot exists.
        if (h) n += 240 + h / 20;
      }
    }
    for (const r of blocksFor(room, half * 0.7)) if (within(p, r)) n += 60;
    for (const r of room.feet) if (r.y1 > p.y && r.x0 < p.x + half && r.x1 > p.x - half) n += 14;
    for (const r of room.props || []) {
      if (p.x + half * 0.45 > r.x0 && p.x - half * 0.45 < r.x1 && p.y > r.y - 8 && p.y < r.y + 22) n += 180;
    }
    // The whole frame has to stay on the screen, even when the feet may stand near the lane edge.
    const span = reach ?? half;
    const left = p.x - span - (room.edge0 ?? 0), right = (room.edge1 ?? room.W) - (p.x + span);
    if (left < 2) n += 900 + (2 - left) * 24;
    if (right < 2) n += 900 + (2 - right) * 24;
    for (const o of others || []) if (o) {
      const gap = half + (o.half || 16) + 16, d = Math.abs(o.x - p.x);
      if (d < gap) n += 640 + (gap - d) * 10;
    }
    return n;
  }

  function pickSpot(room, half, tall, others, want, rand, halo, reach) {
    const { lane } = room;
    const span = reach ?? half;
    let best = null, low = Infinity, clear = null, clearLow = Infinity, shown = null, shownLow = Infinity, apart = null, apartLow = Infinity;
    const inset = standHalf(half, lane);
    const spaced = (p) => !(others || []).some((o) => o && Math.abs(p.x - o.x) < half + (o.half || 16));
    for (let i = 0; i <= 14; i++) {
      for (let j = 0; j <= 5; j++) {
        const p = { x: mix(lane.x0 + inset, lane.x1 - inset, i / 14), y: mix(lane.y0, lane.y1, j / 5) };
        const n = cost(room, p, half, tall, others, halo, span) + want(p) + rand() * 4;
        if (n < low) { low = n; best = p; }
        if (!covered(room, p, half, tall) && n < clearLow) { clearLow = n; clear = p; }
        // A clear stand still loses if the frame would hang off the screen.
        if (!covered(room, p, half, tall) && onScreen(room, p, span) && n < shownLow) { shownLow = n; shown = p; }
        // Keeping the frame on screen must not park two bodies on top of each other.
        if (!covered(room, p, half, tall) && onScreen(room, p, span) && spaced(p) && n < apartLow) { apartLow = n; apart = p; }
      }
    }
    return apart || shown || clear || best;
  }
  // Phone boutique aisles are barely wider than the two bodies. Search every clear stand, not a coarse grid.
  const tightLane = (room) => room.lane.x1 - room.lane.x0 < 150;
  function bestClear(room, half, tall, others, score, rand, halo, reach) {
    const { lane } = room;
    const span = reach ?? half;
    const inset = standHalf(half, lane);
    const search = (needInside) => {
      let best = null, low = Infinity;
      for (let i = 0; i <= 24; i++) {
        for (let j = 0; j <= 10; j++) {
          const p = { x: mix(lane.x0 + inset, lane.x1 - inset, i / 24), y: mix(lane.y0, lane.y1, j / 10) };
          if (covered(room, p, half, tall)) continue;
          if (needInside && !onScreen(room, p, span)) continue;
          const n = score(p) + cost(room, p, half, tall, others, halo, span) * 0.02 + (rand ? rand() * 2 : 0);
          if (n < low) { low = n; best = p; }
        }
      }
      return best;
    };
    return search(true) || search(false);
  }

  // ---------------------------------------------------------------- state machines

  // Both characters share this: a clip that plays, a walk along a path, or an act from ACTS.
  function makeActor(who, at) {
    return { who, x: at.x, y: at.y, face: 1, mode: "idle", clip: "Idle", t: 0, walk: null, act: null, shift: 0, lift: 0, frame: 0, unit: who.tall / who.art, alpha: 0 };
  }

  function startWalk(a, points) {
    a.walk = planWalk(points, a.who.clips.Walk, a.unit);
    if (!a.walk.legs.length) { a.walk = null; return false; }
    a.mode = "walk"; a.clip = "Walk"; a.t = 0;
    return true;
  }
  const goalX = (a) => (a.walk ? a.walk.legs[a.walk.legs.length - 1].b.x : a.x);
  function startAct(a, name, act) { a.mode = name; a.act = act || ACTS[name]; a.walk = null; a.t = 0; }
  function rest(a) { a.mode = "idle"; a.clip = "Idle"; a.t = 0; a.walk = null; a.act = null; a.shift = 0; a.lift = 0; }

  // Returns the name of what just finished, or "".
  function advance(a, dt, still) {
    a.t += dt * 1000;
    if (a.mode === "walk") {
      const p = walkAt(a.walk, a.t);
      a.x = p.x; a.y = p.y;
      if (Math.abs(p.dx) > 0.5) a.face = p.dx > 0 ? 1 : -1;
      a.frame = frameAt(a.who.clips.Walk, a.t);
      if (a.t >= a.walk.ms) { rest(a); a.frame = 0; return "walk"; }
    } else if (a.act) {
      const s = sampleAct(a.act, a.t);
      const over = a.mode;
      a.clip = s.clip;
      a.frame = s.frame == null ? frameAt(a.who.clips[s.clip], a.t) : s.frame;
      a.shift = still ? 0 : s.x * a.face;
      a.lift = still ? 0 : s.lift;
      if (s.done) { a.x += a.shift * a.unit; rest(a); a.frame = 0; return over; }
    } else {
      a.frame = still ? 0 : frameAt(a.who.clips[a.clip], a.t);
    }
    return "";
  }

  const catHalo = (room) => ({ half: 22, tall: CAT.tall + room.sign });
  function catHome(room, rand) {
    const unit = cat ? cat.unit : unitOf(CAT);
    const half = drawnHalf(CAT, unit), reach = frameReach(CAT, unit);
    if (tightLane(room)) {
      const side = bestClear(room, half, CAT.tall, [], (p) => p.x * 3 - p.y * 0.35, rand, catHalo(room), reach);
      if (side) return side;
    }
    return pickSpot(room, half, CAT.tall, [], (p) => Math.hypot(p.x - room.home.x, p.y - room.home.y) * 0.4, rand, catHalo(room), reach);
  }

  // The cat's day: rest, wander, now and then pounce.
  function catTurn(cat, room, others, rand, tricks) {
    const roll = rand();
    const half = drawnHalf(cat.who, cat.unit), reach = frameReach(cat.who, cat.unit);
    const guestNear = (others || []).some((o) => o && Math.abs(o.x - cat.x) < half + (o.half || 16) + 18);
    if (roll < 0.26 && !guestNear) {
      const look = 24 * cat.unit;
      if (cat.x + cat.face * look > room.lane.x1 || cat.x + cat.face * look < room.lane.x0) cat.face = -cat.face;
      const land = { x: cat.x + cat.face * 17 * cat.unit, y: cat.y };
      if (cost(room, land, half, cat.who.tall, others, null, reach) < 30 && onScreen(room, land, reach)) {
        if (tricks.dead && roll < 0.08) startAct(cat, "dead", tricks.dead);
        else startAct(cat, "pounce");
        return;
      }
    }
    const goHome = roll > 0.8;
    const far = beatLen(cat.who.clips.Walk, cat.unit);
    const pad = half;
    const guest = (others || []).find(Boolean);
    const crowded = guest && Math.abs(guest.x - cat.x) < half + (guest.half || 16) + 10;
    const pair = guest && tightLane(room);
    const to = pair
      ? (bestClear(room, pad, cat.who.tall, others, (p) => p.x * 5 - p.y * 0.45 - Math.abs(p.x - guest.x), rand, null, reach)
        || pickSpot(room, pad, cat.who.tall, others, (p) => p.x, rand, null, reach))
      : pickSpot(room, pad, cat.who.tall, others, (p) => {
        const d = Math.abs(p.x - cat.x);
        // When a visitor is waiting on the same patch of floor, the open side beats every other preference.
        if (crowded) return -Math.abs(p.x - guest.x) * 40 + Math.abs(p.y - cat.y) * 0.2;
        const away = (others || []).reduce((n, o) => n + (o ? Math.max(0, 170 - Math.abs(p.x - o.x)) * 5.4 : 0), 0);
        return (d < far * 0.8 ? 40 : 0) + Math.abs(p.y - cat.y) * 0.3 + away + (goHome ? Math.hypot(p.x - room.home.x, p.y - room.home.y) * 0.3 : rand() * 8);
      }, rand, crowded ? null : catHalo(room), reach);
    const path = route({ x: cat.x, y: cat.y }, to, blocksFor(room, half * 0.6), room.lane);
    if (!path) return;
    const free = inLane(room.lane, standHalf(half, room.lane));
    // A short boutique sidestep has to land on the clear rim, even if the last beat is a little short.
    startWalk(cat, pair ? path : fitEnd(path, cat.who.clips.Walk, cat.unit, (p) => free(p) && !covered(room, p, half, cat.who.tall) && onScreen(room, p, reach)));
  }

  // enter > look > browse > look2 > settle > wait > film > post > leave > gone
  // The engine decides when filming, posting and leaving happen. This decides where to go and what to show.
  function makeVisit(level, room, rand, still) {
    const who = CAST[level];
    const a = makeActor(who, room.door);
    const v = { level, handle: who.handle, a, room, rand, phase: "enter", clock: 0, waited: 0, called: false, still };
    if (view) a.unit = unitOf(who);
    v.half = drawnHalf(who, a.unit);
    if (still) {
      Object.assign(a, spotFor(v, cat ? { x: cat.x, half: drawnHalf(CAT, cat.unit) } : null));
      v.phase = "wait";
      a.face = a.x > (room.lane.x0 + room.lane.x1) / 2 ? -1 : 1;
    }
    return v;
  }
  function spotFor(v, other) {
    const { room } = v, unit = v.a.unit, mid = (room.lane.x0 + room.lane.x1) / 2;
    v.half = drawnHalf(v.a.who, v.a.unit);
    const half = v.half, reach = frameReach(v.a.who, unit);
    const crowd = [other, other ? null : { ...room.home, half: 20 }].filter(Boolean);
    if (tightLane(room)) {
      const side = bestClear(room, half, v.a.who.tall, crowd, (p) => other
        ? -p.x * 5 - Math.abs(p.x - other.x)
        : -p.x * 2 + Math.abs(p.y - room.lane.y0) * 0.05, v.rand, null, reach);
      if (side) return side;
    }
    return pickSpot(room, half, v.a.who.tall, crowd,
      (p) => other
        ? -Math.abs(p.x - other.x) * 40 + Math.abs(p.x - mid) * 0.02
        : Math.abs(p.x - mid) * 0.04 + Math.max(0, 110 - Math.abs(p.x - room.door.x)) * 0.2 - (p.y - room.lane.y0) * 0.05,
      v.rand,
      other ? null : { half: 21 * unit, tall: Math.max(47 * unit, v.a.who.tall + room.sign) }, reach);
  }
  function walkTo(v, to, exact) {
    const { a, room } = v;
    v.half = drawnHalf(v.a.who, v.a.unit);
    const path = route({ x: a.x, y: a.y }, to, blocksFor(room, v.half * 0.5), room.lane) || [{ x: a.x, y: a.y }, to];
    const free = inLane(room.lane, standHalf(v.half, room.lane));
    if (!exact) return startWalk(a, fitEnd(path, a.who.clips.Walk, a.unit, (p) => free(p) && !covered(room, p, v.half, a.who.tall) && onScreen(room, p, frameReach(a.who, a.unit))));
    const fitted = fitEnd(path, a.who.clips.Walk, a.unit, free);
    const end = fitted[fitted.length - 1];
    return startWalk(a, ground(end, to) <= beatLen(a.who.clips.Walk, a.unit) * 0.45 ? fitted : path);
  }
  function setPhase(v, phase) { v.phase = phase; v.clock = 0; }

  const LOOK_MS = 1500, FADE_MS = 320;
  const tappable = (v) => !!v && ["enter", "look", "browse", "look2", "settle", "wait"].includes(v.phase);

  // Returns "ready" when a tapped visitor has reached a clear place to film, and "gone" at the end.
  function stepVisit(v, dt, other) {
    const { a } = v;
    v.clock += dt * 1000;
    if (tappable(v)) v.waited += dt * 1000;
    // Filming lasts 3 s. A long walk to the mark is sped up so Special still gets a full turn.
    const pace = v.phase === "film" && a.walk ? Math.max(1, a.walk.ms / 1100) : 1;
    const done = advance(a, dt * pace, v.still);
    const leaving = v.phase === "leave";
    if (!leaving) a.alpha = Math.min(1, a.alpha + (dt * 1000) / FADE_MS);

    if (v.phase === "enter") {
      if (!a.walk && !done) {
        const { lane } = v.room, away = v.room.door.x > (lane.x0 + lane.x1) / 2 ? 0.72 : 0.28;
        const to = pickSpot(v.room, v.half, a.who.tall, [other], (p) => Math.abs(p.x - mix(lane.x0, lane.x1, away)) * 0.2, v.rand, null, frameReach(a.who, a.unit));
        if (!walkTo(v, to)) setPhase(v, "look");
      } else if (done) setPhase(v, "look");
    } else if (v.phase === "look" || v.phase === "look2") {
      const turn = Math.floor(v.clock / (LOOK_MS / 3));
      if (turn !== v.turn && turn > 0 && turn < 3) a.face = -a.face;
      v.turn = turn;
      if (v.clock >= LOOK_MS) {
        v.turn = 0;
        const { lane } = v.room;
        const first = v.phase === "look";
        const to = first
          ? pickSpot(v.room, v.half, a.who.tall, [other, { x: a.x, half: v.half * 2 }], (p) => Math.abs(p.x - mix(lane.x0, lane.x1, 0.2 + v.rand() * 0.6)) * 0.1, v.rand, null, frameReach(a.who, a.unit))
          : spotFor(v, other);
        if (first) setPhase(v, walkTo(v, to) ? "browse" : "look2");
        else setPhase(v, walkTo(v, to) ? "settle" : "wait");
      }
    } else if (v.phase === "browse" && done) setPhase(v, "look2");
    else if (v.phase === "settle" && done) {
      setPhase(v, "wait");
      a.face = a.x > (v.room.lane.x0 + v.room.lane.x1) / 2 ? -1 : 1;
    } else if (v.phase === "step" && !a.walk) return "ready";
    else if (v.phase === "film" && !a.walk && a.clip !== "Special") {
      rest(a);
      a.clip = "Special";
      a.alpha = 1;
    } else if (leaving) {
      const left = v.still ? FADE_MS - v.clock : a.walk ? a.walk.ms - a.t : 0;
      a.alpha = clamp(left / FADE_MS, 0, 1);
      if (done || (!a.walk && left <= 0)) return "gone";
    }
    return "";
  }
  // Tapped behind a counter tag: a few quick steps into the open first. True when already clear.
  function stepClear(v) {
    const { a, room } = v;
    if (v.still || !covered(room, a, v.half, a.who.tall)) return true;
    const to = pickSpot(room, v.half, a.who.tall, [], (p) => ground(a, p) * 0.6, v.rand, null, frameReach(a.who, a.unit));
    if (covered(room, to, v.half, a.who.tall) || !walkTo(v, to)) return true;
    setPhase(v, "step");
    return false;
  }
  // Stands whose whole frame stays on screen and whose body stays off the counter tags.
  function openStands(room, half, tall, reach) {
    const { lane } = room, inset = standHalf(half, lane), out = [];
    for (let i = 0; i <= 24; i++) {
      for (let j = 0; j <= 8; j++) {
        const p = { x: mix(lane.x0 + inset, lane.x1 - inset, i / 24), y: mix(lane.y0, lane.y1, j / 8) };
        if (!covered(room, p, half, tall) && onScreen(room, p, reach)) out.push(p);
      }
    }
    return out;
  }
  const bodyGap = (ax, ah, bx, bh) => Math.abs(ax - bx) - (ah + bh);
  // The on-screen band can be too narrow for a visitor beside a centred cat. Pick a pair that both fit, apart.
  function shareFloor(v, who) {
    if (!v || !who || !v.room) return null;
    const room = v.room;
    const catHalf = drawnHalf(CAT, who.unit), visHalf = drawnHalf(v.a.who, v.a.unit);
    const catReach = frameReach(CAT, who.unit), visReach = frameReach(v.a.who, v.a.unit);
    if (bodyGap(who.x, catHalf, v.a.x, visHalf) > 0 && onScreen(room, who, catReach) && onScreen(room, v.a, visReach)
      && !covered(room, who, catHalf, CAT.tall) && !covered(room, v.a, visHalf, v.a.who.tall)) return null;
    let best = null, low = Infinity;
    const cats = openStands(room, catHalf, CAT.tall, catReach);
    const guests = openStands(room, visHalf, v.a.who.tall, visReach);
    for (const c of cats) {
      for (const g of guests) {
        if (bodyGap(c.x, catHalf, g.x, visHalf) <= 1) continue;
        const n = Math.abs(c.x - who.x) + Math.abs(c.y - who.y) * 0.25 + Math.abs(g.x - v.a.x) * 0.7 + Math.abs(g.y - v.a.y) * 0.2;
        if (n < low) { low = n; best = { cat: c, guest: g }; }
      }
    }
    return best;
  }
  // During filming the visitor stays on the mark. If the cat is on top of them, the cat steps aside.
  function asideFrom(who, other, room) {
    const half = drawnHalf(CAT, who.unit), reach = frameReach(CAT, who.unit);
    if (bodyGap(who.x, half, other.x, other.half || 16) > 0 && onScreen(room, who, reach) && !covered(room, who, half, CAT.tall)) return null;
    return pickSpot(room, half, CAT.tall, [other], (p) => Math.abs(p.x - who.x) * 0.25 + Math.abs(p.y - who.y) * 0.1, () => 0, null, reach);
  }

  function film(v) {
    const spot = v.room.film;
    v.a.alpha = 1;
    setPhase(v, "film");
    if (spot) {
      const at = { x: clamp(spot.x, v.room.lane.x0, v.room.lane.x1), y: clamp(spot.y, v.room.lane.y0, v.room.lane.y1) };
      if (v.still || ground(v.a, at) <= 3) {
        rest(v.a);
        v.a.x = at.x; v.a.y = at.y;
        v.a.clip = "Special";
        return;
      }
      rest(v.a);
      if (walkTo(v, at, true)) return;
    }
    rest(v.a);
    v.a.clip = "Special";
  }
  function post(v) { rest(v.a); setPhase(v, "post"); }
  function leave(v) {
    rest(v.a);
    setPhase(v, "leave");
    if (!v.still) walkTo(v, v.room.door, true);
  }

  const album = () => {
    const list = root.LIUULevels && root.LIUULevels.LEVELS;
    const ids = list && list.length ? list.map((level) => level.id) : Object.keys(CAST).map(Number).sort((a, b) => a - b);
    return ids.filter((id) => CAST[id]).map((id) => ({ id, handle: CAST[id].handle, sheet: CAST[id].id }));
  };

  const core = {
    CELL, CAT, CAST, LIGHT, ACTS, SHADE, frameAt, sampleAct, actMs, deadAct, planWalk, walkAt, fitEnd, route, beatLen, pixelScale,
    fitScale, flip, relight, shadow, readRoom, pickSpot, cost, makeActor, startAct, startWalk, advance, catTurn, covered, catHome, makeVisit, stepVisit, stepClear, film, post, leave, tappable, frameReach, onScreen, shareFloor, asideFrom,
  };
  if (typeof document === "undefined") return { core, CAST: album() };

  // ---------------------------------------------------------------- everything below runs in the page

  // Only paces the picture (progress bar and likes). The engine ends the video.
  const FILM_MS = 3000;
  const G = () => root.LIUU;
  const rand = () => Math.random();
  let room = null, level = 0;
  let visit = null, expected = false;
  let ticks = 0, clock = 0, restMs = 1800, wasReady = false, readyAt = 0, tapsWhileResting = 0;
  let bits = [];
  let bug = null;
  let flash = 0;
  const tricks = { dead: null };

  // Sheets load after the room is on screen, and only for who is needed on this level.
  const sheets = new Map();
  function sheet(who, clip) {
    const url = who.dir + clip + ".png";
    let s = sheets.get(url);
    if (s && (s.ok || s.busy || clock < s.retry)) return s;
    s = { ok: false, busy: true, retry: 0, lit: {} };
    sheets.set(url, s);
    const img = new Image();
    img.onload = () => { s.img = img; s.frames = Math.round(img.naturalWidth / CELL); s.ok = true; s.busy = false; };
    img.onerror = () => { s.busy = false; s.retry = clock + 10; };
    img.src = url;
    return s;
  }
  const wanted = (who) => Object.keys(who.clips).filter((c) => who.clips[c].on !== false);
  function loaded(who) { return wanted(who).map((c) => sheet(who, c)).every((s) => s.ok); }

  function canvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    return c;
  }
  // Graded copies for one level and facing, made on first use.
  function graded(who, clip, face) {
    const s = sheet(who, clip);
    if (!s.ok) return null;
    if (s.level !== level) { s.lit = {}; s.level = level; }
    if (s.lit[face]) return s.lit[face];
    const w = s.img.naturalWidth, h = s.img.naturalHeight, out = {};
    const raw = canvas(w, h), rc = raw.getContext("2d", { willReadFrequently: true });
    rc.drawImage(s.img, 0, 0);
    let px = rc.getImageData(0, 0, w, h).data;
    if (face < 0) px = flip(px, w, h);
    const lit = relight(px, w, h, LIGHT[level]);
    for (const k of ["base", "glow"]) {
      out[k] = canvas(w, h);
      out[k].getContext("2d").putImageData(new ImageData(lit[k], w, h), 0, 0);
    }
    out.shade = canvas(SHADE.w * s.frames, SHADE.h);
    const sc = out.shade.getContext("2d"), tint = LIGHT[level].shade.split(",").map(Number);
    for (let f = 0; f < s.frames; f++) {
      const id = sc.createImageData(SHADE.w, SHADE.h);
      shadow(px, w, f).forEach((v, i) => { id.data.set(tint, i * 4); id.data[i * 4 + 3] = v * 255; });
      sc.putImageData(id, f * SHADE.w, 0);
    }
    return (s.lit[face] = out);
  }

  // Device-pixel frame of reference: `k` device pixels per room unit, `d` per CSS pixel.
  function space(ctx) {
    const m = ctx.getTransform();
    return { k: m.a, x: m.e, y: m.f, d: m.a / (view.k || 1) };
  }
  function place(a, sp) {
    const s = fitScale(a.who, sp.k);
    a.unit = s / sp.k;
    return { s, x: Math.round(sp.x + a.x * sp.k + a.shift * s), y: Math.round(sp.y + a.y * sp.k) };
  }

  function drawFigure(ctx, a, glow) {
    const art = graded(a.who, a.clip, a.face) || graded(a.who, "Idle", a.face);
    if (!art) return;
    const sp = space(ctx), p = place(a, sp);
    const f = Math.min(a.frame, art.base.width / CELL - 1);
    const left = p.x - (a.face > 0 ? a.who.ax : CELL - a.who.ax) * p.s;
    const up = Math.round(a.lift * p.s);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = a.alpha * (1 - Math.min(0.55, a.lift * 0.07));
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(art.shade, f * SHADE.w, 0, SHADE.w, SHADE.h, left - SHADE.x * p.s, p.y - SHADE.y * p.s, SHADE.w * p.s, SHADE.h * p.s);
    ctx.globalAlpha = a.alpha;
    ctx.imageSmoothingEnabled = false;
    const x = Math.round(left), y = p.y - CELL * p.s - up;
    ctx.drawImage(art.base, f * CELL, 0, CELL, CELL, x, y, CELL * p.s, CELL * p.s);
    if (glow > 0.01) {
      ctx.globalAlpha = a.alpha * Math.min(1, glow);
      ctx.drawImage(art.glow, f * CELL, 0, CELL, CELL, x, y, CELL * p.s, CELL * p.s);
    }
    ctx.restore();
  }

  // ---- painted extras, cached at the exact size they are shown

  const cache = new Map();
  function painted(key, w, h, scale, paint) {
    const id = key + "@" + scale.toFixed(3);
    let c = cache.get(id);
    if (!c) {
      if (cache.size > 60) cache.clear();
      c = canvas(Math.ceil(w * scale), Math.ceil(h * scale));
      const g = c.getContext("2d");
      g.scale(scale, scale);
      paint(g);
      cache.set(id, c);
    }
    return c;
  }
  // Draws a cached painting centred on a device-pixel point.
  function stamp(ctx, c, x, y, size, alpha, turn) {
    if (alpha <= 0 || size <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.setTransform(size, 0, 0, size, Math.round(x), Math.round(y));
    if (turn) ctx.rotate(turn);
    ctx.drawImage(c, -Math.round(c.width / 2), -Math.round(c.height / 2));
    ctx.restore();
  }
  function box(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
  function grad(g, y0, y1, ...stops) {
    const l = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach((c, i) => l.addColorStop(i / (stops.length - 1), c));
    return l;
  }

  function heartPath(g, x, y, s) {
    g.beginPath();
    g.moveTo(x, y + s * 0.9);
    g.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.15, x, y - s * 0.35);
    g.bezierCurveTo(x + s * 0.8, y - s * 1.15, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
  }
  const HEARTS = [["#ff9cc0", "#ff4f8b", "#b81f5c"], ["#ffc48a", "#ff7a52", "#b83a24"], ["#e2a8ff", "#a95cf0", "#6426a8"]];
  const heart = (i, d) => painted("heart" + i, 26, 26, d, (g) => {
    const [a, b, c] = HEARTS[i];
    g.shadowColor = "rgba(70,10,50,.35)"; g.shadowBlur = 3 * d; g.shadowOffsetY = 1.5 * d;
    heartPath(g, 13, 13, 9); g.fillStyle = c; g.fill();
    g.shadowColor = "transparent";
    heartPath(g, 13, 12.6, 7.6); g.fillStyle = grad(g, 5, 21, a, b); g.fill();
    g.fillStyle = "rgba(255,255,255,.75)";
    g.beginPath(); g.ellipse(9.4, 9.6, 2.4, 1.5, -0.7, 0, 7); g.fill();
  });
  const spark = (d) => painted("spark", 26, 26, d, (g) => {
    const l = g.createRadialGradient(13, 13, 0, 13, 13, 12);
    l.addColorStop(0, "rgba(255,236,170,.9)"); l.addColorStop(1, "rgba(255,210,110,0)");
    g.fillStyle = l; g.fillRect(0, 0, 26, 26);
    g.fillStyle = "#fffdf2";
    g.beginPath(); g.moveTo(13, 1);
    g.quadraticCurveTo(13.8, 12.2, 25, 13); g.quadraticCurveTo(13.8, 13.8, 13, 25);
    g.quadraticCurveTo(12.2, 13.8, 1, 13); g.quadraticCurveTo(12.2, 12.2, 13, 1); g.fill();
  });
  const puff = (d) => painted("puff" + level, 20, 20, d, (g) => {
    const l = g.createRadialGradient(9, 8, 1, 10, 10, 9);
    l.addColorStop(0, "rgba(255,250,240,.9)"); l.addColorStop(0.6, "rgba(" + LIGHT[level].glow + ",.45)"); l.addColorStop(1, "rgba(" + LIGHT[level].glow + ",0)");
    g.fillStyle = l; g.fillRect(0, 0, 20, 20);
  });

  // The "tap me" sign: a glossy bubble whose tip points at the character. The tip is at (32, 60).
  function bubble(kind, d) {
    const [hi, mid, low, edge] = kind === "cat" ? ["#fff0a8", "#ffc13d", "#f58a1f", "#9a4310"] : ["#ffc2de", "#ff5f9e", "#d62a78", "#7d1250"];
    return painted("sign-" + kind, 64, 66, d, (g) => {
      const shape = (o) => {
        box(g, 8 + o, 6 + o, 48 - 2 * o, 42 - 2 * o, 14 - o);
        g.moveTo(24 + o, 46 - o); g.lineTo(32, 59 - 1.6 * o); g.lineTo(40 - o, 46 - o); g.closePath();
      };
      g.shadowColor = "rgba(60,14,40,.42)"; g.shadowBlur = 5 * d; g.shadowOffsetY = 3 * d;
      shape(0); g.fillStyle = edge; g.fill();
      g.shadowColor = "transparent";
      shape(2); g.fillStyle = grad(g, 8, 56, hi, mid, low); g.fill();
      box(g, 13, 9.5, 38, 15, 9); g.fillStyle = "rgba(255,255,255,.38)"; g.fill();
      g.fillStyle = "#fffdf8"; g.strokeStyle = edge; g.lineWidth = 1.8; g.lineJoin = "round";
      if (kind === "cat") {
        box(g, 17, 19, 30, 20, 5); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(24, 19); g.lineTo(26.5, 14.5); g.lineTo(37.5, 14.5); g.lineTo(40, 19); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = grad(g, 22, 36, "#7a5ad8", "#2c1b66"); g.beginPath(); g.arc(32, 29, 6.8, 0, 7); g.fill(); g.stroke();
        g.fillStyle = "#c9f2ff"; g.beginPath(); g.arc(29.8, 26.6, 2.2, 0, 7); g.fill();
        g.fillStyle = "#ff5a5a"; g.beginPath(); g.arc(42.8, 23, 1.6, 0, 7); g.fill();
      } else {
        box(g, 23, 12.5, 18, 29, 4.5); g.fill(); g.stroke();
        box(g, 25.4, 15.4, 13.2, 21.2, 2); g.fillStyle = grad(g, 15, 37, "#7a5ad8", "#ff6aa8"); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); g.moveTo(29.4, 21.4); g.lineTo(36.2, 26); g.lineTo(29.4, 30.6); g.closePath(); g.fill();
      }
    });
  }
  function drawSign(ctx, kind, x, y, since, ring) {
    const sp = space(ctx), still = G().still;
    const size = still ? 1 : pop(since / 0.45);
    const bob = still ? 0 : Math.sin(clock * 3.6) * 2.4;
    const cy = y + (bob - 33) * sp.d;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const pulse = still ? 0.5 : 0.5 + 0.5 * Math.sin(clock * 3.6);
    const l = ctx.createRadialGradient(x, cy, 0, x, cy, 44 * sp.d);
    l.addColorStop(0, "rgba(255,244,190," + (0.42 + 0.22 * pulse) * Math.min(1, size) + ")"); l.addColorStop(1, "rgba(255,230,150,0)");
    ctx.fillStyle = l; ctx.fillRect(x - 44 * sp.d, cy - 44 * sp.d, 88 * sp.d, 88 * sp.d);
    ctx.restore();
    stamp(ctx, bubble(kind, sp.d), x, cy, size, 1);
    if (ring != null) {
      ctx.save();
      ctx.setTransform(sp.d * size, 0, 0, sp.d * size, x, cy);
      ctx.lineCap = "round"; ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(90,10,60,.35)"; ctx.beginPath(); ctx.moveTo(-16, 12.5); ctx.lineTo(16, 12.5); ctx.stroke();
      ctx.strokeStyle = "#fff3c0"; ctx.beginPath(); ctx.moveTo(-16, 12.5); ctx.lineTo(-16 + 32 * ring, 12.5); ctx.stroke();
      ctx.restore();
    }
    if (!still) {
      const tw = (clock * 0.8) % 1;
      stamp(ctx, spark(sp.d), x + 23 * sp.d, cy - 22 * sp.d, Math.sin(tw * Math.PI) * 0.62, 1, tw);
    }
  }

  // ---- short-lived bits: hearts, sparkles, dust

  function add(kind, x, y, o) { if (bits.length < 70) bits.push(Object.assign({ kind, x, y, vx: 0, vy: 0, g: 0, t: 0, life: 1, size: 1, i: 0, sway: 0, turn: 0 }, o)); }
  function burst(kind, x, y, n, o) {
    if (G().still) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand() * 0.5, v = (o.speed || 60) * (0.6 + rand() * 0.7);
      add(kind, x, y, Object.assign({ vx: Math.cos(a) * v, vy: Math.sin(a) * v * (o.flat || 1), life: 0.5 + rand() * 0.5, size: 0.4 + rand() * 0.7, i: i % 3, turn: rand() * 2 }, o));
    }
  }
  function stepBits(dt) {
    for (const b of bits) { b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (!b.g && !b.sway) { b.vx *= 1 - 2.4 * dt; b.vy *= 1 - 2.4 * dt; } }
    bits = bits.filter((b) => b.t < b.life);
  }
  function drawBits(ctx) {
    const sp = space(ctx);
    for (const b of bits) {
      const p = b.t / b.life;
      const x = sp.x + (b.x + (b.sway ? Math.sin(b.t * 4 + b.turn * 3) * b.sway * p : 0)) * sp.k, y = sp.y + b.y * sp.k;
      const art = b.kind === "heart" ? heart(b.i, sp.d) : b.kind === "puff" ? puff(sp.d) : spark(sp.d);
      const size = b.kind === "puff" ? b.size * (0.6 + p) : b.size * pop(b.t / 0.18) * (b.kind === "spark" ? 1 - p * p : 1);
      stamp(ctx, art, x, y, size, p < 0.65 ? 1 : (1 - p) / 0.35, b.kind === "spark" ? b.turn : Math.sin(b.t * 3 + b.turn) * 0.2);
    }
  }

  // ---- the butterfly the cat pounces at

  function drawBug(ctx) {
    if (!bug) return;
    const sp = space(ctx), d = sp.d;
    const x = sp.x + bug.x * sp.k, y = sp.y + bug.y * sp.k, open = 0.25 + 0.75 * Math.abs(Math.sin(bug.t * 17));
    ctx.save();
    ctx.setTransform(d, 0, 0, d, x, y);
    ctx.globalAlpha = Math.min(1, bug.t * 4, (bug.life - bug.t) * 3);
    ctx.rotate(Math.sin(bug.t * 3) * 0.25);
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s * open, 1);
      ctx.fillStyle = "#a3305f"; ctx.beginPath(); ctx.ellipse(5, -3.4, 5.6, 4.8, -0.6, 0, 7); ctx.ellipse(4, 3.4, 4, 3.6, 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = "#ff8fb4"; ctx.beginPath(); ctx.ellipse(5, -3.8, 4.2, 3.4, -0.6, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffd36a"; ctx.beginPath(); ctx.ellipse(4, 3.1, 2.8, 2.3, 0.5, 0, 7); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#4a1c38"; ctx.beginPath(); ctx.ellipse(0, 0, 1.2, 4.6, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  function stepBug(dt) {
    if (!bug) return;
    bug.t += dt;
    if (bug.gone) { bug.x += bug.dir * 90 * dt; bug.y -= 95 * dt; }
    else { bug.x = bug.x0 + Math.sin(bug.t * 2.6) * 5; bug.y = bug.y0 + Math.sin(bug.t * 5) * 4; }
    if (bug.t > bug.life) bug = null;
  }

  // ---- the ad shoot

  function drawFlash(ctx) {
    if (flash <= 0 || !cat || G().still) return;
    const sp = space(ctx), x = sp.x + cat.x * sp.k, y = sp.y + (cat.y - 24) * sp.k, r = 190 * sp.k;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const l = ctx.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, "rgba(255,255,255," + 0.95 * flash + ")"); l.addColorStop(0.35, "rgba(255,250,232," + 0.55 * flash + ")"); l.addColorStop(1, "rgba(255,244,214,0)");
    ctx.fillStyle = l; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }
  // Camera brackets that snap in around the cat while it poses.
  function drawFinder(ctx) {
    if (!cat || cat.mode !== "ad") return;
    const sp = space(ctx), p = place(cat, sp), total = actMs(ACTS.ad);
    const inn = G().still ? 1 : easeOut(cat.t / 220), out = clamp((total - cat.t) / 200, 0, 1);
    const w = (19 + 9 * (1 - inn)) * p.s, h = (15 + 8 * (1 - inn)) * p.s, cx = p.x + cat.face * p.s, cy = p.y - 11 * p.s, arm = 6 * p.s;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = inn * out;
    ctx.lineCap = ctx.lineJoin = "round";
    for (const [color, wide] of [["rgba(60,16,44,.55)", 5.5], ["#fffaf0", 3]]) {
      ctx.strokeStyle = color; ctx.lineWidth = wide * sp.d;
      ctx.beginPath();
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        ctx.moveTo(cx + sx * w, cy + sy * h - sy * arm); ctx.lineTo(cx + sx * w, cy + sy * h); ctx.lineTo(cx + sx * w - sx * arm, cy + sy * h);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- the influencer's video

  const FONT = () => (root.getComputedStyle ? root.getComputedStyle(document.body).fontFamily : "sans-serif");
  let font = "sans-serif";
  // Inner screen in sprite pixels, so the phone always fits the person in it.
  const PHONE = { w: 36, h: 52, floor: 8, rim: 2.4 };

  function phoneBox(sp) {
    const p = place(visit.a, sp), w = PHONE.w * p.s, h = PHONE.h * p.s, m = (PHONE.rim + 1) * p.s;
    const lo = sp.x + m, hi = sp.x + room.W * sp.k - m - w;
    return { s: p.s, x: Math.round(clamp(p.x - w / 2 + visit.a.face * p.s, lo, Math.max(lo, hi))), y: Math.round(p.y + PHONE.floor * p.s - h), w, h, cx: p.x, floor: p.y };
  }
  const phoneArt = (s) => painted("phone", PHONE.w + 10, PHONE.h + 10, s, (g) => {
    const r = PHONE.rim, x = 5, y = 5, w = PHONE.w, h = PHONE.h;
    const ringPath = (o, ro) => { g.beginPath(); g.roundRect(x - o, y - o, w + 2 * o, h + 2 * o, ro); g.roundRect(x, y, w, h, 3.4); };
    g.shadowColor = "rgba(40,6,40,.55)"; g.shadowBlur = 2.6 * s; g.shadowOffsetY = 1.2 * s;
    ringPath(r, 6); g.fillStyle = "#24102e"; g.fill("evenodd");
    g.shadowColor = "transparent";
    ringPath(r - 0.35, 5.6); g.fillStyle = grad(g, 2, y + h + 3, "#8d6aa6", "#4a2a5e", "#331a44"); g.fill("evenodd");
    ringPath(r - 0.9, 5); g.fillStyle = "#1c0b26"; g.fill("evenodd");
    g.strokeStyle = "rgba(255,226,255,.75)"; g.lineWidth = 0.35; g.lineCap = "round";
    g.beginPath(); g.moveTo(x - r + 0.7, y + h * 0.5); g.lineTo(x - r + 0.7, y + 2); g.arc(x + 3.3, y + 2.6 - r + 1.4, 4.4, Math.PI, Math.PI * 1.5); g.lineTo(x + w * 0.6, y - r + 0.7); g.stroke();
    g.fillStyle = "#0e0514"; g.beginPath(); g.roundRect(x + w / 2 - 4, y - 0.4, 8, 2, 1); g.fill();
    g.save(); g.beginPath(); g.roundRect(x, y, w, h, 3.4); g.clip();
    g.fillStyle = grad(g, y, y + 14, "rgba(30,6,40,.5)", "rgba(30,6,40,0)"); g.fillRect(x, y, w, 14);
    g.fillStyle = grad(g, y + h - 12, y + h, "rgba(30,6,40,0)", "rgba(30,6,40,.6)"); g.fillRect(x, y + h - 12, w, 12);
    g.fillStyle = "rgba(255,255,255,.1)";
    g.beginPath(); g.moveTo(x + w * 0.62, y); g.lineTo(x + w * 0.86, y); g.lineTo(x + w * 0.3, y + h); g.lineTo(x + w * 0.06, y + h); g.fill();
    g.restore();
  });
  // Ring light on a tripod, lighting the influencer from the open side.
  const ringArt = (s) => painted("ring", 22, 44, s, (g) => {
    g.lineCap = "round";
    for (const [c, w] of [["#2a1434", 1.5], ["#7d5a94", 0.7]]) {
      g.strokeStyle = c; g.lineWidth = w; g.beginPath();
      g.moveTo(11, 18); g.lineTo(11, 36); g.moveTo(11, 34); g.lineTo(4.5, 42); g.moveTo(11, 34); g.lineTo(17.5, 42); g.moveTo(11, 34); g.lineTo(11, 41); g.stroke();
    }
    g.strokeStyle = "#2a1434"; g.lineWidth = 4.2; g.beginPath(); g.arc(11, 10.5, 7, 0, 7); g.stroke();
    g.shadowColor = "#ffe9a8"; g.shadowBlur = 3 * s;
    g.strokeStyle = "#fff8dc"; g.lineWidth = 2.6; g.beginPath(); g.arc(11, 10.5, 7, 0, 7); g.stroke();
    g.shadowColor = "transparent";
    g.fillStyle = "#2a1434"; g.beginPath(); g.roundRect(9, 6.6, 4, 7.6, 0.9); g.fill();
    g.fillStyle = "#9fe6ff"; g.beginPath(); g.roundRect(9.6, 7.3, 2.8, 6, 0.4); g.fill();
  });

  const lightLevel = () => (visit && visit.phase === "film" && visit.a.clip === "Special" ? (G().still ? 1 : easeOut(visit.clock / 260)) : visit && visit.phase === "post" ? 1 - clamp(visit.clock / 500, 0, 1) : 0);

  function lampAt(b, sp) {
    const side = b.x + b.w / 2 - sp.x > (room.W * sp.k) / 2 ? -1 : 1;
    return { side, x: b.x + b.w / 2 + side * (PHONE.w / 2 + 14) * b.s };
  }
  function drawBeam(ctx) {
    const on = lightLevel();
    if (!on) return;
    const sp = space(ctx), b = phoneBox(sp), { side, x } = lampAt(b, sp);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = on;
    // Warm pool on the floor and the beam towards the person.
    ctx.save();
    ctx.translate(b.cx, b.floor); ctx.scale(1, 0.32);
    const l = ctx.createRadialGradient(0, 0, 0, 0, 0, 30 * b.s);
    l.addColorStop(0, "rgba(255,240,190,.75)"); l.addColorStop(1, "rgba(255,226,150,0)");
    ctx.fillStyle = l; ctx.fillRect(-30 * b.s, -30 * b.s, 60 * b.s, 60 * b.s);
    ctx.restore();
    const ly = b.floor - 32 * b.s;
    const beam = ctx.createLinearGradient(x, 0, b.cx - side * 8 * b.s, 0);
    beam.addColorStop(0, "rgba(255,244,200,.5)"); beam.addColorStop(1, "rgba(255,240,190,0)");
    ctx.fillStyle = beam; ctx.beginPath();
    ctx.moveTo(x, ly - 6 * b.s); ctx.lineTo(b.cx - side * 8 * b.s, b.floor - 42 * b.s); ctx.lineTo(b.cx - side * 8 * b.s, b.floor + 2 * b.s); ctx.lineTo(x, ly + 6 * b.s); ctx.fill();
    ctx.restore();
  }
  // Drawn over the dimmed room, so the lamp is the brightest thing in it.
  function drawLamp(ctx, b, x) {
    const on = lightLevel();
    if (!on) return;
    const s = b.s, c = ringArt(s), top = Math.round(b.floor - c.height + 1.5 * s + (1 - on) * 10 * s), y = top + 10.5 * s;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = on;
    ctx.drawImage(c, Math.round(x - c.width / 2), top);
    ctx.globalCompositeOperation = "lighter";
    const l = ctx.createRadialGradient(x, y, 0, x, y, 24 * s);
    l.addColorStop(0, "rgba(255,226,150,.5)"); l.addColorStop(0.35, "rgba(255,214,130,.26)"); l.addColorStop(1, "rgba(255,200,110,0)");
    ctx.fillStyle = l; ctx.fillRect(x - 24 * s, y - 24 * s, 48 * s, 48 * s);
    ctx.restore();
  }

  function short(n) { return n >= 1000 ? (n / 1000).toFixed(1) + "K" : String(Math.floor(n)); }

  function drawPhone(ctx) {
    if (!visit || !((visit.phase === "film" && visit.a.clip === "Special") || visit.phase === "post")) return;
    const still = G().still, sp = space(ctx), b = phoneBox(sp), s = b.s;
    const film01 = visit.phase === "film" ? Math.min(1, visit.clock / FILM_MS) : 1;
    const inn = visit.phase === "film" && !still ? pop(visit.clock / 300) : 1;
    // Posting: the phone shrinks and flies up out of the room.
    const out = visit.phase === "post" ? easeOut((visit.clock - 380) / 560) : 0;
    const size = Math.max(0.01, inn * (1 - out * 0.85)), alpha = 1 - out;
    const mx = b.x + b.w / 2, my = b.y + b.h / 2 - (still ? 0 : out * 150 * sp.k);
    const tilt = still ? 0 : Math.sin(visit.clock / 420) * 0.012 + out * 0.5;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Dim the room outside the phone so the shoot is the only thing to look at.
    ctx.globalAlpha = alpha * Math.min(1, inn);
    ctx.fillStyle = "rgba(38,8,48,.42)";
    ctx.beginPath();
    ctx.rect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.translate(mx, my); ctx.rotate(tilt); ctx.scale(size, size); ctx.translate(-b.w / 2, -b.h / 2);
    ctx.roundRect(0, 0, b.w, b.h, 3.4 * s);
    ctx.fill("evenodd");
    drawLamp(ctx, b, lampAt(b, sp).x);
    ctx.globalAlpha = alpha;
    ctx.drawImage(phoneArt(s), -5 * s, -5 * s);

    ctx.scale(s, s);
    ctx.textBaseline = "middle";
    const text = (str, x, y, px, align, color) => {
      ctx.font = "800 " + px + "px " + font; ctx.textAlign = align;
      ctx.lineJoin = "round"; ctx.lineWidth = px * 0.24; ctx.strokeStyle = "rgba(40,8,44,.6)";
      ctx.strokeText(str, x, y); ctx.fillStyle = color || "#fff"; ctx.fillText(str, x, y);
    };
    if (visit.phase === "film") {
      const blink = still || visit.clock % 900 < 560;
      ctx.fillStyle = "#e5203f"; ctx.beginPath(); ctx.roundRect(2, 3.2, 13.4, 5.2, 2.6); ctx.fill();
      ctx.fillStyle = blink ? "#fff" : "rgba(255,255,255,.3)"; ctx.beginPath(); ctx.arc(4.9, 5.8, 1.35, 0, 7); ctx.fill();
      text("REC", 7.2, 6, 3.5, "left");
      text("0:0" + Math.min(9, Math.floor((film01 * 15) / 2)), PHONE.w - 2.4, 6, 3.5, "right");
    } else {
      const k = still ? 1 : pop(visit.clock / 260);
      ctx.save(); ctx.translate(PHONE.w / 2, 8.6); ctx.scale(k, k);
      ctx.fillStyle = "#1f9d6b"; ctx.beginPath(); ctx.roundRect(-14, -3.8, 28, 7.6, 3.8); ctx.fill();
      text("Posted!", 0, 0.2, 5, "center"); ctx.restore();
    }
    const beat = still ? 1 : 1 + 0.16 * Math.max(0, Math.sin(visit.clock / 110));
    ctx.save(); ctx.translate(PHONE.w - 4.6, PHONE.h - 17); ctx.scale(beat, beat);
    heartPath(ctx, 0, 0, 2.7); ctx.fillStyle = "#8e1248"; ctx.fill(); heartPath(ctx, 0, -0.1, 2.2); ctx.fillStyle = "#ff5a94"; ctx.fill();
    ctx.restore();
    text(short(visit.likes), PHONE.w - 4.6, PHONE.h - 11.8, 3, "center");
    text(visit.handle, 2.6, PHONE.h - 5, 3, "left");
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.roundRect(2.4, PHONE.h - 2.3, PHONE.w - 4.8, 0.9, 0.45); ctx.fill();
    ctx.fillStyle = "#ff5a94"; ctx.beginPath(); ctx.roundRect(2.4, PHONE.h - 2.3, Math.max(0.9, (PHONE.w - 4.8) * film01), 0.9, 0.45); ctx.fill();
    ctx.restore();
  }

  // ---------------------------------------------------------------- the engine's hooks

  const hits = {};
  // The cat's tap box follows its drawn height. The influencer's is exactly twice that, at every size.
  function catHitH() {
    const unit = cat ? cat.unit : CAT.tall / CAT.art;
    return Math.max(56, Math.round(CAT.art * unit * view.k + 40));
  }
  function hit(name, on, a, h, pad) {
    const el = hits[name] || (hits[name] = document.getElementById(name));
    if (!el) return;
    if (el.hidden === on) el.hidden = !on;
    if (!on || !a) return;
    const extra = pad || 0;
    const w = Math.max(64 + extra, Math.round(26 * a.unit * view.k) + extra);
    // Keep the influencer box twice the cat's height; padding goes on the width.
    const boxH = h;
    const x = clamp(view.ox + a.x * view.k - w / 2, 0, Math.max(0, view.w - w));
    const y = view.oy + a.y * view.k + 8 - boxH;
    const css = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
    el.style.pointerEvents = "auto";
    if (el.dataset.at === css + w + boxH) return;
    el.dataset.at = css + w + boxH;
    Object.assign(el.style, { left: "0", top: "0", width: w + "px", height: boxH + "px", transform: css, pointerEvents: "auto" });
  }

  const ready = () => G().L.catReadyNow(G().state);

  function tapCat() {
    if (!cat || cat.mode === "ad") return;
    if (G().act.catAd()) { tapsWhileResting = 0; return; }
    tapsWhileResting++;
    G().fx.toast("The cat is resting · " + G().L.fmtWait(G().state.catCdLeft));
    if (tricks.dead && tapsWhileResting % 3 === 0) startAct(cat, "dead", tricks.dead);
    else if (cat.mode !== "hurt" && cat.mode !== "dead") { startAct(cat, "hurt"); G().sfx("deny"); }
  }
  function shootAd(e) {
    if (!cat) return;
    startAct(cat, "ad");
    bug = null;
    cat.reward = e.reward;
    cat.shot = 0;
  }
  function tapVisitor() {
    // The film mark is the clear spot. Start that walk on the tap, even if the sprite is still under a counter tag.
    if (canTap()) G().act.film();
  }
  // Tappable for the whole visit walk, as soon as any of the sprite is on screen.
  const canTap = () => {
    if (!tappable(visit) || !visit.a || !room) return false;
    const reach = frameReach(visit.a.who, visit.a.unit);
    return visit.a.x + reach >= (room.edge0 ?? 0) && visit.a.x - reach <= (room.edge1 ?? room.W);
  };

  function onVisit({ phase }) {
    if (phase === "enter") { visit = null; expected = true; return; }
    expected = false;
    if (!visit) return;
    if (phase === "film") { film(visit); visit.likes = 0; }
    else if (phase === "posted") {
      post(visit);
      burst("heart", visit.a.x, visit.a.y - 60, 12, { speed: 110 });
    } else if (phase === "leave") leave(visit);
  }
  function reset() {
    cat = makeActor(CAT, catHome(room, rand));
    cat.unit = unitOf(CAT);
    visit = null; expected = false; bits = []; bug = null; flash = 0; restMs = 1800; ticks = 0; wasReady = false;
  }

  function init() {
    G().on("cat-ad", shootAd);
    G().on("visit", onVisit);
    G().on("level", reset);
    document.getElementById("catHit").addEventListener("click", tapCat);
    document.getElementById("infHit").addEventListener("click", tapVisitor);
  }

  function layout(v) {
    const first = v.n !== level || !cat;
    const old = room;
    view = v;
    level = v.n;
    font = FONT();
    const art = root.LIUUArt && root.LIUUArt.rooms && root.LIUUArt.rooms[level];
    let props = [];
    try { props = art && art.props ? art.props(v) : []; } catch { props = []; }
    room = readRoom(v, props);
    cache.clear();
    if (cat) cat.unit = unitOf(CAT);
    if (visit) visit.a.unit = unitOf(visit.a.who);
    if (first) reset();
    else if (old) {
      // A resize keeps everyone at the same place in the room.
      const move = (a) => {
        const { lane: p } = old, { lane: q } = room;
        a.x = clamp(mix(q.x0, q.x1, (a.x - p.x0) / (p.x1 - p.x0 || 1)), q.x0, q.x1);
        a.y = clamp(mix(q.y0, q.y1, (a.y - p.y0) / (p.y1 - p.y0 || 1)), q.y0, q.y1);
      };
      move(cat);
      if (cat.walk) rest(cat);
      if (cat.mode === "idle") Object.assign(cat, catHome(room, rand));
      if (visit) {
        move(visit.a);
        visit.half = drawnHalf(visit.a.who, visit.a.unit);
        visit.room = room;
        if (visit.a.walk && visit.phase === "leave") walkTo(visit, room.door, true);
        else if (visit.phase === "film") film(visit);
        else if (visit.a.walk) { rest(visit.a); setPhase(visit, "look2"); }
        else if (visit.phase === "wait") Object.assign(visit.a, spotFor(visit, cat ? { x: cat.x, half: drawnHalf(CAT, cat.unit) } : null));
      }
    }
  }

  function updateCat(dt) {
    const still = G().still;
    const before = cat.t;
    const was = cat.mode;
    const done = advance(cat, dt, still);
    cat.alpha = Math.min(1, cat.alpha + dt * 4);
    if (was === "pounce" && bug && !bug.gone && before < 1150 && cat.t >= 1150) { bug.gone = true; bug.life = bug.t + 1.3; burst("spark", bug.x, bug.y, 4, { speed: 40 }); }
    if (was === "pounce" && before < 1250 && cat.t >= 1250) burst("puff", cat.x + 20 * cat.unit * cat.face, cat.y, 6, { speed: 42, flat: 0.3, size: 0.8 });
    if (was === "ad" || done === "ad") {
      const at = [...ACTS.ad.flash, 860];
      while (cat.shot < at.length && (cat.t >= at[cat.shot] || done)) {
        const n = cat.shot++;
        if (n < 2) { flash = 1; if (n) G().sfx("shutter"); burst("spark", cat.x + cat.face * 6, cat.y - 24, 9, { speed: 120 }); }
        else {
          burst("heart", cat.x, cat.y - 34, 5, { speed: 46, sway: 6, life: 1.3, vy: -46 });
          // The interface already floats the reward for the cat-ad event.
        }
      }
    }
    if (done === "pounce") restMs = 900 + rand() * 900;
    else if (done) restMs = 1700 + rand() * 3200;
    if (cat.mode === "idle" && !still) {
      if (visit && !["film", "post", "leave"].includes(visit.phase) && Math.abs(cat.x - visit.a.x) < drawnHalf(CAT, cat.unit) + visit.half) restMs = 0;
      restMs -= dt * 1000;
      if (restMs <= 0 && !(visit && visit.phase === "film")) {
        const others = visit ? [{ x: visit.a.x, half: visit.half * 1.5 }, { x: goalX(visit.a), half: visit.half * 1.5 }] : [];
        catTurn(cat, room, others, rand, tricks);
        restMs = 1200;
        if (cat.mode === "pounce") {
          const x0 = cat.x + cat.face * 31 * cat.unit;
          bug = { x0, y0: cat.y - 24, x: x0, y: cat.y - 24, t: 0, life: 9, dir: cat.face };
        }
      }
    }
    const now = ready();
    if (now && !wasReady) { readyAt = clock; tapsWhileResting = 0; }
    wasReady = now;
  }

  function updateVisit(dt) {
    if (!visit && expected && loaded(CAST[level])) {
      visit = makeVisit(level, room, rand, G().still);
      visit.likes = 0;
      expected = false;
    }
    if (!visit) return;
    const mate = cat ? { x: cat.x, half: drawnHalf(CAT, cat.unit) } : null;
    const what = stepVisit(visit, dt, mate);
    if (visit.phase === "wait" && cat && !visit.a.walk && cat.mode === "idle") {
      const pair = shareFloor(visit, cat);
      if (pair) {
        if (visit.still) {
          Object.assign(cat, pair.cat);
          rest(cat);
          Object.assign(visit.a, pair.guest);
          rest(visit.a);
          visit.a.face = visit.a.x > (room.lane.x0 + room.lane.x1) / 2 ? -1 : 1;
        } else if (ground(cat, pair.cat) <= 6 && ground(visit.a, pair.guest) <= 6) {
          Object.assign(cat, pair.cat);
          rest(cat);
          Object.assign(visit.a, pair.guest);
          rest(visit.a);
        } else {
          if (ground(cat, pair.cat) > 6) {
            const path = route({ x: cat.x, y: cat.y }, pair.cat, blocksFor(room, drawnHalf(CAT, cat.unit) * 0.6), room.lane);
            if (path) startWalk(cat, path);
          }
          if (ground(visit.a, pair.guest) > 6) walkTo(visit, pair.guest, true);
        }
      }
    }
    if (visit.phase === "film" && cat && cat.mode === "idle" && !visit.a.walk) {
      const to = asideFrom(cat, { x: visit.a.x, half: visit.half }, room);
      if (to) {
        if (visit.still || ground(cat, to) <= 6) { Object.assign(cat, to); rest(cat); }
        else {
          const path = route({ x: cat.x, y: cat.y }, to, blocksFor(room, drawnHalf(CAT, cat.unit) * 0.6), room.lane);
          if (path) startWalk(cat, path);
        }
      }
    }
    const { a } = visit;
    if (visit.phase === "film" && a.clip === "Special") {
      const p = Math.min(1, visit.clock / FILM_MS);
      visit.likes = 40 + 2360 * p * p;
      visit.next = (visit.next || 0) - dt;
      if (visit.next <= 0 && !G().still) {
        visit.next = 0.11;
        add("heart", a.x + (9 + rand() * 7) * a.unit, a.y - 8 * a.unit, { vx: (rand() - 0.3) * 14, vy: -72 - rand() * 46, life: 1.5 + rand() * 0.6, size: 0.55 + rand() * 0.65, i: Math.floor(rand() * 3), sway: 9, turn: rand() * 6 });
      }
    }
    if (what === "ready") { if (!G().act.film()) setPhase(visit, "wait"); }
    else if (what === "gone") visit = null;
  }

  function update(dt) {
    if (!room) return;
    clock += dt;
    ticks += 1;
    // Keep the visitor tap box on the walking sprite even on the first frames.
    if (ticks < 3) {
      if (visit && visit.a) hit("infHit", canTap(), visit.a, catHitH() * 2, 36);
      return;
    }
    const here = loaded(CAT);
    if (here) loaded(CAST[level]);
    const death = CAT.clips.Death;
    if (here && death.on && !tricks.dead) tricks.dead = deadAct(sheet(CAT, "Death").frames);
    if (here) updateCat(dt);
    updateVisit(dt);
    stepBug(dt);
    stepBits(dt);
    flash = Math.max(0, flash - dt * 3.6);
    const tall = catHitH();
    hit("catHit", !!here, cat, tall);
    hit("infHit", canTap(), visit && visit.a, tall * 2, 36);
  }

  const items = { cat: { y: 0, draw: drawCat }, visitor: { y: 0, draw: drawVisitor }, over: { y: 1e6, draw: drawOver } };
  function drawCat(ctx) { drawFigure(ctx, cat, flash); }
  function drawVisitor(ctx) { drawBeam(ctx); drawFigure(ctx, visit.a, lightLevel() * 0.8); }
  function drawOver(ctx) {
    const sp = space(ctx);
    drawBug(ctx);
    if (cat.alpha === 1 && wasReady && cat.mode !== "ad" && !(visit && visit.phase === "film")) {
      const p = place(cat, sp);
      drawSign(ctx, "cat", p.x + cat.face * 4 * p.s, p.y - (22 + cat.lift) * p.s, clock - readyAt);
    }
    drawFinder(ctx);
    drawFlash(ctx);
    drawPhone(ctx);
    if (tappable(visit) && visit.a.alpha === 1) {
      const p = place(visit.a, sp);
      drawSign(ctx, "visitor", p.x, p.y - 43 * p.s, visit.waited / 1000 - 0.3, patience());
    }
    drawBits(ctx);
  }
  // How much of the visit is left, for the bar on the sign.
  const patience = () => (G().visit ? clamp(G().visit.left / (visit.stay = Math.max(visit.stay || 0, G().visit.left)), 0, 1) : 0);
  const list = [];
  function getItems() {
    list.length = 0;
    if (!cat || !sheet0ok()) return list;
    items.cat.y = cat.y; list.push(items.cat);
    if (visit) { items.visitor.y = visit.a.y + 0.01; list.push(items.visitor); }
    list.push(items.over);
    return list;
  }
  const sheet0ok = () => { const s = sheets.get(CAT.dir + "Idle.png"); return !!(s && s.ok && cat.alpha > 0); };

  // Draws an influencer's portrait for the album into a square canvas.
  function portrait(lv, c, met) {
    const s = sheet(CAST[lv], "Idle"), g = c.getContext("2d");
    const paint = () => {
      const k = Math.max(1, Math.floor(c.height / 36));
      g.clearRect(0, 0, c.width, c.height);
      g.imageSmoothingEnabled = false;
      g.drawImage(s.img, 0, 0, CELL, CELL, Math.round(c.width / 2 - CAST[lv].ax * k), c.height - CELL * k, CELL * k, CELL * k);
      if (!met) { g.globalCompositeOperation = "source-atop"; g.fillStyle = "#5a4050"; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "source-over"; }
    };
    if (s.ok) paint(); else if (s.busy) { const wait = setInterval(() => { if (!s.busy) clearInterval(wait); if (s.ok) paint(); }, 60); }
  }

  return {
    core, init, layout, update, items: getItems, portrait, CAST: album(),
    // For tests and the clip recorder.
    peek: () => ({ cat, visit, room, bits, sheets: [...sheets.keys()] }),
    play: (name) => { if (cat) startAct(cat, name, name === "dead" ? tricks.dead : undefined); },
  };
});
