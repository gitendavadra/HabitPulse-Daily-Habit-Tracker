import { useRef, useState, type ChangeEvent } from 'react';
import {
  Sun,
  Moon,
  Download,
  Upload,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { ThemeMode, UserPreferences } from '../types/habit';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface SettingsPageProps {
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  totalHabits: number;
  totalCompletions: number;
  onExportData: () => string;
  onImportData: (jsonText: string) => {
    ok: boolean;
    error?: string;
    count?: number;
  };
  onResetSampleData: () => void;
  onClearAllData: () => void;
  onNotify: (message: string, tone?: 'neutral' | 'success' | 'error') => void;
}

export function SettingsPage({
  theme,
  onSetTheme,
  preferences,
  onUpdatePreferences,
  totalHabits,
  totalCompletions,
  onExportData,
  onImportData,
  onResetSampleData,
  onClearAllData,
  onNotify,
}: SettingsPageProps) {
  const [nameInput, setNameInput] = useState(preferences.displayName);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmSampleOpen, setConfirmSampleOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveName = () => {
    const cleaned = nameInput.trim() || 'Alex';
    setNameInput(cleaned);
    onUpdatePreferences({ displayName: cleaned });
    onNotify('Display name saved.', 'success');
  };

  const handleDownloadBackup = () => {
    const json = onExportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `habitpulse-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Backup exported as JSON.', 'success');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = onImportData(content);
      if (result.ok) {
        onNotify(`Imported ${result.count ?? 0} habits successfully.`, 'success');
      } else {
        onNotify(result.error ?? 'Failed to import backup.', 'error');
      }
    };
    reader.onerror = () => {
      onNotify('Could not read the selected file.', 'error');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="view-enter mx-auto max-w-3xl space-y-6">
      {/* Profile & Preferences */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
          Preferences
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Personalize your greeting and calendar week layout.
        </p>

        <div className="mt-5 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="display-name-input"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Display Name
              </label>
              <input
                id="display-name-input"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName();
                }}
                maxLength={40}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveName}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap cursor-pointer"
            >
              Save Name
            </button>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Theme
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose between light and dark appearance.
              </p>
            </div>
            <div
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto dark:bg-slate-800"
              role="group"
              aria-label="Theme selection"
            >
              <button
                type="button"
                onClick={() => onSetTheme('light')}
                aria-pressed={theme === 'light'}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                Light
              </button>
              <button
                type="button"
                onClick={() => onSetTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                Dark
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Calendar Week Starts On
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Applies to the Calendar grid and weekly habit streaks.
              </p>
            </div>
            <div
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto dark:bg-slate-800"
              role="group"
              aria-label="First day of week"
            >
              <button
                type="button"
                onClick={() => onUpdatePreferences({ weekStartsOnMonday: true })}
                aria-pressed={preferences.weekStartsOnMonday}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  preferences.weekStartsOnMonday
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Monday
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdatePreferences({ weekStartsOnMonday: false })
                }
                aria-pressed={!preferences.weekStartsOnMonday}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  !preferences.weekStartsOnMonday
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Sunday
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Local Storage & Backup */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              Data &amp; Local Storage
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All habits and history are stored locally in this browser.
            </p>
          </div>
          <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {totalHabits} habits · {totalCompletions} check-ins
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export JSON Backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import JSON Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Restore Sample Habits
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Replaces current data with 6 demo habits and recent history.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmSampleOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Load Samples
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div>
            <p className="text-sm font-medium text-red-600 dark:text-red-400">
              Clear All Habits
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Permanently deletes all saved habits and completion records.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 whitespace-nowrap dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-950/80 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Clear All Data
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmSampleOpen}
        title="Restore sample habits?"
        description="This will replace your current habit list and history with the 6 default sample habits so you can explore the charts and calendar."
        confirmLabel="Restore Samples"
        onConfirm={() => {
          onResetSampleData();
          setConfirmSampleOpen(false);
          onNotify('Sample habits restored.', 'success');
        }}
        onCancel={() => setConfirmSampleOpen(false)}
      />

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear all saved data?"
        description="All habits and completion history stored in this browser will be permanently removed. Export a JSON backup first if you want to keep a copy."
        confirmLabel="Delete Everything"
        destructive
        onConfirm={() => {
          onClearAllData();
          setConfirmClearOpen(false);
          onNotify('All habit data cleared.', 'neutral');
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
