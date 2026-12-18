const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createMockApi } = require("../node_modules/.cache/ecocampus-test/mocks/api.js");

test("Sponsor ve Lottery aynı bakiyeyi kullanır ve tekrarlı katılım ikinci kez kesmez", async () => {
  const demo = createMockApi();
  const before = await demo.demoCommunity();
  const goal = before.goals[0];
  await assert.rejects(demo.contributeToDemoGoal(goal.id, -1), /Pozitif/);
  await assert.rejects(demo.contributeToDemoGoal(goal.id, 0.5), /Pozitif/);
  await assert.rejects(demo.contributeToDemoGoal(goal.id, goal.target), /aşamaz/);
  await assert.rejects(demo.contributeToDemoGoal(goal.id, before.balance + 1), /Yetersiz/);
  assert.deepEqual(await demo.demoCommunity(), before);

  await demo.contributeToDemoGoal(goal.id, 30);
  await demo.enterDemoLottery();
  await assert.rejects(demo.enterDemoLottery(), /zaten katıldın/);
  const after = await demo.demoCommunity();
  assert.equal(after.goals[0].collected, goal.collected + 30);
  assert.equal(after.lottery.entered, true);
  assert.equal(after.balance, before.balance - 50);
  assert.equal((await demo.me()).balance, after.balance);
  assert.deepEqual(
    (await demo.history()).slice(0, 2).map(({ delta }) => delta),
    [-20, -30],
  );
});

test("Dorm Wars yalnızca doğrulanmış aktivite puanlarını yurt nüfusuna böler", async () => {
  const demo = createMockApi();
  await demo.chooseDorm(demo.dorms()[0].id);
  const score = (state) => state.standings.find(({ id }) => id === state.ownDorm);
  const before = score(await demo.demoCommunity());
  const scan = await demo.scan("ECO-TREE-001");
  await demo.enterDemoLottery();
  await demo.contributeToDemoGoal((await demo.demoCommunity()).goals[1].id, 5);
  const after = await demo.demoCommunity();
  assert.equal(score(after).average, (before.points + scan.awarded) / before.students);
  assert.deepEqual(
    after.standings.map(({ average }) => average),
    after.standings.map(({ average }) => average).sort((left, right) => right - left),
  );
});
