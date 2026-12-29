// Screenshots and short clips of every state the owner asked to see. Not part of CI.
//   node tests/shots/capture.js [--root dir] [--out dir]
const fs = require("node:fs");
const path = require("node:path");
const { chromium, devices } = require("@playwright/test");
const { startServer } = require("./serve");

const arg = (name, fallback) => { const i = process.argv.indexOf("--" + name); return i < 0 ? fallback : process.argv[i + 1]; };
const ROOT = path.resolve(arg("root", process.env.GAME_ROOT || path.join(__dirname, "../..")));
const OUT = path.resolve(arg("out", path.join(ROOT, "test-results/shots")));
const L = require(path.join(ROOT, "logic.js"));
const SAVE = "liuuj-oo-save-v1";

function makeSave({ level = 1, fill = "some", money } = {}) {
  const s = L.fresh();
  while (s.stage < level) {
    L.applyStageBoost(s, L.STAGE_BOOSTS[s.stage][0]);
    L.STAGES[s.stage - 1].cats.forEach((cat) => {
      while (L.slotCount(s, cat) < L.slotCap(s, cat)) {
        s.money = 1e6;
        L.buyItem(s, L.makeItem(cat, s.owned.length, s.stage, L.slotCount(s, cat), 0), Date.now());
        s.pickReadyAt = 0;
      }
    });
    L.applyPrestige(s);
  }
  L.applyStageBoost(s, L.STAGE_BOOSTS[level][0]);
  const target = { some: Math.round(L.slotsTotal(s) * 0.4), almost: L.slotsTotal(s) - 1, full: L.slotsTotal(s) }[fill] || 0;
  while (L.slotsFilled(s) < target) {
    const cat = L.STAGES[level - 1].cats.find((c) => !L.isCatFull(s, c));
    s.money = 1e6;
    L.buyItem(s, L.makeItem(cat, s.owned.length, level, L.slotCount(s, cat), 0), Date.now());
    s.pickReadyAt = 0;
  }
  return { ...s, muted: true, tut: 4, money: money == null ? 400 * level : money, pickReadyAt: 0, pickCdLeft: 0, catReadyAt: 0, catCdLeft: 0 };
}

class Game {
  constructor(page, touch) { this.page = page; this.touch = touch; }
  async open({ clock = true, ...build } = {}) {
    this.clocked = clock;
    const save = makeSave(build);
    await this.page.addInitScript((s) => {
      localStorage.setItem("liuuj-oo-save-v1", JSON.stringify(s));
      Math.random = () => 0.37;
    }, save);
    if (clock) await this.page.clock.install();
    await this.page.goto("/");
    await this.page.locator("#boot").waitFor({ state: "hidden" });
    await this.page.locator("#app").waitFor({ state: "visible" });
    await this.run(700);
    if (!build.keepFull && await this.page.locator("#fullModal").isVisible()) await this.press("#fullClose");
  }
  async run(ms) { if (this.clocked) await this.page.clock.runFor(ms); else await this.page.waitForTimeout(ms); }
  async skip(ms, settle = 200) { await this.page.clock.fastForward(ms); await this.page.clock.runFor(settle); }
  async press(sel) { const el = this.page.locator(sel); if (this.touch) await el.tap(); else await el.click(); }
  async pressActor(id) {
    for (let i = 0; i < 20; i++) {
      const at = await this.page.evaluate((key) => {
        const el = document.getElementById(key), r = el.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        return document.elementFromPoint(x, y) === el ? { x, y } : null;
      }, id);
      if (at) { if (this.touch) await this.page.touchscreen.tap(at.x, at.y); else await this.page.mouse.click(at.x, at.y); return; }
      await this.run(250);
    }
  }
  async has(feature) {
    return this.page.evaluate((name) => name === "sell choices" && !!(window.LIUU && window.LIUU.act && window.LIUU.act.sellItem), feature);
  }
  async buy(name) {
    await this.press("#choiceBadge");
    await this.page.locator("#choiceModal").waitFor({ state: "visible" });
    await this.run(400);
    const btn = this.page.locator("#cards").getByRole("button", { name, disabled: false }).first();
    if (!(await btn.count())) { await this.press("#choiceClose"); return false; }
    if (this.touch) await btn.tap(); else await btn.click();
    await this.run(500);
    return true;
  }
  async openMarket() { await this.press("#choiceBadge"); await this.page.locator("#choiceModal").waitFor({ state: "visible" }); await this.run(500); }
  async openManualSale() {
    await this.press("#sellBtn");
    await this.page.locator("#sellModal").waitFor({ state: "visible" });
    if (await this.page.locator("#saleTab").count()) await this.press("#saleTab");
    await this.page.locator("#saleList button").first().waitFor({ state: "visible" });
    await this.run(400);
  }
  async closeDialogs() {
    if (await this.page.locator("#sellNo").isVisible()) await this.press("#sellNo");
    await this.run(300);
  }
  async sellStore() {
    await this.press("#sellBtn");
    await this.page.locator("#sellModal").waitFor({ state: "visible" });
    await this.run(400);
    await this.press("#sellYes");
    await this.page.locator("#celeModal").waitFor({ state: "visible" });
    await this.run(500);
  }
}

