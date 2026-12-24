export type HabitCategory =
  | 'Study'
  | 'Coding'
  | 'Reading'
  | 'Fitness'
  | 'Personal Development';

export type HabitFrequency = 'daily' | 'weekly';

export type PageRoute =
  | 'dashboard'
  | 'habits'
  | 'calendar'
  | 'analytics'
  | 'settings';

export type ThemeMode = 'light' | 'dark';

export interface Habit {
  id: string;
  name: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  note?: string;
  createdAt: string; // YYYY-MM-DD
  /** Map of YYYY-MM-DD date string -> true when completed */
  completions: Record<string, boolean>;
}

export interface HabitFormValues {
  name: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  note: string;
}

export interface UserPreferences {
  displayName: string;
  weekStartsOnMonday: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'neutral' | 'success' | 'error';
  undoLabel?: string;
  onUndo?: () => void;
}

export const HABIT_CATEGORIES: HabitCategory[] = [
  'Study',
  'Coding',
  'Reading',
  'Fitness',
  'Personal Development',
];

export const CATEGORY_CHART_COLORS: Record<HabitCategory, string> = {
  Study: '#4F46E5', // Indigo 600
  Coding: '#2563EB', // Blue 600
  Reading: '#0284C7', // Sky 600
  Fitness: '#16A34A', // Green 600
  'Personal Development': '#6366F1', // Indigo 500
};
