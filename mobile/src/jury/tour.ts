import { api } from "../api/endpoints";
import type { AuthResult, CampusEvent } from "../api/types";
import { JURY } from "../config";

export const emails = {
  organizer: "organizer@example.test",
  student: "a@example.test",
  staff: "staff@example.test",
};
export type Role = keyof typeof emails;
type Session = (auth: AuthResult) => Promise<void>;
export type Tour = {
  stage: "create" | "live" | "scan" | "earn" | "issued" | "verify" | "confirmed" | "done";
  points: number;
  cost: number;
  rewardId: string;
  balance: number;
  event?: CampusEvent;
  code?: string;
};
export async function switchRole(role: Role, signIn: Session) {
  if (!JURY) throw new Error("Jüri modu kapalı.");
  await signIn(await api.login(emails[role], ""));
}

export async function start(signIn: Session): Promise<Tour> {
  api.resetJury();
  const activity = (await api.activities()).find(a => a.code === "cleanup")!;
  const meal = (await api.rewards()).find(r => r.type === "yemek")!;
  await switchRole("organizer", signIn);
  return { stage: "create", points: activity.points, cost: meal.cost, rewardId: meal.id, balance: 0 };
}

export async function resume(t: Tour, signIn: Session): Promise<Tour> {
  if (!t.event) {
    await switchRole("organizer", signIn);
    const event = (await api.events()).find(e => e.activityCode === "cleanup" &&
      Date.parse(e.startsAt) <= Date.now() && Date.parse(e.endsAt) > Date.now());
    return event ? { ...t, event, stage: "live" } : t;
  }
  await switchRole("student", signIn);
  const { balance } = await api.me();
  const joined = (await api.participation()).some(p => p.eventId === t.event!.id);
  if (!joined) {
    if (Date.parse(t.event.endsAt) <= Date.now()) {
      await switchRole("organizer", signIn);
      return { ...t, stage: "create", event: undefined };
    }
    return { ...t, stage: "scan", balance };
  }
  const voucher = (await api.vouchers()).find(v => t.code ? v.code === t.code : v.reward.type === "yemek");
  if (!voucher) return { ...t, stage: "earn", balance };
  if (voucher.status === "used") return { ...t, code: voucher.code, balance, stage: "done" };
  if (!t.code || t.stage === "issued") return { ...t, code: voucher.code, balance, stage: "issued" };
  await switchRole("staff", signIn);
  const preview = await api.preview(voucher.code);
  if (preview.status !== "active" || preview.reward.type !== "yemek") throw new Error("Fiş geçersiz.");
  return { ...t, balance, stage: "verify" };
}

export async function advance(t: Tour, signIn: Session): Promise<Tour> {
  switch (t.stage) {
    case "create": {
      const now = Date.now();
      const event = await api.createEvent({ activityCode: "cleanup",
        startsAt: new Date(now - 60000).toISOString(), endsAt: new Date(now + 1800000).toISOString() });
      return { ...t, event, stage: "live" };
    }
    case "live": return resume(t, signIn);
    case "scan": {
      const result = await api.scan(t.event!.qr);
      return { ...t, balance: result.newBalance, points: result.awarded, stage: "earn" };
    }
    case "earn": {
      const result = await api.redeem(t.rewardId);
      return { ...t, balance: result.newBalance, code: result.voucher.code, stage: "issued" };
    }
    case "issued": return resume({ ...t, stage: "verify" }, signIn);
    case "verify":
      await api.confirm(t.code!);
      return { ...t, stage: "confirmed" };
    case "confirmed": return resume(t, signIn);
    case "done": return t;
  }
}
