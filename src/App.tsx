import { useState, useCallback, useEffect, useRef } from 'react';
import type {
  Habit,
  HabitFormValues,
  PageRoute,
  ToastMessage,
} from './types/habit';
import { useHabits, type HabitWithStats } from './hooks/useHabits';
import { useTheme } from './hooks/useTheme';
import { generateId } from './utils/dateUtils';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { HabitModal } from './components/HabitModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Toast } from './components/Toast';
import { DashboardPage } from './pages/DashboardPage';
import { HabitsPage } from './pages/HabitsPage';
import { CalendarPage } from './pages/CalendarPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  const {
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
  } = useHabits();

  const { theme, setTheme, toggleTheme } = useTheme();

  const [activePage, setActivePage] = useState<PageRoute>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [habitToDelete, setHabitToDelete] = useState<HabitWithStats | null>(
    null
  );

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (
      message: string,
      options?: {
        tone?: ToastMessage['tone'];
        onUndo?: () => void;
        undoLabel?: string;
      }
    ) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: generateId(),
        message,
        tone: options?.tone ?? 'neutral',
        onUndo: options?.onUndo,
        undoLabel: options?.undoLabel,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 4500);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleOpenCreateModal = useCallback(() => {
    setEditingHabit(null);
    setModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((habit: HabitWithStats) => {
    setEditingHabit(habit);
    setModalOpen(true);
  }, []);

  const handleSaveHabit = useCallback(
    (values: HabitFormValues, editingId?: string) => {
      if (editingId) {
        const result = updateHabit(editingId, values);
        if (result.ok) {
          showToast(`Updated "${values.name.trim()}".`, { tone: 'success' });
        }
        return result;
      }
      const result = addHabit(values);
      if (result.ok) {
        showToast(`Created "${values.name.trim()}".`, { tone: 'success' });
      }
      return result;
    },
    [addHabit, updateHabit, showToast]
  );

  const handleConfirmDelete = useCallback(() => {
    if (!habitToDelete) return;
    const removed = deleteHabit(habitToDelete.id);
    setHabitToDelete(null);
    if (removed) {
      showToast(`Deleted "${removed.name}".`, {
        onUndo: () => restoreHabit(removed),
        undoLabel: 'Undo',
      });
    }
  }, [habitToDelete, deleteHabit, restoreHabit, showToast]);

  const handleToggleToday = useCallback(
    (habit: HabitWithStats) => {
      const { nextCompleted, previousCompletions } = toggleToday(habit.id);
      showToast(
        nextCompleted
          ? `Completed "${habit.name}"`
          : `Marked "${habit.name}" as pending`,
        {
          tone: nextCompleted ? 'success' : 'neutral',
          onUndo: () => restoreCompletions(habit.id, previousCompletions),
          undoLabel: 'Undo',
        }
      );
    },
    [toggleToday, restoreCompletions, showToast]
  );

  const handleToggleOnDate = useCallback(
    (habit: HabitWithStats, dateKey: string) => {
      const previous = Boolean(habit.completions[dateKey]);
      const next = toggleCompletion(habit.id, dateKey);
      showToast(
        next
          ? `Marked "${habit.name}" completed on ${dateKey}`
          : `Unchecked "${habit.name}" on ${dateKey}`,
        {
          tone: next ? 'success' : 'neutral',
          onUndo: () => setCompletion(habit.id, dateKey, previous),
          undoLabel: 'Undo',
        }
      );
    },
    [toggleCompletion, setCompletion, showToast]
  );

  const handleLoadSamples = useCallback(() => {
    resetToSampleData();
    showToast('Loaded 6 sample habits.', { tone: 'success' });
  }, [resetToSampleData, showToast]);

  const totalRecordedCompletions = habitsWithStats.reduce(
    (sum, h) => sum + h.totalCompletions,
    0
  );

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
        completedToday={summary.completed}
        totalHabits={summary.total}
        completionPercentage={summary.percentage}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header
          activePage={activePage}
          todayKey={todayKey}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onAddHabit={handleOpenCreateModal}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activePage === 'dashboard' && (
            <DashboardPage
              habits={habitsWithStats}
              summary={summary}
              todayKey={todayKey}
              displayName={preferences.displayName}
              theme={theme}
              onToggleHabit={handleToggleToday}
              onEditHabit={handleOpenEditModal}
              onDeleteHabit={setHabitToDelete}
              onAddHabit={handleOpenCreateModal}
              onLoadSampleData={handleLoadSamples}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'habits' && (
            <HabitsPage
              habits={habitsWithStats}
              onToggleHabit={handleToggleToday}
              onEditHabit={handleOpenEditModal}
              onDeleteHabit={setHabitToDelete}
              onAddHabit={handleOpenCreateModal}
              onLoadSampleData={handleLoadSamples}
            />
          )}

          {activePage === 'calendar' && (
            <CalendarPage
              habits={habitsWithStats}
              weekStartsOnMonday={preferences.weekStartsOnMonday}
              onToggleHabitOnDate={handleToggleOnDate}
              onAddHabit={handleOpenCreateModal}
            />
          )}

          {activePage === 'analytics' && (
            <AnalyticsPage
              habits={habitsWithStats}
              todayKey={todayKey}
              theme={theme}
              onAddHabit={handleOpenCreateModal}
            />
          )}

          {activePage === 'settings' && (
            <SettingsPage
              theme={theme}
              onSetTheme={setTheme}
              preferences={preferences}
              onUpdatePreferences={updatePreferences}
              totalHabits={summary.total}
              totalCompletions={totalRecordedCompletions}
              onExportData={exportData}
              onImportData={importData}
              onResetSampleData={resetToSampleData}
              onClearAllData={clearAllData}
              onNotify={(msg, tone) => showToast(msg, { tone })}
            />
          )}
        </main>
      </div>

      <HabitModal
        open={modalOpen}
        editingHabit={editingHabit}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveHabit}
      />

      <ConfirmDialog
        open={Boolean(habitToDelete)}
        title="Delete habit?"
        description={
          habitToDelete
            ? `Remove "${habitToDelete.name}" and its completion history? You can undo right after deleting.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setHabitToDelete(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
