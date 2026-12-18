// docs/API.md ile birebir aynı tutulur. API değişirse önce API.md, sonra burası.
export type User = { id: string; email: string; name: string };
export type AuthResult = { token: string; user: User };
export type HistoryItem = { id: string; delta: number; reason: string; createdAt: string };
export type Activity = { code: string; title: string; points: number; verification?: "qr" | "report" };
export type ScanResult = { awarded: number; newBalance: number; activity: Activity; multiplier?: 1 | 3; bonus?: number };
export type Reward = { id: string; title: string; type: string; cost: number; stock: number };
export type Voucher = { id: string; reward: Reward; code: string; status: "active" | "used" };
export type RedeemResult = { voucher: { id: string; code: string }; newBalance: number };
export type LeaderboardItem = { rank: number; name: string; points: number };
export type EcoLevel = "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond";
export type EcoProgress = {
  earned: number; level: EcoLevel; nextLevel: EcoLevel | null; nextAt: number | null;
  streakDays: number; streakBonus: number; dorm: string | null;
  jackpot: { date: string; code: string; title: string; multiplier: 3 } | null;
};
export type Dorm = {
  id: string; name: string; students: number; points: number; average: number | null; rank: number | null;
};
export type RepairReport = {
  id: string; location: string; description: string; status: "pending" | "approved" | "rejected"; createdAt: string;
};
export type SponsorGoal = { id: string; title: string; raised: number; target: number };
export type Contribution = { raised: number; newBalance: number };
export type Lottery = {
  id: string; title: string; cost: number; closesAt: string;
  entered: boolean; status: "open" | "closed"; won: boolean;
};
export type LotteryEntry = { entered: true; newBalance: number };
