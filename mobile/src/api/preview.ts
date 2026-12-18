import type { Me, Role, LeaderboardItem } from "./types";
export type Access = Exclude<Role, "student">;
export type Scope = "campus" | "faculty";
export type Student = LeaderboardItem & { badge?: string };
export type BoardData =
  | { weekly: false; rows: Pick<LeaderboardItem, "name" | "rank" | "points">[] }
  | { weekly: true; rows: Student[]; mine: string; endsAt: string };

export function summary(rows: Student[], mine: string) {
  const top = rows.slice(0, 3);
  const own = rows.find((s) => s.publicId === mine);
  return own && !top.some((s) => s.publicId === mine) ? [...top, own] : top;
}

export function position(scores: number[], score: number, gap?: number | null, count?: number) {
  const tied = (count ?? scores.filter((n) => n === score).length) > 1;
  const above = gap === undefined ? Math.min(...scores.filter((n) => n > score)) - score : gap;
  if (above == null || !Number.isFinite(above)) return tied ? "Liderlik paylaşılıyor" : "Lider";
  return (tied ? "Berabere · " : "") + "Üst sırayla fark " + above.toLocaleString("tr-TR");
}

export function supportsV1(me?: Me) {
  return !!me?.user.publicId && ["student", "organizer", "staff"].includes(me.user.role ?? "");
}
export function allows(me: Me | undefined, role: Role) {
  return supportsV1(me) ? me?.user.role === role : role === "student" && !!me && !me.user.role;
}
