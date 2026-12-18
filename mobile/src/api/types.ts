// docs/API.md ile birebir aynı tutulur. API değişirse önce API.md, sonra burası.
export type User = { id: string; email: string; name: string };
export type AuthResult = { token: string; user: User };
export type HistoryItem = { id: string; delta: number; reason: string; createdAt: string };
export type Activity = { code: string; title: string; points: number };
export type ScanResult = { awarded: number; newBalance: number; activity: Activity };
export type Reward = { id: string; title: string; type: string; cost: number; stock: number };
export type Voucher = { id: string; reward: Reward; code: string; status: "active" | "used" };
export type RedeemResult = { voucher: { id: string; code: string }; newBalance: number };
export type LeaderboardItem = { rank: number; name: string; points: number };
