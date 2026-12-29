import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import actors from "../actors.js";

const { core } = actors;
const { CELL, CAT, CAST, ACTS, LIGHT } = core;
const people = [1, 2, 3, 4, 5].map((n) => CAST[n]);
const everyone = [CAT, ...people];

function readPng(path) {
  const buf = readFileSync(new URL("../" + path, import.meta.url));
  const parts = [];
  let w, h, type, pal, alpha, bits;
  for (let at = 8; at < buf.length;) {
    const len = buf.readUInt32BE(at), name = buf.toString("latin1", at + 4, at + 8), body = buf.subarray(at + 8, at + 8 + len);
    if (name === "IHDR") { w = body.readUInt32BE(0); h = body.readUInt32BE(4); bits = body[8]; type = body[9]; }
    if (name === "PLTE") pal = body;
    if (name === "tRNS") alpha = body;
    if (name === "IDAT") parts.push(body);
    at += len + 12;
  }
  const ch = { 2: 3, 3: 1, 6: 4 }[type], row = Math.ceil((w * ch * bits) / 8), step = Math.max(1, (ch * bits) >> 3);
  const raw = inflateSync(Buffer.concat(parts)), px = Buffer.alloc(row * h), out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const mode = raw[y * (row + 1)];
    for (let x = 0; x < row; x++) {
      const a = x >= step ? px[y * row + x - step] : 0, b = y ? px[(y - 1) * row + x] : 0, c = x >= step && y ? px[(y - 1) * row + x - step] : 0;
      const p = a + b - c, da = Math.abs(p - a), db = Math.abs(p - b), dc = Math.abs(p - c);
      const add = [0, a, b, (a + b) >> 1, da <= db && da <= dc ? a : db <= dc ? b : c][mode];
      px[y * row + x] = raw[y * (row + 1) + 1 + x] + add;
    }
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (type === 3) {
        const v = (px[y * row + ((x * bits) >> 3)] >> (8 - bits - ((x * bits) % 8))) & ((1 << bits) - 1);
        out.set([pal[v * 3], pal[v * 3 + 1], pal[v * 3 + 2], alpha && v < alpha.length ? alpha[v] : 255], i);
      } else out.set([px[y * row + x * ch], px[y * row + x * ch + 1], px[y * row + x * ch + 2], ch === 4 ? px[y * row + x * ch + 3] : 255], i);
    }
  }
  return { w, h, px: out };
}

const lane = { x0: 40, x1: 320, y0: 300, y1: 400 };
const roomFor = (over = {}) => core.readRoom({ k: 1, W: 360, H: 420, lane, home: { x: 160, y: 360 }, door: { x: 390, y: 360 }, store: {}, ...over }, over.props || []);
function seeded(n) { return () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646; }

