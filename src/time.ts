/** Convert a 24h hour + minute into minutes since midnight. */
export function toMinutes(hour24: number, minute: number): number {
  return hour24 * 60 + minute;
}

/** Build a 12-hour display label, e.g. (9, 30, 'AM') -> "9:30 AM". */
export function formatLabel(hour12: number, minute: number, period: 'AM' | 'PM'): string {
  const mm = minute.toString().padStart(2, '0');
  return `${hour12}:${mm} ${period}`;
}

/** Convert a 12-hour clock value into a 24-hour hour. */
export function to24Hour(hour12: number, period: 'AM' | 'PM'): number {
  if (period === 'AM') {
    return hour12 === 12 ? 0 : hour12;
  }
  return hour12 === 12 ? 12 : hour12 + 12;
}

/** Current time broken into the pieces the picker needs. */
export function nowParts(): { hour12: number; minute: number; period: 'AM' | 'PM' } {
  const d = new Date();
  const h24 = d.getHours();
  const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour12, minute: d.getMinutes(), period };
}

/** A friendly "Monday, June 30" style date for the header. */
export function todayLabel(): string {
  const d = new Date();
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}
