const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createMockApi } = require("../node_modules/.cache/ecocampus-test/mocks/api.js");

test("QR puanından sonra fiş alınır, bakiye, geçmiş ve stok güncellenir", async () => {
  const demo = createMockApi();
  await demo.register("alp@campus.edu", "Alp");
  const scan = await demo.scan("ECO-RECYCLE-001");
  const [reward] = await demo.rewards();

  const redemption = await demo.redeem(reward.id);
  assert.equal(redemption.newBalance, scan.newBalance - reward.cost);
  assert.equal((await demo.history())[0].delta, -reward.cost);
  assert.equal((await demo.rewards())[0].stock, reward.stock - 1);

  const [voucher] = await demo.vouchers();
  assert.equal(voucher.code, redemption.voucher.code);
  assert.equal(voucher.status, "active");
  await demo.login("staff@example.test");
  await demo.preview(voucher.code);
  await demo.confirm(voucher.code);
  await demo.login("alp@campus.edu");
  assert.equal((await demo.vouchers())[0].status, "used");
});

test("yetersiz puan veya geçersiz fiş bakiyeyi ve stoğu değiştirmez", async () => {
  const demo = createMockApi();
  await demo.redeem((await demo.rewards())[0].id);
  const rewards = await demo.rewards();
  const history = await demo.history();

  await assert.rejects(demo.redeem((await demo.rewards())[0].id), /Yetersiz/);
  await assert.rejects(demo.redeem("bilinmeyen"), /bulunamadı/);
  await assert.rejects(demo.confirm("bilinmeyen"), /yetkin/);
  assert.deepEqual(await demo.rewards(), rewards);
  assert.deepEqual(await demo.history(), history);
});
