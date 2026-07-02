/** Date helpers built around a 'YYYY-MM-DD' local-day key. */

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/** Local-day key, e.g. "2026-06-30". */
export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

/** Parse a 'YYYY-MM-DD' key into a local Date at midnight. */
export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDaysKey(key: string, n: number): string {
  const d = parseKey(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

export function dayNumber(key: string): number {
  return parseKey(key).getDate();
}

export function monthOfKey(key: string): number {
  return parseKey(key).getMonth();
}

/** Sunday-based start of the week containing d. */
function startOfWeek(d: Date): Date {
  const res = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  res.setDate(res.getDate() - res.getDay());
  return res;
}

/** The 7 day-keys (Sun..Sat) for the week containing anchorKey. */
export function weekDays(anchorKey: string): string[] {
  const start = startOfWeek(parseKey(anchorKey));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return dateKey(d);
  });
}

/** Six-week grid of day-keys covering the given month. */
export function monthMatrix(year: number, month: number): string[][] {
  const start = startOfWeek(new Date(year, month, 1));
  const cur = new Date(start);
  const weeks: string[][] = [];
  for (let w = 0; w < 6; w++) {
    const row: string[] = [];
    for (let i = 0; i < 7; i++) {
      row.push(dateKey(cur));
      cur.setDate(cur.getDate() + 1);
    }
    weeks.push(row);
  }
  return weeks;
}

/** "Today" / "Tomorrow" / "Yesterday" / weekday name. */
export function relativeLabel(key: string): string {
  const t = todayKey();
  if (key === t) {
    return 'Today';
  }
  if (key === addDaysKey(t, 1)) {
    return 'Tomorrow';
  }
  if (key === addDaysKey(t, -1)) {
    return 'Yesterday';
  }
  return parseKey(key).toLocaleDateString(undefined, { weekday: 'long' });
}

/** "Tuesday, June 30" style full date. */
export function fullLabel(key: string): string {
  return parseKey(key).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

/** Short weekday for a key, e.g. "Mon". */
export function weekdayShort(key: string): string {
  return parseKey(key).toLocaleDateString(undefined, { weekday: 'short' });
}

/** Compact date for a key, e.g. "Jun 30". */
export function shortLabel(key: string): string {
  return parseKey(key).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

/** "June 2026" style month + year. */
export function monthYearLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}
