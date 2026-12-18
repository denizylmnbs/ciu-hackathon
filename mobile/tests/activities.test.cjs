const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createMockApi } = require("../node_modules/.cache/ecocampus-test/mocks/api.js");

test("genişletilen kampüs kataloğundaki QR'lar aynı tarama akışından geçer", async () => {
  const demo = createMockApi();
  const { qrCodes } = await demo.demoActivities();
  for (const code of ["can", "caps", "battery", "tree"]) {
    const result = await demo.scan(qrCodes[code]);
    assert.equal(result.activity.code, code);
    const jackpot = (await demo.demoProgress()).jackpot;
    assert.equal(result.awarded, result.activity.points * (jackpot.code === code ? 3 : 1));
  }
});

test("kampüs aktivitesi beklemede puan vermez, sadece bir kez onaylanır", async () => {
  const demo = createMockApi();
  const original = (await demo.me()).balance;
  for (const code of ["last-seat", "small-room", "swap", "repair"]) {
    const before = (await demo.me()).balance;
    await assert.rejects(demo.approveDemoTask(code), /Onay bekleyen/);
    await assert.rejects(demo.submitDemoTask(code, " "), /açıklama/);
    await demo.submitDemoTask(code, "Demo açıklaması");
    assert.equal((await demo.me()).balance, before);
    const pending = (await demo.demoActivities()).tasks.find((task) => task.code === code);
    assert.equal(pending.status, "pending");
    assert.equal(pending.submittedNote, "Demo açıklaması");
    const result = await demo.approveDemoTask(code);
    assert.equal(result.newBalance, before + pending.points);
    await assert.rejects(demo.approveDemoTask(code), /Onay bekleyen/);
    await assert.rejects(demo.submitDemoTask(code, "İkinci gönderim"), /zaten gönderildi/);
  }
  assert.equal((await demo.me()).balance, original + 50);
});
