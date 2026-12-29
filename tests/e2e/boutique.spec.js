import { expect, test } from "@playwright/test";
import { boot, seed, watch } from "./helpers.js";

test("the boutique paints and shows seven separate counters", async ({ page }) => {
  const { errors } = watch(page);
  await seed(page, { stage: 3, pendingBoost: false });
  await boot(page);
  await expect(page.locator(".store-tag")).toHaveCount(7);
  await page.clock.runFor(500);
  const boxes = await page.locator(".store-tag").evaluateAll((tags) => tags.map((t) => { const r = t.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
  const width = page.viewportSize().width;
  boxes.forEach((a, i) => {
    expect(a[0]).toBeGreaterThanOrEqual(0);
    expect(a[2]).toBeLessThanOrEqual(width);
    boxes.slice(i + 1).forEach((b) => expect(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]).toBe(true));
  });
  expect(errors).toEqual([]);
});
