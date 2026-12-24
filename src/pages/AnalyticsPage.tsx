import { useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  CheckCircle2,
  Flame,
  Award,
} from 'lucide-react';
import type { ChartConfiguration } from 'chart.js';
import {
  CATEGORY_CHART_COLORS,
  HABIT_CATEGORIES,
  type ThemeMode,
} from '../types/habit';
import type { HabitWithStats } from '../hooks/useHabits';
import { fromDateKey, getRecentDateKeys } from '../utils/dateUtils';
import { StatCard } from '../components/StatCard';
import { ChartCanvas } from '../components/ChartCanvas';
import { EmptyState } from '../components/EmptyState';

interface AnalyticsPageProps {
  habits: HabitWithStats[];
  todayKey: string;
  theme: ThemeMode;
  onAddHabit: () => void;
}

export function AnalyticsPage({
  habits,
  todayKey,
  theme,
  onAddHabit,
}: AnalyticsPageProps) {
  const isDark = theme === 'dark';

  const aggregateStats = useMemo(() => {
    const totalCheckIns = habits.reduce((sum, h) => sum + h.totalCompletions, 0);
    const avgRate30d =
      habits.length === 0
        ? 0
        : Math.round(
            habits.reduce((sum, h) => sum + h.completionRate30d, 0) /
              habits.length
          );
    const bestActiveStreak = habits.reduce(
      (max, h) => Math.max(max, h.currentStreak),
      0
    );
    const bestAllTimeStreak = habits.reduce(
      (max, h) => Math.max(max, h.longestStreak),
      0
    );
    return {
      totalCheckIns,
      avgRate30d,
      bestActiveStreak,
      bestAllTimeStreak,
    };
  }, [habits]);

  const weeklyBarConfig = useMemo<ChartConfiguration<'bar'>>(() => {
    const days = getRecentDateKeys(7, todayKey);
    const dailyHabits = habits.filter((h) => h.frequency === 'daily');
    const source = dailyHabits.length > 0 ? dailyHabits : habits;

    const labels = days.map((key) =>
      fromDateKey(key).toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
      })
    );

    const completedCounts = days.map(
      (key) => source.filter((h) => Boolean(h.completions[key])).length
    );
    const pendingCounts = completedCounts.map((c) =>
      Math.max(0, source.length - c)
    );

    return {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Completed',
            data: completedCounts,
            backgroundColor: '#4F46E5',
            borderRadius: 5,
            maxBarThickness: 36,
          },
          {
            label: 'Pending',
            data: pendingCounts,
            backgroundColor: isDark
              ? 'rgba(51, 65, 85, 0.75)'
              : 'rgba(226, 232, 240, 0.9)',
            borderRadius: 5,
            maxBarThickness: 36,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: isDark ? '#CBD5E1' : '#475569',
              boxWidth: 12,
              boxHeight: 12,
              padding: 16,
              font: { family: 'DM Sans, sans-serif', size: 12 },
            },
          },
          tooltip: {
            backgroundColor: isDark ? '#0F172A' : '#1E293B',
            padding: 10,
            cornerRadius: 8,
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: {
              color: isDark ? '#94A3B8' : '#64748B',
              font: { family: 'DM Sans, sans-serif', size: 12 },
            },
            border: { display: false },
          },
          y: {
            stacked: true,
            beginAtZero: true,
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
  }, [habits, todayKey, isDark]);

  const monthlyLineConfig = useMemo<ChartConfiguration<'line'>>(() => {
    const days = getRecentDateKeys(30, todayKey);
    const dailyHabits = habits.filter((h) => h.frequency === 'daily');
    const source = dailyHabits.length > 0 ? dailyHabits : habits;
    const total = source.length || 1;

    const labels = days.map((key, idx) =>
      idx % 5 === 0 || idx === days.length - 1
        ? fromDateKey(key).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          })
        : ''
    );

    const percentages = days.map((key) => {
      const done = source.filter((h) => Boolean(h.completions[key])).length;
      return Math.round((done / total) * 100);
    });

    return {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Completion %',
            data: percentages,
            borderColor: '#2563EB',
            backgroundColor: isDark
              ? 'rgba(37, 99, 235, 0.18)'
              : 'rgba(37, 99, 235, 0.10)',
            fill: true,
            tension: 0.32,
            borderWidth: 2,
            pointRadius: 2.5,
            pointHoverRadius: 5,
            pointBackgroundColor: '#2563EB',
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
            padding: 10,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const key = days[idx];
                return key
                  ? fromDateKey(key).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })
                  : '';
              },
              label: (ctx) => `${ctx.raw}% completed`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              maxRotation: 0,
              autoSkip: false,
              color: isDark ? '#94A3B8' : '#64748B',
              font: { family: 'DM Sans, sans-serif', size: 11 },
            },
            border: { display: false },
          },
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              stepSize: 25,
              callback: (v) => `${v}%`,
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
  }, [habits, todayKey, isDark]);

  const categoryChartConfig = useMemo<ChartConfiguration<'doughnut'>>(() => {
    const activeCategories = HABIT_CATEGORIES.map((category) => ({
      category,
      checkIns: habits
        .filter((h) => h.category === category)
        .reduce((sum, h) => sum + h.totalCompletions, 0),
    })).filter((entry) => entry.checkIns > 0);

    return {
      type: 'doughnut',
      data: {
        labels: activeCategories.map((c) => c.category),
        datasets: [
          {
            data: activeCategories.map((c) => c.checkIns),
            backgroundColor: activeCategories.map(
              (c) => CATEGORY_CHART_COLORS[c.category]
            ),
            borderWidth: 2,
            borderColor: isDark ? '#0F172A' : '#FFFFFF',
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '64%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: isDark ? '#CBD5E1' : '#475569',
              boxWidth: 10,
              boxHeight: 10,
              padding: 12,
              font: { family: 'DM Sans, sans-serif', size: 12 },
            },
          },
          tooltip: {
            backgroundColor: isDark ? '#0F172A' : '#1E293B',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => `${ctx.label}: ${ctx.raw} check-ins`,
            },
          },
        },
      },
    };
  }, [habits, isDark]);

  const sortedByPerformance = useMemo(() => {
    return [...habits].sort(
      (a, b) =>
        b.completionRate30d - a.completionRate30d ||
        b.currentStreak - a.currentStreak
    );
  }, [habits]);

  if (habits.length === 0) {
    return (
      <div className="view-enter">
        <EmptyState
          icon={BarChart3}
          title="No analytics data yet"
          description="Once you add and complete habits, your weekly trends, monthly overview, and habit-wise performance will appear here."
          actionLabel="Add Habit"
          onAction={onAddHabit}
        />
      </div>
    );
  }

  return (
    <div className="view-enter space-y-6">
      {/* Top KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="30-Day Average"
          value={`${aggregateStats.avgRate30d}%`}
          helper="Mean rate across all habits"
          icon={TrendingUp}
          tone="indigo"
        />
        <StatCard
          label="Total Completions"
          value={aggregateStats.totalCheckIns}
          helper="All recorded check-ins"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Best Active Streak"
          value={aggregateStats.bestActiveStreak}
          helper="Current longest streak"
          icon={Flame}
          tone="blue"
        />
        <StatCard
          label="All-Time Record"
          value={aggregateStats.bestAllTimeStreak}
          helper="Longest streak ever reached"
          icon={Award}
          tone="indigo"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              Weekly Progress
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Completed vs. pending daily habits over the past 7 days
            </p>
          </div>
          <ChartCanvas
            config={weeklyBarConfig}
            heightClass="h-64"
            ariaLabel="Stacked bar chart showing completed versus pending habits for the last 7 days"
          />
        </section>

        <section className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              Completions by Category
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Share of recorded check-ins across categories
            </p>
          </div>
          {aggregateStats.totalCheckIns === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Complete a habit to visualize category balance.
            </div>
          ) : (
            <ChartCanvas
              config={categoryChartConfig}
              heightClass="h-64"
              ariaLabel="Doughnut chart showing completion distribution across categories"
            />
          )}
        </section>
      </div>

      {/* Monthly Overview Line Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Monthly Completion Overview
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Daily completion percentage across the last 30 days
          </p>
        </div>
        <ChartCanvas
          config={monthlyLineConfig}
          heightClass="h-64"
          ariaLabel="Line chart showing daily completion percentage over the last 30 days"
        />
      </section>

      {/* Habit-wise Performance Table */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Habit-wise Performance
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Consistency and streak breakdown for every habit
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="px-5 py-3">Habit</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">30-Day Progress</th>
                <th className="px-4 py-3 text-right">Current Streak</th>
                <th className="px-4 py-3 text-right">Best Streak</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sortedByPerformance.map((habit) => {
                const unit = habit.frequency === 'weekly' ? 'wk' : 'd';
                return (
                  <tr
                    key={habit.id}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                      <div className="max-w-xs truncate">{habit.name}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                      {habit.category}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full ${
                              habit.completionRate30d >= 80
                                ? 'bg-emerald-600'
                                : habit.completionRate30d >= 50
                                  ? 'bg-indigo-600 dark:bg-indigo-500'
                                  : 'bg-blue-500'
                            }`}
                            style={{ width: `${habit.completionRate30d}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                          {habit.completionRate30d}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-indigo-600 tabular-nums dark:text-indigo-400">
                      {habit.currentStreak}
                      {unit}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                      {habit.longestStreak}
                      {unit}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                      {habit.totalCompletions}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
