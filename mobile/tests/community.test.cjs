const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createMockApi } = require("../node_modules/.cache/ecocampus-test/mocks/api.js");

test("Eco Lottery tekrar katılımda ikinci kez puan kesmez", async () => {
  const demo = createMockApi();
  const before = await demo.demoCommunity();
  await demo.enterDemoLottery();
  await assert.rejects(demo.enterDemoLottery(), /zaten katıldın/);
  const after = await demo.demoCommunity();
  assert.equal(after.lottery.entered, true);
  assert.equal(after.balance, before.balance - before.lottery.cost);
  assert.equal((await demo.me()).balance, after.balance);
  assert.equal((await demo.history())[0].delta, -before.lottery.cost);
});

test("Dorm Wars yalnızca doğrulanmış aktivite puanlarını yurt nüfusuna böler", async () => {
  const demo = createMockApi();
  await demo.chooseDorm(demo.dorms()[0].id);
  const score = (state) => state.standings.find(({ id }) => id === state.ownDorm);
  const before = score(await demo.demoCommunity());
  const scan = await demo.scan("ECO-TREE-001");
  await demo.enterDemoLottery();
  const after = await demo.demoCommunity();
  assert.equal(score(after).average, (before.points + scan.awarded) / before.students);
  assert.deepEqual(
    after.standings.map(({ average }) => average),
    after.standings.map(({ average }) => average).sort((left, right) => right - left),
  );
});
