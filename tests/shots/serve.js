// Static server that answers like GitHub Pages: gzip level 5 for text, images as they are, no Brotli.
// node tests/shots/serve.js [--root dir] [--port 4173]
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const zlib = require("node:zlib");
const http = require("node:http");
const http2 = require("node:http2");
const { execFileSync } = require("node:child_process");

const REPO = path.resolve(__dirname, "../..");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml",
  ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
};
const TEXT = new Set([".html", ".css", ".js", ".json", ".webmanifest", ".svg", ".txt"]);

function selfSigned() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "liuu-cert-"));
  const key = path.join(dir, "key.pem"), cert = path.join(dir, "cert.pem");
  execFileSync("openssl", ["req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes",
    "-keyout", key, "-out", cert, "-days", "2", "-subj", "/CN=localhost"], { stdio: "ignore" });
  const pair = { key: fs.readFileSync(key), cert: fs.readFileSync(cert) };
  fs.rmSync(dir, { recursive: true, force: true });
  return pair;
}

function startServer({ root = REPO, port = 0, h2 = false } = {}) {
  const base = path.resolve(root);
  const packed = new Map();
  const handler = (req, res) => {
    let file;
    try { file = path.join(base, decodeURIComponent(new URL(req.url, "http://x").pathname)); } catch { file = ""; }
    if (file !== base && !file.startsWith(base + path.sep)) { res.writeHead(403); res.end(); return; }
    fs.stat(file, (err, st) => {
      if (!err && st.isDirectory()) file = path.join(file, "index.html");
      fs.readFile(file, (bad, raw) => {
        if (bad) { res.writeHead(404, { "content-type": "text/plain" }); res.end("Not found"); return; }
        const ext = path.extname(file);
        const head = { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "no-cache" };
        let body = raw;
        if (TEXT.has(ext) && /gzip/.test(req.headers["accept-encoding"] || "")) {
          const hit = packed.get(file);
          body = hit && hit.raw.equals(raw) ? hit.gz : zlib.gzipSync(raw, { level: 5 });
          packed.set(file, { raw, gz: body });
          head["content-encoding"] = "gzip";
          head.vary = "Accept-Encoding";
        }
        head["content-length"] = body.length;
        res.writeHead(200, head);
        res.end(req.method === "HEAD" ? undefined : body);
      });
    });
  };
  const server = h2 ? http2.createSecureServer({ ...selfSigned(), allowHTTP1: true }, handler) : http.createServer(handler);
  return new Promise((resolve, reject) => {
    server.on("error", reject);
    server.listen(port, "127.0.0.1", () => resolve({
      url: `${h2 ? "https" : "http"}://127.0.0.1:${server.address().port}`,
      close: () => new Promise((done) => { server.close(done); if (server.closeAllConnections) server.closeAllConnections(); else done(); }),
    }));
  });
}

module.exports = { startServer };

if (require.main === module) {
  const arg = (name, fallback) => { const i = process.argv.indexOf("--" + name); return i < 0 ? fallback : process.argv[i + 1]; };
  startServer({ root: arg("root", process.env.GAME_ROOT || REPO), port: Number(arg("port", 4173)) })
    .then((s) => console.log("Serving " + s.url));
}
