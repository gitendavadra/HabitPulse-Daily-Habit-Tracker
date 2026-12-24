import { useMemo, useState } from 'react';
import { Search, Plus, CheckSquare } from 'lucide-react';
import {
  HABIT_CATEGORIES,
  type HabitCategory,
  type HabitFrequency,
} from '../types/habit';
import type { HabitWithStats } from '../hooks/useHabits';
import { HabitRow } from '../components/HabitRow';
import { EmptyState } from '../components/EmptyState';

interface HabitsPageProps {
  habits: HabitWithStats[];
  onToggleHabit: (habit: HabitWithStats) => void;
  onEditHabit: (habit: HabitWithStats) => void;
  onDeleteHabit: (habit: HabitWithStats) => void;
  onAddHabit: () => void;
  onLoadSampleData: () => void;
}

type SortOption = 'newest' | 'name' | 'streak' | 'rate';

export function HabitsPage({
  habits,
  onToggleHabit,
  onEditHabit,
  onDeleteHabit,
  onAddHabit,
  onLoadSampleData,
}: HabitsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<HabitCategory | 'all'>(
    'all'
  );
  const [frequencyFilter, setFrequencyFilter] = useState<HabitFrequency | 'all'>(
    'all'
  );
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const filteredHabits = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = habits.filter((habit) => {
      if (categoryFilter !== 'all' && habit.category !== categoryFilter) {
        return false;
      }
      if (frequencyFilter !== 'all' && habit.frequency !== frequencyFilter) {
        return false;
      }
      if (query) {
        const matchesName = habit.name.toLowerCase().includes(query);
        const matchesCat = habit.category.toLowerCase().includes(query);
        const matchesNote = (habit.note ?? '').toLowerCase().includes(query);
        return matchesName || matchesCat || matchesNote;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'streak') {
      sorted.sort((a, b) => b.currentStreak - a.currentStreak);
    } else if (sortBy === 'rate') {
      sorted.sort((a, b) => b.completionRate30d - a.completionRate30d);
    }
    return sorted;
  }, [habits, searchQuery, categoryFilter, frequencyFilter, sortBy]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    categoryFilter !== 'all' ||
    frequencyFilter !== 'all';

  if (habits.length === 0) {
    return (
      <div className="view-enter">
        <EmptyState
          icon={CheckSquare}
          title="Your habit list is empty"
          description="Add habits across Study, Coding, Reading, Fitness, or Personal Development to organize your routine."
          actionLabel="Add Habit"
          onAction={onAddHabit}
          secondaryLabel="Load Sample Habits"
          onSecondaryAction={onLoadSampleData}
        />
      </div>
    );
  }

  return (
    <div className="view-enter space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search habits..."
              aria-label="Search habits"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
              role="group"
              aria-label="Filter by frequency"
            >
              {(['all', 'daily', 'weekly'] as const).map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => setFrequencyFilter(freq)}
                  aria-pressed={frequencyFilter === freq}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer ${
                    frequencyFilter === freq
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {freq}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort habits"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="newest">Sort: Default</option>
              <option value="name">Sort: Name (A–Z)</option>
              <option value="streak">Sort: Highest Streak</option>
              <option value="rate">Sort: 30-Day Rate</option>
            </select>
          </div>
        </div>

        {/* Category filter tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3.5 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            aria-pressed={categoryFilter === 'all'}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            All Categories
          </button>
          {HABIT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setCategoryFilter(category)}
              aria-pressed={categoryFilter === category}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                categoryFilter === category
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Results list */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-5 dark:border-slate-800">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Showing{' '}
            <span className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {filteredHabits.length}
            </span>{' '}
            of{' '}
            <span className="tabular-nums">{habits.length}</span> habit
            {habits.length === 1 ? '' : 's'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
                setFrequencyFilter('all');
              }}
              className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400 cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {filteredHabits.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No habits match your current search or filters.
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                  setFrequencyFilter('all');
                }}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                Clear filters
              </button>
              <button
                type="button"
                onClick={onAddHabit}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Habit
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredHabits.map((habit) => (
              <HabitRow
                key={habit.id}
                habit={habit}
                isCompleted={habit.completedToday}
                showRate
                onToggle={() => onToggleHabit(habit)}
                onEdit={() => onEditHabit(habit)}
                onDelete={() => onDeleteHabit(habit)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
