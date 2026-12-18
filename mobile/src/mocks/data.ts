// Backend hazır değilken kullanılan sahte veri (config.ts → USE_MOCKS).
import type { Activity, HistoryItem, LeaderboardItem, Reward, User, Voucher } from "../api/types";

export const mockUser: User = { id: "u1", email: "demo@campus.edu", name: "Demo Öğrenci" };
export let mockBalance = 120;
export const mockHistory: HistoryItem[] = [
  { id: "h1", delta: 20, reason: "Geri dönüşüm", createdAt: new Date().toISOString() },
  { id: "h2", delta: 10, reason: "Kendi bardağınla kahve", createdAt: new Date().toISOString() },
];
export const mockActivities: Activity[] = [{ code: "recycle", title: "Geri dönüşüm", points: 20 }];
export const mockRewards: Reward[] = [
  { id: "r1", title: "Yemek fişi", type: "yemek", cost: 100, stock: 10 },
  { id: "r2", title: "Çamaşırhane fişi", type: "camasirhane", cost: 60, stock: 10 },
];
export const mockVouchers: Voucher[] = [];
export const mockLeaderboard: LeaderboardItem[] = [
  { rank: 1, name: "Ayşe K.", points: 540 },
  { rank: 2, name: "Demo Öğrenci", points: 120 },
];
export function setMockBalance(n: number) { mockBalance = n; }
