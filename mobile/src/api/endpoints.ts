// Ekranlar SADECE bu fonksiyonları çağırır. Mock/gerçek ayrımı burada yapılır.
import { USE_MOCKS } from "../config";
import { request } from "./client";
import * as mock from "../mocks/data";
import type {
  Activity,
  AuthResult,
  HistoryItem,
  LeaderboardItem,
  RedeemResult,
  Reward,
  ScanResult,
  User,
  Voucher,
} from "./types";

const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms));

export const api = {
  // Sözleşmede olmayan oyun verileri gerçek bağlantıda gösterilmez.
  demo: USE_MOCKS ? mock.demoUser : null,
  async campus() {
    return USE_MOCKS ? mock.campus() : null;
  },
  async login(email: string, password: string): Promise<AuthResult> {
    if (USE_MOCKS) {
      await wait();
      return mock.login(email);
    }
    return request("POST", "/auth/login", { email, password });
  },
  async register(email: string, password: string, name: string): Promise<AuthResult> {
    if (USE_MOCKS) {
      await wait();
      return mock.login(email, name);
    }
    return request("POST", "/auth/register", { email, password, name });
  },
  async me(): Promise<{ user: User; balance: number }> {
    if (USE_MOCKS) {
      await wait();
      return mock.me();
    }
    return request("GET", "/me");
  },
  async history(): Promise<HistoryItem[]> {
    if (USE_MOCKS) {
      await wait();
      return mock.history();
    }
    return request("GET", "/points/history?limit=20");
  },
  async leaderboard(): Promise<LeaderboardItem[]> {
    if (USE_MOCKS) {
      await wait();
      return mock.leaderboard();
    }
    return request("GET", "/leaderboard?scope=faculty");
  },
  async activities(): Promise<Activity[]> {
    if (USE_MOCKS) {
      await wait();
      return mock.activities();
    }
    return request("GET", "/activities");
  },
  async scan(qr: string): Promise<ScanResult> {
    if (USE_MOCKS) {
      await wait();
      return mock.scan(qr);
    }
    return request("POST", "/activities/scan", { qr });
  },
  async rewards(): Promise<Reward[]> {
    if (USE_MOCKS) {
      await wait();
      return mock.listRewards();
    }
    return request("GET", "/rewards");
  },
  async redeem(id: string): Promise<RedeemResult> {
    if (USE_MOCKS) {
      await wait();
      return mock.redeem(id);
    }
    return request("POST", `/rewards/${id}/redeem`);
  },
  async vouchers(): Promise<Voucher[]> {
    if (USE_MOCKS) {
      await wait();
      return mock.vouchers();
    }
    return request("GET", "/vouchers");
  },
  async useVoucher(id: string): Promise<{ status: "used" }> {
    if (USE_MOCKS) {
      await wait();
      return mock.useVoucher(id);
    }
    return request("POST", `/vouchers/${id}/use`);
  },
};
