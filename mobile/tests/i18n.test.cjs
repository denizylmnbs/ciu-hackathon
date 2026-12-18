// English mode: every Turkish message the server can send must have an English entry in src/i18n.tsx.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..", "..");
const dictionary = fs.readFileSync(path.join(__dirname, "..", "src", "i18n.tsx"), "utf8");
const keys = new Set(
  [...dictionary.matchAll(/^\s*(?:"((?:[^"\\]|\\.)*)"|([A-Za-zÇĞİÖŞÜçğıöşü]+)):\s*"/gm)].map((m) => m[1] ?? m[2]),
);

function files(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return fs.statSync(p).isDirectory() ? files(p) : /\.(ts|sql)$/.test(f) ? [p] : [];
  });
}

test("sunucunun Türkçe hata ve bildirim metinlerinin İngilizcesi var", (t) => {
  const sources = [...files(path.join(root, "backend", "src")), ...files(path.join(root, "backend", "supabase", "migrations"))];
  if (!sources.length) return t.skip("backend klasörü yok");
  const messages = new Set();
  for (const file of sources) {
    const text = fs.readFileSync(file, "utf8");
    for (const m of text.matchAll(/ApiError\(\d+,\s*"[a-z_]+",\s*"([^"]+)"/g)) messages.add(m[1]);
    for (const m of text.matchAll(/'message',case when .*? then '([^']+)' else '([^']+)' end/g)) {
      messages.add(m[1]);
      messages.add(m[2]);
    }
  }
  assert.ok(messages.size > 10);
  assert.deepEqual([...messages].filter((m) => !keys.has(m)), []);
});
