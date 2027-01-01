// Turns the smooth source pictures in tools/art into the pixel art that the game ships:
//   pack.png  every prop, 20x20, in a grid          pix.png  clothes, big props and the logo
//   pix.js    where each picture is                 index.html  the interface icons
// Run `node tools/bake.js` after changing a design in levels.js or a source picture. Needs Playwright's Chromium.
const fs = require("fs"), path = require("path"), http = require("http"), { chromium } = require("playwright");
const root = path.join(__dirname, ".."), TYPES = { ".js": "text/javascript", ".html": "text/html", ".webp": "image/webp", ".svg": "image/svg+xml" };
// Props that stand in the rooms: [name, size in pixels]
const BIG = { bicycle: 30, fountain: 32, "couch-and-lamp": 44, television: 20, toolbox: 20, ladder: 32, bucket: 16, "potted-plant": 26, "delivery-truck": 30, trophy: 24, castle: 34, peacock: 30, flamingo: 26, "palm-tree": 48, sailboat: 20, "motor-boat": 20, "umbrella-on-ground": 34, "mirror-ball": 18, helicopter: 24, "movie-camera": 20, rat: 16, "shopping-cart": 26, radio: 16, bouquet: 20, sunflower: 18, "black-cat": 20, chair: 24, mirror: 30, airplane: 18, "globe-showing-europe-africa": 20, soap: 14, yarn: 14, "artist-palette": 20, bed: 42 };

async function bake(BIG) {
  const A = window.LIUUArt, Q = window.LIUUPeople, L = window.LIUULogic, P = window.LIUUPack;
  const PAL = "000000 1b1638 2b2148 46305c 7a4a62 158968 1f1faa 222a5c 2c5b6d 3368dc 341e1a 37446e 38002c 3dabea 45b8b3 46c657 566a89 5becf1 663b93 683c34 800c53 839740 8b72de 8babbf 8cffde a36d3e ab1f65 c9ec85 ccac68 cce2e1 d22f1e e6336a f4b03c ff8142 ffda45 ffdba5 ffffff c98a50 e0b27c ff8fb0 ffc4d2 b9a0f0 0f5a4a 2c8a4a a8e6f4 f4ead8 9a8a90 5e5468 b8481c e8a088".split(" ").map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const near = (c) => { let best = PAL[0], gap = 1e9; for (const r of PAL) { const d = (r[0] - c[0]) ** 2 * 0.9 + (r[1] - c[1]) ** 2 * 1.3 + (r[2] - c[2]) ** 2 * 0.8; if (d < gap) { gap = d; best = r; } } return best; };
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  // Shrinks a drawing to w x h pixels, matches the palette, drops lone pixels and adds a one-pixel outline.
  function pixelate(draw, w, h, o) {
    const q = o || {}, z = 8, big = canvas(w * z, h * z), bc = big.getContext("2d"), out = canvas(w, h), oc = out.getContext("2d");
    bc.scale(z, z); draw(bc);
    const src = bc.getImageData(0, 0, w * z, h * z).data, img = oc.createImageData(w, h), on = new Array(w * h).fill(null);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let n = 0; const s = [0, 0, 0];
      for (let j = 0; j < z; j++) for (let i = 0; i < z; i++) { const k = ((y * z + j) * w * z + x * z + i) * 4, a = src[k + 3] / 255; n += a; for (let e = 0; e < 3; e++) s[e] += src[k + e] * a; }
      if (n < z * z * (q.thin || 0.45)) continue;
      const c = s.map((e) => e / n), m = (c[0] + c[1] + c[2]) / 3; // a little more colour and contrast than the source
      on[y * w + x] = near(c.map((e) => Math.max(0, Math.min(255, (m + (e - m) * 1.18 - 128) * 1.08 + 130))));
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { // a pixel unlike all its neighbours is noise
      const i = y * w + x, c = on[i], around = [on[i - 1], on[i + 1], on[i - w], on[i + w]];
      if (c && !around.includes(c) && around.every(Boolean)) { const twin = around.find((a, k) => around.indexOf(a) !== k); if (twin) on[i] = twin; }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, c = on[i] || (q.line !== false && ((x && on[i - 1]) || (x < w - 1 && on[i + 1]) || (y && on[i - w]) || (y < h - 1 && on[i + w])) ? [0, 0, 0] : null);
      if (c) { img.data.set([...c, 255], i * 4); }
    }
    oc.putImageData(img, 0, 0);
    return out;
  }
  const pen = (c) => new A.Pen(c, "#000000");
  const pic = (name, s) => pixelate((c) => Q.pic(pen(c), name, s / 2, s - 1.2, s - 2), s, s);
  const design = (id, s) => pixelate((c) => { const p = pen(c); p.at(s / 2, s / 2, 1, () => Q.art(p, L.DESIGN[id].art, s - 2)); }, s, s);
  const list = [];
  Object.values(L.CATS).map((c) => c.i).concat(["alarm-clock", "money-bag", "camera", "movie-camera", "crown", "red-heart", "glowing-star", "coin", "sparkles", "rat"]).filter((n, i, a) => a.indexOf(n) === i).forEach((n) => list.push([n + "@14", pic(n, 14)]));
  Object.entries(BIG).forEach(([n, s]) => list.push([n + "@big", pic(n, s)]));
  Object.keys(L.DESIGN).forEach((id) => { [14, 20, 28, 34].forEach((s) => list.push([id + "@" + s, design(id, s)])); });
  [[82, "logo"], [150, "logo-big"]].forEach(([w, name]) => { const s = (w - 4) / 420; list.push([name, pixelate((c) => { const p = pen(c); p.at(2, 1.5, s, () => { A.LOGO.word.forEach((d) => p.line(d, "#ffffff", w < 100 ? 13 : 12)); p.fill(A.LOGO.heart, "#d22f1e"); }); }, w, Math.ceil(134 * s) + 4, { line: false, thin: 0.36 })]); });
  // shelf packing, tallest first
  const W = 512, at = {}; let x = 0, y = 0, row = 0;
  list.sort((a, b) => b[1].height - a[1].height).forEach(([n, c]) => { if (x + c.width > W) { x = 0; y += row; row = 0; } at[n] = [x, y, c.width, c.height]; x += c.width; row = Math.max(row, c.height); });
  const sheet = canvas(W, y + row), sc = sheet.getContext("2d"); list.forEach(([n, c]) => sc.drawImage(c, at[n][0], at[n][1]));
  const cols = 14, rows = Math.ceil(P.names.length / cols), pack = canvas(cols * 20, rows * 20), pc = pack.getContext("2d");
  P.names.forEach((n, i) => pc.drawImage(pic(n, 20), (i % cols) * 20, Math.floor(i / cols) * 20));
  // The source picture of the team is a black silhouette, so this one is drawn by hand.
  const team = P.names.indexOf("busts-in-silhouette"), tx = (team % cols) * 20, ty = Math.floor(team / cols) * 20, block = (x, y, w, h, c) => { pc.fillStyle = c; pc.fillRect(tx + x, ty + y, w, h); };
  pc.clearRect(tx, ty, 20, 20);
  [[8, 2, "#f4b03c", "#a36d3e", "#3dabea", "#3368dc"], [1, 5, "#683c34", "#ffdba5", "#e6336a", "#ab1f65"]].forEach(([x, y, hair, skin, top, low]) => { block(x + 2, y, 7, 9, "#000"); block(x + 1, y + 1, 9, 7, "#000"); block(x, y + 8, 11, 7, "#000"); block(x + 2, y + 1, 7, 7, skin); block(x + 2, y + 1, 7, 3, hair); block(x + 2, y + 1, 2, 5, hair); block(x + 5, y + 5, 1, 1, "#000"); block(x + 8, y + 5, 1, 1, "#000"); block(x + 1, y + 9, 9, 5, top); block(x + 1, y + 12, 9, 2, low); });
  // interface icons: every <symbol> of icons.svg
  const src = await (await fetch("icons.svg")).text(), dom = new DOMParser().parseFromString(src, "image/svg+xml"), defs = new XMLSerializer().serializeToString(dom.querySelector("defs"));
  let icons = "";
  for (const s of dom.querySelectorAll("symbol")) {
    const i = new Image(); i.src = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="-2 -2 68 68">' + defs + s.innerHTML + "</svg>"); await i.decode();
    icons += '<symbol id="' + s.id + '" viewBox="0 0 20 20"><image width="20" height="20" style="image-rendering:pixelated" href="' + pixelate((c) => c.drawImage(i, 0, 0, 20, 20), 20, 20, { line: false }).toDataURL() + '"/></symbol>';
  }
  const app = canvas(32, 32), ac = app.getContext("2d");
  ac.fillStyle = "#e6336a"; ac.fillRect(0, 0, 32, 32); ac.fillStyle = "#ff8fb0"; for (let y = 0; y < 32; y += 4) for (let x = (y / 4) % 2 * 4; x < 32; x += 8) ac.fillRect(x, y, 4, 4);
  ac.drawImage(list.find((e) => e[0] === "shirts0@28")[1], 2, 2);
  return { pix: sheet.toDataURL(), pack: pack.toDataURL(), at, names: P.names, cols, rows, icons, app: app.toDataURL() };
}

