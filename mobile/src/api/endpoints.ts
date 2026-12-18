import { USE_MOCKS } from "../config";
import { createMockApi } from "../mocks/api";
import { request } from "./client";
import type {
  Contribution, Dorm, EcoProgress, Lottery, LotteryEntry, RepairReport, SponsorGoal,
  Activity, AuthResult, HistoryItem, LeaderboardItem, RedeemResult, Reward, ScanResult, User, Voucher,
} from "./types";

const demo = createMockApi();

function demoOnly() {
  if (!USE_MOCKS) throw new Error("Bu işlem yalnızca demo modunda kullanılabilir.");
  return demo;
}

export const api = {
  login(email: string, password: string): Promise<AuthResult> {
    if (USE_MOCKS) return demo.login(email);
    return request("POST", "/auth/login", { email, password });
  },
  register(email: string, password: string, name: string): Promise<AuthResult> {
    if (USE_MOCKS) return demo.register(email, name);
    return request("POST", "/auth/register", { email, password, name });
  },
  me(): Promise<{ user: User; balance: number }> {
    return USE_MOCKS ? demo.me() : request("GET", "/me");
  },
  history(): Promise<HistoryItem[]> {
    return USE_MOCKS ? demo.history() : request("GET", "/points/history?limit=20");
  },
  leaderboard(): Promise<LeaderboardItem[]> {
    return USE_MOCKS ? demo.leaderboard() : request("GET", "/leaderboard?scope=faculty");
  },
  activities(): Promise<Activity[]> {
    return USE_MOCKS ? demo.activities() : request("GET", "/activities");
  },
  scan(qr: string): Promise<ScanResult> {
    if (USE_MOCKS) return demo.scan(qr);
    return request("POST", "/activities/scan", { qr });
  },
  async progress() {
    if (USE_MOCKS) return demo.demoProgress();
    const p = await request<EcoProgress>("GET", "/progress");
    return {
      jackpot: p.jackpot, streak: p.streakDays, streakAward: p.streakBonus,
      verifiedPoints: p.earned, level: p.level,
      nextLevel: p.nextLevel ? { name: p.nextLevel, threshold: p.nextAt } : null,
    };
  },
  reports: () => request<RepairReport[]>("GET", "/reports"),
  report: (body: { location: string; description: string }) =>
    request<RepairReport>("POST", "/reports", body),
  chooseDorm: (dormId: string) => request<{ dormId: string }>("PUT", "/me/dorm", { dormId }),
  async community() {
    if (USE_MOCKS) {
      const data = await demo.demoCommunity();
      return {
        balance: data.balance, ownDorm: data.ownDorm,
        goals: data.goals.map(g => ({ ...g, raised: g.collected })),
        lotteries: [{ ...data.lottery, id: "demo", status: "open", won: false }],
        standings: data.standings.map((d, i) => ({
          id: d.name, name: d.name, rank: i + 1, average: d.pointsPerResident,
        })),
      };
    }
    const [{ balance }, { dorm }, goals, lotteries, standings] = await Promise.all([
      request<{ balance: number }>("GET", "/points/balance"),
      request<EcoProgress>("GET", "/progress"),
      request<SponsorGoal[]>("GET", "/sponsors"),
      request<Lottery[]>("GET", "/lotteries"),
      request<Dorm[]>("GET", "/dorms"),
    ]);
    return { balance, ownDorm: dorm, goals, lotteries, standings };
  },
  async contribute(id: string, points: number, requestId: string) {
    if (USE_MOCKS) return demo.contributeToDemoGoal(id, points);
    return request<Contribution>("POST", `/sponsors/${encodeURIComponent(id)}/contribute`, { points, requestId });
  },
  async enterLottery(id: string) {
    if (USE_MOCKS) return demo.enterDemoLottery();
    return request<LotteryEntry>("POST", `/lotteries/${encodeURIComponent(id)}/enter`);
  },
  demoCommunity() {
    return demoOnly().demoCommunity();
  },
  contributeToDemoGoal(goalId: string, amount: number) {
    return demoOnly().contributeToDemoGoal(goalId, amount);
  },
  enterDemoLottery() {
    return demoOnly().enterDemoLottery();
  },
  demoProgress() {
    return demoOnly().demoProgress();
  },
  demoActivities() {
    return demoOnly().demoActivities();
  },
  submitDemoTask(code: string, detail: string) {
    return demoOnly().submitDemoTask(code, detail);
  },
  approveDemoTask(code: string) {
    return demoOnly().approveDemoTask(code);
  },
  rewards(): Promise<Reward[]> {
    return USE_MOCKS ? demo.rewards() : request("GET", "/rewards");
  },
  redeem(id: string): Promise<RedeemResult> {
    if (USE_MOCKS) return demo.redeem(id);
    return request("POST", `/rewards/${encodeURIComponent(id)}/redeem`);
  },
  vouchers(): Promise<Voucher[]> {
    return USE_MOCKS ? demo.vouchers() : request("GET", "/vouchers");
  },
  useVoucher(id: string): Promise<{ status: "used" }> {
    if (USE_MOCKS) return demo.useVoucher(id);
    return request("POST", `/vouchers/${encodeURIComponent(id)}/use`);
  },
};
