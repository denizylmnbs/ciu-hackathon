import type { HistoryItem, Voucher } from "../api/types";
import { demoQrs, mockHistory, mockLeaderboard, mockRewards, mockUser } from "./data";

export function createMockApi(now = Date.now) {
  const activities = new Map(Object.entries(demoQrs));
  const history = [...mockHistory];
  const rewards = mockRewards.map((reward) => ({ ...reward }));
  const vouchers: Voucher[] = [];
  const scanned = new Set<string>();
  let user = mockUser;

  function balance() {
    return history.reduce((total, item) => total + item.delta, 0);
  }

  function addMovement(delta: number, reason: string) {
    const item: HistoryItem = {
      id: `demo-movement-${history.length + 1}`,
      delta,
      reason,
      createdAt: new Date(now()).toISOString(),
    };
    history.unshift(item);
    return balance();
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
      if (scanned.has(code)) throw new Error("Bu demo QR kodunu zaten okuttun.");

      scanned.add(code);
      const newBalance = addMovement(activity.points, activity.title);
      return { awarded: activity.points, newBalance, activity };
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