describe("sheets and frame timing", () => {
  it("has a time for every frame in every sheet", () => {
    for (const who of everyone) {
      for (const [name, clip] of Object.entries(who.clips)) {
        if (clip.on === false) continue;
        const { w, h } = readPng(who.dir.slice(2) + name + ".png");
        expect(h).toBe(CELL);
        const seen = new Set((clip.seq || clip.ms.map((_, i) => i)));
        expect(seen.size, who.dir + name).toBe(w / CELL);
      }
    }
  });
  it("steps through the frames and loops", () => {
    const clip = { ms: [100, 50, 200] };
    expect([0, 99, 100, 149, 150, 349, 350, 700].map((t) => core.frameAt(clip, t))).toEqual([0, 0, 1, 1, 2, 2, 0, 0]);
    expect(core.frameAt(CAST[3].clips.Special, 1100)).toBe(2);
  });
  it("plays every pounce frame, lands forward and returns to the floor", () => {
    const seen = new Set();
    let top = 0;
    for (let t = 0; t < core.actMs(ACTS.pounce); t += 5) {
      const s = core.sampleAct(ACTS.pounce, t);
      if (s.clip === "Attack") seen.add(s.frame);
      top = Math.max(top, s.lift);
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
    expect(top).toBeGreaterThan(5);
    expect(core.sampleAct(ACTS.pounce, 1e5)).toMatchObject({ x: 17, lift: 0, done: true });
  });
  it("shows the solid red hurt frame for a moment only", () => {
    let red = 0;
    for (let t = 0; t < core.actMs(ACTS.hurt); t++) if (core.sampleAct(ACTS.hurt, t).frame === 1) red++;
    expect(red).toBeGreaterThan(0);
    expect(red).toBeLessThanOrEqual(80);
    expect(core.actMs(ACTS.hurt)).toBeLessThanOrEqual(450);
  });
  it("keeps the death sheet off until it exists, for any frame count", () => {
    expect(CAT.clips.Death.on).toBe(false);
    for (const n of [1, 4, 7]) {
      const act = core.deadAct(n), seen = new Set();
      for (let t = 0; t < core.actMs(act); t += 10) seen.add(core.sampleAct(act, t).frame);
      expect(seen.size).toBe(n);
    }
  });
});

describe("walking", () => {
  it("covers exactly the ground its frames show", () => {
    for (const who of everyone) {
      const unit = who.tall / who.art, beat = core.beatLen(who.clips.Walk, unit);
      const end = core.fitEnd([{ x: 60, y: 350 }, { x: 270, y: 350 }], who.clips.Walk, unit, () => true);
      const walk = core.planWalk(end, who.clips.Walk, unit);
      expect(walk.len / beat).toBeCloseTo(Math.round(walk.len / beat), 5);
      const speed = walk.len / walk.ms, art = (who.clips.Walk.step * unit) / who.clips.Walk.ms[0];
      expect(speed).toBeCloseTo(art, 5);
      expect(core.walkAt(walk, walk.ms).x).toBeCloseTo(end[1].x, 5);
    }
  });
  it("goes around furniture", () => {
    const block = { x0: 140, x1: 200, y0: 330, y1: 360 };
    const path = core.route({ x: 60, y: 345 }, { x: 300, y: 345 }, [block], lane);
    expect(path.length).toBeGreaterThan(2);
    for (let i = 1; i < path.length; i++) {
      for (let t = 0.01; t < 1; t += 0.01) {
        const x = path[i - 1].x + (path[i].x - path[i - 1].x) * t, y = path[i - 1].y + (path[i].y - path[i - 1].y) * t;
        expect(x > block.x0 && x < block.x1 && y > block.y0 && y < block.y1).toBe(false);
      }
    }
  });
});

describe("light", () => {
  it("never changes a sprite's outline, only its colours", () => {
    for (const [n, who] of [[1, CAT], [1, CAST[1]], [2, CAST[2]], [3, CAST[3]], [4, CAST[4]], [5, CAST[5]]]) {
      const { w, h, px } = readPng(who.dir.slice(2) + "Idle.png");
      const { base, glow } = core.relight(px, w, h, LIGHT[n]);
      let changed = 0;
      for (let i = 0; i < px.length; i += 4) {
        if (base[i + 3] !== px[i + 3] || (!px[i + 3] && glow[i + 3])) throw new Error("outline changed");
        if (px[i + 3] && base[i] !== px[i]) changed++;
      }
      expect(changed).toBeGreaterThan(50);
    }
  });
  it("mirrors each frame in place", () => {
    const { w, h, px } = readPng("cat/Walk.png");
    expect(core.flip(core.flip(px, w, h), w, h)).toEqual(px);
  });
  it("uses whole device pixels at every density", () => {
    for (const d of [1, 2, 2.625, 3]) for (const who of everyone) {
      const s = core.fitScale(who, d);
      expect(Number.isInteger(s)).toBe(true);
      expect(Math.abs((s * who.art) / d - who.tall) / who.tall).toBeLessThan(0.27);
    }
  });
  it("keeps an influencer about twice the cat", () => {
    for (const per of [1.56, 2.16, 2.24, 2.34, 2.47, 3.2]) {
      const cat = core.fitScale(CAT, per) * CAT.art;
      for (const who of people) {
        const ratio = (core.fitScale(who, per) * who.art) / cat;
        expect(ratio).toBeGreaterThan(1.85);
        expect(ratio).toBeLessThan(2.25);
      }
    }
  });
});

describe("where they stop", () => {
  const store = { a: { bx: 36, by: 268 }, b: { bx: 332, by: 268 }, c: { bx: 332, by: 318 } };
  it("keeps the resting cat clear of the counter tags", () => {
    const room = roomFor({ store }), rand = seeded(5), half = 15 * (CAT.tall / CAT.art);
    const cat = core.makeActor(CAT, core.catHome(room, rand));
    expect(core.covered(room, cat, half, CAT.tall)).toBe(false);
    const did = new Set();
    for (let i = 0; i < 400; i++) {
      core.catTurn(cat, room, [], rand, {});
      did.add(cat.mode);
      for (let n = 0; n < 2000 && cat.mode !== "idle"; n++) core.advance(cat, 0.016, false);
      expect(cat.mode).toBe("idle");
      expect(cat.x).toBeGreaterThanOrEqual(room.lane.x0);
      expect(cat.x).toBeLessThanOrEqual(room.lane.x1);
      expect(core.covered(room, cat, half * 0.9, CAT.tall)).toBe(false);
    }
    expect([...did].sort()).toEqual(["idle", "pounce", "walk"].filter((m) => did.has(m)));
    expect(did.has("pounce") && did.has("walk")).toBe(true);
  });
  it("lets an influencer wait and film in the open", () => {
    for (let seed = 1; seed < 40; seed++) {
      for (const level of [1, 2, 3]) {
        const room = roomFor({ store }), v = core.makeVisit(level, room, seeded(seed * 97), false), seen = [];
        for (let t = 0; t < 40 && v.phase !== "wait"; t += 0.033) { core.stepVisit(v, 0.033, null); if (seen.at(-1) !== v.phase) seen.push(v.phase); }
        expect(seen).toEqual(["enter", "look", "browse", "look2", "settle", "wait"].filter((p) => seen.includes(p)));
        expect(v.phase).toBe("wait");
        expect(core.covered(room, v.a, v.half * 0.95, v.a.who.tall)).toBe(false);
      }
    }
  });
  it("steps out from behind a tag before filming", () => {
    const room = roomFor({ store }), v = core.makeVisit(1, room, seeded(3), false);
    Object.assign(v.a, { x: 285, y: 380 });
    expect(core.stepClear(v)).toBe(false);
    let what = "", ms = 0;
    while (!what && ms < 5000) { what = core.stepVisit(v, 0.016, null); ms += 16; }
    expect(what).toBe("ready");
    expect(core.stepClear(v)).toBe(true);
  });
});

describe("a visit", () => {
  it("films, posts and walks out of the door", () => {
    const v = core.makeVisit(2, roomFor(), seeded(11), false);
    for (let t = 0; t < 3; t += 0.02) core.stepVisit(v, 0.02, null);
    expect(core.tappable(v)).toBe(true);
    core.film(v);
    expect(core.tappable(v)).toBe(false);
    expect(v.a.clip).toBe("Special");
    expect(v.phase).toBe("film");
    core.post(v);
    expect(v.a.clip).toBe("Idle");
    core.leave(v);
    let what = "";
    for (let t = 0; t < 20 && what !== "gone"; t += 0.02) what = core.stepVisit(v, 0.02, null);
    expect(what).toBe("gone");
  });
  it("walks to the room film spot, then plays Special", () => {
    const room = roomFor({ film: { x: 210, y: 340 } });
    const v = core.makeVisit(3, room, seeded(8), false);
    for (let t = 0; t < 20 && v.phase !== "wait"; t += 0.03) core.stepVisit(v, 0.03, null);
    core.film(v);
    expect(v.phase).toBe("film");
    const walked = [];
    for (let t = 0; t < 1.4 && v.a.clip !== "Special"; t += 0.03) {
      core.stepVisit(v, 0.03, null);
      if (walked.at(-1) !== v.a.clip) walked.push(v.a.clip);
    }
    expect(walked).toContain("Walk");
    expect(v.a.clip).toBe("Special");
    expect(Math.hypot(v.a.x - 210, v.a.y - 340)).toBeLessThan(18);
  });
  it("stays clear of a counter tag even when that crowds the cat", () => {
    const store = { a: { bx: 90, by: 345 } };
    const room = roomFor({ store });
    const spot = core.pickSpot(room, 28, 100, [{ x: 250, half: 30 }], () => 0, seeded(2));
    expect(core.covered(room, spot, 28, 100)).toBe(false);
  });
  it("keeps the cat and visitor apart when the on-screen band is tight", () => {
    const room = core.readRoom({
      k: 1, w: 322, W: 322, H: 460,
      lane: { x0: 34, x1: 288, y0: 400, y1: 450 },
      home: { x: 168, y: 420 }, door: { x: -30, y: 430 },
      store: { socks: { bx: 72, by: 360 } },
    }, []);
    const cat = core.makeActor(CAT, { x: 178, y: 420 });
    cat.unit = CAT.tall / CAT.art;
    const visit = core.makeVisit(1, room, seeded(3), true);
    visit.a.unit = CAST[1].tall / CAST[1].art;
    visit.a.x = 229;
    visit.a.y = 430;
    visit.half = 12 * visit.a.unit;
    const pair = core.shareFloor(visit, cat);
    expect(pair).toBeTruthy();
    Object.assign(cat, pair.cat);
    Object.assign(visit.a, pair.guest);
    const gap = Math.abs(cat.x - visit.a.x) - (14 * cat.unit + 12 * visit.a.unit);
    expect(gap).toBeGreaterThan(0);
    expect(core.onScreen(room, cat, core.frameReach(CAT, cat.unit))).toBe(true);
    expect(core.onScreen(room, visit.a, core.frameReach(CAST[1], visit.a.unit))).toBe(true);
    expect(core.covered(room, cat, 14 * cat.unit, CAT.tall)).toBe(false);
    expect(core.covered(room, visit.a, visit.half, CAST[1].tall)).toBe(false);
  });
  it("steps the cat off a filming visitor without leaving the screen", () => {
    const room = core.readRoom({
      k: 1, w: 744, W: 744, H: 372,
      lane: { x0: 70, x1: 674, y0: 316, y1: 370 },
      home: { x: 420, y: 338 }, door: { x: -30, y: 356 }, store: {},
    }, []);
    const cat = core.makeActor(CAT, { x: 420, y: 338 });
    cat.unit = CAT.tall / CAT.art;
    const guest = { x: 472, y: 348, half: 12 * (CAST[1].tall / CAST[1].art) };
    const to = core.asideFrom(cat, guest, room);
    expect(to).toBeTruthy();
    Object.assign(cat, to);
    expect(Math.abs(cat.x - guest.x) - (14 * cat.unit + guest.half)).toBeGreaterThan(0);
    expect(core.onScreen(room, cat, core.frameReach(CAT, cat.unit))).toBe(true);
  });
  it("keeps the cat on screen when a visitor takes the open side", () => {
    const room = core.readRoom({
      k: 1, w: 322, W: 322, H: 420,
      lane: { x0: 34, x1: 288, y0: 300, y1: 400 },
      home: { x: 168, y: 360 }, door: { x: -30, y: 386 }, store: {},
    }, []);
    const unit = CAT.tall / CAT.art, reach = core.frameReach(CAT, unit);
    const cat = core.makeActor(CAT, { x: 168, y: 360 });
    cat.unit = unit;
    const guest = { x: 260, half: 28 };
    for (let i = 0; i < 60; i++) {
      core.catTurn(cat, room, [guest], seeded(i + 11), {});
      for (let n = 0; n < 2000 && cat.mode !== "idle"; n++) core.advance(cat, 0.016, false);
      expect(cat.mode).toBe("idle");
      expect(core.onScreen(room, cat, reach)).toBe(true);
    }
  });
  it("keeps a step below the lane inside the room", () => {
    const room = roomFor();
    expect(room.lane.y1).toBeLessThanOrEqual(room.H - 2);
    expect(room.lane.y1).toBeGreaterThan(lane.y1);
  });
  it("treats a fitted storage plate as wider than the old short label", () => {
    const room = roomFor({ store: { underwear: { bx: 90, by: 345 } } });
    const tag = room.tags[0];
    expect(tag.x1 - tag.x0).toBeGreaterThan(110);
    expect(core.covered(room, { x: 148, y: 380 }, 28, 100)).toBe(true);
    const spot = core.pickSpot(room, 36, 100, [], () => 0, seeded(4));
    expect(core.covered(room, spot, 36, 100)).toBe(false);
  });
  it("films in place when the room has no film spot", () => {
    const v = core.makeVisit(1, roomFor(), seeded(4), false);
    for (let t = 0; t < 20 && v.phase !== "wait"; t += 0.03) core.stepVisit(v, 0.03, null);
    const at = { x: v.a.x, y: v.a.y };
    core.film(v);
    expect(v.a.clip).toBe("Special");
    core.stepVisit(v, 0.2, null);
    expect(v.a.x).toBe(at.x);
    expect(v.a.clip).toBe("Special");
  });
  it("appears in place with reduced motion", () => {
    const v = core.makeVisit(1, roomFor(), seeded(2), true), at = v.a.x;
    expect(v.phase).toBe("wait");
    for (let i = 0; i < 100; i++) core.stepVisit(v, 0.05, null);
    expect(v.a.x).toBe(at);
    core.leave(v);
    core.stepVisit(v, 0.4, null);
    expect(v.a.alpha).toBe(0);
  });
});
