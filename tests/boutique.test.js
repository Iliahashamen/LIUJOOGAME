import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

let room;
beforeAll(() => {
  const window = {};
  for (const file of ["art.js", "room3.js"]) new Function("window", readFileSync(new URL("../" + file, import.meta.url), "utf8"))(window);
  room = window.LIUUArt.rooms[3];
});

const SCREENS = [[360, 640], [390, 844], [412, 915], [1280, 800], [1920, 1080]];
function layout(w, h) {
  const phone = w < 600, t = phone ? 72 : 68, b = phone ? 108 : 92;
  const k = Math.min((h - t - b) / room.h, w / room.minW);
  return { k, v: room.layout(w / k, (h - t - b) / k, { t: t / k, b: b / k, l: 0, r: 0 }) };
}
const apart = (a, b) => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;

describe.each(SCREENS)("boutique at %ix%i", (w, h) => {
  it("keeps all seven counters on screen, apart and off the sign", () => {
    const { v, k } = layout(w, h), tw = 96 / k, th = 32 / k;
    const tags = Object.values(v.store).map((s) => ({ x: s.bx - tw / 2, y: s.by - th / 2, w: tw, h: th }));
    expect(Object.keys(v.store).sort()).toEqual(["bags", "earrings", "jeans", "jewelry", "shirts", "socks", "underwear"]);
    tags.forEach((a, i) => {
      expect(a.x >= 0 && a.x + a.w <= v.W && a.y >= 0 && a.y + a.h <= v.H).toBe(true);
      expect(apart(a, v.sign)).toBe(true);
      tags.slice(i + 1).forEach((b) => expect(apart(a, b)).toBe(true));
    });
  });
  it("shows the whole sign and leaves open floor to walk on", () => {
    const { v } = layout(w, h);
    expect(v.sign.x).toBeGreaterThanOrEqual(0);
    expect(v.sign.y).toBeGreaterThanOrEqual(0);
    expect(v.lane.x1 - v.lane.x0).toBeGreaterThan(110);
    expect(v.home.x).toBeGreaterThanOrEqual(v.lane.x0);
    expect(v.lane.y1).toBeLessThanOrEqual(v.H);
  });
  it("keeps a chandelier in view, and a dress form on the shortest phone", () => {
    const { v } = layout(w, h);
    expect(v.lamps.length).toBeGreaterThan(0);
    // The chain may start in the bleed; the candles and crystals have to sit in the clear area.
    v.lamps.forEach((l) => expect(l.y + 70 * l.s).toBeGreaterThan(8));
    if (w === 360 && h === 640) expect(room.props(v).length).toBeGreaterThan(6);
  });
  it("puts the underwear and jewelry counters on the lower front of each piece", () => {
    const { v } = layout(w, h);
    expect(v.store.underwear.fy - v.store.underwear.by).toBeLessThanOrEqual(14);
    expect(v.store.jewelry.fy - v.store.jewelry.by).toBeLessThanOrEqual(12);
  });
});
