import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Layers,
  TrendingUp,
  Flame,
  ArrowRight,
  Plus,
} from 'lucide-react';
import type { ChartConfiguration } from 'chart.js';
import type { HabitWithStats } from '../hooks/useHabits';
import type { PageRoute, ThemeMode } from '../types/habit';
import {
  formatDisplayDate,
  fromDateKey,
  getRecentDateKeys,
} from '../utils/dateUtils';
import { StatCard } from '../components/StatCard';
import { HabitRow } from '../components/HabitRow';
import { EmptyState } from '../components/EmptyState';
import { ChartCanvas } from '../components/ChartCanvas';

interface DashboardPageProps {
  habits: HabitWithStats[];
  summary: {
    total: number;
    completed: number;
    pending: number;
    percentage: number;
    bestActiveStreak: number;
  };
  todayKey: string;
  displayName: string;
  theme: ThemeMode;
  onToggleHabit: (habit: HabitWithStats) => void;
  onEditHabit: (habit: HabitWithStats) => void;
  onDeleteHabit: (habit: HabitWithStats) => void;
  onAddHabit: () => void;
  onLoadSampleData: () => void;
  onNavigate: (page: PageRoute) => void;
}

type TodayFilter = 'all' | 'pending' | 'completed';

export function DashboardPage({
  habits,
  summary,
  todayKey,
  displayName,
  theme,
  onToggleHabit,
  onEditHabit,
  onDeleteHabit,
  onAddHabit,
  onLoadSampleData,
  onNavigate,
}: DashboardPageProps) {
  const [filter, setFilter] = useState<TodayFilter>('all');

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const filteredHabits = useMemo(() => {
    if (filter === 'pending') return habits.filter((h) => !h.completedToday);
    if (filter === 'completed') return habits.filter((h) => h.completedToday);
    return habits;
  }, [habits, filter]);

  const topStreaks = useMemo(() => {
    return [...habits]
      .filter((h) => h.currentStreak > 0)
      .sort((a, b) => b.currentStreak - a.currentStreak)
      .slice(0, 4);
  }, [habits]);

  const weeklyChartConfig = useMemo<ChartConfiguration<'bar'>>(() => {
    const last7 = getRecentDateKeys(7, todayKey);
    const dailyHabits = habits.filter((h) => h.frequency === 'daily');
    const source = dailyHabits.length > 0 ? dailyHabits : habits;
    const isDark = theme === 'dark';

    const labels = last7.map((key) =>
      fromDateKey(key).toLocaleDateString('en-US', { weekday: 'short' })
    );

    const values = last7.map((key) =>
      source.filter((h) => Boolean(h.completions[key])).length
    );

    const target = source.length || 1;

    return {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Completed',
            data: values,
            backgroundColor: values.map((_, idx) =>
              idx === values.length - 1
                ? '#4F46E5'
                : isDark
                  ? 'rgba(99, 102, 241, 0.45)'
                  : 'rgba(79, 70, 229, 0.25)'
            ),
            hoverBackgroundColor: '#4F46E5',
            borderRadius: 6,
            maxBarThickness: 32,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark ? '#0F172A' : '#1E293B',
            titleColor: '#F8FAFC',
            bodyColor: '#E2E8F0',
            padding: 10,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
              label: (ctx) => {
                const count = Number(ctx.raw ?? 0);
                const pct = Math.round((count / target) * 100);
                return `${count} of ${source.length} habits (${pct}%)`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: isDark ? '#94A3B8' : '#64748B',
              font: { family: 'DM Sans, sans-serif', size: 12 },
            },
            border: { display: false },
          },
          y: {
            beginAtZero: true,
            suggestedMax: Math.max(target, 4),
            ticks: {
              stepSize: 1,
              precision: 0,
              color: isDark ? '#94A3B8' : '#64748B',
              font: { family: 'JetBrains Mono, monospace', size: 11 },
            },
            grid: {
              color: isDark
                ? 'rgba(148, 163, 184, 0.12)'
                : 'rgba(100, 116, 139, 0.12)',
            },
            border: { display: false },
          },
        },
      },
    };
  }, [habits, todayKey, theme]);

  if (habits.length === 0) {
    return (
      <div className="view-enter space-y-6">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {greeting}, {displayName}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {formatDisplayDate(todayKey, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>

        <EmptyState
          icon={Plus}
          title="No habits tracked yet"
          description="Create your first daily or weekly habit to start building streaks and seeing progress charts, or load sample habits to explore right away."
          actionLabel="Create First Habit"
          onAction={onAddHabit}
          secondaryLabel="Load Sample Habits"
          onSecondaryAction={onLoadSampleData}
        />
      </div>
    );
  }

  return (
    <div className="view-enter space-y-6">
      {/* Intro & Today progress summary */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {greeting}, {displayName}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {formatDisplayDate(todayKey, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            {summary.pending === 0
              ? 'All habits completed for today'
              : `${summary.pending} habit${summary.pending === 1 ? '' : 's'} remaining today`}
          </p>
        </div>
      </div>

      {/* 4-column KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Habits"
          value={summary.total}
          helper={`${habits.filter((h) => h.frequency === 'daily').length} daily · ${habits.filter((h) => h.frequency === 'weekly').length} weekly`}
          icon={Layers}
          tone="indigo"
        />
        <StatCard
          label="Completed Today"
          value={summary.completed}
          helper={
            summary.completed === summary.total
              ? 'Every goal checked off'
              : 'Keep the momentum going'
          }
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Pending Habits"
          value={summary.pending}
          helper={
            summary.pending === 0 ? 'Nothing left today' : 'Ready to check off'
          }
          icon={Clock}
          tone="blue"
        />
        <StatCard
          label="Completion Rate"
          value={`${summary.percentage}%`}
          helper={`Best active streak: ${summary.bestActiveStreak}`}
          icon={TrendingUp}
          tone="indigo"
        />
      </div>

      {/* Main 2-column content split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Today's Habit Checklist */}
        <section className="xl:col-span-8 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-slate-800">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Today&apos;s Habits
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Click the checkmark to complete or undo a habit.
              </p>
            </div>

            <div
              className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 sm:self-auto dark:bg-slate-800"
              role="group"
              aria-label="Filter today's habits"
            >
              {(
                [
                  { id: 'all', label: `All (${summary.total})` },
                  { id: 'pending', label: `Pending (${summary.pending})` },
                  { id: 'completed', label: `Done (${summary.completed})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  aria-pressed={filter === tab.id}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    filter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Progress bar */}
          <div className="border-b border-slate-100 px-4 py-3 sm:px-5 dark:border-slate-800/70">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">
                Overall daily progress
              </span>
              <span className="font-mono font-semibold text-indigo-600 tabular-nums dark:text-indigo-400">
                {summary.percentage}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  summary.percentage === 100
                    ? 'bg-emerald-600'
                    : 'bg-indigo-600 dark:bg-indigo-500'
                }`}
                style={{ width: `${summary.percentage}%` }}
              />
            </div>
          </div>

          {filteredHabits.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {filter === 'pending'
                  ? 'All habits are completed for today.'
                  : 'No completed habits yet today.'}
              </p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="mt-2 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400 cursor-pointer"
              >
                Show all habits
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredHabits.map((habit) => (
                <HabitRow
                  key={habit.id}
                  habit={habit}
                  isCompleted={habit.completedToday}
                  onToggle={() => onToggleHabit(habit)}
                  onEdit={() => onEditHabit(habit)}
                  onDelete={() => onDeleteHabit(habit)}
                />
              ))}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 sm:px-5 dark:border-slate-800/70">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Changes save automatically in your browser.
            </span>
            <button
              type="button"
              onClick={() => onNavigate('habits')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-700 whitespace-nowrap dark:text-indigo-400 dark:hover:text-indigo-300 cursor-pointer"
            >
              <span>Manage all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Right: 7-Day Trend + Top Streaks */}
        <div className="space-y-6 xl:col-span-4">
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Last 7 Days
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Daily completions count
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="text-xs font-medium text-indigo-600 hover:underline whitespace-nowrap dark:text-indigo-400 cursor-pointer"
              >
                Full analytics
              </button>
            </div>
            <ChartCanvas
              config={weeklyChartConfig}
              heightClass="h-48"
              ariaLabel="Bar chart showing habits completed over the last 7 days"
            />
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Active Streaks
              </h3>
              <Flame
                className="h-4 w-4 text-indigo-600 dark:text-indigo-400"
                aria-hidden="true"
              />
            </div>

            {topStreaks.length === 0 ? (
              <p className="py-4 text-sm text-slate-500 dark:text-slate-400">
                Complete a habit today to start building your first streak.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {topStreaks.map((habit) => {
                  const unit = habit.frequency === 'weekly' ? 'wk' : 'day';
                  return (
                    <li
                      key={habit.id}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                          {habit.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {habit.category} · Best {habit.longestStreak} {unit}
                          {habit.longestStreak === 1 ? '' : 's'}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold text-indigo-600 tabular-nums whitespace-nowrap dark:text-indigo-400">
                        {habit.currentStreak} {unit}
                        {habit.currentStreak === 1 ? '' : 's'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
