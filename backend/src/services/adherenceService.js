const DoseLog = require('../models/DoseLog');
const { toMinuteIso, toLocalDateKey } = require('../utils/time');

/**
 * Computes the current medication adherence streak in days for a user.
 * A day "counts" toward the streak if it has at least one logged dose and
 * zero missed doses. The streak walks backward from yesterday (today is
 * excluded since it's still in progress) until it hits a broken or empty day.
 *
 * Day keys are computed in LOCAL time (toLocalDateKey), matching how
 * scheduled_time is stored and how dose_logs.dailyOutcomes() buckets rows
 * via SQLite's date() on that same local-time string. Using UTC here
 * instead would silently shift the "today" boundary for any timezone
 * ahead of UTC (e.g. an 11pm-7am local window would land on the wrong day).
 */
function computeStreak(userId) {
  const since = new Date();
  since.setDate(since.getDate() - 120); // look back up to ~4 months
  const rows = DoseLog.dailyOutcomes(userId, toMinuteIso(since));

  const today = toLocalDateKey(new Date());
  const byDay = new Map(rows.map((r) => [r.day, r]));

  let streak = 0;
  const cursor = new Date();
  cursor.setDate(cursor.getDate() - 1); // start from yesterday

  // Walk backwards day by day while each day is fully successful.
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const key = toLocalDateKey(cursor);
    const day = byDay.get(key);
    if (!day || day.total_count === 0) break; // no scheduled doses that day -> streak ends
    if (Number(day.missed_count) > 0) break; // any miss breaks the streak
    if (Number(day.taken_count) === 0) break; // nothing confirmed taken
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Bonus: if today already has at least one taken dose and no misses, count it too.
  const todayRow = byDay.get(today);
  if (todayRow && Number(todayRow.missed_count) === 0 && Number(todayRow.taken_count) > 0) {
    streak += 1;
  }

  return streak;
}

module.exports = { computeStreak };
