import type { Access, Scope } from "../api/preview";
import { ranked, weekEnd } from "./week";
import type { Activity, HistoryItem, Voucher, Me, Competition, CampusEvent } from "../api/types";
import { demoQrs, demoTasks, mockHistory, mockLeaderboard, mockRewards, mockUser } from "./data";
import { createDemoCommunity } from "./community";
import { campusDay, createDemoProgress } from "./progress";

export function createMockApi(now = Date.now) {
  const activities = new Map(Object.entries(demoQrs));
  const rewards = mockRewards.map((reward) => ({ ...reward }));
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
  ]);

  function account(email: string, name: string) {
    const id: string = "u" + (accounts.size + 1);
    const result = {
      user: { id, email, name },
      publicId: "student-" + id,
      access: roles.get(email),
      history: [...mockHistory],
      vouchers: [] as Voucher[],
      scanned: new Map<string, number>(),
      progress: createDemoProgress([...activities.values()]),
      submissions: new Map<string, { note: string; status: "pending" | "approved" }>(),
      verified: [] as { title: string; time: number; points: number }[],
      community: createDemoCommunity({ balance, debit: (amount, reason) => addMovement(-amount, reason) }),
    };
    return result;
  }
  function select(address: string, name = mockUser.name) {
    const email = address.trim().toLowerCase();
    const result = accounts.get(email) ?? account(email, name);
    accounts.set(email, result);
    return result;
  }
  let current = select(mockUser.email);
  function requireAccess(role: Access) {
    if (current.access !== role) throw new Error("Bu işlem için yetkin yok.");
  }
  function weekly(a = current, end = weekEnd(now())) {
    return a.verified.reduce((sum, v) => sum + (weekEnd(v.time) === end ? v.points : 0), 0);
  }
  function students(scope: Scope) {
    const end = weekEnd(now());
    return ranked([
      ...mockLeaderboard
        .filter((r) => scope === "campus" || r.faculty)
        .map(({ name, publicId, points }) => ({
          name,
          publicId,
          points,
          badge: publicId === "p-a" ? "Geçen haftanın lideri" : undefined,
        })),
      ...[...accounts.values()]
        .filter((a) => !a.access)
        .map((a) => ({
          publicId: a.publicId,
          name: a.user.name,
          points: weekly(a, end),
          badge: undefined,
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
    if (!voucher) throw new Error("Fiş bulunamadı.");
    if (current.vouchers.includes(voucher)) throw new Error("Kendi fişini onaylayamazsın.");
    if (confirming && voucher.status !== "active") throw new Error("Bu fiş zaten kullanıldı.");
    return voucher;
  }

  function dorms() {
    const total = [...accounts.values()].reduce((sum, a) => sum + weekly(a), 0);
    const rows = current.community.snapshot(total).standings;
    return ranked(rows.map((d) => ({ ...d, points: d.pointsPerResident }))).map((d) => ({
      id: d.id,
      name: d.name,
      students: d.residents,
      points: Math.round(d.points * d.residents),
      average: d.points,
      gap: d.gap,
      rank: d.rank,
    }));
  }

  function balance(): number {
    return current.history.reduce((total, item) => total + item.delta, 0);
  }

  function addMovement(delta: number, reason: string, time = now()) {
    const item: HistoryItem = {
      id: `demo-movement-${current.history.length + 1}`,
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
    return { activity, awarded: activityPoints + bonus, newBalance: balance() };
  }

  return {
    async login(email: string) {
      current = select(email);
      return { token: "mock-token", user: current.user };
    },
    async register(email: string, name: string) {
      if (roles.has(email.trim().toLowerCase())) throw new Error("Bu hesap zaten kayıtlı.");
      current = select(email, name);
      return { token: "mock-token", user: current.user };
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
    async competition(scope: Scope): Promise<Competition> {
      const rows = students(scope);
      const dorm = dorms().find((d) => d.id === "north") ?? null;
      return {
        weekEndsAt: new Date(weekEnd(now())).toISOString(),
        top: rows.slice(0, 3),
        me: rows.find((r) => r.publicId === current.publicId) ?? null,
        dorm,
        contribution: weekly(),
        previousWinners: { people: ["p-a"], dorms: ["north"] },
      };
    },
    dorms,
    async profile(publicId: string) {
      const row = students("campus").find((r) => r.publicId === publicId);
      if (!row) throw new Error("Profil bulunamadı.");
      const a = [...accounts.values()].find((v) => v.publicId === publicId);
      const recent = a
        ? a.verified.slice(0, 5)
        : [
            {
              title: publicId === "p-n" ? "Ağaç dikimi" : "Geri dönüşüm",
              time: now() - 3600000,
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
      if (!activity) throw new Error("Aktivite seç.");
      if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || end <= now())
        throw new Error("Geçerli bir başlangıç ve daha ileri bir bitiş gir.");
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
    async participation() {
      return [...events]
        .filter(([, e]) => e.participants.has(current.user.id))
        .map(([, e]) => ({ eventId: e.id, used: true as const }));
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
      return [...activities.values()];
    },
    async scan(qr: string) {
      if (current.access) throw new Error("Yalnız öğrenciler puan kazanabilir.");
      const code = qr.trim();
      const event = events.get(code);
      if (event) {
        const time = now();
        if (time < event.start) throw new Error("Etkinlik henüz başlamadı.");
        if (time >= event.end) throw new Error("Etkinliğin süresi doldu.");
        if (event.participants.has(current.user.id)) throw new Error("Bu etkinlikten zaten puan aldın.");
        event.participants.add(current.user.id);
        return { ...awardActivity(event.activity, time), eventId: event.id, used: true as const };
      }
      const activity = activities.get(code);
      if (!activity) throw new Error("Bu QR kodu demo kataloğunda yok.");
      const time = now();
      const day = campusDay(time);
      if (current.scanned.get(code) === day) throw new Error("Bu demo QR kodunu bugün zaten okuttun.");

      current.scanned.set(code, day);
      return awardActivity(activity, time);
    },
    async demoCommunity() {
      return {
        ...current.community.snapshot(weekly()),
        contribution: weekly(),
        endsAt: new Date(weekEnd(now())).toISOString(),
      };
    },
    async contributeToDemoGoal(goalId: string, amount: number) {
      current.community.contribute(goalId, amount);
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
      if (!task) throw new Error("Aktivite bulunamadı.");
      if (current.submissions.has(code)) throw new Error("Bu demo aktivite zaten gönderildi.");
      const note = detail.trim();
      if (!note || note.length > 200) throw new Error("1–200 karakterlik bir açıklama gir.");
      current.submissions.set(code, { note, status: "pending" });
    },
    async approveDemoTask(code: string) {
      const task = demoTasks.find((entry) => entry.code === code);
      const submission = current.submissions.get(code);
      if (!task || submission?.status !== "pending") throw new Error("Onay bekleyen aktivite bulunamadı.");
      submission.status = "approved";
      const { awarded, newBalance } = awardActivity(task, now());
      return { awarded, newBalance };
    },
    async rewards() {
      return rewards.map((reward) => ({ ...reward }));
    },
    async redeem(id: string) {
      const reward = rewards.find((entry) => entry.id === id);
      if (!reward) throw new Error("Fiş bulunamadı.");
      if (reward.stock <= 0) throw new Error("Bu fişin stoğu tükendi.");
      if (balance() < reward.cost) throw new Error("Yetersiz EcoPoint.");

      reward.stock -= 1;
      const serial = issued.size + 1;
      const voucher = {
        id: `demo-voucher-${serial}`,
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
      return current.vouchers.map((voucher) => ({ ...voucher }));
    },
  };
}
