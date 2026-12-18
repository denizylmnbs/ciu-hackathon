// Ekranlar SADECE bu fonksiyonları çağırır. Mock/gerçek ayrımı burada yapılır.
import { USE_MOCKS } from "../config";
import { request } from "./client";
import * as mock from "../mocks/data";
import type {
  Activity, AuthResult, HistoryItem, LeaderboardItem, RedeemResult, Reward, ScanResult, User, Voucher,
} from "./types";

const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms));

export const api = {
  async login(email: string, password: string): Promise<AuthResult> {
    if (USE_MOCKS) { await wait(); return { token: "mock-token", user: mock.mockUser }; }
    return request("POST", "/auth/login", { email, password });
  },
  async register(email: string, password: string, name: string): Promise<AuthResult> {
    if (USE_MOCKS) { await wait(); return { token: "mock-token", user: { ...mock.mockUser, email, name } }; }
    return request("POST", "/auth/register", { email, password, name });
  },
  async me(): Promise<{ user: User; balance: number }> {
    if (USE_MOCKS) { await wait(); return { user: mock.mockUser, balance: mock.mockBalance }; }
    return request("GET", "/me");
  },
  async history(): Promise<HistoryItem[]> {
    if (USE_MOCKS) { await wait(); return mock.mockHistory; }
    return request("GET", "/points/history?limit=20");
  },
  async leaderboard(): Promise<LeaderboardItem[]> {
    if (USE_MOCKS) { await wait(); return mock.mockLeaderboard; }
    return request("GET", "/leaderboard?scope=faculty");
  },
  async activities(): Promise<Activity[]> {
    if (USE_MOCKS) { await wait(); return mock.mockActivities; }
    return request("GET", "/activities");
  },
  async scan(qr: string): Promise<ScanResult> {
    if (USE_MOCKS) {
      await wait();
      const activity = mock.mockActivities[0];
      mock.setMockBalance(mock.mockBalance + activity.points);
      return { awarded: activity.points, newBalance: mock.mockBalance, activity };
    }
    return request("POST", "/activities/scan", { qr });
  },
  async rewards(): Promise<Reward[]> {
    if (USE_MOCKS) { await wait(); return mock.mockRewards; }
    return request("GET", "/rewards");
  },
  async redeem(id: string): Promise<RedeemResult> {
    if (USE_MOCKS) {
      await wait();
      const reward = mock.mockRewards.find((r) => r.id === id)!;
      if (mock.mockBalance < reward.cost) throw new Error("Yetersiz EcoPoint");
      mock.setMockBalance(mock.mockBalance - reward.cost);
      const voucher = { id: `v${Date.now()}`, reward, code: `ECO-${Math.floor(Math.random() * 9000 + 1000)}`, status: "active" as const };
      mock.mockVouchers.push(voucher);
      return { voucher: { id: voucher.id, code: voucher.code }, newBalance: mock.mockBalance };
    }
    return request("POST", `/rewards/${id}/redeem`);
  },
  async vouchers(): Promise<Voucher[]> {
    if (USE_MOCKS) { await wait(); return [...mock.mockVouchers]; }
    return request("GET", "/vouchers");
  },
  async useVoucher(id: string): Promise<{ status: "used" }> {
    if (USE_MOCKS) {
      await wait();
      const v = mock.mockVouchers.find((x) => x.id === id);
      if (v) v.status = "used";
      return { status: "used" };
    }
    return request("POST", `/vouchers/${id}/use`);
  },
};
