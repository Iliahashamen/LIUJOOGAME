// Shared browser-test helpers. In a spec:
//   import { test, expect, needs } from "./helpers.js";
//   test("...", async ({ game }) => { await game.open({ level: 2, fill: "almost" }); await game.skip(8000); });
// The `game` fixture fails the test on any console error, page error or failed request.
import { createRequire } from "node:module";
import path from "node:path";
import * as base from "@playwright/test";

const require = createRequire(path.join(process.cwd(), "package.json"));
const ROOT = path.resolve(process.env.GAME_ROOT || process.cwd());
const L = require(path.join(ROOT, "logic.js"));
const SAVE = "liuuj-oo-save-v1";
const SETTINGS = "liuuj-oo-settings-v1";
const SIZES = [[360, 640], [390, 844], [412, 915], [1280, 800], [1920, 1080]];
const STRICT = process.env.QA_STRICT === "1";

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buyUntil(state, target, rand, clock) {
  while (L.slotsFilled(state) < target) {
    const pool = L.stageOffers(state).filter((it) => !L.isCatFull(state, it.cat));
    const it = pool[Math.floor(rand() * pool.length)];
    state.money = it.cost + 1;
    clock.t += 60000;
    if (!L.buyItem(state, it, clock.t)) throw new Error("makeSave could not buy " + it.name);
  }
}

// A save that a real player could have: earlier levels are played with the game's own rules, so stars and items fit.
// fill: "boost" (start boost not picked yet), "empty", "some", "almost" (one slot left) or "full".
function makeSave({ level = 1, fill = "empty", boost = 0, seed = 7, now = Date.now(), ...extra } = {}) {
  const rand = rng(seed);
  const clock = { t: now - 6 * 3600 * 1000 };
  const s = L.fresh(clock.t);
  while (s.stage < level) {
    L.applyStageBoost(s, L.STAGE_BOOSTS[s.stage][0]);
    buyUntil(s, L.slotsTotal(s), rand, clock);
    L.applyPrestige(s);
  }
  if (fill !== "boost") {
    L.applyStageBoost(s, L.STAGE_BOOSTS[level][boost]);
    const total = L.slotsTotal(s);
    const cash = s.money;
    buyUntil(s, { empty: 0, some: Math.round(total * 0.4), almost: total - 1, full: total }[fill], rand, clock);
    s.money = fill === "empty" ? cash : 120 * level;
  }
  return { ...s, muted: true, tut: 4, last: now, clockAt: now, pickReadyAt: 0, pickCdLeft: 0, catReadyAt: 0, catCdLeft: 0, ...extra };
}

