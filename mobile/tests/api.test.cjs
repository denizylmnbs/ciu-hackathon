const assert = require("node:assert/strict");
const { once } = require("node:events");
const { createServer } = require("node:http");
const { test } = require("node:test");

test("mobil uygulama gerçek API kipinde sözleşmedeki yolları ve Bearer oturumunu kullanır", async (t) => {
  const received = [];
  const responses = [
    [200, { token: "fixture-token", user: { id: "u", name: "Alp", email: "alp@campus.edu" } }],
    [200, { awarded: 20, newBalance: 30, activity: { code: "recycle", title: "Şişe", points: 20 } }],
    [200, { voucher: { id: "voucher", code: "ECO-123" }, newBalance: 5 }],
    [200, [{ rank: 14, name: "Ece", points: 20 }, { rank: 14, name: "Ece", points: 20 }]],
    [200, { earned: 120, streakDays: 4, nextLevel: "Silver", nextAt: 200 }],
    [200, { dormId: "dorm" }],
    [200, { status: "pending" }],
    [200, { raised: 55, newBalance: 10 }],
    [200, { entered: true, newBalance: 0 }],
    [409, { error: "cooldown", message: "Biraz sonra tekrar dene." }],
    [401, { error: "unauthorized", message: "Oturum süresi doldu." }],
  ];
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    received.push([req.method, req.url, req.headers.authorization ?? null, raw ? JSON.parse(raw) : null]);
    const [status, body] = responses.shift() ?? [500, { message: "Beklenmeyen istek" }];
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  });

  server.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const config = require("../node_modules/.cache/ecocampus-test/config.js");
  assert.equal(config.USE_MOCKS, false);
  config.API_URL = `http://127.0.0.1:${server.address().port}/api`;

  const { api } = require("../node_modules/.cache/ecocampus-test/api/endpoints.js");
  const { setToken, setUnauthorizedHandler } = require("../node_modules/.cache/ecocampus-test/api/client.js");
  assert.throws(() => api.demoActivities(), /demo modunda/);
  assert.throws(() => api.demoProgress(), /demo modunda/);
  assert.throws(() => api.demoCommunity(), /demo modunda/);
  let expired = false;
  setUnauthorizedHandler(() => { expired = true; });
  const login = await api.login("alp@campus.edu", "test-password");
  setToken(login.token);

  assert.equal((await api.scan("ECO-SISE")).awarded, 20);
  assert.equal((await api.redeem("yemek")).voucher.code, "ECO-123");
  assert.equal(api.useVoucher, undefined);
  const board = await api.leaderboard("faculty");
  assert.equal(board.length, 2);
  const progress = await api.progress();
  assert.equal(progress.verifiedPoints, 120);
  assert.equal(progress.streak, 4);
  assert.equal(progress.nextLevel.threshold, 200);
  await api.chooseDorm("dorm");
  await api.report({ location: "A", description: "Sızıntı" });
  await api.contribute("goal", 5, "request-id");
  await api.enterLottery("draw");
  await assert.rejects(api.scan("ECO-SISE"), /Biraz sonra/);
  assert.equal(expired, false);
  await assert.rejects(api.me(), /Oturum süresi/);
  assert.equal(expired, true);

  assert.deepEqual(received, [
    ["POST", "/api/auth/login", null, { email: "alp@campus.edu", password: "test-password" }],
    ["POST", "/api/activities/scan", "Bearer fixture-token", { qr: "ECO-SISE" }],
    ["POST", "/api/rewards/yemek/redeem", "Bearer fixture-token", null],
    ["GET", "/api/leaderboard?scope=faculty", "Bearer fixture-token", null],
    ["GET", "/api/progress", "Bearer fixture-token", null],
    ["PUT", "/api/me/dorm", "Bearer fixture-token", { dormId: "dorm" }],
    ["POST", "/api/reports", "Bearer fixture-token", { location: "A", description: "Sızıntı" }],
    ["POST", "/api/sponsors/goal/contribute", "Bearer fixture-token", { points: 5, requestId: "request-id" }],
    ["POST", "/api/lotteries/draw/enter", "Bearer fixture-token", null],
    ["POST", "/api/activities/scan", "Bearer fixture-token", { qr: "ECO-SISE" }],
    ["GET", "/api/me", "Bearer fixture-token", null],
  ]);
});
