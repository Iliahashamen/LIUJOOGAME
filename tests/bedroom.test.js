import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const window = {};
["art.js", "room1.js"].forEach((f) => new Function("window", readFileSync(new URL(`../${f}`, import.meta.url), "utf8"))(window));
const room = window.LIUUArt.rooms[1];

const SCREENS = [[360, 640], [390, 844], [412, 915], [1280, 800], [1920, 1080]];
function place([w, h]) {
  const [t, b] = w < 600 ? [72, 108] : [68, 92], k = Math.min((h - t - b) / room.h, w / room.minW);
  const v = room.layout(w / k, (h - t - b) / k, { t: t / k, b: b / k, l: 0, r: 0 });
  const tag = (s) => ({ l: s.bx - 46 / k, r: s.bx + 46 / k, t: s.by - 15 / k, b: s.by + 15 / k });
  return { v, socks: tag(v.store.socks), shirts: tag(v.store.shirts) };
}

describe.each(SCREENS)("bedroom at %i x %i", (...size) => {
  const { v, socks, shirts } = place(size);

  it("keeps both counters on screen, on their object and clear of the sign", () => {
    [["socks", socks], ["shirts", shirts]].forEach(([cat, tag]) => {
      const s = v.store[cat];
      expect(tag.l).toBeGreaterThanOrEqual(Math.max(0, s.x));
      expect(tag.r).toBeLessThanOrEqual(Math.min(v.W, s.x + s.w));
      expect(tag.t).toBeGreaterThan(v.signB);
      expect(tag.b).toBeLessThanOrEqual(Math.min(v.H, s.y + s.h));
    });
    expect(socks.r < shirts.l || socks.t > shirts.b).toBe(true);
  });

  it("leaves a walking strip in front of everything that stands on the floor", () => {
    expect(v.lane.y1 - v.lane.y0).toBeGreaterThan(25);
    expect(v.lane.y1).toBeLessThanOrEqual(v.H);
    room.props(v).forEach((o) => expect(o.y).toBeLessThanOrEqual(v.lane.y0));
    expect(v.home.y).toBeGreaterThanOrEqual(v.lane.y0);
    expect(v.home.y).toBeLessThanOrEqual(v.lane.y1);
  });

  it("gives the influencer an open film spot that leaves both counters clear", () => {
    expect(v.film).toBeTruthy();
    expect(v.film.x).toBeGreaterThanOrEqual(v.lane.x0);
    expect(v.film.x).toBeLessThanOrEqual(v.lane.x1);
    expect(v.film.y).toBeGreaterThanOrEqual(v.lane.y0);
    expect(v.film.y).toBeLessThanOrEqual(v.lane.y1);
    // Special sheet, mirrored: about 40 units either side of the feet and 102 above them.
    const body = { l: v.film.x - 40, r: v.film.x + 40, t: v.film.y - 102, b: v.film.y + 2 };
    const apart = (a, b) => a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t;
    expect(apart(body, socks)).toBe(true);
    expect(apart(body, shirts)).toBe(true);
  });

  it("keeps a laptop filming visitor clear of the cat home", () => {
    if (v.phone) expect(v.film.x).toBeGreaterThan(v.home.x);
    else expect(v.film.x - v.home.x).toBeGreaterThan(90);
  });
});
