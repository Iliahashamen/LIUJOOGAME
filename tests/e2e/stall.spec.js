import { expect, test } from "@playwright/test";
import { boot, seed, watch } from "./helpers.js";

test.use({ reducedMotion: "reduce" });

for (const [width, height] of [[360, 640], [390, 844], [412, 915], [1280, 800], [1920, 1080]]) {
  test(`stall counters sit on their storage at ${width}x${height}`, async ({ page }) => {
    const { errors } = watch(page);
    await page.setViewportSize({ width, height });
    await seed(page, { stage: 2, pendingBoost: false });
    await boot(page);
    await expect(page.locator(".store-tag")).toHaveCount(4);
    const m = await page.evaluate(() => {
      const v = window.LIUU.view;
      const px = (b) => ({ l: v.ox + b.x * v.k, t: v.oy + b.y * v.k, r: v.ox + (b.x + b.w) * v.k, b: v.oy + (b.y + b.h) * v.k });
      const tags = [...document.querySelectorAll(".store-tag")].map((e) => {
        const r = e.getBoundingClientRect();
        return { l: r.left, t: r.top, r: r.right, b: r.bottom };
      });
      return { tags, homes: Object.values(v.store).map(px), sign: px(v.signBox), top: v.oy, bottom: v.oy + v.H * v.k, lane: v.lane, home: v.home, film: v.film, ox: v.ox, oy: v.oy, k: v.k, catTop: v.oy + (v.lane.y0 - 45) * v.k };
    });
    const hit = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
    m.tags.forEach((tag, i) => {
      expect(tag.l).toBeGreaterThanOrEqual(0);
      expect(tag.r).toBeLessThanOrEqual(width);
      expect(tag.t).toBeGreaterThanOrEqual(m.top);
      expect(tag.b).toBeLessThanOrEqual(m.bottom);
      expect(hit(tag, m.sign)).toBe(false);
      m.tags.slice(i + 1).forEach((other) => expect(hit(tag, other)).toBe(false));
      const x = (tag.l + tag.r) / 2, y = (tag.t + tag.b) / 2;
      expect(m.homes.filter((h) => x > h.l && x < h.r && y > h.t && y < h.b)).toHaveLength(1);
    });
    expect(m.lane.y1).toBeGreaterThan(m.lane.y0);
    // Even at the back of the lane, most of the 45 unit cat shows below the front counters.
    expect(m.catTop).toBeGreaterThan(Math.max(...m.tags.map((tag) => tag.b)) - 16 * m.k);
    expect(m.home.y).toBeGreaterThanOrEqual(m.lane.y0);
    expect(m.home.y).toBeLessThanOrEqual(m.lane.y1);
    expect(m.film.x).toBeGreaterThanOrEqual(m.lane.x0);
    expect(m.film.x).toBeLessThanOrEqual(m.lane.x1);
    expect(m.film.y).toBeGreaterThanOrEqual(m.lane.y0);
    expect(m.film.y).toBeLessThanOrEqual(m.lane.y1);
    // Sheet 6 special reaches about 32 room units either side of the foot.
    const filmBody = { l: m.ox + (m.film.x - 32) * m.k, r: m.ox + (m.film.x + 32) * m.k, t: m.oy + (m.film.y - 98) * m.k, b: m.oy + (m.film.y + 4) * m.k };
    m.tags.forEach((tag) => expect(hit(tag, filmBody)).toBe(false));
    m.homes.forEach((home) => expect(hit(home, filmBody)).toBe(false));
    expect(errors, errors.join("\n")).toEqual([]);
  });
}
