import { ApiError } from "../api/client";
import type { Dorm, Inbox, Phase } from "../api/types";
import type { Access, Scope } from "../api/preview";
import { ranked, weekEnd } from "./week";
import type { Activity, HistoryItem, Voucher, Me, Competition, CampusEvent } from "../api/types";
import { demoQrs, demoTasks, mockHistory, mockLeaderboard, mockRewards, mockUser } from "./data";
import { createDemoCommunity } from "./community";
import { campusDay, createDemoProgress } from "./progress";

export function createMockApi(now = Date.now, jury = false) {
  const seedTime = now();
  const seedWeek = weekEnd(seedTime);
  let accountSerial = 100;
  const uuid = (group: number, n: number) => group + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
  const activities = new Map(Object.entries(demoQrs));
  const rewards = mockRewards.map((reward) => ({ ...reward }));
  const eligible = [...activities.values()].filter(a => !jury || a.code !== "cleanup");
  const opening = mockHistory(seedTime);
  if (jury) {
    const meal = rewards.find(r => r.type === "yemek")!;
    const cleanup = [...activities.values()].find(a => a.code === "cleanup")!;
    opening[0].delta = meal.cost - cleanup.points;
  }
  const events = new Map<
    string,
    {
      id: string;
      activity: Activity;
      start: number;
      end: number;
      owner: string;
      participants: Set<string>;
    }
  >();
  const issued = new Map<string, Voucher>();
  const accounts = new Map<string, ReturnType<typeof account>>();
  const roles = new Map<string, Access>([
    ["organizer@example.test", "organizer"],
    ["staff@example.test", "staff"],
    ["staff2@example.test", "staff"],
    ["organizer2@example.test", "organizer"],
  ]);

  function account(email: string, name: string) {
    const serial = [
      "demo@campus.edu",
      "organizer@example.test",
      "staff@example.test",
      "staff2@example.test",
      "organizer2@example.test",
      "a@example.test",
      "b@example.test",
    ].indexOf(email);
    const n: number = serial < 0 ? ++accountSerial : serial + 1;
    const id = uuid(4, n);
    const result = {
      user: { id, email, name },
      publicId: uuid(5, n),
      settled: false,
      dorm: jury && email === "a@example.test" ? uuid(6, 1) : null as string | null,
      read: new Set<string>(),
      access: roles.get(email),
      history: jury ? opening.map(item => ({ ...item })) : mockHistory(now()),
      vouchers: [] as Voucher[],
      scanned: new Map<string, number>(),
      progress: createDemoProgress(eligible),
      submissions: new Map<string, { note: string; status: "pending" | "approved" }>(),
      verified: [] as { title: string; time: number; points: number }[],
      community: createDemoCommunity(
        { balance, debit: (amount, reason) => addMovement(-amount, reason) },
      ),
    };
    return result;
  }
  function select(address: string, name = mockUser.name) {
    const email = address.trim().toLowerCase();
    const result = accounts.get(email) ?? account(email, jury ? ({
      "a@example.test": "Deniz Kaya",
      "organizer@example.test": "Ada Yılmaz",
      "staff@example.test": "Emre Aydın",
    } as Record<string, string>)[email] ?? name : name);
    accounts.set(email, result);
    return result;
  }
  let current = select(mockUser.email);
  function requireAccess(role: Access | "student") {
    if ((current.access ?? "student") !== role)
      throw new ApiError("forbidden", "Bu işlem için yetkin yok.", 403);
  }
  function weekly(a = current, end = weekEnd(now())) {
    return a.verified.reduce((sum, v) => sum + (weekEnd(v.time) === end ? v.points : 0), 0);
  }
  function students(scope: Scope, end = weekEnd(now())) {
    return ranked([
      ...mockLeaderboard
        .filter((r) => scope === "campus" || r.faculty)
        .map(({ name, publicId, points }) => ({
          name,
          publicId,
          points: end === seedWeek ? points : 0,
        })),
      ...[...accounts.values()]
        .filter((a) => !a.access)
        .map((a) => ({
          publicId: a.publicId,
          name: a.user.name,
          points: weekly(a, end),
        })),
    ]);
  }
  function eventRow(qr: string): CampusEvent {
    const e = events.get(qr)!;
    return {
      id: e.id,
      activityCode: e.activity.code,
      title: e.activity.title,
      qr,
      startsAt: new Date(e.start).toISOString(),
      endsAt: new Date(e.end).toISOString(),
      participants: e.participants.size,
    };
  }
  function activeVoucher(code: string, confirming = false) {
    requireAccess("staff");
    const voucher = issued.get(code);
    if (!voucher) throw new ApiError("not_found", "Fiş bulunamadı.", 404);
    if (current.vouchers.includes(voucher))
      throw new ApiError("forbidden", "Kendi fişini onaylayamazsın.", 403);
    if (confirming && voucher.status !== "active")
      throw new ApiError("already_used", "Bu fiş zaten kullanıldı.", 409);
    return voucher;
  }

  function dorms(end = weekEnd(now())): Dorm[] {
    const rows = [
      { id: uuid(6, 1), name: "Kuzey Yurdu", students: 10, points: 200 },
      { id: uuid(6, 2), name: "Güney Yurdu", students: 20, points: 300 },
      { id: uuid(6, 3), name: "Merkez Yurdu", students: 0, points: 0 },
    ].map((d) => {
      const members = [...accounts.values()].filter((a) => a.dorm === d.id);
      const students = d.students + members.length;
      const total = members.reduce((sum, a) => sum + weekly(a, end), end === seedWeek ? d.points : 0);
      return { ...d, students, total, points: students ? total / students : 0 };
    });
    const active = ranked(rows.filter((d) => d.students)).map(({ total, points, ...d }) => ({
      ...d,
      average: points,
      points: total,
    }));
    return [
      ...active,
      ...rows
        .filter((d) => !d.students)
        .map(({ total, ...d }) => ({ ...d, average: null, rank: null, gap: null })),
    ];
  }
  function inbox(): Inbox {
    requireAccess("student");
    const time = now();
    const items: Inbox["items"] = [];
    for (const [qr, e] of events) {
      if (e.end <= time || e.participants.has(current.user.id)) continue;
      const phase = time < e.start ? "upcoming" : "started";
      const { title, startsAt, endsAt } = eventRow(qr);
      items.push({
        eventId: e.id,
        title,
        startsAt,
        endsAt,
        phase,
        read: current.read.has(e.id + phase),
        message: phase === "started" ? "Etkinlik başladı." : "Yeni etkinlik duyuruldu.",
      });
    }
    return { items, unreadCount: items.filter((i) => !i.read).length };
  }
  function balance(): number {
    return current.history.reduce((total, item) => total + item.delta, 0);
  }

  function addMovement(delta: number, reason: string, time = now()) {
    const item: HistoryItem = {
      id: uuid(7, current.history.length + 1),
      delta,
      reason,
      createdAt: new Date(time).toISOString(),
    };
    current.history.unshift(item);
    return balance();
  }

  function awardActivity(activity: Activity, time: number) {
    const { activityPoints, bonus } = current.progress.award(activity, time);
    current.verified.unshift({ title: activity.title, time, points: activityPoints + bonus });
    addMovement(activityPoints, activity.title, time);
    if (bonus) addMovement(bonus, "Eco Streak bonusu", time);
    return {
      activity,
      bonus,
      multiplier: (activityPoints === activity.points ? 1 : 3) as 1 | 3,
      awarded: activityPoints + bonus,
      newBalance: balance(),
    };
  }

  return {
    async login(email: string) {
      current = select(email);
      return { token: "mock-token", user: current.user };
    },
    async register(email: string, name: string) {
      if (roles.has(email.trim().toLowerCase()) || accounts.has(email.trim().toLowerCase()))
        throw new ApiError("email_taken", "Bu hesap zaten kayıtlı.", 409);
      current = select(email, name);
      return { token: "mock-token", user: current.user };
    },
    async energy() {
      if (!jury || current.user.email !== "a@example.test") return { room: null };
      const start = 1240, end = 1312, threshold = 100, points = 50;
      const date = new Date(now());
      date.setUTCDate(1);
      date.setUTCMonth(date.getUTCMonth() - 1);
      return { room: { dorm: "Kuzey Yurdu", number: "204", residents: 3,
        month: date.toISOString().slice(0, 10), start, end, used: end - start,
        threshold, points, awarded: current.settled ? points : 0 } };
    },
    async closeMonth() {
      const account = current;
      const { room } = await this.energy();
      if (account === current && room && !current.settled && room.used < room.threshold) {
        current.settled = true;
        addMovement(room.points, "Oda enerji tasarrufu");
      }
    },
    async me(): Promise<Me> {
      return {
        user: { ...current.user, role: current.access ?? "student", publicId: current.publicId },
        balance: balance(),
      };
    },
    async history() {
      return current.history.slice(0, 20);
    },
    async leaderboard(scope: Scope = "campus") {
      return {
        weekly: true as const,
        rows: students(scope),
        mine: current.publicId,
        endsAt: new Date(weekEnd(now())).toISOString(),
      };
    },
    async chooseDorm(dormId: string) {
      requireAccess("student");
      if (current.dorm) throw new ApiError("dorm_locked", "Yurdunu daha önce seçtin.", 409);
      if (!dorms().some((d) => d.id === dormId)) throw new ApiError("not_found", "Yurt bulunamadı.", 404);
      current.dorm = dormId;
      return { dormId };
    },
    async competition(scope: Scope): Promise<Competition> {
      const rows = students(scope);
      const dorm = dorms().find((d) => d.id === current.dorm) ?? null;
      // Eight days before next Monday always falls in the previous campus week.
      const previous = weekEnd(weekEnd(now()) - 8 * 86400000);
      const people = students(scope, previous)
        .filter((p) => p.rank === 1 && p.points > 0)
        .map((p) => p.publicId);
      const winners = dorms(previous)
        .filter((d) => d.rank === 1 && d.points > 0)
        .map((d) => d.id);
      return {
        weekEndsAt: new Date(weekEnd(now())).toISOString(),
        top: rows.slice(0, 3),
        me: rows.find((r) => r.publicId === current.publicId) ?? null,
        dorm,
        contribution: dorm ? weekly() : 0,
        previousWinners:
          previous < seedWeek
            ? { people: [mockLeaderboard[0].publicId], dorms: [uuid(6, 1)] }
            : { people, dorms: winners },
      };
    },
    dorms,
    async profile(publicId: string) {
      const row = students("campus").find((r) => r.publicId === publicId);
      if (!row) throw new ApiError("not_found", "Profil bulunamadı.", 404);
      const a = [...accounts.values()].find((v) => v.publicId === publicId);
      const recent = a
        ? a.verified.slice(0, 5)
        : [
            {
              title: publicId === mockLeaderboard[13].publicId ? "Ağaç dikimi" : "Geri dönüşüm",
              time: seedTime - 3600000,
            },
          ];
      return {
        name: row.name,
        points: row.points,
        activities: recent.map((v) => ({
          title: v.title,
          createdAt: new Date(v.time).toISOString(),
        })),
      };
    },
    async createEvent(code: string, start: number, end: number) {
      requireAccess("organizer");
      const activity = [...activities.values()].find((a) => a.code === code);
      if (!activity) throw new ApiError("invalid_input", "Aktivite seç.", 400);
      if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || end <= now())
        throw new ApiError("invalid_input", "Geçerli bir başlangıç ve daha ileri bir bitiş gir.", 400);
      const serial = String(events.size + 1).padStart(12, "0");
      const id = "10000000-0000-4000-8000-" + serial;
      const qr = "EVT-20000000-0000-4000-8000-" + serial;
      events.set(qr, { id, activity, start, end, owner: current.user.id, participants: new Set() });
      return eventRow(qr);
    },
    async events() {
      requireAccess("organizer");
      return [...events]
        .filter(([, e]) => e.owner === current.user.id)
        .reverse()
        .map(([qr]) => eventRow(qr));
    },
    async event(id: string) {
      requireAccess("organizer");
      const row = [...events].find(([, e]) => e.id === id && e.owner === current.user.id);
      if (!row) throw new ApiError("not_found", "Etkinlik bulunamadı.", 404);
      return eventRow(row[0]);
    },
    async notifications() {
      return inbox();
    },
    async readNotification(id: string, phase: Phase) {
      const item = inbox().items.find((i) => i.eventId === id);
      if (!item) throw new ApiError("not_found", "Etkinlik artık görünmüyor.", 404);
      if (item.phase !== phase)
        throw new ApiError("phase_changed", "Etkinlik başladı. Yeni bildirimi açabilirsin.", 409);
      current.read.add(id + phase);
      return { read: true as const };
    },
    async participation() {
      requireAccess("student");
      return [...events]
        .filter(([, e]) => e.participants.has(current.user.id))
        .map(([, e]) => ({ eventId: e.id, used: true as const, title: e.activity.title }));
    },
    async preview(code: string) {
      const v = activeVoucher(code);
      return { reward: { title: v.reward.title, type: v.reward.type }, status: v.status };
    },
    async confirm(code: string) {
      activeVoucher(code, true).status = "used";
      return { status: "used" as const };
    },
    async activities() {
      return [...activities.values()].map((a) => ({ ...a, verification: "qr" as const }));
    },
    async scan(qr: string) {
      if (current.access) throw new ApiError("forbidden", "Yalnız öğrenciler puan kazanabilir.", 403);
      const code = qr.trim();
      const event = events.get(code);
      if (event) {
        const time = now();
        if (time < event.start) throw new ApiError("event_not_started", "Etkinlik henüz başlamadı.", 409);
        if (time >= event.end) throw new ApiError("event_expired", "Etkinliğin süresi doldu.", 409);
        if (event.participants.has(current.user.id))
          throw new ApiError("already_scanned", "Bu etkinlikten zaten puan aldın.", 409);
        event.participants.add(current.user.id);
        return { ...awardActivity(event.activity, time), eventId: event.id, used: true as const };
      }
      const activity = activities.get(code);
      if (!activity) throw new ApiError("invalid_qr", "Bu QR kodu demo kataloğunda yok.", 404);
      const time = now();
      const day = campusDay(time);
      if (current.scanned.get(code) === day)
        throw new ApiError("daily_limit", "Bu demo QR kodunu bugün zaten okuttun.", 409);

      current.scanned.set(code, day);
      return awardActivity(activity, time);
    },
    async demoCommunity() {
      return {
        ...current.community.snapshot(),
        ownDorm: current.dorm,
        standings: dorms(),
        contribution: current.dorm ? weekly() : 0,
        endsAt: new Date(weekEnd(now())).toISOString(),
      };
    },
    async enterDemoLottery() {
      current.community.enterLottery();
    },
    async demoProgress() {
      return current.progress.snapshot(now());
    },
    async demoActivities() {
      return {
        qrCodes: Object.fromEntries([...activities].map(([qr, activity]) => [activity.code, qr])),
        tasks: demoTasks.map((task) => {
          const submission = current.submissions.get(task.code);
          return { ...task, status: submission?.status ?? "available", submittedNote: submission?.note };
        }),
      };
    },
    async submitDemoTask(code: string, detail: string) {
      const task = demoTasks.find((entry) => entry.code === code);
      if (!task) throw new ApiError("not_found", "Aktivite bulunamadı.", 404);
      if (current.submissions.has(code))
        throw new ApiError("invalid_input", "Bu demo aktivite zaten gönderildi.", 400);
      const note = detail.trim();
      if (!note || note.length > 200)
        throw new ApiError("invalid_input", "1–200 karakterlik bir açıklama gir.", 400);
      current.submissions.set(code, { note, status: "pending" });
    },
    async approveDemoTask(code: string) {
      const task = demoTasks.find((entry) => entry.code === code);
      const submission = current.submissions.get(code);
      if (!task || submission?.status !== "pending")
        throw new ApiError("not_found", "Onay bekleyen aktivite bulunamadı.", 404);
      submission.status = "approved";
      const { awarded, newBalance } = awardActivity(task, now());
      return { awarded, newBalance };
    },
    async rewards() {
      return rewards.map((reward) => ({ ...reward }));
    },
    async redeem(id: string) {
      requireAccess("student");
      const reward = rewards.find((entry) => entry.id === id);
      if (!reward) throw new ApiError("not_found", "Fiş bulunamadı.", 404);
      if (reward.stock <= 0) throw new ApiError("out_of_stock", "Bu fişin stoğu tükendi.", 409);
      if (balance() < reward.cost) throw new ApiError("insufficient", "Yetersiz EcoPoint.", 402);

      reward.stock -= 1;
      const serial = issued.size + 1;
      const voucher = {
        id: uuid(8, serial),
        reward: { ...reward },
        code: serial.toString(16).padStart(32, "0"),
        status: "active" as const,
      };
      issued.set(voucher.code, voucher);
      current.vouchers.unshift(voucher);
      const newBalance = addMovement(-reward.cost, reward.title);
      return { voucher: { id: voucher.id, code: voucher.code }, newBalance };
    },
    async vouchers() {
      if (current.access) return [];
      return current.vouchers.map((voucher) => ({ ...voucher }));
    },
  };
}
