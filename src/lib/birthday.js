/**
 * Timezone-aware birthday helpers. No external date library required.
 */

function partsFormatter(timeZone) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function getZonedParts(date, timeZone) {
  const formatter = partsFormatter(timeZone);
  const parts = formatter.formatToParts(date);
  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour: map.hour === 24 ? 0 : map.hour,
    minute: map.minute,
    second: map.second,
  };
}

function offsetMs(date, timeZone) {
  const p = getZonedParts(date, timeZone);
  const asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUTC - Math.floor(date.getTime() / 1000) * 1000;
}

/** Convert a wall-clock time in `timeZone` into the correct UTC instant. */
export function zonedTimeToUtc(year, month, day, hour, minute, second, timeZone) {
  const target = Date.UTC(year, month - 1, day, hour, minute, second);
  let guess = target;
  for (let i = 0; i < 4; i++) {
    const off = offsetMs(new Date(guess), timeZone);
    const next = target - off;
    if (next === guess) break;
    guess = next;
  }
  return new Date(guess);
}

export function parseBirthday(dateString) {
  const [year, month, day] = String(dateString)
    .split('-')
    .map((n) => parseInt(n, 10));
  return {
    year: Number.isFinite(year) ? year : 2000,
    month: Number.isFinite(month) ? month : 1,
    day: Number.isFinite(day) ? day : 1,
  };
}

function safeTimeZone(tz) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
    return tz;
  } catch {
    return 'UTC';
  }
}

/**
 * Compute everything the UI needs for birthday modes & countdown.
 * mode: "on" (today is the birthday), "before" (counting down),
 *       "after" (within the after-glow window).
 */
export function getBirthdayStatus(now, config) {
  const tz = safeTimeZone(config.timezone || 'UTC');
  const birth = parseBirthday(config.birthday);
  const local = getZonedParts(now, tz);
  const todayUTC = Date.UTC(local.year, local.month - 1, local.day);
  const thisYearBdayUTC = Date.UTC(local.year, birth.month - 1, birth.day);
  const dayDiff = Math.round((thisYearBdayUTC - todayUTC) / 86400000);
  const afterGlow = config.afterGlowDays ?? 21;

  let mode;
  if (dayDiff === 0) mode = 'on';
  else if (dayDiff > 0) mode = 'before';
  else mode = -dayDiff <= afterGlow ? 'after' : 'before';

  // The next upcoming birthday (strictly in the future, or today if mode === on).
  const nextYear = dayDiff > 0 ? local.year : local.year + 1;
  const nextBirthday =
    mode === 'on'
      ? zonedTimeToUtc(local.year, birth.month, birth.day, 0, 0, 0, tz)
      : zonedTimeToUtc(nextYear, birth.month, birth.day, 0, 0, 0, tz);

  const msRemaining = Math.max(0, nextBirthday.getTime() - now.getTime());
  const totalSeconds = Math.floor(msRemaining / 1000);
  const countdown = {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };

  const ageThisYear = local.year - birth.year - (dayDiff > 0 ? 1 : 0);
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2000, birth.month - 1, birth.day)));

  return {
    mode,
    dayDiff,
    daysUntil: Math.max(0, dayDiff),
    daysSince: dayDiff < 0 ? -dayDiff : 0,
    nextBirthday,
    countdown,
    age: config.showAge && ageThisYear > 0 ? ageThisYear : null,
    dateLabel,
    monthName: new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2000, birth.month - 1, birth.day))
    ),
    dayNumber: String(birth.day).padStart(2, '0'),
    localYear: local.year,
    timeZone: tz,
  };
}

/**
 * The next local midnight (00:00:00) in `timeZone`, strictly after `date`.
 * Used to flip the countdown at exactly 12:00 AM local time.
 */
export function nextLocalMidnight(date, timeZone) {
  const tz = safeTimeZone(timeZone || 'UTC');
  const p = getZonedParts(date, tz);
  const nextDay = new Date(Date.UTC(p.year, p.month - 1, p.day + 1));
  return zonedTimeToUtc(
    nextDay.getUTCFullYear(),
    nextDay.getUTCMonth() + 1,
    nextDay.getUTCDate(),
    0,
    0,
    0,
    tz
  );
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
