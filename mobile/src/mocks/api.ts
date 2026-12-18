import type { Activity, HistoryItem, Voucher } from "../api/types";
import { demoQrs, demoTasks, mockHistory, mockLeaderboard, mockRewards, mockUser } from "./data";
import { createDemoCommunity } from "./community";
import { campusDay, createDemoProgress } from "./progress";

export function createMockApi(now = Date.now) {
  const activities = new Map(Object.entries(demoQrs));
  const history = [...mockHistory];
  const rewards = mockRewards.map((reward) => ({ ...reward }));
  const vouchers: Voucher[] = [];
  const scanned = new Map<string, number>();
  const progress = createDemoProgress([...activities.values()]);
  const community = createDemoCommunity({ balance, debit: (amount, reason) => addMovement(-amount, reason) });
  const submissions = new Map<string, { note: string; status: "pending" | "approved" }>();
  let user = mockUser;

  function balance() {
    return history.reduce((total, item) => total + item.delta, 0);
  }

  function addMovement(delta: number, reason: string, time = now()) {
    const item: HistoryItem = {
      id: `demo-movement-${history.length + 1}`,
      delta,
      reason,
      createdAt: new Date(time).toISOString(),
    };
    history.unshift(item);
    return balance();
  }

  function awardActivity(activity: Activity, time: number) {
    const { activityPoints, bonus } = progress.award(activity, time);
    addMovement(activityPoints, activity.title, time);
    if (bonus) addMovement(bonus, "Eco Streak bonusu", time);
    return { activity, awarded: activityPoints + bonus, newBalance: balance() };
  }

  return {
    async login(email: string) {
      user = { ...mockUser, email };
      return { token: "mock-token", user };
    },
    async register(email: string, name: string) {
      user = { ...mockUser, email, name };
      return { token: "mock-token", user };
    },
    async me() {
      return { user, balance: balance() };
    },
    async history() {
      return history.slice(0, 20);
    },
    async leaderboard() {
      return mockLeaderboard;
    },
    async activities() {
      return [...activities.values()];
    },
    async scan(qr: string) {
      const code = qr.trim();
      const activity = activities.get(code);
      if (!activity) throw new Error("Bu QR kodu demo kataloğunda yok.");
      const time = now();
      const day = campusDay(time);
      if (scanned.get(code) === day) throw new Error("Bu demo QR kodunu bugün zaten okuttun.");

      scanned.set(code, day);
      return awardActivity(activity, time);
    },
    async demoCommunity() {
      return community.snapshot(progress.snapshot(now()).verifiedPoints);
    },
    async contributeToDemoGoal(goalId: string, amount: number) {
      community.contribute(goalId, amount);
    },
    async enterDemoLottery() {
      community.enterLottery();
    },
    async demoProgress() {
      return progress.snapshot(now());
    },
    async demoActivities() {
      return {
        qrCodes: Object.fromEntries([...activities].map(([qr, activity]) => [activity.code, qr])),
        tasks: demoTasks.map((task) => {
          const submission = submissions.get(task.code);
          return { ...task, status: submission?.status ?? "available", submittedNote: submission?.note };
        }),
      };
    },
    async submitDemoTask(code: string, detail: string) {
      const task = demoTasks.find((entry) => entry.code === code);
      if (!task) throw new Error("Aktivite bulunamadı.");
      if (submissions.has(code)) throw new Error("Bu demo aktivite zaten gönderildi.");
      const note = detail.trim();
      if (!note || note.length > 200) throw new Error("1–200 karakterlik bir açıklama gir.");
      submissions.set(code, { note, status: "pending" });
    },
    async approveDemoTask(code: string) {
      const task = demoTasks.find((entry) => entry.code === code);
      const submission = submissions.get(code);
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
      const serial = vouchers.length + 1;
      const voucher = {
        id: `demo-voucher-${serial}`,
        reward: { ...reward },
        code: `ECO-DEMO-${serial}`,
        status: "active" as const,
      };
      vouchers.unshift(voucher);
      const newBalance = addMovement(-reward.cost, reward.title);
      return { voucher: { id: voucher.id, code: voucher.code }, newBalance };
    },
    async vouchers() {
      return vouchers.map((voucher) => ({ ...voucher }));
    },
    async useVoucher(id: string) {
      const voucher = vouchers.find((entry) => entry.id === id);
      if (!voucher) throw new Error("Fiş bulunamadı.");
      voucher.status = "used";
      return { status: "used" as const };
    },
  };
}
