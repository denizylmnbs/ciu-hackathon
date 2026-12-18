import type { Scope } from "./preview";
import type {
  Me,
  Inbox,
  Phase,
  Competition,
  PublicProfile,
  CampusEvent,
  Participation,
  VoucherPreview,
  EventInput,
} from "./types";
import { USE_MOCKS } from "../config";
import { createMockApi } from "../mocks/api";
import { ApiError, request } from "./client";
import type {
  Contribution,
  Dorm,
  EcoProgress,
  Lottery,
  LotteryEntry,
  RepairReport,
  SponsorGoal,
  Activity,
  AuthResult,
  HistoryItem,
  LeaderboardItem,
  RedeemResult,
  Reward,
  ScanResult,
  Voucher,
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
  me(): Promise<Me> {
    return USE_MOCKS ? demo.me() : request("GET", "/me");
  },
  history(): Promise<HistoryItem[]> {
    return USE_MOCKS ? demo.history() : request("GET", "/points/history?limit=20");
  },
  async leaderboard(scope: Scope = "campus") {
    if (USE_MOCKS) return (await demo.leaderboard(scope)).rows;
    return request<LeaderboardItem[]>(
      "GET",
      scope === "faculty" ? "/leaderboard?scope=faculty" : "/leaderboard?scope=global",
    );
  },
  competition(scope: Scope): Promise<Competition> {
    return USE_MOCKS
      ? demo.competition(scope)
      : request("GET", "/competition?scope=" + (scope === "campus" ? "global" : "faculty"));
  },
  profile(publicId: string): Promise<PublicProfile> {
    return USE_MOCKS ? demo.profile(publicId) : request("GET", "/profiles/" + encodeURIComponent(publicId));
  },
  events(): Promise<CampusEvent[]> {
    return USE_MOCKS ? demo.events() : request("GET", "/events");
  },
  event(id: string): Promise<CampusEvent> {
    return USE_MOCKS ? demo.event(id) : request("GET", "/events/" + encodeURIComponent(id));
  },
  notifications(): Promise<Inbox> {
    return USE_MOCKS ? demo.notifications() : request("GET", "/me/notifications");
  },
  readNotification(id: string, phase: Phase): Promise<{ read: true }> {
    return USE_MOCKS
      ? demo.readNotification(id, phase)
      : request("PUT", "/me/notifications/" + encodeURIComponent(id) + "/read", { phase });
  },
  participation(): Promise<Participation[]> {
    return USE_MOCKS ? demo.participation() : request("GET", "/me/events");
  },
  async createEvent(input: EventInput): Promise<CampusEvent> {
    return USE_MOCKS
      ? demo.createEvent(input.activityCode, Date.parse(input.startsAt), Date.parse(input.endsAt))
      : request("POST", "/events", input);
  },
  preview(code: string): Promise<VoucherPreview> {
    return USE_MOCKS ? demo.preview(code) : request("POST", "/vouchers/preview", { code });
  },
  async confirm(code: string) {
    const result = USE_MOCKS
      ? await demo.confirm(code)
      : await request<{ status: "used" }>("POST", "/vouchers/confirm", { code });
    if (result.status !== "used") throw new ApiError("invalid_response", "Fiş durumu doğrulanamadı.");
    return result;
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
      jackpot: p.jackpot,
      streak: p.streakDays,
      streakAward: p.streakBonus,
      verifiedPoints: p.earned,
      level: p.level,
      nextLevel: p.nextLevel ? { name: p.nextLevel, threshold: p.nextAt } : null,
    };
  },
  reports: () => request<RepairReport[]>("GET", "/reports"),
  report: (body: { location: string; description: string }) =>
    request<RepairReport>("POST", "/reports", body),
  chooseDorm: (dormId: string) =>
    USE_MOCKS ? demo.chooseDorm(dormId) : request<{ dormId: string }>("PUT", "/me/dorm", { dormId }),
  async community() {
    if (USE_MOCKS) {
      const data = await demo.demoCommunity();
      return {
        balance: data.balance,
        ownDorm: data.ownDorm,
        goals: data.goals.map((g) => ({ ...g, raised: g.collected })),
        lotteries: [
          { ...data.lottery, id: "90000000-0000-4000-8000-000000000005", status: "open", won: false },
        ],
        standings: data.standings,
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
    return request<Contribution>("POST", `/sponsors/${encodeURIComponent(id)}/contribute`, {
      points,
      requestId,
    });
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
  async confirmWithCheck(code: string) {
    try {
      await api.confirm(code);
    } catch (e) {
      if (!(e instanceof ApiError && e.uncertain)) throw e;
      // A second staff member could have confirmed. Never infer who delivered the reward.
      const check = await api.preview(code);
      throw new Error(
        check.status === "used"
          ? "Fiş kullanılmış görünüyor. Teslimi diğer görevliyle kontrol et."
          : "Fiş hâlâ aktif. Onay doğrulanamadı. Yeniden tara.",
      );
    }
  },
};
