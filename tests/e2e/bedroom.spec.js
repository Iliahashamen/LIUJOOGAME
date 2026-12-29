import { expect, test } from "@playwright/test";
import { boot, pickBoost, seed, watch } from "./helpers.js";

for (const [width, height] of [[360, 640], [390, 844], [412, 915], [1280, 800], [1920, 1080]]) {
  test(`bedroom counters sit on their storage at ${width}x${height}`, async ({ page }) => {
    const { errors } = watch(page);
    await page.setViewportSize({ width, height });
    await seed(page);
    await boot(page);
    await pickBoost(page, "2 shirts from Dad");
    const tags = page.locator(".store-tag");
    await expect(tags).toHaveCount(2);
    const boxes = await tags.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }));
    const bar = (await page.locator("#choiceBadge").boundingBox()).y;
    const sign = await page.evaluate(() => { const v = window.LIUU.view; return v.oy + v.signB * v.k; });
    boxes.forEach((o) => {
      expect(o.l).toBeGreaterThanOrEqual(0);
      expect(o.r).toBeLessThanOrEqual(width);
      expect(o.t).toBeGreaterThan(sign);
      expect(o.b).toBeLessThan(bar);
    });
    const [a, b] = boxes;
    expect(a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t).toBe(true);
    expect(errors).toEqual([]);
  });
}
