import type { Activity } from "../api/types";

const campusCalendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Nicosia",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

const dayLength = 86_400_000;
const streakAward = 40;
const levels = [
  { name: "Bronze", threshold: 0 },
  { name: "Silver", threshold: 80 },
  { name: "Gold", threshold: 200 },
  { name: "Platinum", threshold: 400 },
  { name: "Diamond", threshold: 700 },
];

export function campusDay(time: number) {
  const parts = Object.fromEntries(
    campusCalendar.formatToParts(time).map(({ type, value }) => [type, value]),
  );
  return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)) / dayLength;
}

export function createDemoProgress(eligibleActivities: Activity[]) {
  const verifiedDays = new Set<number>();
  let verifiedPoints = 0;

  function jackpot(day: number) {
    const random = Math.imul(day ^ (day >>> 9), 0x45d9f3b) >>> 0;
    return eligibleActivities[random % eligibleActivities.length];
  }

  function streakEnding(day: number) {
    let count = 0;
    while (verifiedDays.has(day - count)) count++;
    return count;
  }

  return {
    award(activity: Activity, time: number) {
      const day = campusDay(time);
      const activityPoints = activity.points * (jackpot(day)?.code === activity.code ? 3 : 1);
      const firstToday = !verifiedDays.has(day);
      verifiedDays.add(day);
      verifiedPoints += activityPoints;
      const bonus = firstToday && streakEnding(day) === 7 ? streakAward : 0;
      return { activityPoints, bonus };
    },

    snapshot(time: number) {
      const day = campusDay(time);
      const level = [...levels].reverse().find((entry) => verifiedPoints >= entry.threshold) ?? levels[0];
      return {
        jackpot: jackpot(day),
        streak: streakEnding(verifiedDays.has(day) ? day : day - 1),
        streakAward,
        verifiedPoints,
        level: level.name,
        nextLevel: levels.find((entry) => entry.threshold > verifiedPoints) ?? null,
      };
    },
  };
}
