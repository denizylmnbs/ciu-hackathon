const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createMockApi } = require("../node_modules/.cache/ecocampus-test/mocks/api.js");
const { summary, position, allows } = require("../node_modules/.cache/ecocampus-test/api/preview.js");
const { weekEnd, ranked } = require("../node_modules/.cache/ecocampus-test/mocks/week.js");
const org = "organizer@example.test",
  staff = "staff@example.test";
const a = "a@example.test",
  b = "b@example.test";

test("eşit puanlı iki Ece ayrı sıralarda (14, 15), yenileme ve sıralama değişiminde kimliklerini korur", async () => {
  const demo = createMockApi();
  const { rows, mine } = await demo.leaderboard();
  const tied = rows.filter((r) => r.points === rows[13].points);
  assert.equal(tied.length, 2);
  assert.deepEqual(tied.map((r) => r.rank), [14, 15]);
  assert.equal(tied[1].gap, 0);
  assert.equal(rows[15].rank, 16);
  assert.deepEqual(tied, (await demo.leaderboard()).rows.slice(13, 15));
  assert.equal(tied[0].name, tied[1].name);
  assert.equal(new Set(rows.map((r) => r.publicId)).size, rows.length);
  const titles = async (list) =>
    Promise.all(list.map(async (r) => (await demo.profile(r.publicId)).activities[0].title));
  const before = await titles(tied);
  assert.notEqual(before[0], before[1]);
  assert.equal(summary(rows, mine).length, 4);
  assert.equal(summary(rows, rows[1].publicId).length, 3);
  await demo.scan("ECO-TREE-001");
  const ids = tied.map((r) => r.publicId);
  const refreshed = (await demo.leaderboard()).rows.filter((r) => ids.includes(r.publicId));
  assert.deepEqual(refreshed.map((r) => r.rank), [15, 16]);
  assert.deepEqual(await titles(refreshed), before);
  assert.ok((await demo.leaderboard("faculty")).rows.length < rows.length);
});

test("etkinlik zaman aralığı, iki öğrenci, yeniden giriş ve eşzamanlı tarama", async () => {
  let now = Date.now();
  const demo = createMockApi(() => now);
  await assert.rejects(demo.events(), /yetkin/);
  await assert.rejects(demo.register(org, "Sahte"), /kayıtlı/);
  await demo.login(org);
  assert.equal(allows(await demo.me(), "staff"), false);
  await assert.rejects(demo.createEvent("can", now, now), /başlangıç/);
  const { qr } = await demo.createEvent("can", now + 1, now + 1000);
  await demo.login(a);
  await assert.rejects(demo.scan(qr), /başlamadı/);
  now++;
  const pair = await Promise.allSettled([demo.scan(qr), demo.scan(qr)]);
  assert.deepEqual(
    pair.map((r) => r.status),
    ["fulfilled", "rejected"],
  );
  await demo.login(b);
  assert.deepEqual(await demo.participation(), []);
  assert.equal((await demo.history()).length, 1);
  await demo.scan(qr);
  await demo.login(a);
  assert.equal((await demo.participation()).length, 1);
  await assert.rejects(demo.scan(qr), /zaten/);
  await demo.login(org);
  assert.equal((await demo.events())[0].participants, 2);
  now += 999;
  await demo.login("c@example.test");
  await assert.rejects(demo.scan(qr), /doldu/);
});

test("önizlemeden vazgeçme fişi korur, görevli bir kez onaylar", async () => {
  const demo = createMockApi();
  await demo.login(a);
  const { voucher } = await demo.redeem((await demo.rewards())[0].id);
  for (const email of [a, b, org]) {
    await demo.login(email);
    await assert.rejects(demo.preview(voucher.code), /yetkin/);
    await assert.rejects(demo.confirm(voucher.code), /yetkin/);
  }
  await demo.login(staff);
  assert.deepEqual(await demo.vouchers(), []);
  await assert.rejects(demo.preview("bad"), /bulunamadı/);
  assert.equal((await demo.preview(voucher.code)).reward.title, "Yemek fişi");
  await demo.login(a);
  assert.equal((await demo.vouchers())[0].status, "active");
  await demo.login(staff);
  await demo.preview(voucher.code);
  const pair = await Promise.allSettled([demo.confirm(voucher.code), demo.confirm(voucher.code)]);
  assert.deepEqual(
    pair.map((r) => r.status),
    ["fulfilled", "rejected"],
  );
  assert.equal((await demo.preview(voucher.code)).status, "used");
  await demo.login(a);
  assert.equal((await demo.vouchers())[0].status, "used");
});

test("doğrulanmış son beş aktivite, gizlilik, harcama ve Kıbrıs hafta geçişi", async () => {
  let now = Date.parse("2026-03-29T20:59:59Z");
  const demo = createMockApi(() => now);
  const { mine } = await demo.leaderboard();
  assert.deepEqual((await demo.profile(mine)).activities, []);
  for (const code of Object.values((await demo.demoActivities()).qrCodes)) {
    await demo.scan(code);
    now++;
  }
  const profile = await demo.profile(mine);
  assert.deepEqual(Object.keys(profile).sort(), ["activities", "name", "points"]);
  assert.equal(profile.activities.length, 5);
  assert.deepEqual(Object.keys(profile.activities[0]).sort(), ["createdAt", "title"]);
  assert.equal(profile.activities[0].title, "Ağaç dikme etkinliği");
  const before = await demo.leaderboard();
  const dorm = await demo.demoCommunity();
  await demo.redeem((await demo.rewards())[0].id);
  assert.deepEqual(await demo.leaderboard(), before);
  assert.deepEqual((await demo.demoCommunity()).standings, dorm.standings);
  const wallet = (await demo.me()).balance;
  now = Date.parse("2026-03-29T21:00:00Z");
  assert.equal(Date.parse(before.endsAt), now);
  assert.equal((await demo.me()).balance, wallet);
  assert.equal((await demo.profile(mine)).points, 0);
  assert.equal((await demo.demoCommunity()).contribution, 0);
  assert.equal(weekEnd(Date.parse("2026-10-25T21:59:59Z")), Date.parse("2026-10-25T22:00:00Z"));
});

test("sıralar benzersiz: eşit puan ayrı sıra alır, fark bir üst satıra göre", () => {
  assert.deepEqual(
    ranked([5, 5, 3, 3].map((points) => ({ points }))).map((r) => r.rank),
    [1, 2, 3, 4],
  );
  assert.deepEqual(
    ranked([5, 5, 3].map((points) => ({ points }))).map((r) => r.gap),
    [null, 0, 2],
  );
  assert.match(position([5, 5, 3], 5), /önce ulaştı/);
  assert.match(position([5, 5, 3], 5, 0), /Eşit puan/);
  assert.match(position([5, 5, 3, 3], 3, 2), /fark 2/);
});
