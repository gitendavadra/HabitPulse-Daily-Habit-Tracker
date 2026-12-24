import { Menu, Plus } from 'lucide-react';
import type { PageRoute } from '../types/habit';
import { formatDisplayDate } from '../utils/dateUtils';

interface HeaderProps {
  activePage: PageRoute;
  todayKey: string;
  onOpenMobileNav: () => void;
  onAddHabit: () => void;
}

const PAGE_TITLES: Record<PageRoute, string> = {
  dashboard: 'Dashboard',
  habits: 'My Habits',
  calendar: 'Calendar',
  analytics: 'Analytics',
  settings: 'Settings',
};

export function Header({
  activePage,
  todayKey,
  onOpenMobileNav,
  onAddHabit,
}: HeaderProps) {
  const formattedToday = formatDisplayDate(todayKey, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900/95">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-baseline gap-3">
            <h1 className="font-display truncate text-lg font-semibold tracking-tight text-slate-900 sm:text-xl dark:text-slate-50">
              {PAGE_TITLES[activePage]}
            </h1>
            <span className="hidden text-sm text-slate-500 sm:inline whitespace-nowrap dark:text-slate-400">
              {formattedToday}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onAddHabit}
        className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Add Habit</span>
      </button>
    </header>
  );
}