function watch(page) {
  const seen = { errors: [], failed: [], requests: [], kitRequests: [] };
  page.on("pageerror", (e) => seen.errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") seen.errors.push(m.text()); });
  page.on("request", (r) => {
    seen.requests.push(r.url());
    if (r.url().includes("shelf-n4.js")) seen.kitRequests.push(r.url());
  });
  page.on("requestfailed", (r) => {
    const why = (r.failure() || {}).errorText || "";
    if (why !== "net::ERR_ABORTED") seen.failed.push(`${why} ${r.url()}`);
  });
  page.on("response", (r) => { if (r.status() >= 400) seen.failed.push(`${r.status()} ${r.url()}`); });
  return seen;
}

class Game {
  constructor(page, { touch = false } = {}) {
    this.page = page;
    this.touch = touch;
    this.seen = watch(page);
    this.elapsed = 0;
  }

  // `save: null` starts a brand-new game. Later reloads keep whatever the game saved itself.
  async open({ save, settings, path: url = "/", clock = true, random = 11, ...build } = {}) {
    const now = Date.now();
    const seed = save === undefined ? makeSave({ now, ...build }) : save;
    await this.page.addInitScript(({ save: s, settings: o, keys, random: n }) => {
      if (!sessionStorage.getItem("qa-seeded")) {
        sessionStorage.setItem("qa-seeded", "1");
        if (s) localStorage.setItem(keys[0], typeof s === "string" ? s : JSON.stringify(s));
        if (o) localStorage.setItem(keys[1], JSON.stringify(o));
      }
      if (n) {
        let a = n;
        Math.random = () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; };
      }
    }, { save: seed, settings, keys: [SAVE, SETTINGS], random });
    if (clock) await this.page.clock.install({ time: now });
    await this.page.goto(url);
    await this.ready();
    return this;
  }

  async ready() {
    await base.expect(this.page.locator("#boot")).toBeHidden();
    await base.expect(this.page.locator("#app")).toBeVisible();
  }

  async reload() { await this.page.reload(); await this.ready(); }

  // Jump over a wait, then let the game run long enough to react to it.
  async skip(ms, settle = 150) {
    await this.page.clock.fastForward(ms);
    await this.page.clock.runFor(settle);
    this.elapsed += ms + settle;
  }

  async run(ms) { await this.page.clock.runFor(ms); this.elapsed += ms; }

  // A real tap or click: it fails when something covers the control.
  async press(target) {
    const spot = typeof target === "string" ? this.page.locator(target) : target;
    if (this.touch) await spot.tap({ timeout: 8000 });
    else await spot.click({ timeout: 8000 });
  }

  // The cat and the influencer keep walking, so tap where they are now, if nothing covers them.
  async pressActor(id) {
    for (let i = 0; i < 20; i++) {
      const at = await this.page.evaluate((key) => {
        const el = document.getElementById(key), r = el.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        return document.elementFromPoint(x, y) === el ? { x, y } : null;
      }, id);
      if (at) return this.pressAt(at);
      await this.run(300);
    }
    throw new Error(`#${id} cannot be tapped: hidden or covered`);
  }

  async pressAt({ x, y }) {
    if (this.touch) await this.page.touchscreen.tap(x, y);
    else await this.page.mouse.click(x, y);
  }

  async state() {
    return this.page.evaluate((key) => {
      if (window.LIUU && window.LIUU.state) return JSON.parse(JSON.stringify(window.LIUU.state));
      window.dispatchEvent(new Event("pagehide"));
      return JSON.parse(localStorage.getItem(key));
    }, SAVE);
  }

  async has(feature) {
    return this.page.evaluate((name) => {
      const app = window.LIUU;
      if (name === "app") return !!app;
      if (name === "storage") return !!(app && app.view && app.view.store);
      if (name === "sell choices") return !!(app && app.act && app.act.sellItem);
      throw new Error("Unknown feature " + name);
    }, feature);
  }

  // Records LIUU events so a test can check them later with `events()`.
  async listen(...names) {
    await this.page.evaluate((list) => {
      window.__qaEvents = window.__qaEvents || [];
      list.forEach((n) => window.LIUU.on(n, (data) => window.__qaEvents.push({ n, data: data === undefined ? null : JSON.parse(JSON.stringify(data)) })));
    }, names);
  }
  async events(name) { return this.page.evaluate((n) => (window.__qaEvents || []).filter((e) => e.n === n).map((e) => e.data), name); }

  dialog() { return this.page.locator('[role="dialog"]:visible').last(); }
  dialogButton(name) { return this.dialog().getByRole("button", { name }); }

  async pickBoost(index = 0) {
    await this.press(this.page.locator("#cards button").nth(index));
    await this.run(400);
  }

  async dismissTips() {
    for (let i = 0; i < 6 && await this.page.locator("#tut").isVisible(); i++) await this.press("#tutNext");
  }

  async openMarket() {
    await this.press("#choiceBadge");
    await base.expect(this.page.locator("#choiceModal")).toBeVisible();
    await this.run(500);
  }

  // Buys the first listing whose button matches. Returns false when nothing suitable is affordable.
  async buy(name = /^(Buy|Swap)/) {
    await this.openMarket();
    const buttons = this.page.locator("#cards").getByRole("button", { name, disabled: false });
    if (!(await buttons.count())) {
      await this.press("#choiceClose");
      await this.run(400);
      return false;
    }
    await this.press(buttons.first());
    await this.run(400);
    return true;
  }

  async openSellSheet() {
    await this.press("#sellBtn");
    await base.expect(this.dialog()).toBeVisible();
    // The sheet pops in for about half a second. Advance the clock so the sell button stops moving.
    await this.run(800);
  }

  // Opens the list of owned items, from the room or from an open sell sheet.
  async openManualSale() {
    if (await this.page.locator("#fullModal").isVisible()) {
      await this.press("#fullItems");
      await this.run(400);
    }
    if (!(await this.page.locator("#sellModal").isVisible())) await this.openSellSheet();
    if (!(await this.saleButtons().count()) && await this.page.locator("#saleTab").count()) {
      await this.press("#saleTab");
      await this.run(400);
    }
    if (!(await this.saleButtons().count())) {
      await this.press(this.dialogButton(/manual sale/i));
      await this.run(500);
    }
    await base.expect(this.saleButtons().first()).toBeVisible();
  }
  saleButtons() { return this.page.locator("#saleList .sale-btn:visible, #saleList button:visible"); }

  async closeDialogs() {
    for (let i = 0; i < 4 && await this.dialog().count(); i++) {
      await this.press(this.dialogButton(/close|done|keep|later|back|×/i).first());
      await this.run(400);
    }
    await base.expect(this.dialog()).toHaveCount(0);
  }

  async sellStore() {
    if (await this.page.locator("#fullModal").isVisible()) await this.press("#fullClose");
    await this.openSellSheet();
    if (await this.page.locator("#wholeTab").count() && !(await this.page.locator("#sellYes").isVisible())) {
      await this.press("#wholeTab");
      await this.run(400);
    }
    const done = this.page.locator("#celeModal");
    for (let i = 0; i < 3 && !(await done.isVisible()); i++) {
      const yes = this.page.locator("#sellYes");
      await this.run(400);
      await this.press(await yes.isVisible() ? yes : this.dialogButton(/whole store/i).first());
      await this.run(1500);
    }
    await base.expect(done).toBeVisible();
    await this.run(500);
  }

  // Screen boxes of the storage objects and their counter tags. Prefer the live controls when the room has drawn them.
  async storage() {
    return this.page.evaluate(() => {
      const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
      const hits = [...document.querySelectorAll(".store-hit")];
      const tags = [...document.querySelectorAll(".store-tag")];
      if (hits.length) return hits.map((hit, i) => ({ cat: hit.dataset.cat, tap: box(hit), tag: box(tags[i] || hit) }));
      const v = window.LIUU.view;
      const sx = (x) => v.ox + x * v.k, sy = (y) => v.oy + y * v.k;
      return Object.entries(v.store).map(([cat, b]) => ({
        cat,
        tap: { x: sx(b.x), y: sy(b.y), w: b.w * v.k, h: b.h * v.k },
        tag: { x: sx(b.bx) - 46, y: sy(b.by) - 15, w: 92, h: 30 },
      }));
    });
  }

  async layoutProblems(options) { return this.page.evaluate(findLayoutProblems, options || {}); }

  expectClean() {
    base.expect(this.seen.errors, "console errors").toEqual([]);
    base.expect(this.seen.failed, "failed requests").toEqual([]);
  }
}

