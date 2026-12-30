import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

let room;
beforeAll(() => {
  const window = {};
  for (const file of ["art.js", "room4.js"]) new Function("window", readFileSync(new URL("../" + file, import.meta.url), "utf8"))(window);
  room = window.LIUUArt.rooms[4];
});

const SCREENS = [[360, 640], [390, 844], [412, 915], [1280, 800], [1920, 1080]];
function layout(w, h) {
  const phone = w < 600, t = phone ? 72 : 68, b = phone ? 108 : 92;
  const k = Math.min((h - t - b) / room.h, w / room.minW);
  return { k, v: room.layout(w / k, (h - t - b) / k, { t: t / k, b: b / k, l: 0, r: 0 }) };
}
const apart = (a, b) => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;

describe.each(SCREENS)("mall store at %ix%i", (w, h) => {
  it("keeps all nine counters on screen, apart and off the sign", () => {
    const { v, k } = layout(w, h), tw = 104 / k, th = 32 / k;
    const tags = Object.values(v.store).map((s) => ({ x: s.bx - tw / 2, y: s.by - th / 2, w: tw, h: th }));
    expect(Object.keys(v.store).sort()).toEqual(["bags", "earrings", "jackets", "jeans", "jewelry", "shirts", "shoes", "socks", "underwear"]);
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
    expect(v.lane.x1 - v.lane.x0).toBeGreaterThan(90);
    expect(v.home.x).toBeGreaterThanOrEqual(v.lane.x0);
    expect(v.lane.y1).toBeLessThanOrEqual(v.H);
    expect(v.film).toBeTruthy();
  });
});

describe("mall storefront", () => {
  it("draws the escalator in the center pane", () => {
    const src = readFileSync(new URL("../room4.js", import.meta.url), "utf8");
    expect(src).toMatch(/pane === 1 \|\| pane == null/);
    expect(src).toMatch(/for \(let i = 0; i < 14; i\+\+\)/);
  });
});
