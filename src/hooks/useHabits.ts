import { useMemo, useCallback } from 'react';
import type {
  Habit,
  HabitFormValues,
  UserPreferences,
} from '../types/habit';
import { useLocalStorage } from './useLocalStorage';
import { createSampleHabits } from '../utils/sampleData';
import {
  addDays,
  generateId,
  getTodayKey,
  getWeekStartKey,
  calculateCurrentStreak,
  calculateLongestStreak,
  getCompletionRate,
  getTotalCompletions,
  isWeeklyCompletedInWeek,
} from '../utils/dateUtils';

const HABITS_STORAGE_KEY = 'habitpulse_habits_v1';
const PREFS_STORAGE_KEY = 'habitpulse_prefs_v1';

const DEFAULT_PREFS: UserPreferences = {
  displayName: 'Alex',
  weekStartsOnMonday: true,
};

export interface HabitActionResult {
  ok: boolean;
  error?: string;
  habit?: Habit;
}

export interface HabitWithStats extends Habit {
  completedToday: boolean;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  completionRate30d: number;
}

export function useHabits() {
  const [habits, setHabits] = useLocalStorage<Habit[]>(
    HABITS_STORAGE_KEY,
    () => createSampleHabits()
  );
  const [preferences, setPreferences] = useLocalStorage<UserPreferences>(
    PREFS_STORAGE_KEY,
    DEFAULT_PREFS
  );

  const todayKey = getTodayKey();

  const habitsWithStats = useMemo<HabitWithStats[]>(() => {
    return habits.map((habit) => {
      const completedToday =
        habit.frequency === 'weekly'
          ? Boolean(habit.completions[todayKey]) ||
            isWeeklyCompletedInWeek(
              habit,
              todayKey,
              preferences.weekStartsOnMonday
            )
          : Boolean(habit.completions[todayKey]);

      return {
        ...habit,
        completedToday,
        currentStreak: calculateCurrentStreak(
          habit,
          todayKey,
          preferences.weekStartsOnMonday
        ),
        longestStreak: calculateLongestStreak(
          habit,
          preferences.weekStartsOnMonday
        ),
        totalCompletions: getTotalCompletions(habit),
        completionRate30d: getCompletionRate(
          habit,
          30,
          todayKey,
          preferences.weekStartsOnMonday
        ),
      };
    });
  }, [habits, todayKey, preferences.weekStartsOnMonday]);

  const summary = useMemo(() => {
    const total = habitsWithStats.length;
    const completed = habitsWithStats.filter((h) => h.completedToday).length;
    const pending = total - completed;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    const bestActiveStreak = habitsWithStats.reduce(
      (max, h) => Math.max(max, h.currentStreak),
      0
    );

    return {
      total,
      completed,
      pending,
      percentage,
      bestActiveStreak,
    };
  }, [habitsWithStats]);

  const addHabit = useCallback(
    (values: HabitFormValues): HabitActionResult => {
      const trimmedName = values.name.trim();
      if (!trimmedName) {
        return { ok: false, error: 'Please enter a habit name.' };
      }

      const duplicate = habits.some(
        (h) => h.name.trim().toLowerCase() === trimmedName.toLowerCase()
      );
      if (duplicate) {
        return {
          ok: false,
          error: 'A habit with this name already exists.',
        };
      }

      const newHabit: Habit = {
        id: generateId(),
        name: trimmedName,
        category: values.category,
        frequency: values.frequency,
        note: values.note.trim(),
        createdAt: getTodayKey(),
        completions: {},
      };

      setHabits((prev) => [newHabit, ...prev]);
      return { ok: true, habit: newHabit };
    },
    [habits, setHabits]
  );

  const updateHabit = useCallback(
    (id: string, values: HabitFormValues): HabitActionResult => {
      const trimmedName = values.name.trim();
      if (!trimmedName) {
        return { ok: false, error: 'Please enter a habit name.' };
      }

      const duplicate = habits.some(
        (h) =>
          h.id !== id &&
          h.name.trim().toLowerCase() === trimmedName.toLowerCase()
      );
      if (duplicate) {
        return {
          ok: false,
          error: 'Another habit already uses this name.',
        };
      }

      let updated: Habit | undefined;
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id !== id) return h;
          updated = {
            ...h,
            name: trimmedName,
            category: values.category,
            frequency: values.frequency,
            note: values.note.trim(),
          };
          return updated;
        })
      );

      return { ok: true, habit: updated };
    },
    [habits, setHabits]
  );

  const deleteHabit = useCallback(
    (id: string): Habit | undefined => {
      const target = habits.find((h) => h.id === id);
      if (!target) return undefined;
      setHabits((prev) => prev.filter((h) => h.id !== id));
      return target;
    },
    [habits, setHabits]
  );

  const restoreHabit = useCallback(
    (habit: Habit) => {
      setHabits((prev) => {
        if (prev.some((h) => h.id === habit.id)) return prev;
        return [habit, ...prev];
      });
    },
    [setHabits]
  );

  /**
   * Toggles completion for a specific dateKey (defaults to today).
   * Returns the previous boolean state so callers can support instant Undo.
   */
  const toggleCompletion = useCallback(
    (id: string, dateKey: string = getTodayKey()): boolean => {
      let nextState = false;
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id !== id) return h;
          const nextCompletions = { ...h.completions };
          if (nextCompletions[dateKey]) {
            delete nextCompletions[dateKey];
            nextState = false;
          } else {
            nextCompletions[dateKey] = true;
            nextState = true;
          }
          return { ...h, completions: nextCompletions };
        })
      );
      return nextState;
    },
    [setHabits]
  );

  const setCompletion = useCallback(
    (id: string, dateKey: string, completed: boolean) => {
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id !== id) return h;
          const nextCompletions = { ...h.completions };
          if (completed) {
            nextCompletions[dateKey] = true;
          } else {
            delete nextCompletions[dateKey];
          }
          return { ...h, completions: nextCompletions };
        })
      );
    },
    [setHabits]
  );

  const restoreCompletions = useCallback(
    (id: string, completions: Record<string, boolean>) => {
      setHabits((prev) =>
        prev.map((h) => (h.id === id ? { ...h, completions } : h))
      );
    },
    [setHabits]
  );

  /**
   * Smart toggle for the current day/week checklist.
   * For weekly habits already marked done earlier in the same week, unchecking clears
   * the current week's entry so the checkbox visibly toggles off as expected.
   */
  const toggleToday = useCallback(
    (id: string): { nextCompleted: boolean; previousCompletions: Record<string, boolean> } => {
      const currentHabit = habits.find((h) => h.id === id);
      const previousCompletions = currentHabit
        ? { ...currentHabit.completions }
        : {};
      if (!currentHabit) {
        return { nextCompleted: false, previousCompletions };
      }

      const key = getTodayKey();
      if (currentHabit.frequency === 'weekly') {
        const doneThisWeek = isWeeklyCompletedInWeek(
          currentHabit,
          key,
          preferences.weekStartsOnMonday
        );
        const weekStart = getWeekStartKey(key, preferences.weekStartsOnMonday);
        const nextCompletions = { ...currentHabit.completions };

        if (doneThisWeek) {
          for (let i = 0; i < 7; i++) {
            delete nextCompletions[addDays(weekStart, i)];
          }
          restoreCompletions(id, nextCompletions);
          return { nextCompleted: false, previousCompletions };
        }
        nextCompletions[key] = true;
        restoreCompletions(id, nextCompletions);
        return { nextCompleted: true, previousCompletions };
      }

      const nextCompleted = !currentHabit.completions[key];
      setCompletion(id, key, nextCompleted);
      return { nextCompleted, previousCompletions };
    },
    [habits, preferences.weekStartsOnMonday, restoreCompletions, setCompletion]
  );

  const resetToSampleData = useCallback(() => {
    setHabits(createSampleHabits());
  }, [setHabits]);

  const clearAllData = useCallback(() => {
    setHabits([]);
  }, [setHabits]);

  const exportData = useCallback((): string => {
    return JSON.stringify(
      {
        app: 'HabitPulse',
        version: 1,
        exportedAt: new Date().toISOString(),
        preferences,
        habits,
      },
      null,
      2
    );
  }, [habits, preferences]);

  const importData = useCallback(
    (jsonText: string): { ok: boolean; error?: string; count?: number } => {
      try {
        const parsed = JSON.parse(jsonText) as unknown;
        if (!parsed || typeof parsed !== 'object') {
          return { ok: false, error: 'Invalid backup file format.' };
        }
        const record = parsed as {
          habits?: unknown;
          preferences?: Partial<UserPreferences>;
        };
        if (!Array.isArray(record.habits)) {
          return {
            ok: false,
            error: 'Backup file does not contain a habits list.',
          };
        }

        const validCategories = new Set([
          'Study',
          'Coding',
          'Reading',
          'Fitness',
          'Personal Development',
        ]);

        const sanitized: Habit[] = record.habits
          .filter(
            (item): item is Record<string, unknown> => {
              if (!item || typeof item !== 'object') return false;
              const nameVal = (item as Record<string, unknown>).name;
              return typeof nameVal === 'string' && nameVal.trim().length > 0;
            }
          )
          .map((item) => {
            const rawCat = String(item.category || 'Personal Development');
            const category = (
              validCategories.has(rawCat) ? rawCat : 'Personal Development'
            ) as Habit['category'];
            const frequency =
              item.frequency === 'weekly' ? 'weekly' : 'daily';
            const rawCompletions =
              item.completions && typeof item.completions === 'object'
                ? (item.completions as Record<string, unknown>)
                : {};
            const completions: Record<string, boolean> = {};
            for (const [k, v] of Object.entries(rawCompletions)) {
              if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v) {
                completions[k] = true;
              }
            }
            return {
              id: typeof item.id === 'string' ? item.id : generateId(),
              name: String(item.name).trim(),
              category,
              frequency,
              note: typeof item.note === 'string' ? item.note.trim() : '',
              createdAt:
                typeof item.createdAt === 'string' &&
                /^\d{4}-\d{2}-\d{2}$/.test(item.createdAt)
                  ? item.createdAt
                  : getTodayKey(),
              completions,
            };
          });

        setHabits(sanitized);
        if (record.preferences && typeof record.preferences === 'object') {
          setPreferences((prev) => ({
            displayName:
              typeof record.preferences?.displayName === 'string' &&
              record.preferences.displayName.trim()
                ? record.preferences.displayName.trim()
                : prev.displayName,
            weekStartsOnMonday:
              typeof record.preferences?.weekStartsOnMonday === 'boolean'
                ? record.preferences.weekStartsOnMonday
                : prev.weekStartsOnMonday,
          }));
        }

        return { ok: true, count: sanitized.length };
      } catch {
        return { ok: false, error: 'Could not read JSON file. Please check it.' };
      }
    },
    [setHabits, setPreferences]
  );

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPreferences((prev) => ({ ...prev, ...patch }));
    },
    [setPreferences]
  );

  return {
    habits,
    habitsWithStats,
    preferences,
    summary,
    todayKey,
    addHabit,
    updateHabit,
    deleteHabit,
    restoreHabit,
    toggleCompletion,
    toggleToday,
    setCompletion,
    restoreCompletions,
    resetToSampleData,
    clearAllData,
    exportData,
    importData,
    updatePreferences,
  };
}