// Runs in the page. Looks only at the top dialog when one is open, otherwise at the whole screen.
function findLayoutProblems({ minTap = 44, storage = true } = {}) {
  const W = innerWidth, H = innerHeight, out = [];
  const name = (el) => (el.id ? "#" + el.id : el.tagName.toLowerCase() + (el.classList[0] ? "." + el.classList[0] : ""))
    + (el.innerText ? ` "${el.innerText.trim().replace(/\s+/g, " ").slice(0, 24)}"` : "");
  const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const cross = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
  const add = (kind, what, other) => out.push(other ? `${kind}: ${what} / ${other}` : `${kind}: ${what}`);
  const layers = [...document.querySelectorAll(".modal, dialog[open], [role=dialog]")].filter((el) => {
    const r = el.getBoundingClientRect();
    return shown(el) && r.width >= W * 0.9 && r.height >= H * 0.9;
  });
  const scope = layers.sort((a, b) => (+getComputedStyle(a).zIndex || 0) - (+getComputedStyle(b).zIndex || 0)).pop() || document.body;
  const scroller = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 1) return p;
    }
    return null;
  };
  // The part that can be seen: scrolled-away content is reachable, so it is not a problem.
  const visibleBox = (el, r) => {
    const s = scroller(el);
    if (!s) return r;
    const c = s.getBoundingClientRect();
    const top = Math.max(r.top, c.top), bottom = Math.min(r.bottom, c.bottom);
    return bottom - top > 2 ? { left: r.left, right: r.right, top, bottom } : null;
  };
  const off = (r) => r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1;

  const controls = [...scope.querySelectorAll("button, input, textarea, select, a[href], [role=button]")]
    .filter((el) => shown(el) && !["catHit", "infHit"].includes(el.id) && !el.closest("#slotRow"))
    .map((el) => ({ el, r: el.getBoundingClientRect() }));
  for (const c of controls) {
    c.v = visibleBox(c.el, c.r);
    if (!c.v) continue;
    if (off(c.v)) add("off-screen", name(c.el));
    if (c.r.height < minTap - 0.5 || c.r.width < minTap - 0.5) add("small", `${name(c.el)} ${Math.round(c.r.width)}x${Math.round(c.r.height)}`);
    const top = document.elementFromPoint((c.v.left + c.v.right) / 2, (c.v.top + c.v.bottom) / 2);
    if (top && !c.el.contains(top) && !top.contains(c.el) && !["catHit", "infHit"].includes(top.id)) add("covered", name(c.el), name(top));
  }
  for (let i = 0; i < controls.length; i++) for (let j = i + 1; j < controls.length; j++) {
    const a = controls[i], b = controls[j];
    if (a.v && b.v && !a.el.contains(b.el) && !b.el.contains(a.el) && cross(a.v, b.v)) add("overlap", name(a.el), name(b.el));
  }

  const texts = [];
  const walk = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode, el = node.parentElement;
    if (!node.data.trim() || !shown(el) || el.closest("script, style, textarea, #floats, #toast, #boot, #slotRow")) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const v = visibleBox(el, range.getBoundingClientRect());
    if (!v || v.right - v.left < 1) continue;
    const clip = el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== "visible" && el.clientWidth > 0;
    if (clip) add("cut-off text", name(el));
    else if (off(v)) add("off-screen text", name(el));
    texts.push({ el, v });
  }
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      if (texts[i].el !== texts[j].el && !texts[i].el.contains(texts[j].el) && !texts[j].el.contains(texts[i].el) && cross(texts[i].v, texts[j].v)) add("text overlap", name(texts[i].el), name(texts[j].el));
    }
    for (const c of controls) if (c.v && !c.el.contains(texts[i].el) && cross(texts[i].v, c.v)) add("text under control", name(texts[i].el), name(c.el));
  }

  const v = window.LIUU && window.LIUU.view;
  if (storage && scope === document.body && v && v.store) {
    const px = (x, y, w, h) => ({ left: x, top: y, right: x + w, bottom: y + h });
    const real = [...document.querySelectorAll("#slotRow *")].filter((el) => shown(el) && !el.querySelector("*") && /\d+\s*\/\s*\d+/.test(el.textContent));
    const tags = real.length >= Object.keys(v.store).length ? real.map((el) => ({ n: `counter "${el.textContent.trim()}"`, v: el.getBoundingClientRect() }))
      : Object.entries(v.store).map(([cat, b]) => ({ n: cat + " counter", v: px(v.ox + b.bx * v.k - 46, v.oy + b.by * v.k - 15, 92, 30) }));
    const others = ["#tapSell", "#choiceBadge", "#sellBtn", ".hud", "#settingsBtn"].map((s) => document.querySelector(s)).filter((el) => el && shown(el))
      .map((el) => ({ n: name(el), v: el.getBoundingClientRect() }));
    if (v.sign && v.sign.w) others.push({ n: "sign", v: px(v.ox + v.sign.x * v.k, v.oy + v.sign.y * v.k, v.sign.w * v.k, v.sign.h * v.k) });
    tags.forEach((a, i) => {
      if (off(a.v)) add("off-screen", a.n);
      tags.slice(i + 1).concat(others).forEach((b) => { if (cross(a.v, b.v)) add("overlap", a.n, b.n); });
    });
    for (const [cat, b] of Object.entries(v.store)) {
      if (b.w * v.k < minTap || b.h * v.k < minTap) add("small", `${cat} storage ${Math.round(b.w * v.k)}x${Math.round(b.h * v.k)}`);
    }
  }
  return [...new Set(out)];
}

