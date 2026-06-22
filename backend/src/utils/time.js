const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function pad(n) {
  return String(n).padStart(2, '0');
}

/**
 * Returns a LOCAL wall-clock timestamp string truncated to the minute,
 * e.g. "2026-06-19T08:00:00" - deliberately NOT using toISOString(), which
 * would convert to UTC. Everything in this app (storage, cron comparisons,
 * and the frontend's date-fns parseISO calls) treats naive timestamps as
 * local time, so staying in local time end-to-end keeps "08:00" meaning
 * the same thing everywhere.
 */
function toMinuteIso(date) {
  const d = new Date(date);
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:00`
  );
}

function nowIso() {
  return toMinuteIso(new Date());
}

function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function weekdayShortName(date = new Date()) {
  return WEEKDAY_NAMES[date.getDay()];
}

function minutesAgoIso(minutes) {
  const d = new Date(Date.now() - minutes * 60 * 1000);
  return toMinuteIso(d);
}

function addMinutesIso(isoOrDate, minutes) {
  const d = new Date(isoOrDate);
  d.setMinutes(d.getMinutes() + minutes);
  return toMinuteIso(d);
}

/** Combine a YYYY-MM-DD date with an "HH:MM" time slot into a minute-precision local timestamp. */
function combineDateAndTime(dateObj, hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(dateObj);
  d.setHours(h, m, 0, 0);
  return toMinuteIso(d);
}

function isValidTimeSlot(value) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
}

/** Local YYYY-MM-DD date key (no UTC conversion), used for day-bucketing in streak math. */
function toLocalDateKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

module.exports = {
  WEEKDAY_NAMES,
  toMinuteIso,
  nowIso,
  startOfDay,
  endOfDay,
  weekdayShortName,
  minutesAgoIso,
  addMinutesIso,
  combineDateAndTime,
  isValidTimeSlot,
  toLocalDateKey,
};
