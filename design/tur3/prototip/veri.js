/* EcoCampus Tur 3 prototipi — ÖRNEK VERİ + SAHTE API
   Gerçek sunucuya bağlanmaz, gerçek QR veya fiş üretmez. Tüm adlar, kodlar ve kimlikler uydurma test verisidir.
   Yanıt biçimleri Deniz'in docs/API.md v1 kopyasını izler. "VARSAYIM" yazan alanlar v1'de tanımlı değildir. */
(function () {
  const MIN = 60000, HOUR = 3600000;
  const T = (s) => Date.parse(s);
  const uid = (n) => "10000000-0000-4000-8000-" + String(n).padStart(12, "0");
  const did = (n) => "20000000-0000-4000-8000-" + String(n).padStart(12, "0");
  const eid = (n) => "30000000-0000-4000-8000-" + String(n).padStart(12, "0");

  const ACTIVITIES = [
    { code: "tree", title: "Ağaç dikimi", points: 50, verification: "qr" },
    { code: "cleanup", title: "Kampüs temizliği", points: 30, verification: "qr" },
    { code: "battery", title: "Pil teslimi", points: 15, verification: "qr" },
    { code: "caps", title: "Kapak toplama", points: 10, verification: "qr" },
    { code: "recycle", title: "Plastik şişe teslimi", points: 10, verification: "qr" },
    { code: "repair", title: "Yurt arıza bildirimi", points: 20, verification: "report" },
  ];
  const act = (code) => ACTIVITIES.find((a) => a.code === code);

  function person(n, name, points, faculty, acts) {
    return { publicId: uid(n), name, points, faculty, activities: acts || [] };
  }
  const A = (t, d) => ({ title: t, createdAt: d });

  function initial() {
    return {
      now: T("2026-12-18T12:10:00Z"), // Cuma 14:10 Kıbrıs
      weekEndsAt: T("2026-12-20T22:00:00Z"), // Pazartesi 00.00 Kıbrıs
      week: 51,
      net: "normal", // normal | yavas | kesik
      expireNext: false, // bir sonraki istek 401 döner
      profileMode: "normal", // normal | bos | yok | hata
      phaseRace: false, // okuma sırasında aşama değişsin
      orgEmpty: false,
      accounts: {
        A: { id: uid(901), email: "ogrenci.a@ornek.test", name: "Elif Demir", publicId: uid(9), role: "student", balance: 320, earned: 360, streakDays: 6, scannedToday: false, faculty: "f1", dorm: did(1) },
        B: { id: uid(902), email: "ogrenci.b@ornek.test", name: "Mert Kaya", publicId: uid(16), role: "student", balance: 90, earned: 120, streakDays: 2, scannedToday: false, faculty: null, dorm: null },
        ORG: { id: uid(903), email: "organizator@ornek.test", name: "Etkinlik Ekibi", publicId: uid(903), role: "organizer" },
        S1: { id: uid(904), email: "gorevli.1@ornek.test", name: "Görevli Bir", publicId: uid(904), role: "staff" },
        S2: { id: uid(905), email: "gorevli.2@ornek.test", name: "Görevli İki", publicId: uid(905), role: "staff" },
      },
      people: [
        person(1, "Zeynep Arslan", 340, "f1", [A("Ağaç dikimi", "2026-12-18T07:40:00Z"), A("Pil teslimi", "2026-12-17T09:10:00Z"), A("Kampüs temizliği", "2026-12-16T12:00:00Z"), A("Kapak toplama", "2026-12-15T08:30:00Z"), A("Plastik şişe teslimi", "2026-12-14T10:00:00Z")]),
        person(2, "Ayşegül Karaosmanoğlu-Büyükşahin", 300, "f2", [A("Kampüs temizliği", "2026-12-17T11:00:00Z"), A("Ağaç dikimi", "2026-12-16T08:00:00Z")]),
        person(3, "Can Yıldız", 280, "f1", [A("Pil teslimi", "2026-12-17T07:00:00Z")]),
        person(4, "Burak Sevim", 250, "f3", [A("Kapak toplama", "2026-12-16T09:00:00Z")]),
        person(5, "Deren Aksoy", 240, "f1", [A("Plastik şişe teslimi", "2026-12-15T10:00:00Z")]),
        person(6, "Onur Tekin", 220, "f2", [A("Ağaç dikimi", "2026-12-14T09:00:00Z")]),
        person(7, "Selin Öztürk", 200, "f3", [A("Kampüs temizliği", "2026-12-17T12:00:00Z")]),
        person(8, "Kerem Aydın", 180, "f2", [A("Pil teslimi", "2026-12-16T13:00:00Z")]),
        person(9, "Elif Demir", 150, "f1", [A("Kampüs temizliği", "2026-12-17T12:30:00Z"), A("Pil teslimi", "2026-12-16T09:20:00Z"), A("Kapak toplama", "2026-12-15T08:10:00Z"), A("Ağaç dikimi", "2026-12-11T09:00:00Z"), A("Plastik şişe teslimi", "2026-12-09T10:00:00Z")]),
        person(10, "Muhammed Emin Özdemiroğlu", 130, "f3", [A("Kapak toplama", "2026-12-17T10:00:00Z")]),
        person(11, "Gizem Çelik", 120, "f1", [A("Plastik şişe teslimi", "2026-12-16T10:00:00Z")]),
        person(12, "Baran Koç", 100, "f2", [A("Pil teslimi", "2026-12-15T10:00:00Z")]),
        person(13, "İrem Şahin", 90, "f3", [A("Ağaç dikimi", "2026-12-14T10:00:00Z")]),
        person(14, "Ada", 80, "f1", [A("Ağaç dikimi", "2026-12-17T08:00:00Z"), A("Kapak toplama", "2026-12-15T09:00:00Z"), A("Kampüs temizliği", "2026-12-10T12:00:00Z")]),
        person(15, "Ada", 80, "f2", [A("Pil teslimi", "2026-12-16T14:00:00Z"), A("Plastik şişe teslimi", "2026-12-12T10:30:00Z")]),
        person(16, "Mert Kaya", 70, null, [A("Plastik şişe teslimi", "2026-12-17T15:00:00Z"), A("Kapak toplama", "2026-12-15T15:00:00Z")]),
        person(17, "Ece Tunalı", 60, "f1", [A("Kapak toplama", "2026-12-16T11:00:00Z")]),
        person(18, "Kaan Er", 40, "f3", [A("Plastik şişe teslimi", "2026-12-14T11:00:00Z")]),
      ],
      boardScenario: "normal",
      dorms: [
        { id: did(1), name: "Alasya Yurdu", students: 10, points: 200 },
        { id: did(2), name: "Girne Yurdu", students: 20, points: 300 },
        { id: did(3), name: "Lefke Evleri", students: 25, points: 376 },
        { id: did(4), name: "Dereboyu Yurdu", students: 24, points: 359 },
        { id: did(5), name: "Bellapais Yurdu", students: 0, points: 0 },
        { id: did(6), name: "Vuni Yurdu", students: 15, points: 120 },
      ],
      contribution: { A: 150, B: 0 },
      // VARSAYIM: v1 örneği boş dizi gösteriyor; satırların ad içerdiği Deniz'le teyit edilecek.
      previousWinners: { people: [{ publicId: uid(1), name: "Zeynep Arslan", points: 410 }], dorms: [{ id: did(2), name: "Girne Yurdu", average: 17.5 }] },
      events: [
        { id: eid(1), activityCode: "tree", title: "Ağaç dikimi", startsAt: "2026-12-18T13:00:00Z", endsAt: "2026-12-18T14:00:00Z", qr: "EVT-" + eid(101), participants: 0, joined: [] },
        { id: eid(2), activityCode: "cleanup", title: "Kampüs temizliği", startsAt: "2026-12-18T11:30:00Z", endsAt: "2026-12-18T13:30:00Z", qr: "EVT-" + eid(102), participants: 23, joined: [] },
        { id: eid(3), activityCode: "battery", title: "Pil teslimi", startsAt: "2026-12-17T08:00:00Z", endsAt: "2026-12-17T10:00:00Z", qr: "EVT-" + eid(103), participants: 41, joined: [] },
        { id: eid(4), activityCode: "caps", title: "Kapak toplama", startsAt: "2026-12-19T07:00:00Z", endsAt: "2026-12-19T09:00:00Z", qr: "EVT-" + eid(104), participants: 0, joined: [] },
      ],
      reads: { A: [], B: [eid(2) + ":started"] },
      campusScans: { A: { caps: T("2026-12-18T07:00:00Z") }, B: {} },
      jackpot: { date: "2026-12-18", code: "cleanup", title: "Kampüs temizliği", multiplier: 3 },
      rewards: [
        { id: "r1", title: "Yemekhane fişi", type: "yemek", cost: 50, stock: 99, img: "reward-meal" },
        { id: "r2", title: "Çamaşırhane fişi", type: "çamaşır", cost: 40, stock: 12, img: "reward-laundry" },
        { id: "r3", title: "Kahve fişi", type: "kafe", cost: 30, stock: 0, img: "kahve" },
        { id: "r4", title: "Haftalık yemek paketi", type: "yemek", cost: 600, stock: 5, img: "reward-meal" },
      ],
      vouchers: [
        { id: "v1", owner: "A", rewardId: "r1", code: "ABCD1234", status: "active" },
        { id: "v2", owner: "A", rewardId: "r2", code: "9f3c1a7e5b2d48c6a1e0f7b3d5c9e214", status: "active" },
        { id: "v3", owner: "A", rewardId: "r1", code: "WXYZ5678", status: "used" },
      ],
      voucherSeq: 4,
    };
  }

  let S = initial();
  const OWNER = (key) => S.accounts[key];

  /* ---------- hesaplamalar (sunucunun yaptığı) ---------- */
  function rankRows(rows, score) {
    // puan azalan, eşitlikte UUID artan; eşit puan aynı sıra; gap = üstteki farklı puan ile fark
    const sorted = rows.slice().sort((a, b) => score(b) - score(a) || (a.publicId || a.id).localeCompare(b.publicId || b.id));
    let rank = 0;
    return sorted.map((r, i) => {
      if (i === 0 || score(sorted[i - 1]) !== score(r)) rank = i + 1;
      const above = sorted.slice(0, i).reverse().find((x) => score(x) !== score(r));
      return { ...r, rank, gap: above ? score(above) - score(r) : null };
    });
  }
  function scenarioPeople() {
    let rows = S.people.map((p) => ({ ...p }));
    if (S.boardScenario === "ikiBirinci") rows.find((p) => p.publicId === uid(2)).points = 340;
    if (S.boardScenario === "azKisi") rows = rows.filter((p) => [uid(1), uid(9)].includes(p.publicId));
    return rows.filter((p) => p.points > 0);
  }
  function board(scope, key) {
    const me = OWNER(key);
    let rows = scenarioPeople();
    if (scope === "faculty" && me && me.faculty) rows = rows.filter((p) => p.faculty === me.faculty);
    return rankRows(rows, (p) => p.points).map(({ publicId, rank, name, points, gap }) => ({ publicId, rank, name, points, gap }));
  }
  function dormRows() {
    const ranked = rankRows(S.dorms.filter((d) => d.students > 0), (d) => d.points / d.students);
    const out = ranked.map((d) => ({ id: d.id, name: d.name, students: d.students, points: d.points, average: d.points / d.students, rank: d.rank, gap: d.gap }));
    S.dorms.filter((d) => d.students === 0).forEach((d) => out.push({ id: d.id, name: d.name, students: 0, points: d.points, average: null, rank: null, gap: null }));
    return out;
  }
  function phaseOf(ev) {
    const st = T(ev.startsAt), en = T(ev.endsAt);
    if (S.now >= en) return "ended";
    return S.now >= st ? "started" : "upcoming";
  }
  function notifications(key) {
    const items = S.events
      .filter((ev) => phaseOf(ev) !== "ended" && !ev.joined.includes(key))
      .map((ev) => {
        const phase = phaseOf(ev);
        return {
          eventId: ev.id, phase, title: ev.title,
          // VARSAYIM: v1 yalnız "Etkinlik başladı." örneğini veriyor; upcoming metni sunucudan gelir.
          message: phase === "started" ? "Etkinlik başladı." : "Yeni etkinlik duyuruldu.",
          startsAt: ev.startsAt, endsAt: ev.endsAt, read: S.reads[key].includes(ev.id + ":" + phase),
        };
      })
      .sort((a, b) => T(a.startsAt) - T(b.startsAt));
    return { unreadCount: items.filter((i) => !i.read).length, items };
  }

  /* ---------- sahte ağ ---------- */
  class ApiError extends Error {
    constructor(status, error, message) { super(message); this.status = status; this.error = error; }
  }
  function call(fn) {
    const delay = S.net === "yavas" ? 2200 : 350;
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (S.net === "kesik") return reject(new ApiError(0, "network", "Bağlantı kurulamadı."));
        if (S.expireNext) { S.expireNext = false; return reject(new ApiError(401, "unauthorized", "Oturum süresi doldu.")); }
        try { resolve(JSON.parse(JSON.stringify(fn()))); } catch (e) { reject(e); }
      }, delay);
    });
  }
  const fail = (s, e, m) => { throw new ApiError(s, e, m); };
  const need = (key, role) => { if (OWNER(key).role !== role) fail(403, "forbidden", "Bu işlem için yetkin yok."); };

  function newCode() {
    let x = (S.voucherSeq++ * 2654435761) >>> 0, s = "";
    while (s.length < 32) { x = (x * 1103515245 + 12345) >>> 0; s += (x >>> 16).toString(16).padStart(4, "0"); }
    return s.slice(0, 32);
  }

  /* ---------- uç noktalar (v1) ---------- */
  const api = {
    me: (k) => call(() => { const u = OWNER(k); return { user: { id: u.id, email: u.email, name: u.name, publicId: u.publicId, role: u.role }, balance: u.balance || 0 }; }),
    progress: (k) => call(() => {
      const u = OWNER(k), lv = [["Bronze", 0], ["Silver", 80], ["Gold", 200], ["Platinum", 400], ["Diamond", 700]];
      const i = lv.filter((l) => u.earned >= l[1]).length - 1;
      return { earned: u.earned, level: lv[i][0], nextLevel: lv[i + 1] ? lv[i + 1][0] : null, nextAt: lv[i + 1] ? lv[i + 1][1] : null, streakDays: u.streakDays, streakBonus: 40, jackpot: S.jackpot, dorm: u.dorm };
    }),
    activities: () => call(() => ACTIVITIES),
    leaderboard: (k, scope) => call(() => board(scope, k)),
    competition: (k, scope) => call(() => {
      const rows = board(scope || "global", k), u = OWNER(k);
      const me = rows.find((r) => r.publicId === u.publicId) || null;
      const dorm = u.dorm ? dormRows().find((d) => d.id === u.dorm) : null;
      return { weekEndsAt: new Date(S.weekEndsAt).toISOString(), top: rows.filter((r) => r.rank <= 3).slice(0, 3), me, dorm, contribution: S.contribution[k] || 0, previousWinners: S.previousWinners };
    }),
    dorms: () => call(() => dormRows()),
    chooseDorm: (k, dormId) => call(() => {
      const u = OWNER(k);
      if (u.dorm) fail(409, "dorm_locked", "Yurt seçimin daha önce kaydedildi.");
      const d = S.dorms.find((x) => x.id === dormId) || fail(404, "not_found", "Yurt bulunamadı.");
      u.dorm = d.id; d.students += 1; S.contribution[k] = 0;
      return { dormId: d.id };
    }),
    profile: (k, publicId) => call(() => {
      if (S.profileMode === "hata") fail(500, "internal", "Profil yüklenemedi.");
      const p = S.people.find((x) => x.publicId === publicId);
      if (!p || S.profileMode === "yok") fail(404, "not_found", "Profil bulunamadı.");
      const acts = S.profileMode === "bos" ? [] : p.activities.slice().sort((a, b) => T(b.createdAt) - T(a.createdAt)).slice(0, 5);
      return { name: p.name, points: p.points, activities: acts };
    }),
    scan: (k, qr) => call(() => {
      need(k, "student");
      const u = OWNER(k), text = qr.trim();
      const bonusFor = () => (u.streakDays === 6 && !u.scannedToday ? 40 : 0);
      const award = (a) => {
        const multiplier = S.jackpot && S.jackpot.code === a.code ? 3 : 1, bonus = bonusFor(), awarded = a.points * multiplier + bonus;
        if (!u.scannedToday) { u.scannedToday = true; u.streakDays += 1; }
        u.balance += awarded; u.earned += awarded;
        const p = S.people.find((x) => x.publicId === u.publicId);
        if (p) { p.points += awarded; p.activities.push({ title: a.title, createdAt: new Date(S.now).toISOString() }); }
        if (u.dorm) { S.dorms.find((d) => d.id === u.dorm).points += awarded; S.contribution[k] = (S.contribution[k] || 0) + awarded; }
        return { awarded, newBalance: u.balance, bonus, multiplier, activity: a };
      };
      const ev = S.events.find((e) => e.qr === text);
      if (ev) {
        const ph = phaseOf(ev);
        if (ev.joined.includes(k)) fail(409, "already_scanned", "Bu etkinliğe zaten katıldın.");
        if (ph === "upcoming") fail(409, "event_not_started", "Etkinlik henüz başlamadı.");
        if (ph === "ended") fail(409, "event_expired", "Etkinliğin süresi doldu.");
        ev.joined.push(k); ev.participants += 1;
        return { eventId: ev.id, used: true, ...award(act(ev.activityCode)) };
      }
      const campus = { "ECO-RECYCLE-001": "recycle", "ECO-CAPS-001": "caps" }[text];
      if (!campus) fail(404, "invalid_qr", "Geçersiz QR.");
      const last = S.campusScans[k][campus];
      if (campus === "caps" && last && new Date(last).toDateString() === new Date(S.now).toDateString()) fail(409, "daily_limit", "Günlük sınır doldu.");
      if (last && S.now - last < HOUR) fail(409, "cooldown", "Bekleme süresi devam ediyor.");
      S.campusScans[k][campus] = S.now;
      return award(act(campus));
    }),
    myEvents: (k) => call(() => S.events.filter((e) => e.joined.includes(k)).map((e) => ({ eventId: e.id, used: true }))),
    notifications: (k) => call(() => { need(k, "student"); return notifications(k); }),
    readNotification: (k, eventId, phase) => call(() => {
      need(k, "student");
      if (S.phaseRace) { S.phaseRace = false; const ev = S.events.find((e) => e.id === eventId); if (ev && phaseOf(ev) === "upcoming") S.now = T(ev.startsAt); }
      const item = notifications(k).items.find((i) => i.eventId === eventId);
      if (!item) fail(404, "not_found", "Bu bildirim artık görünmüyor.");
      if (item.phase !== phase) fail(409, "phase_changed", "Etkinlik durumu değişti.");
      const key = eventId + ":" + phase; if (!S.reads[k].includes(key)) S.reads[k].push(key);
      return { read: true };
    }),
    events: (k) => call(() => { need(k, "organizer"); return S.orgEmpty ? [] : S.events.map(pub); }),
    event: (k, id) => call(() => { need(k, "organizer"); const e = S.events.find((x) => x.id === id); if (!e || S.orgEmpty) fail(404, "not_found", "Etkinlik bulunamadı."); return pub(e); }),
    createEvent: (k, body) => call(() => {
      need(k, "organizer");
      const a = act(body.activityCode);
      if (!a || a.verification !== "qr") fail(400, "invalid_input", "Aktivite türü uygun değil.");
      const st = T(body.startsAt), en = T(body.endsAt);
      if (!(st < en) || en <= S.now) fail(400, "invalid_input", "Tarihleri kontrol et.");
      const n = S.events.length + 1;
      const e = { id: eid(n), activityCode: a.code, title: a.title, startsAt: new Date(st).toISOString(), endsAt: new Date(en).toISOString(), qr: "EVT-" + eid(100 + n), participants: 0, joined: [] };
      S.events.push(e); S.orgEmpty = false;
      return pub(e);
    }),
    rewards: () => call(() => S.rewards.map(({ id, title, type, cost, stock }) => ({ id, title, type, cost, stock }))),
    redeem: (k, id) => call(() => {
      const u = OWNER(k), r = S.rewards.find((x) => x.id === id) || fail(404, "not_found", "Ödül bulunamadı.");
      if (r.stock <= 0) fail(409, "out_of_stock", "Stok tükendi.");
      if (u.balance < r.cost) fail(402, "insufficient", "Bakiye yetersiz.");
      u.balance -= r.cost; r.stock -= 1; // harcama haftalık sıralamayı düşürmez
      const v = { id: "v" + S.voucherSeq, owner: k, rewardId: r.id, code: newCode(), status: "active" };
      S.vouchers.unshift(v);
      return { voucher: { id: v.id, code: v.code }, newBalance: u.balance };
    }),
    vouchers: (k) => call(() => S.vouchers.filter((v) => v.owner === k).map((v) => {
      const r = S.rewards.find((x) => x.id === v.rewardId);
      return { id: v.id, reward: { id: r.id, title: r.title, type: r.type, cost: r.cost, stock: r.stock }, code: v.code, status: v.status };
    })),
    previewVoucher: (k, code) => call(() => {
      need(k, "staff");
      const v = S.vouchers.find((x) => x.code === code) || fail(404, "not_found", "Fiş bulunamadı.");
      const r = S.rewards.find((x) => x.id === v.rewardId);
      return { reward: { title: r.title, type: r.type }, status: v.status };
    }),
    confirmVoucher: (k, code) => call(() => {
      need(k, "staff");
      const v = S.vouchers.find((x) => x.code === code) || fail(404, "not_found", "Fiş bulunamadı.");
      if (v.status === "used") fail(409, "already_used", "Fiş daha önce kullanıldı.");
      v.status = "used";
      return { status: "used" };
    }),
  };
  function pub(e) { const { joined, ...rest } = e; return rest; }

  /* ---------- prova kontrolleri (ürünün parçası değil) ---------- */
  const prova = {
    get state() { return S; },
    reset() { S = initial(); },
    advance(ms) { S.now += ms; },
    startTree() { const e = S.events.find((x) => x.id === eid(1)); if (S.now < T(e.startsAt)) S.now = T(e.startsAt) + MIN; },
    nudgeScores() {
      // diğer öğrencilerin puanı değişir; Ada'lar 14'te kalır ama üstleri yer değiştirir
      S.people.find((p) => p.publicId === uid(4)).points += 45; // Burak 3. sıraya çıkar
      S.people.find((p) => p.publicId === uid(18)).points += 20; // Kaan, Ece ile 17'de eşitlenir
    },
    endWeek() {
      const rows = rankRows(S.people.filter((p) => p.points > 0), (p) => p.points);
      const drows = dormRows().filter((d) => d.rank === 1);
      S.previousWinners = {
        people: rows.filter((r) => r.rank === 1).map((r) => ({ publicId: r.publicId, name: r.name, points: r.points })),
        dorms: drows.map((d) => ({ id: d.id, name: d.name, average: d.average })),
      };
      S.people.forEach((p) => (p.points = 0));
      S.dorms.forEach((d) => (d.points = 0));
      Object.keys(S.contribution).forEach((k) => (S.contribution[k] = 0));
      S.now = S.weekEndsAt + MIN; S.weekEndsAt += 7 * 24 * HOUR; S.week += 1;
      S.boardScenario = "normal";
      Object.values(S.accounts).forEach((u) => (u.scannedToday = false));
    },
    winners(kind) {
      if (kind === "yok") S.previousWinners = { people: [], dorms: [] };
      if (kind === "esit") S.previousWinners = { people: [{ publicId: uid(1), name: "Zeynep Arslan", points: 410 }, { publicId: uid(3), name: "Can Yıldız", points: 410 }], dorms: [{ id: did(2), name: "Girne Yurdu", average: 17.5 }, { id: did(3), name: "Lefke Evleri", average: 17.5 }] };
      if (kind === "tek") S.previousWinners = initial().previousWinners;
    },
    uid, eid, did,
  };

  window.EC = { api, prova, ApiError, ACTIVITIES, MIN, HOUR };
})();