const test = base.test.extend({
  game: async ({ page, hasTouch }, use) => {
    const game = new Game(page, { touch: hasTouch });
    await use(game);
    game.expectClean();
  },
});

// Skips while a feature has not landed. QA_STRICT=1 turns that into a failure, for the integrated build.
async function needs(game, feature) {
  const there = await game.has(feature);
  if (STRICT) base.expect(there, `the build must have: ${feature}`).toBe(true);
  else test.skip(!there, `waiting for: ${feature}`);
}

// Plain functions from the first version of this file, kept for specs written against it.
async function seed(page, extra = {}) {
  await page.addInitScript((save) => {
    localStorage.setItem("liuuj-oo-save-v1", JSON.stringify(save));
  }, {
    v: 2, muted: true, money: 50000, stage: 1, stars: 0,
    owned: [], runEarn: 0, lifeEarn: 0, last: Date.now(), speed: 1, prestigeCount: 0,
    pendingBoost: true, tut: 4, pickCdLeft: 0, pickReadyAt: 0, catCdLeft: 0, catReadyAt: 0,
    ...extra,
  });
}
async function boot(page, url = "/") {
  await page.clock.install();
  await page.goto(url);
  await base.expect(page.locator("#boot")).toBeHidden();
  await base.expect(page.locator("#app")).toBeVisible();
}
async function pickBoost(page, title) {
  await base.expect(page.getByText(title)).toBeVisible();
  await page.getByText(title).click({ force: true });
  await page.clock.runFor(400);
}
async function buyOnce(page) {
  await base.expect(page.locator("#choiceBadge")).toContainText("Pick an item");
  await page.locator("#choiceBadge").click();
  await base.expect(page.getByRole("heading", { name: "Marketplace" })).toBeVisible();
  const card = page.locator("#choiceModal .market-card").first();
  await base.expect(card.locator(".nm")).toBeVisible();
  await base.expect(card.locator(".cost")).toBeVisible();
  await base.expect(card.locator("img, svg, .art")).toHaveCount(0);
  await card.getByRole("button", { name: /Buy|Swap/ }).click({ force: true });
  await page.clock.runFor(300);
}
async function confirmSell(page) {
  await base.expect(page.locator("#sellBtn")).toBeVisible();
  await page.locator("#sellBtn").click();
  await base.expect(page.locator("#sellModal")).toBeVisible();
  await base.expect(page.locator("#sellAskBody")).toContainText("Sell for");
  await page.locator("#sellYes").click();
}

export { test, Game, L, ROOT, SAVE, SETTINGS, SIZES, makeSave, needs, rng, watch, seed, boot, pickBoost, buyOnce, confirmSell };
export const expect = base.expect;
