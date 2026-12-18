const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Nicosia",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function localInput(time: number) {
  const p = Object.fromEntries(clock.formatToParts(time).map((x) => [x.type, x.value]));
  return p.year + "-" + p.month + "-" + p.day + " " + p.hour + ":" + p.minute;
}
// Test both Cyprus offsets. Reject skipped or ambiguous times on DST changes.
export function parseCampus(value: string) {
  const input = value.trim();
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(input)) return NaN;
  const utc = Date.parse(input.replace(" ", "T") + ":00Z");
  const matches = [2, 3]
    .map((h) => utc - h * 3600000)
    .filter((t) => Number.isFinite(t) && localInput(t) === input);
  return matches.length === 1 ? matches[0] : NaN;
}
export function remaining(ms: number) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
}
