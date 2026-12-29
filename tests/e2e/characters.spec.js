import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { boot, seed, watch } from "./helpers.js";

test.use({ serviceWorkers: "block" });

// The game with nobody visiting, the marketplace closed and the sprites loaded.
async function play(page, stage = 1, extra = {}) {
  const log = watch(page), sheets = [];
  page.on("request", (r) => { const m = r.url().match(/(cat|influencers)\/.*\.png/); if (m) sheets.push(m[0]); });
  await seed(page, { stage, pendingBoost: false, infDueAt: Date.now() + 9e6, ...extra });
  await boot(page);
  for (let i = 0; i < 80 && sheets.length <= 6; i++) {
    await page.clock.runFor(60);
    if (sheets.length <= 6) await page.waitForTimeout(50);
  }
  await page.waitForLoadState("networkidle");
  expect(sheets.length).toBeGreaterThan(6);
  await page.clock.runFor(600);
  // install() keeps real time flowing, and a slow peek can skip a short Special frame.
  for (let i = 0; i < 4; i++) {
    const now = await page.evaluate(() => Date.now());
    try { await page.clock.pauseAt(now + 80); break; } catch { await page.clock.runFor(32); }
  }
  return { ...log, sheets };
}
const peek = (page) => page.evaluate(() => {
  const { cat, visit } = window.LIUUActors.peek();
  return { cat: { mode: cat.mode, clip: cat.clip, frame: cat.frame, x: cat.x, face: cat.face }, visit: visit && { phase: visit.phase, clip: visit.a.clip, frame: visit.a.frame, x: visit.a.x } };
});
async function watchCat(page, ms, step = 30) {
  const seen = new Set();
  for (let t = 0; t < ms; t += step) { await page.clock.runFor(step); const { cat } = await peek(page); seen.add(cat.clip + cat.frame); }
  return seen;
}
async function visitUntil(page, phase, limit = 100) {
  for (let i = 0; i < limit; i++) {
    const { visit } = await peek(page);
    if ((visit && visit.phase) === phase) return;
    await page.clock.runFor(400);
  }
  throw new Error("The visit never reached " + phase);
}
const covered = (page, who) => page.evaluate((name) => {
  const v = window.LIUU.view, p = window.LIUUActors.peek(), a = name === "cat" ? p.cat : p.visit.a;
  const half = (name === "cat" ? 14 : 12) * a.unit, tall = name === "cat" ? 45 : 100;
  const x = v.ox + a.x * v.k, y = v.oy + a.y * v.k, hang = v.n === 1 ? 12 : 3;
  return [...document.querySelectorAll(".store-tag")].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.right > x - half * v.k && r.left < x + half * v.k && r.bottom + 4 > y - tall * v.k && r.top - hang < y;
  }).map((el) => el.textContent);
}, who);

test("the cat plays every idle, walk and pounce frame", async ({ page }) => {
  const { errors } = await play(page);
  const idle = await watchCat(page, 4800);
  for (let i = 0; i < 4; i++) expect(idle).toContain("Idle" + i);
  await page.evaluate(() => window.LIUUActors.play("pounce"));
  const pounce = await watchCat(page, 1500);
  for (let i = 0; i < 4; i++) expect(pounce).toContain("Attack" + i);
  await page.evaluate(() => { Math.random = () => 0.6; });
  const walk = await watchCat(page, 5000, 45);
  for (let i = 0; i < 6; i++) expect(walk).toContain("Walk" + i);
  expect(errors).toEqual([]);
});

test("the ad pays out, then an early tap only startles the cat", async ({ page }) => {
  const { errors } = await play(page);
  const box = await page.locator("#catHit").boundingBox();
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(56);
  await page.locator("#catHit").click({ force: true });
  expect((await peek(page)).cat.mode).toBe("ad");
  await expect(page.locator(".float-num").last()).toContainText("/s");
  await page.clock.runFor(900);
  await page.clock.runFor(1500);
  const bonus = await page.evaluate(() => window.LIUU.state.catBonus);
  expect(bonus).toBeGreaterThan(0);
  await page.locator("#catHit").click({ force: true });
  expect((await peek(page)).cat.mode).toBe("hurt");
  await expect(page.locator("#toast")).toContainText("resting");
  await page.clock.runFor(600);
  expect((await peek(page)).cat.mode).not.toBe("hurt");
  expect(await page.evaluate(() => window.LIUU.state.catBonus)).toBe(bonus);
  expect(errors).toEqual([]);
});

