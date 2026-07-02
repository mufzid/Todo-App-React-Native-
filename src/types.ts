export type Todo = {
  id: string;
  title: string;
  /** The day this task belongs to, as a 'YYYY-MM-DD' local-day key. */
  date: string;
  /** Human-readable due time, e.g. "9:30 AM". Null when no time is set. */
  timeLabel: string | null;
  /** Minutes since midnight, used for sorting. Null when no time is set. */
  timeMinutes: number | null;
  /** Local URI of an attached photo (from camera or gallery). Null when none. */
  photoUri: string | null;
  done: boolean;
  createdAt: number;
  /** Manual sort position within its day (ascending = top). */
  order: number;
};

export type Filter = 'all' | 'active' | 'done';
