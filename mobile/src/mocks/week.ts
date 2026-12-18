// Only the mock server calculates the campus calendar.
const calendar = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Nicosia",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const day = 86400000;
function localDay(time: number) {
  const p = Object.fromEntries(calendar.formatToParts(time).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day);
}
export function weekEnd(time: number) {
  const today = localDay(time);
  const monday = today + (7 - ((new Date(today).getUTCDay() + 6) % 7)) * day;
  // Find local midnight with the offset in effect on that Monday.
  return localDay(monday - 3 * 3600000) === monday ? monday - 3 * 3600000 : monday - 2 * 3600000;
}

export function ranked<T extends { points: number; publicId?: string; id?: string }>(rows: T[]) {
  const sorted = [...rows].sort(
    (a, b) => b.points - a.points || (a.publicId ?? a.id ?? "").localeCompare(b.publicId ?? b.id ?? ""),
  );
  let rank = 0;
  return sorted.map((r, i) => {
    if (sorted[i - 1]?.points !== r.points) rank = i + 1;
    return { ...r, rank, gap: rank === 1 ? null : sorted[rank - 2].points - r.points };
  });
}
