const { test } = require("node:test");
const assert = require("node:assert/strict");
const { api } = require("../node_modules/.cache/ecocampus-test/api/endpoints.js");
const { supportsV1, allows } = require("../node_modules/.cache/ecocampus-test/api/preview.js");
const { API_URL } = require("../node_modules/.cache/ecocampus-test/config.js");

test("v1 yolları, yetki, ISO tarihler, profil, eski ve yeni fiş kodları ve belirsiz onay", async (t) => {
  const id = "10000000-0000-4000-8000-000000000001";
  const body = { activityCode: "tree", startsAt: "2026-12-20T09:00:00Z", endsAt: "2026-12-20T10:00:00Z" };
  const event = { id, ...body, qr: "EVT-" + id, title: "Ağaç", participants: 0 };
  const old = "ABCD1234",
    fresh = "A".repeat(32);
  const requests = [];
  const expected = [
    ["GET", "/me", undefined, { user: { role: "organizer", publicId: id }, balance: 0 }],
    ["POST", "/events", body, event],
    ["GET", "/events", undefined, [event]],
    ["GET", "/me/events", undefined, [{ eventId: id, used: true }]],
    ["GET", "/competition?scope=global", undefined, { top: [], me: null }],
    ["GET", "/competition?scope=faculty", undefined, { top: [], me: null }],
    ["GET", "/profiles/" + id, undefined, { name: "Ada", points: 0, activities: [] }],
    [
      "POST",
      "/vouchers/preview",
      { code: old },
      { reward: { title: "Yemek", type: "yemek" }, status: "active" },
    ],
    [
      "POST",
      "/vouchers/preview",
      { code: fresh },
      { reward: { title: "Yemek", type: "yemek" }, status: "active" },
    ],
    ["POST", "/vouchers/confirm", { code: fresh }, null],
    [
      "POST",
      "/vouchers/preview",
      { code: fresh },
      { reward: { title: "Yemek", type: "yemek" }, status: "used" },
    ],
  ];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const response = expected[requests.length][3];
    requests.push([init.method, url.slice(API_URL.length), init.body && JSON.parse(init.body)]);
    if (!response) throw new Error("offline");
    return Response.json(response);
  });
  const me = await api.me();
  assert.ok(!supportsV1({ user: {} }));
  assert.ok(allows(me, "organizer") && !allows(me, "staff"));
  assert.equal((await api.createEvent(body)).qr, event.qr);
  assert.equal((await api.events())[0].id, id);
  assert.equal((await api.participation())[0].used, true);
  await api.competition("campus");
  await api.competition("faculty");
  assert.equal((await api.profile(id)).name, "Ada");
  assert.equal((await api.preview(old)).status, "active");
  await api.preview(fresh);
  await assert.rejects(api.confirm(fresh), /ulaşılamadı/);
  assert.equal((await api.preview(fresh)).status, "used");
  assert.deepEqual(
    requests,
    expected.map((row) => row.slice(0, 3)),
  );
});