(async () => {
  const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "text/plain" }); r.end(fs.readFileSync(f)); }).listen(0);
  const url = "http://localhost:" + server.address().port + "/tools/art/", browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined }), page = await browser.newPage();
  await page.goto(url + "bake.html"); await page.evaluate(() => window.LIUUPeople.ready);
  const r = await page.evaluate(bake, BIG), png = (d) => Buffer.from(d.split(",")[1], "base64");
  fs.writeFileSync(path.join(root, "pix.png"), png(r.pix)); fs.writeFileSync(path.join(root, "pack.png"), png(r.pack));
  fs.writeFileSync(path.join(root, "pix.js"), "// Made by tools/bake.js.\nwindow.LIUUPix = " + JSON.stringify({ at: r.at, names: r.names, cols: r.cols, rows: r.rows }) + ";\n");
  const index = path.join(root, "index.html");
  fs.writeFileSync(index, fs.readFileSync(index, "utf8").replace(/<!--ICONS-->[^]*<!--\/ICONS-->/, () => '<!--ICONS--><svg id="icons" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' + r.icons + "</svg><!--/ICONS-->"));
  for (const size of [192, 512]) fs.writeFileSync(path.join(root, "icon-" + size + ".png"), png(await page.evaluate(([app, size]) => new Promise((ok) => { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = c.height = size; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(i, 0, 0, size, size); ok(c.toDataURL()); }; i.src = app; }), [r.app, size])));
  await browser.close(); server.close();
  console.log(Object.keys(r.at).length, "pictures");
})();
