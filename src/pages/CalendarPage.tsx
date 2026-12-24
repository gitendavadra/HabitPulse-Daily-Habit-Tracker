import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  CalendarDays,
} from 'lucide-react';
import type { HabitWithStats } from '../hooks/useHabits';
import {
  buildMonthGrid,
  formatDisplayDate,
  fromDateKey,
  getTodayKey,
} from '../utils/dateUtils';
import { EmptyState } from '../components/EmptyState';

interface CalendarPageProps {
  habits: HabitWithStats[];
  weekStartsOnMonday: boolean;
  onToggleHabitOnDate: (habit: HabitWithStats, dateKey: string) => void;
  onAddHabit: () => void;
}

export function CalendarPage({
  habits,
  weekStartsOnMonday,
  onToggleHabitOnDate,
  onAddHabit,
}: CalendarPageProps) {
  const todayKey = getTodayKey();
  const initialDate = fromDateKey(todayKey);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const weekdayLabels = weekStartsOnMonday
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const cells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth, weekStartsOnMonday),
    [viewYear, viewMonth, weekStartsOnMonday]
  );

  const monthTitle = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth]);

  const statsByDate = useMemo(() => {
    const map: Record<string, { completed: number; total: number; pct: number }> =
      {};
    const total = habits.length;
    for (const cell of cells) {
      const completed = habits.filter((h) =>
        Boolean(h.completions[cell.dateKey])
      ).length;
      map[cell.dateKey] = {
        completed,
        total,
        pct: total === 0 ? 0 : Math.round((completed / total) * 100),
      };
    }
    return map;
  }, [cells, habits]);

  const monthSummary = useMemo(() => {
    const currentMonthCells = cells.filter(
      (c) => c.inCurrentMonth && !c.isFuture
    );
    const activeDays = currentMonthCells.filter(
      (c) => (statsByDate[c.dateKey]?.completed ?? 0) > 0
    ).length;
    const totalCheckIns = currentMonthCells.reduce(
      (acc, c) => acc + (statsByDate[c.dateKey]?.completed ?? 0),
      0
    );
    return {
      activeDays,
      elapsedDays: currentMonthCells.length,
      totalCheckIns,
    };
  }, [cells, statsByDate]);

  const selectedStats = statsByDate[selectedDateKey] ?? {
    completed: habits.filter((h) => Boolean(h.completions[selectedDateKey]))
      .length,
    total: habits.length,
    pct:
      habits.length === 0
        ? 0
        : Math.round(
            (habits.filter((h) => Boolean(h.completions[selectedDateKey]))
              .length /
              habits.length) *
              100
          ),
  };

  const isSelectedFuture = selectedDateKey > todayKey;

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    const d = fromDateKey(todayKey);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDateKey(todayKey);
  };

  if (habits.length === 0) {
    return (
      <div className="view-enter">
        <EmptyState
          icon={CalendarDays}
          title="No calendar history yet"
          description="Create habits first so you can view completed days and daily history across the monthly calendar."
          actionLabel="Add Habit"
          onAction={onAddHabit}
        />
      </div>
    );
  }

  return (
    <div className="view-enter grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left: Monthly Calendar */}
      <section className="xl:col-span-8 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
              {monthTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {monthSummary.activeDays} active days · {monthSummary.totalCheckIns}{' '}
              total check-ins
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goToToday}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Today
            </button>
            <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={goPrevMonth}
                className="flex h-8 w-8 items-center justify-center rounded-l-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                className="flex h-8 w-8 items-center justify-center rounded-r-lg border-l border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-1.5 pb-2">
          {weekdayLabels.map((label) => (
            <div
              key={label}
              className="text-center text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              {label}
            </div>
          ))}
        </div>

        {/* 42-day grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell) => {
            const stat = statsByDate[cell.dateKey];
            const isSelected = cell.dateKey === selectedDateKey;
            const completed = stat?.completed ?? 0;
            const total = stat?.total ?? 0;
            const pct = stat?.pct ?? 0;

            let intensityClass =
              'bg-slate-50/70 text-slate-700 hover:bg-slate-100 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800';
            if (!cell.inCurrentMonth) {
              intensityClass =
                'bg-transparent text-slate-400 hover:bg-slate-50 dark:text-slate-600 dark:hover:bg-slate-800/40';
            } else if (pct === 100 && completed > 0) {
              intensityClass =
                'bg-emerald-100 text-emerald-900 hover:bg-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-200 dark:hover:bg-emerald-900/60';
            } else if (pct >= 60) {
              intensityClass =
                'bg-indigo-100 text-indigo-900 hover:bg-indigo-200/80 dark:bg-indigo-950/70 dark:text-indigo-200 dark:hover:bg-indigo-900/60';
            } else if (completed > 0) {
              intensityClass =
                'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-950/60';
            }

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setSelectedDateKey(cell.dateKey)}
                aria-label={`${formatDisplayDate(cell.dateKey)}, ${completed} of ${total} habits completed`}
                aria-pressed={isSelected}
                className={`flex min-h-[56px] flex-col items-start justify-between rounded-lg border p-2 text-left transition-colors sm:min-h-[68px] cursor-pointer ${intensityClass} ${
                  isSelected
                    ? 'border-indigo-600 ring-2 ring-indigo-600/20 dark:border-indigo-400 dark:ring-indigo-400/25'
                    : cell.isToday
                      ? 'border-indigo-400 dark:border-indigo-500'
                      : 'border-transparent'
                }`}
              >
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    cell.isToday && !isSelected
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : ''
                  }`}
                >
                  {cell.dayNumber}
                </span>

                {cell.inCurrentMonth && !cell.isFuture && completed > 0 && (
                  <span className="font-mono text-[11px] font-medium tabular-nums opacity-85">
                    {completed}/{total}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Minimal legend */}
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-slate-100 dark:bg-slate-800" />
            None
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-indigo-50 ring-1 ring-indigo-200 dark:bg-indigo-950/50 dark:ring-indigo-900" />
            Partial (1–59%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-indigo-100 ring-1 ring-indigo-200 dark:bg-indigo-950 dark:ring-indigo-800" />
            Strong (60–99%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-emerald-100 ring-1 ring-emerald-300 dark:bg-emerald-950/80 dark:ring-emerald-800" />
            Complete (100%)
          </span>
        </div>
      </section>

      {/* Right: Selected date detail panel */}
      <section className="xl:col-span-4 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Selected Date
          </p>
          <h3 className="mt-0.5 font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            {formatDisplayDate(selectedDateKey, {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </h3>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">
                {selectedStats.completed} of {selectedStats.total} completed
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {selectedStats.pct}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  selectedStats.pct === 100
                    ? 'bg-emerald-600'
                    : 'bg-indigo-600 dark:bg-indigo-500'
                }`}
                style={{ width: `${selectedStats.pct}%` }}
              />
            </div>
          </div>
        </div>

        {isSelectedFuture ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              This is a future date. You can log habit completions for today or
              earlier dates.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {habits.map((habit) => {
              const done = Boolean(habit.completions[selectedDateKey]);
              return (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => onToggleHabitOnDate(habit, selectedDateKey)}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      done
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-transparent dark:border-slate-600 dark:bg-slate-800'
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-medium ${
                        done
                          ? 'text-slate-500 line-through dark:text-slate-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {habit.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {habit.category} · {done ? 'Completed' : 'Missed'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
