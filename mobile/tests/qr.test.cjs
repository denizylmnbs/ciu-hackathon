const assert = require("node:assert/strict");
const { test } = require("node:test");
const jsQR = require("jsqr");
const { encodeVoucherQr } = require("../node_modules/.cache/ecocampus-test/vouchers/qr.js");

for (const [kind, code] of [
  ["eski", "0".repeat(8)],
  ["uzun", "A".repeat(32)],
  ["etkinlik", "EVT-" + require("node:crypto").randomUUID()],
]) {
  test(kind + " QR modülleri orijinal metni çözüyor", () => {
    const { size, darkRuns } = encodeVoucherQr(code);
    const pixel = 4;
    const border = 4;
    const width = (size + border * 2) * pixel;
    const bitmap = new Uint8ClampedArray(width * width * 4).fill(255);
    for (const { row, start, length } of darkRuns) {
      for (let y = 0; y < pixel; y++) {
        for (let x = 0; x < length * pixel; x++) {
          const offset = (((row + border) * pixel + y) * width + (start + border) * pixel + x) * 4;
          bitmap.fill(0, offset, offset + 3);
        }
      }
    }
    assert.equal(jsQR(bitmap, width, width)?.data, code);
  });
}
