// Local rehearsal server. Expose only the compiled jury bundle.
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { gzipSync } = require("node:zlib");
const { spawnSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist", "jury");
if (!process.argv.includes("--serve")) {
  const result = spawnSync(process.execPath, [require.resolve("expo/bin/cli"), "export", "--platform", "web", "--output-dir", "dist/jury"], {
    stdio: "inherit", cwd: root, env: { ...process.env, EXPO_PUBLIC_JURY: "1", EXPO_OFFLINE: "1" },
  });
  if (result.status !== 0) process.exit(1);
}
const host = process.env.JURY_HOST || "127.0.0.1";
const port = Number(process.env.JURY_PORT || 8096);
const types = { ".js":"text/javascript", ".html":"text/html", ".css":"text/css", ".png":"image/png", ".ttf":"font/ttf", ".ico":"image/x-icon", ".woff2":"font/woff2", ".svg":"image/svg+xml" };
const files = new Map();
for (const name of fs.readdirSync(dist, {recursive:true})) {
  const type = types[path.extname(name)];
  if (!type) continue;
  const data = fs.readFileSync(path.join(dist, name));
  files.set("/" + name.split(path.sep).join("/"), { type, data, gzip: type.startsWith("text/") && gzipSync(data) });
}
http.createServer((req, res) => {
  const key = req.url.split("?")[0];
  const item = files.get(key) || (!key.includes(".") && files.get("/index.html"));
  if (!item) return res.writeHead(404).end();
  res.setHeader("Content-Type", item.type);
  res.setHeader("Cache-Control", "no-cache");
  if (item.gzip && req.headers["accept-encoding"]?.includes("gzip")) {
    res.setHeader("Content-Encoding", "gzip");
    res.end(item.gzip);
  } else res.end(item.data);
}).listen(port, host, () => console.log("http://" + host + ":" + port + "/"));