const VIEWS = [
  { name: "phone", context: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  { name: "laptop", context: { viewport: { width: 1280, height: 800 } } },
];

async function shot(page, file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, animations: "allow" });
}

async function clip(browser, view, file, run) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const context = await browser.newContext({ ...view.context, recordVideo: { dir: path.dirname(file), size: view.context.viewport }, serviceWorkers: "block" });
  const page = await context.newPage();
  const game = new Game(page, !!view.context.hasTouch);
  try { await run(game, page); }
  finally {
    const video = page.video();
    await context.close();
    if (video) fs.renameSync(await video.path(), file);
  }
}

async function withPage(browser, view, fn) {
  const context = await browser.newContext({ ...view.context, serviceWorkers: "block" });
  const page = await context.newPage();
  const game = new Game(page, !!view.context.hasTouch);
  try { await fn(game, page); }
  finally { await context.close(); }
}

async function captureView(browser, view) {
  const dir = path.join(OUT, view.name);
  const take = (file, opts, act) => withPage(browser, view, async (game, page) => {
    await game.open(opts);
    await game.run(400);
    if (act) await act(game, page);
    await shot(page, path.join(dir, file));
  });

  for (const level of [1, 2, 3]) await take(`level-${level}.png`, { level, fill: "some" });
  await take("cat.png", { level: 1, fill: "some" }, (game) => game.run(1200));
  await take("marketplace.png", { level: 1, fill: "some" }, (game) => game.openMarket());
  await take("swap-card.png", { level: 1, fill: "full", money: 5000 }, (game) => game.openMarket());
  await take("store-full.png", { level: 1, fill: "full", money: 5000, keepFull: true, clock: false }, async (game, page) => {
    await page.locator("#fullModal").waitFor({ state: "visible" });
    await page.waitForTimeout(1600);
  });
  await take("manual-sale.png", { level: 1, fill: "some" }, async (game) => {
    if (await game.has("sell choices")) await game.openManualSale();
    else { await game.press("#tapSell"); await game.run(200); }
  });
  await take("influencer.png", { level: 1, fill: "some" }, async (game, page) => {
    for (let i = 0; i < 20 && !(await page.locator("#infHit").isVisible()); i++) await game.skip(10000);
    await game.run(600);
    if (await page.locator("#infHit").isVisible()) {
      await game.pressActor("infHit");
      for (let i = 0; i < 20; i++) {
        const phase = await page.evaluate(() => window.LIUU.visit && window.LIUU.visit.phase);
        if (phase === "film" || phase === "posted") break;
        await game.run(200);
      }
      await game.run(800);
    }
  });
  await take("ending.png", { level: 3, fill: "full", money: 5000 }, (game) => game.sellStore());
  await take("pick-cooling.png", { level: 1, fill: "some", money: 5000 }, (game) => game.buy(/^Buy/));
  await take("pick-ready.png", { level: 1, fill: "some", money: 5000 }, async (game) => {
    await game.buy(/^Buy/);
    await game.skip(L.pickCooldownMs({ stage: 1 }));
    await game.run(200);
  });

  await clip(browser, view, path.join(dir, "cat.webm"), async (g, page) => {
    await g.open({ level: 1, fill: "some", clock: false });
    await page.waitForTimeout(2800);
  });
  await clip(browser, view, path.join(dir, "pick-ring.webm"), async (g) => {
    await g.open({ level: 1, fill: "some", money: 5000, clock: false });
    await g.buy(/^Buy/);
    await g.page.waitForTimeout(L.pickCooldownMs({ stage: 1 }) + 900);
  });
}

(async () => {
  const server = await startServer({ root: ROOT });
  const browser = await chromium.launch();
  try {
    fs.mkdirSync(OUT, { recursive: true });
    for (const view of VIEWS) {
      view.context = { ...view.context, baseURL: server.url };
      await captureView(browser, view);
    }
    console.log("Wrote shots to " + OUT);
  } finally {
    await browser.close();
    await server.close();
  }
})().catch((err) => { console.error(err); process.exit(1); });
