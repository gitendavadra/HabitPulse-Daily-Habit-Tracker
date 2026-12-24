import type { Habit } from '../types/habit';
import { addDays, getTodayKey } from './dateUtils';

/**
 * Builds deterministic, realistic sample habits anchored to today's date
 * so first-time users immediately see active streaks, charts, and calendar history.
 */
export function createSampleHabits(): Habit[] {
  const today = getTodayKey();

  const buildCompletions = (daysAgoList: number[]): Record<string, boolean> => {
    const map: Record<string, boolean> = {};
    for (const daysAgo of daysAgoList) {
      map[addDays(today, -daysAgo)] = true;
    }
    return map;
  };

  return [
    {
      id: 'sample-coding-1',
      name: 'Practice Algorithms & Coding',
      category: 'Coding',
      frequency: 'daily',
      note: '45 minutes of focused problem solving or building a small feature.',
      createdAt: addDays(today, -35),
      completions: buildCompletions([
        0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16, 17, 19, 20, 21, 22,
        24, 25, 26, 28, 29,
      ]),
    },
    {
      id: 'sample-reading-2',
      name: 'Read 25 Pages',
      category: 'Reading',
      frequency: 'daily',
      note: 'Non-fiction or technical books before sleeping.',
      createdAt: addDays(today, -35),
      completions: buildCompletions([
        0, 1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 15, 16, 18, 19, 21, 22, 24, 26,
        27, 29,
      ]),
    },
    {
      id: 'sample-fitness-3',
      name: 'Morning Run or Mobility Workout',
      category: 'Fitness',
      frequency: 'daily',
      note: 'At least 30 minutes of active movement.',
      createdAt: addDays(today, -35),
      completions: buildCompletions([
        1, 2, 3, 5, 6, 7, 9, 10, 12, 13, 14, 17, 18, 20, 22, 23, 25, 27, 28,
      ]),
    },
    {
      id: 'sample-study-4',
      name: 'Review Study Notes',
      category: 'Study',
      frequency: 'daily',
      note: 'Active recall and flashcard review for current courses.',
      createdAt: addDays(today, -32),
      completions: buildCompletions([
        0, 1, 3, 4, 5, 7, 8, 10, 11, 12, 14, 15, 16, 19, 20, 21, 23, 25, 26,
        28, 29,
      ]),
    },
    {
      id: 'sample-personal-5',
      name: 'Daily Journal & Reflection',
      category: 'Personal Development',
      frequency: 'daily',
      note: 'Write 3 wins and 1 priority for tomorrow.',
      createdAt: addDays(today, -30),
      completions: buildCompletions([
        1, 2, 4, 5, 6, 7, 10, 11, 13, 15, 16, 18, 19, 22, 23, 24, 27, 29,
      ]),
    },
    {
      id: 'sample-weekly-6',
      name: 'Weekly Plan & Clean Workspace',
      category: 'Personal Development',
      frequency: 'weekly',
      note: 'Review upcoming goals, organize desk, and plan next week.',
      createdAt: addDays(today, -35),
      completions: buildCompletions([0, 7, 14, 21, 28]),
    },
  ];
}
