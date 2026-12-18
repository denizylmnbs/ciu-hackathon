// docs/API.md ile birebir aynı tutulur. API değişirse önce API.md, sonra burası.
export type User = { id: string; email: string; name: string };
export type AuthResult = { token: string; user: User };
export type HistoryItem = { id: string; delta: number; reason: string; createdAt: string };
export type Activity = { code: string; title: string; points: number; verification?: "qr" | "report" };
export type ScanResult = {
  eventId?: string;
  used?: true;
  awarded: number;
  newBalance: number;
  activity: Activity;
  multiplier?: 1 | 3;
  bonus?: number;
};
export type Reward = { id: string; title: string; type: string; cost: number; stock: number };
export type Voucher = { id: string; reward: Reward; code: string; status: "active" | "used" };
export type RedeemResult = { voucher: { id: string; code: string }; newBalance: number };
export type LeaderboardItem = {
  publicId: string;
  gap: number | null;
  rank: number;
  name: string;
  points: number;
};
export type EcoLevel = "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond";
export type EcoProgress = {
  earned: number;
  level: EcoLevel;
  nextLevel: EcoLevel | null;
  nextAt: number | null;
  streakDays: number;
  streakBonus: number;
  dorm: string | null;
  jackpot: { date: string; code: string; title: string; multiplier: 3 } | null;
};
export type Dorm = {
  id: string;
  name: string;
  students: number;
  points: number;
  average: number | null;
  gap: number | null;
  rank: number | null;
};
export type RepairReport = {
  id: string;
  location: string;
  description: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
};
export type SponsorGoal = { id: string; title: string; raised: number; target: number };
export type Contribution = { raised: number; newBalance: number };
export type Lottery = {
  id: string;
  title: string;
  cost: number;
  closesAt: string;
  entered: boolean;
  status: "open" | "closed";
  won: boolean;
};
export type LotteryEntry = { entered: true; newBalance: number };

export type Role = "student" | "organizer" | "staff";
export type Me = { user: User & { role: Role; publicId: string }; balance: number };
export type EventInput = { activityCode: string; startsAt: string; endsAt: string };
export type CampusEvent = EventInput & { id: string; title: string; qr: string; participants: number };
export type Participation = { eventId: string; used: true; title?: string };
export type VoucherPreview = { reward: Pick<Reward, "title" | "type">; status: Voucher["status"] };
export type PublicProfile = {
  name: string;
  points: number;
  activities: { title: string; createdAt: string }[];
};
export type Competition = {
  weekEndsAt: string;
  top: LeaderboardItem[];
  me: LeaderboardItem | null;
  dorm: Dorm | null;
  contribution: number;
  // v1 only illustrates empty arrays. Accept IDs or winner rows.
  previousWinners: { people: (string | { publicId: string })[]; dorms: (string | { id: string })[] };
};

export type Phase = "upcoming" | "started";
export type EventNotice = Pick<CampusEvent, "title" | "startsAt" | "endsAt"> & {
  eventId: string;
  phase: Phase;
  message: string;
  read: boolean;
};
export type Inbox = { unreadCount: number; items: EventNotice[] };

export type Energy = { room: null | {
  dorm: string; number: string; month: string; start: number; end: number;
  used: number; threshold: number; residents: number; points: number; awarded: number;
} };
