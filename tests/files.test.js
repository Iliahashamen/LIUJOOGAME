import { it, expect } from "vitest";
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
it("every file the page and the offline copy name exists", () => {
  const ctx = { self: { addEventListener() {} } };
  require("vm").runInNewContext(read("sw.js") + ";self.list = ASSETS;", ctx);
  const html = [...read("index.html").matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map((m) => m[1]);
  const icons = JSON.parse(read("manifest.webmanifest")).icons.map((i) => i.src);
  [...ctx.self.list, ...html, ...icons].forEach((f) => expect(fs.existsSync(path.join(root, f)), f).toBe(true));
  const saved = [...ctx.self.list].map((f) => f.replace("./", ""));
  html.filter((f) => /\.(js|css|webp)$/.test(f)).forEach((f) => expect(saved, f).toContain(f));
});
it("the page and the README never mention the private kit", () => {
  const kit = fs.readdirSync(root).find((f) => /^shelf-/.test(f));
  ["index.html", "README.md", "sw.js", "ui.js"].forEach((f) => { expect(read(f)).not.toMatch(/admin/i); if (kit) expect(read(f)).not.toContain(kit); });
});
it("every interface icon is defined", () => {
  const html = read("index.html"), used = [...(html + read("ui.js")).matchAll(/["'#](i-[a-z]+)["']/g)].map((m) => m[1]);
  used.forEach((id) => expect(html).toContain('id="' + id + '"'));
});
