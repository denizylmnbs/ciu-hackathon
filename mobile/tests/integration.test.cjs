const assert = require("node:assert/strict");
const { test } = require("node:test");
const dir = "../node_modules/.cache/ecocampus-test/";
const { createMockApi } = require(dir + "mocks/api.js");
const { api } = require(dir + "api/endpoints.js");
const { parseCampus, localInput } = require(dir + "api/time.js");
const { API_URL } = require(dir + "config.js");
const org = "organizer@example.test",
  a = "a@example.test",
  b = "b@example.test";

test("duyurular öğrenciye ve aşamaya özel, katılım ve sürede kayboluyor", async () => {
  let now = Date.now();
  const d = createMockApi(() => now);
  await d.login(org);
  const event = await d.createEvent("tree", now + 100, now + 500);
  await assert.rejects(d.notifications(), { error: "forbidden" });
  await d.login("organizer2@example.test");
  await assert.rejects(d.event(event.id), { error: "not_found" });
  await d.login(a);
  const first = await d.notifications();
  assert.equal(first.unreadCount, 1);
  assert.equal(first.items[0].phase, "upcoming");
  assert.ok(!("qr" in first.items[0]));
  await d.readNotification(event.id, "upcoming");
  assert.equal((await d.notifications()).unreadCount, 0);
  await d.login(b);
  assert.equal((await d.notifications()).unreadCount, 1);
  now += 100;
  await d.login(a);
  await assert.rejects(d.readNotification(event.id, "upcoming"), { error: "phase_changed" });
  const next = await d.notifications();
  assert.equal(next.unreadCount, 1);
  assert.equal(next.items.length, 1);
  assert.equal(next.items[0].phase, "started");
  await d.readNotification(event.id, "started");
  await d.readNotification(event.id, "started");
  assert.equal((await d.notifications()).unreadCount, 0);
  const result = await d.scan(event.qr);
  assert.equal(result.eventId, event.id);
  assert.equal(result.awarded, result.activity.points * result.multiplier + result.bonus);
  assert.deepEqual(await d.notifications(), { unreadCount: 0, items: [] });
  await assert.rejects(d.readNotification(event.id, "started"), { error: "not_found" });
  await d.login(org);
  assert.equal((await d.event(event.id)).participants, 1);
  await d.login(b);
  now += 400;
  assert.equal((await d.notifications()).items.length, 0);
});
test("iki görevli aynı fişi önizler, yalnız biri onaylar, bakiye korunur", async () => {
  const d = createMockApi();
  await d.login(a);
  const { voucher, newBalance } = await d.redeem((await d.rewards())[0].id);
  for (const id of ["staff", "staff2"]) {
    await d.login(id + "@example.test");
    assert.equal((await d.preview(voucher.code)).status, "active");
  }
  const first = d.confirm(voucher.code);
  await d.login("staff@example.test");
  const second = d.confirm(voucher.code);
  await assert.rejects(second, { error: "already_used" });
  assert.equal((await first).status, "used");
  await d.login(a);
  assert.equal((await d.me()).balance, newBalance);
  assert.equal((await d.vouchers())[0].status, "used");
});
test("yurt ortalaması ve kilit, fakülteden bağımsız katkı, tek geçen hafta birincisi", async () => {
  const d = createMockApi();
  const [first, second, empty] = d.dorms();
  assert.deepEqual([first.average, second.average, second.gap], [20, 15, 5]);
  assert.deepEqual([empty.rank, empty.gap, empty.average], [null, null, null]);
  await d.login(a);
  await d.chooseDorm(empty.id);
  await assert.rejects(d.chooseDorm(first.id), { error: "dorm_locked" });
  const { awarded } = await d.scan("ECO-CAN-001");
  const week = await d.competition("campus");
  assert.equal(week.contribution, awarded);
  assert.equal(week.dorm.students, 1);
  assert.deepEqual(week.dorm, (await d.competition("faculty")).dorm);
  // Unique ranks: last week has exactly one winning student and one winning dorm.
  assert.equal(week.previousWinners.people.length, 1);
  assert.equal(week.previousWinners.dorms.length, 1);
  await d.login(b);
  assert.equal((await d.competition("campus")).dorm, null);
  assert.equal(d.dorms().find((r) => r.id === empty.id).points, awarded);
});
test("Kıbrıs kış, yaz ve geçersiz saatler", () => {
  for (const [input, h] of [
    ["2026-01-01 12:00", 10],
    ["2026-07-01 12:00", 9],
  ]) {
    const value = parseCampus(input);
    assert.equal(new Date(value).getUTCHours(), h);
    assert.equal(localInput(value), input);
  }
  for (const invalid of ["2026-02-30 10:00", "2026-03-29 03:30", "2026-10-25 03:30"])
    assert.ok(Number.isNaN(parseCampus(invalid)));
});
test("HTTP detay, bildirim, 409 ve belirsiz onayda sadece önizleme", async (t) => {
  const id = require("node:crypto").randomUUID();
  const sent = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const path = url.slice(API_URL.length);
    sent.push([init.method, path, init.body && JSON.parse(init.body)]);
    if (path.endsWith("confirm")) throw Error();
    if (path.endsWith("read"))
      return Response.json({ error: "phase_changed", message: "Aşama değişti." }, { status: 409 });
    return Response.json({ status: "used" });
  });
  await api.event(id);
  await api.notifications();
  await assert.rejects(api.readNotification(id, "upcoming"), { status: 409, error: "phase_changed" });
  const code = "0".repeat(32);
  await assert.rejects(api.confirmWithCheck(code), /diğer görevli/);
  assert.deepEqual(sent, [
    ["GET", "/events/" + id, undefined],
    ["GET", "/me/notifications", undefined],
    ["PUT", "/me/notifications/" + id + "/read", { phase: "upcoming" }],
    ["POST", "/vouchers/confirm", { code }],
    ["POST", "/vouchers/preview", { code }],
  ]);
});

