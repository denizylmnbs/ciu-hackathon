const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createMockApi } = require("../node_modules/.cache/ecocampus-test/mocks/api.js");

test("her QR yalnızca kendi aktivitesini ve puanını kaydeder", async () => {
  const demo = createMockApi();
  assert.deepEqual((await demo.activities()).slice(0, 2).map(({ code }) => code), ["recycle", "cleanup"]);
  const start = (await demo.me()).balance;

  const bottle = await demo.scan("ECO-RECYCLE-001");
  const cleanup = await demo.scan("ECO-CLEANUP-001");
  assert.equal(bottle.activity.code, "recycle");
  assert.equal(cleanup.activity.code, "cleanup");
  assert.equal(cleanup.newBalance, start + bottle.awarded + cleanup.awarded);
  assert.equal((await demo.me()).balance, cleanup.newBalance);
  assert.deepEqual((await demo.history()).slice(0, 2).map(({ delta }) => delta), [cleanup.awarded, bottle.awarded]);
});

test("geçersiz veya tekrar tarama bakiyeyi ve geçmişi değiştirmez", async () => {
  const demo = createMockApi();
  await demo.scan("ECO-CLEANUP-001");
  const balance = (await demo.me()).balance;
  const history = await demo.history();

  await assert.rejects(demo.scan("UNKNOWN"), /kataloğunda yok/);
  await assert.rejects(demo.scan(" ECO-CLEANUP-001 "), /zaten okuttun/);
  assert.equal((await demo.me()).balance, balance);
  assert.deepEqual(await demo.history(), history);
});
