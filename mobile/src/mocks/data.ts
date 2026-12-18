import type { Activity, HistoryItem, LeaderboardItem, Reward, User } from "../api/types";

export const mockUser: User = { id: "u1", email: "demo@campus.edu", name: "Demo Öğrenci" };

export const mockHistory: HistoryItem[] = [
  { id: "h1", delta: 120, reason: "Başlangıç bakiyesi (demo)", createdAt: "2026-12-18T08:00:00.000Z" },
];

export const demoQrs = {
  "ECO-RECYCLE-001": { code: "recycle", title: "Plastik şişe teslimi", points: 20 },
  "ECO-CLEANUP-001": { code: "cleanup", title: "Saatlik çöp toplama", points: 30 },
} satisfies Record<string, Activity>;

export const mockRewards: Reward[] = [
  { id: "r1", title: "Yemek fişi", type: "yemek", cost: 100, stock: 10 },
  { id: "r2", title: "Çamaşırhane fişi", type: "camasirhane", cost: 60, stock: 10 },
];

export const mockLeaderboard: LeaderboardItem[] = [
  { rank: 1, name: "Ayşe K.", points: 540 },
  { rank: 2, name: "Demo Öğrenci", points: 120 },
];