test("403 rol doğrulamasını tetikler, önceki hesabın gecikmiş 401 yanıtı yeni oturumu kapatmaz", async (t) => {
  const client = require(dir + "api/client.js");
  let expired = 0,
    forbidden = 0,
    release;
  client.setToken("first");
  client.setForbiddenHandler(() => forbidden++);
  client.setUnauthorizedHandler(() => expired++);
  t.after(() => {
    client.setToken(null);
    client.setForbiddenHandler(null);
    client.setUnauthorizedHandler(null);
  });
  t.mock.method(globalThis, "fetch", async (url) =>
    url.endsWith("/events")
      ? Response.json({ error: "forbidden" }, { status: 403 })
      : new Promise((resolve) => {
          release = resolve;
        }),
  );
  await assert.rejects(api.events(), { error: "forbidden", status: 403 });
  assert.equal(forbidden, 1);
  const pending = api.me();
  client.setToken("second");
  release(Response.json({ error: "unauthorized" }, { status: 401 }));
  await assert.rejects(pending, { status: 401 });
  assert.equal(expired, 0);
});
test("hafta değiştiğinde eşit puanda tek birinci kalır, puansız hafta kazanan üretmez", async () => {
  let now = Date.now();
  const d = createMockApi(() => now);
  now = Date.parse((await d.competition("campus")).weekEndsAt);
  for (const id of [a, b]) {
    await d.login(id);
    await d.scan("ECO-TREE-001");
  }
  now = Date.parse((await d.competition("campus")).weekEndsAt);
  const week = await d.competition("campus");
  // Unique ranks: equal points still produce exactly one winner.
  assert.equal(week.previousWinners.people.length, 1);
  assert.equal(week.me.points, 0);
  now = Date.parse(week.weekEndsAt);
  assert.deepEqual((await d.competition("campus")).previousWinners, { people: [], dorms: [] });
});
