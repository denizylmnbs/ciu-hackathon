const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createMockApi } = require("../node_modules/.cache/ecocampus-test/mocks/api.js");

test("Jackpot kampüs günü boyunca sabit kalır ve doğrulanan aktivite üç kat puan verir", async () => {
  let now = Date.parse("2026-12-18T08:00:00Z");
  const demo = createMockApi(() => now);
  const first = await demo.demoProgress();
  now += 2 * 60 * 60 * 1000;
  assert.deepEqual((await demo.demoProgress()).jackpot, first.jackpot);
  const { qrCodes } = await demo.demoActivities();
  const scan = await demo.scan(qrCodes[first.jackpot.code]);
  assert.equal(scan.awarded, first.jackpot.points * 3);
  assert.equal((await demo.demoProgress()).verifiedPoints, scan.awarded);
});

test("yedinci kampüs gününde seri bonusu bir kez gelir, harcama seviyeyi düşürmez", async () => {
  let now = Date.parse("2026-12-18T21:59:00Z");
  const demo = createMockApi(() => now);
  for (let index = 0; index < 7; index++) {
    await demo.scan("ECO-TREE-001");
    now += index === 0 ? 60_000 : 86_400_000;
  }
  const progress = await demo.demoProgress();
  const bonus = () =>
    demo.history().then((items) => items.filter((entry) => entry.reason === "Eco Streak bonusu"));
  assert.ok(progress.streak >= 7);
  assert.equal((await bonus()).length, 1);
  assert.equal((await bonus())[0].delta, progress.streakAward);

  await demo.scan("ECO-CAPS-001");
  const before = await demo.demoProgress();
  await demo.redeem((await demo.rewards())[0].id);
  const after = await demo.demoProgress();
  assert.equal((await bonus()).length, 1);
  assert.equal(after.verifiedPoints, before.verifiedPoints);
  assert.equal(after.level, before.level);

  now += 3 * 86_400_000;
  assert.equal((await demo.demoProgress()).streak, 0);
});
