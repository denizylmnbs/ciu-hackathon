const assert = require("node:assert/strict");
const { test } = require("node:test");

test("mobil ekranların kullandığı API kayıt, QR, fiş ve topluluk demo akışını uçtan uca tamamlar", async () => {
  require("../node_modules/.cache/ecocampus-test/config.js").USE_MOCKS = true;
  const { api } = require("../node_modules/.cache/ecocampus-test/api/endpoints.js");

  const { user } = await api.register("alp@campus.edu", "demo-password", "Alp");
  assert.equal(user.name, "Alp");
  const initial = await api.me();
  assert.equal(initial.user.email, user.email);

  const scan = await api.scan("ECO-RECYCLE-001");
  assert.equal(scan.newBalance, initial.balance + scan.awarded);
  assert.equal((await api.history())[0].delta, scan.awarded);
  await assert.rejects(api.scan("ECO-RECYCLE-001"), /zaten okuttun/);

  const [reward] = await api.rewards();
  const redemption = await api.redeem(reward.id);
  assert.equal(redemption.newBalance, scan.newBalance - reward.cost);
  const active = (await api.vouchers()).find(({ id }) => id === redemption.voucher.id);
  assert.equal(active.status, "active");
  await api.login("staff@example.test");
  await api.preview(active.code);
  await api.confirm(active.code);
  await api.login("alp@campus.edu");
  assert.equal((await api.vouchers())[0].status, "used");

  const community = await api.community();
  assert.equal("goals" in community, false);
  const [draw] = community.lotteries;
  await api.enterLottery(draw.id);
  assert.equal((await api.me()).balance, redemption.newBalance - draw.cost);
});
