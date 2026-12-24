import { Check, Flame, Pencil, Trash2 } from 'lucide-react';
import type { HabitWithStats } from '../hooks/useHabits';

interface HabitRowProps {
  habit: HabitWithStats;
  isCompleted: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  showRate?: boolean;
  disabledToggle?: boolean;
}

export function HabitRow({
  habit,
  isCompleted,
  onToggle,
  onEdit,
  onDelete,
  showRate = false,
  disabledToggle = false,
}: HabitRowProps) {
  const streakUnit = habit.frequency === 'weekly' ? 'wk' : 'day';
  const streakText =
    habit.currentStreak === 0
      ? 'No streak'
      : `${habit.currentStreak} ${streakUnit}${habit.currentStreak === 1 ? '' : 's'}`;

  return (
    <div className="group flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-slate-50/80 sm:px-5 dark:hover:bg-slate-800/40">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <button
          type="button"
          onClick={onToggle}
          disabled={disabledToggle}
          aria-pressed={isCompleted}
          aria-label={
            isCompleted
              ? `Mark "${habit.name}" as pending`
              : `Mark "${habit.name}" as completed`
          }
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
            isCompleted
              ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 hover:border-emerald-700'
              : 'border-slate-300 bg-white text-transparent hover:border-indigo-500 hover:text-indigo-400 dark:border-slate-600 dark:bg-slate-800 dark:hover:border-indigo-400'
          }`}
        >
          <Check className="h-4.5 w-4.5 stroke-[2.5]" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p
              className={`truncate text-sm font-medium sm:text-[15px] ${
                isCompleted
                  ? 'text-slate-500 line-through dark:text-slate-400'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {habit.name}
            </p>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span>{habit.category}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{habit.frequency}</span>
            {isCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  Completed
                </span>
              </>
            )}
            {habit.note && (
              <>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="hidden max-w-xs truncate sm:inline">
                  {habit.note}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        {showRate && (
          <div className="hidden text-right md:block">
            <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {habit.completionRate30d}%
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              30-day rate
            </p>
          </div>
        )}

        <div
          className={`flex min-w-[74px] items-center justify-end gap-1.5 text-xs font-medium tabular-nums ${
            habit.currentStreak > 0
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-slate-400 dark:text-slate-500'
          }`}
          title={`Current streak: ${streakText} · Best: ${habit.longestStreak} ${streakUnit}${habit.longestStreak === 1 ? '' : 's'}`}
        >
          <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{streakText}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-slate-200 cursor-pointer"
            aria-label={`Edit "${habit.name}"`}
            title="Edit habit"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-500 dark:hover:bg-red-950/60 dark:hover:text-red-400 cursor-pointer"
            aria-label={`Delete "${habit.name}"`}
            title="Delete habit"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
