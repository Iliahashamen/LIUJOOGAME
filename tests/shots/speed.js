// Speed checks. Not part of CI.
//   node tests/shots/speed.js [--root dir] [--label name] [--out file.json]
// Records compressed bytes before the first room, time to that room on a slow phone link, and frame rate on a slowed CPU.
const fs = require("node:fs");
const path = require("node:path");
const { chromium, devices } = require("@playwright/test");
const { startServer } = require("./serve");

const arg = (name, fallback) => { const i = process.argv.indexOf("--" + name); return i < 0 ? fallback : process.argv[i + 1]; };
const ROOT = path.resolve(arg("root", process.env.GAME_ROOT || path.join(__dirname, "../..")));
const LABEL = arg("label", path.basename(ROOT));
const OUT = arg("out", "");
const LIMIT = 120 * 1024;
// Chrome's "Slow 4G" preset, a typical slow phone connection.
const SLOW = { offline: false, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8, latency: 150 };
const PHONE = { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } };

async function roomVisible(page) {
  await page.waitForFunction(() => {
    const boot = document.getElementById("boot"), app = document.getElementById("app"), room = document.getElementById("room");
    if (!boot || !app || !room || !boot.hidden || app.hidden || room.width < 2) return false;
    const c = room.getContext("2d");
    const { data } = c.getImageData(Math.floor(room.width / 2), Math.floor(room.height / 2), 1, 1);
    return data[3] > 0;
  }, null, { timeout: 60000 });
}

function saveFor(level) {
  if (level <= 1) return null;
  return {
    v: 2, muted: true, money: 50000, stage: level, stars: level - 1,
    owned: [], runEarn: 0, lifeEarn: 0, last: Date.now(), speed: 1, prestigeCount: level - 1,
    pendingBoost: false, tut: 4, pickCdLeft: 0, pickReadyAt: 0, catCdLeft: 0, catReadyAt: 0,
  };
}

async function loadOnce(browser, url, { throttle = false, cpu = 1, level = 1 } = {}) {
  const context = await browser.newContext({ ...PHONE, serviceWorkers: "block" });
  const page = await context.newPage();
  const save = saveFor(level);
  if (save) await page.addInitScript((s) => localStorage.setItem("liuuj-oo-save-v1", JSON.stringify(s)), save);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  if (throttle) await cdp.send("Network.emulateNetworkConditions", SLOW);
  if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  const files = [];
  let encoded = 0, done = false;
  page.on("response", async (res) => {
    if (done) return;
    try {
      const sizes = await res.request().sizes();
      const bytes = sizes.responseBodySize + sizes.responseHeadersSize;
      encoded += bytes;
      files.push({ url: new URL(res.url()).pathname, bytes });
    } catch {}
  });
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await roomVisible(page);
  done = true;
  const ms = Date.now() - t0;
  await context.close();
  return { ms, encoded, files };
}

async function frames(browser, url, cpu, level = 1) {
  const context = await browser.newContext({ ...PHONE, serviceWorkers: "block" });
  const page = await context.newPage();
  const save = saveFor(level);
  if (save) await page.addInitScript((s) => localStorage.setItem("liuuj-oo-save-v1", JSON.stringify(s)), save);
  const cdp = await context.newCDPSession(page);
  if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  await page.goto(url);
  await roomVisible(page);
  await page.waitForTimeout(800);
  const sample = await page.evaluate(() => new Promise((resolve) => {
    const gaps = [];
    let last = performance.now(), n = 0;
    const tick = (now) => {
      gaps.push(now - last);
      last = now;
      if (++n < 180) requestAnimationFrame(tick);
      else {
        gaps.sort((a, b) => a - b);
        const sum = gaps.reduce((a, b) => a + b, 0);
        resolve({
          fps: +(1000 / (sum / gaps.length)).toFixed(1),
          p95ms: +gaps[Math.floor(gaps.length * 0.95)].toFixed(1),
          slow: gaps.filter((g) => g > 34).length,
        });
      }
    };
    requestAnimationFrame(tick);
  }));
  await context.close();
  return sample;
}

(async () => {
  const server = await startServer({ root: ROOT });
  const browser = await chromium.launch();
  try {
    const rooms = {};
    const levels = fs.existsSync(path.join(ROOT, "room2.js")) ? [1, 2, 3] : [1];
    for (const level of levels) {
      const cold = await loadOnce(browser, server.url + "/", { level });
      const slowRuns = [];
      for (let i = 0; i < 3; i++) slowRuns.push((await loadOnce(browser, server.url + "/", { throttle: true, level })).ms);
      slowRuns.sort((a, b) => a - b);
      rooms[level] = {
        compressedBytes: cold.encoded,
        underLimit: cold.encoded <= LIMIT,
        files: cold.files.sort((a, b) => b.bytes - a.bytes),
        slowPhoneMs: { median: slowRuns[1], runs: slowRuns },
        fps: {
          phone: await frames(browser, server.url + "/", 1, level),
          phoneCpu4x: await frames(browser, server.url + "/", 4, level),
          phoneCpu6x: await frames(browser, server.url + "/", 6, level),
        },
      };
    }
    const first = rooms[1];
    const report = {
      label: LABEL,
      root: ROOT,
      limitBytes: LIMIT,
      compressedBytes: first.compressedBytes,
      underLimit: first.underLimit,
      files: first.files,
      slowPhoneMs: first.slowPhoneMs,
      fps: first.fps,
      rooms,
    };
    const text = JSON.stringify(report, null, 2);
    console.log(text);
    if (OUT) fs.writeFileSync(OUT, text + "\n");
    if (!report.underLimit) process.exitCode = 2;
  } finally {
    await browser.close();
    await server.close();
  }
})().catch((err) => { console.error(err); process.exit(1); });
