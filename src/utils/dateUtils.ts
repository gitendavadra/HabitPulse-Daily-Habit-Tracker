import type { Habit } from '../types/habit';

/**
 * Formats a Date object into a local-timezone YYYY-MM-DD string.
 */
export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into a local-timezone Date at midnight.
 */
export function fromDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

/**
 * Adds a signed number of days to a YYYY-MM-DD string.
 */
export function addDays(dateKey: string, delta: number): string {
  const date = fromDateKey(dateKey);
  date.setDate(date.getDate() + delta);
  return toDateKey(date);
}

/**
 * Returns today's date key in local timezone.
 */
export function getTodayKey(): string {
  return toDateKey(new Date());
}

/**
 * Formats a YYYY-MM-DD string for readable display (e.g., "Thu, Dec 24, 2026").
 */
export function formatDisplayDate(
  dateKey: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }
): string {
  return fromDateKey(dateKey).toLocaleDateString('en-US', options);
}

/**
 * Returns an array of YYYY-MM-DD keys for the last N days ending at endDateKey (inclusive).
 */
export function getRecentDateKeys(count: number, endDateKey: string = getTodayKey()): string[] {
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    keys.push(addDays(endDateKey, -i));
  }
  return keys;
}

/**
 * Returns the Monday-to-Sunday or Sunday-to-Saturday week range containing a date.
 */
export function getWeekStartKey(dateKey: string, startsOnMonday: boolean = true): string {
  const date = fromDateKey(dateKey);
  const day = date.getDay(); // 0 = Sun, 1 = Mon
  const offset = startsOnMonday ? (day === 0 ? -6 : 1 - day) : -day;
  date.setDate(date.getDate() + offset);
  return toDateKey(date);
}

/**
 * Checks if a weekly habit has at least one completion in the week containing dateKey.
 */
export function isWeeklyCompletedInWeek(
  habit: Habit,
  dateKey: string,
  startsOnMonday: boolean = true
): boolean {
  const start = getWeekStartKey(dateKey, startsOnMonday);
  for (let i = 0; i < 7; i++) {
    if (habit.completions[addDays(start, i)]) {
      return true;
    }
  }
  return false;
}

/**
 * Calculates consecutive-day streak for a habit as of today (or referenceDate).
 * - If completed today, counts consecutive days backward from today.
 * - If not yet completed today, still preserves streak ending yesterday so users don't lose
 *   motivation mid-day before checking off today's habit.
 * For weekly habits, counts consecutive weeks with at least one completion.
 */
export function calculateCurrentStreak(
  habit: Habit,
  referenceDateKey: string = getTodayKey(),
  startsOnMonday: boolean = true
): number {
  if (habit.frequency === 'weekly') {
    let weekStart = getWeekStartKey(referenceDateKey, startsOnMonday);
    const hasThisWeek = isWeeklyCompletedInWeek(habit, weekStart, startsOnMonday);
    if (!hasThisWeek) {
      weekStart = addDays(weekStart, -7);
      if (!isWeeklyCompletedInWeek(habit, weekStart, startsOnMonday)) {
        return 0;
      }
    }
    let streak = 0;
    while (isWeeklyCompletedInWeek(habit, weekStart, startsOnMonday)) {
      streak++;
      weekStart = addDays(weekStart, -7);
    }
    return streak;
  }

  let cursor = referenceDateKey;
  if (!habit.completions[cursor]) {
    cursor = addDays(cursor, -1);
    if (!habit.completions[cursor]) {
      return 0;
    }
  }

  let streak = 0;
  while (habit.completions[cursor]) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/**
 * Calculates the all-time longest consecutive streak for a habit.
 */
export function calculateLongestStreak(
  habit: Habit,
  startsOnMonday: boolean = true
): number {
  const completedKeys = Object.keys(habit.completions)
    .filter((k) => habit.completions[k])
    .sort();

  if (completedKeys.length === 0) return 0;

  if (habit.frequency === 'weekly') {
    const weekStarts = Array.from(
      new Set(completedKeys.map((k) => getWeekStartKey(k, startsOnMonday)))
    ).sort();

    let best = 1;
    let current = 1;
    for (let i = 1; i < weekStarts.length; i++) {
      if (addDays(weekStarts[i - 1], 7) === weekStarts[i]) {
        current++;
        if (current > best) best = current;
      } else {
        current = 1;
      }
    }
    return best;
  }

  let best = 1;
  let current = 1;
  for (let i = 1; i < completedKeys.length; i++) {
    if (addDays(completedKeys[i - 1], 1) === completedKeys[i]) {
      current++;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
}

/**
 * Counts total recorded completions for a habit.
 */
export function getTotalCompletions(habit: Habit): number {
  return Object.values(habit.completions).filter(Boolean).length;
}

/**
 * Calculates completion percentage over the last N days ending today.
 * For weekly habits, evaluates completed weeks within the window.
 */
export function getCompletionRate(
  habit: Habit,
  days: number = 30,
  endDateKey: string = getTodayKey(),
  startsOnMonday: boolean = true
): number {
  const dateKeys = getRecentDateKeys(days, endDateKey);
  if (habit.frequency === 'weekly') {
    const uniqueWeeks = Array.from(
      new Set(dateKeys.map((k) => getWeekStartKey(k, startsOnMonday)))
    );
    if (uniqueWeeks.length === 0) return 0;
    const completedWeeks = uniqueWeeks.filter((ws) =>
      isWeeklyCompletedInWeek(habit, ws, startsOnMonday)
    ).length;
    return Math.round((completedWeeks / uniqueWeeks.length) * 100);
  }

  const completedCount = dateKeys.filter((k) => Boolean(habit.completions[k])).length;
  return Math.round((completedCount / days) * 100);
}

/**
 * Generates a 42-cell (6 weeks × 7 days) calendar matrix for a given year & 0-indexed month.
 */
export interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
}

export function buildMonthGrid(
  year: number,
  month: number,
  startsOnMonday: boolean = true
): CalendarCell[] {
  const todayKey = getTodayKey();
  const firstOfMonth = new Date(year, month, 1);
  const firstDayOfWeek = firstOfMonth.getDay(); // 0=Sun..6=Sat
  const leadingEmpty = startsOnMonday
    ? (firstDayOfWeek + 6) % 7
    : firstDayOfWeek;

  const startDate = new Date(year, month, 1 - leadingEmpty);
  const cells: CalendarCell[] = [];

  for (let i = 0; i < 42; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const key = toDateKey(d);
    cells.push({
      dateKey: key,
      dayNumber: d.getDate(),
      inCurrentMonth: d.getMonth() === month && d.getFullYear() === year,
      isToday: key === todayKey,
      isFuture: key > todayKey,
    });
  }

  return cells;
}

/**
 * Safe ID generator (works in all modern browsers and environments).
 */
export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `hp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