for (const stage of [1, 2, 3]) {
  test(`an influencer visits, films and leaves on level ${stage}`, async ({ page }) => {
    const { errors, sheets } = await play(page, stage);
    await page.evaluate(() => { window.phases = []; window.LIUU.on("visit", (e) => window.phases.push(e.phase)); window.LIUU.state.infDueAt = Date.now(); });
    await visitUntil(page, "wait");
    let gap = -1;
    for (let i = 0; i < 50 && gap <= 0; i++) {
      await page.clock.runFor(200);
      gap = await page.evaluate(() => {
        const { cat, visit } = window.LIUUActors.peek();
        if (!visit || visit.phase !== "wait" || cat.mode !== "idle" || visit.a.walk) return -1;
        return Math.abs(cat.x - visit.a.x) - (14 * cat.unit + 12 * visit.a.unit);
      });
    }
    expect(gap).toBeGreaterThan(0);
    expect(await covered(page, "visitor")).toEqual([]);
    expect(await covered(page, "cat")).toEqual([]);
    const box = await page.locator("#infHit").boundingBox();
    const catBox = await page.locator("#catHit").boundingBox();
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(56);
    expect(box.height).toBe(catBox.height * 2);
    await page.locator("#infHit").click({ force: true });
    const film = await page.evaluate(() => window.LIUU.view.film || null);
    if (film) {
      const started = (await peek(page)).visit;
      if (started && started.clip !== "Special") expect(started.clip).toBe("Walk");
      let near = 99;
      for (let i = 0; i < 80 && near >= 16; i++) {
        await page.clock.runFor(80);
        const { visit } = await peek(page);
        near = visit && visit.clip === "Special" ? Math.hypot(visit.x - film.x, 0) : 99;
      }
      expect(near).toBeLessThan(16);
    }
    const seen = new Set();
    for (let i = 0; i < 160; i++) {
      const { visit } = await peek(page);
      if (!visit || visit.phase !== "film") break;
      if (visit.clip === "Special") seen.add(visit.frame);
      if (seen.size === (stage === 3 ? 4 : 6)) break;
      await page.clock.runFor(16);
    }
    expect(seen.size).toBe(stage === 3 ? 4 : 6);
    await visitUntil(page, "post");
    await expect(page.locator("#postModal")).toBeVisible();
    await page.locator("#postOk").click();
    await visitUntil(page, null);
    expect(await page.evaluate(() => window.phases)).toEqual(["enter", "film", "posted", "leave"]);
    const own = { 1: 3, 2: 6, 3: 4 }[stage];
    expect([...new Set(sheets)].sort()).toEqual([
      ...["Attack", "Hurt", "Idle", "Walk"].map((n) => `cat/${n}.png`),
      ...["Idle", "Special", "Walk"].map((n) => `influencers/${own}/${n}.png`),
    ]);
    expect(errors).toEqual([]);
  });
}

