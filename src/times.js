// When things happen. All times are the clock on this computer.
const HOUR = 3600000,
  DAY = 24 * HOUR;
const on = (day, hhmm) => {
  const [h, m] = hhmm.split(':').map(Number),
    d = new Date(day);
  d.setHours(h, m, 0, 0);
  return d.getTime();
};
export const isTime = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t);

// The next free posting times of a channel, one after another.
export function nextSlots(times, count, after, taken = []) {
  const out = [],
    busy = new Set(taken);
  if (!times.some(isTime)) return out;
  for (let i = 0; out.length < count && i < 400; i++) {
    const day = new Date(after);
    day.setDate(day.getDate() + i);
    const t = times[day.getDay()];
    if (!isTime(t ?? '')) continue;
    const at = on(day, t);
    if (at > after && !busy.has(at)) out.push(at);
  }
  return out;
}
// The last moment a weekly run should have started. If the app was closed then, it catches up when it opens.
export function lastDue({ day, time }, now) {
  for (let i = 0; i < 8; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    if (d.getDay() === day) {
      const at = on(d, time);
      if (at <= now) return at;
    }
  }
  return 0;
}
export const weeklyDue = (w, now) => Boolean(w.on && isTime(w.time) && (w.last ?? 0) < lastDue(w, now));
export const nextRun = (w, now) => {
  const l = lastDue(w, now);
  if (weeklyDue(w, now)) return now;
  const d = new Date(l);
  d.setDate(d.getDate() + 7);
  return d.getTime();
};
export const LATE = HOUR; // a reel still goes out if the computer wakes within this long after its time
export { HOUR, DAY };