test("a tap during the level 2 walk-in starts filming", async ({ page }) => {
  const { errors } = await play(page, 2);
  await page.evaluate(() => { window.LIUU.state.infDueAt = Date.now(); });
  const phone = page.viewportSize().width < 480;
  let walkingIn = false;
  for (let i = 0; i < 50 && !walkingIn; i++) {
    await page.clock.runFor(80);
    walkingIn = await page.evaluate((needCover) => {
      const { visit, room } = window.LIUUActors.peek();
      if (!visit || visit.phase !== "enter" || !visit.a.walk || document.getElementById("infHit").hidden) return false;
      return !needCover || window.LIUUActors.core.covered(room, visit.a, visit.half, visit.a.who.tall);
    }, phone);
  }
  expect(walkingIn).toBe(true);
  await page.locator("#infHit").click({ force: true });
  expect(await page.evaluate(() => window.LIUU.visit && window.LIUU.visit.phase)).toBe("film");
  expect((await peek(page)).visit.phase).toBe("film");
  await visitUntil(page, "post");
  await expect(page.locator("#postModal")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a visitor nobody taps goes home", async ({ page }) => {
  await play(page);
  await page.evaluate(() => { window.LIUU.state.infDueAt = Date.now(); });
  await visitUntil(page, "wait");
  await page.clock.runFor(58000);
  await visitUntil(page, null);
  await expect(page.locator("#infHit")).toBeHidden();
});

test("the resting cat is never behind a counter tag", async ({ page }) => {
  await play(page, 2);
  let rests = 0;
  for (let i = 0; i < 60; i++) {
    await page.clock.runFor(500);
    if ((await peek(page)).cat.mode !== "idle") continue;
    rests++;
    expect(await covered(page, "cat")).toEqual([]);
  }
  expect(rests).toBeGreaterThan(5);
});

test("sprites land on whole pixels", async ({ page }) => {
  await play(page);
  let mode = "";
  for (let i = 0; i < 40 && mode !== "idle"; i++) {
    await page.clock.runFor(120);
    mode = await page.evaluate(() => window.LIUUActors.peek().cat.mode);
  }
  expect(mode).toBe("idle");
  const off = await page.evaluate(() => {
    const { cat } = window.LIUUActors.peek(), v = window.LIUU.view, k = v.k * v.d, c = document.getElementById("cat");
    const s = window.LIUUActors.core.fitScale(cat.who, k);
    const x0 = Math.round(Math.round(v.ox * v.d + cat.x * k) - (cat.face > 0 ? cat.who.ax : 48 - cat.who.ax) * s);
    // Furniture shares this canvas and can cross one row. The clearest body row still shows whole sprite blocks.
    let best = { clean: 0, dirty: 0, solid: 0, s };
    for (const lift of [10, 12, 14]) {
      const y = Math.round(v.oy * v.d + cat.y * k) - lift * s + 1;
      const row = c.getContext("2d").getImageData(x0, y, 48 * s, 1).data;
      let solid = 0, clean = 0, dirty = 0;
      for (let x = 0; x < 48 * s; x++) if (row[x * 4 + 3] === 255) solid++;
      for (let b = 0; b < 48; b++) {
        let same = true, opaque = true;
        for (let x = 1; x < s; x++) {
          const i = (b * s + x) * 4, p = (b * s) * 4;
          if (row[i + 3] !== 255 || row[p + 3] !== 255) opaque = false;
          if ([0, 1, 2].some((q) => row[i + q] !== row[p + q])) same = false;
        }
        if (opaque && same) clean++;
        else if (opaque) dirty++;
      }
      if (clean > best.clean) best = { clean, dirty, solid, s };
    }
    return best;
  });
  expect(off.solid).toBeGreaterThan(5 * off.s);
  expect(off.clean).toBeGreaterThanOrEqual(8);
});

test("the plays-dead trick works once its sheet exists", async ({ page }) => {
  await page.route("**/cat/Death.png", (r) => r.fulfill({ contentType: "image/png", body: readFileSync("cat/Attack.png") }));
  await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { window.LIUUActors.core.CAT.clips.Death.on = true; }));
  const { errors } = await play(page, 1, { catCdLeft: 90000, catReadyAt: Date.now() + 90000 });
  for (let i = 0; i < 3; i++) { await page.locator("#catHit").click({ force: true }); await page.clock.runFor(500); }
  expect((await peek(page)).cat.clip).toBe("Death");
  await page.clock.runFor(4000);
  expect((await peek(page)).cat.clip).not.toBe("Death");
  expect(errors).toEqual([]);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("nobody walks, and the visit still works", async ({ page }) => {
    await play(page);
    const x = (await peek(page)).cat.x;
    await page.clock.runFor(12000);
    expect((await peek(page)).cat.x).toBe(x);
    await page.evaluate(() => { window.LIUU.state.infDueAt = Date.now(); });
    await page.clock.runFor(700);
    expect((await peek(page)).visit.phase).toBe("wait");
    await page.locator("#infHit").click({ force: true });
    await page.clock.runFor(200);
    expect((await peek(page)).visit.clip).toBe("Special");
    await page.clock.runFor(3400);
    await expect(page.locator("#postModal")).toBeVisible();
  });
});
