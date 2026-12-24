# HabitPulse – Daily Habit Tracker

HabitPulse is a modern, beginner-friendly daily habit tracker built with **React**, **TypeScript**, **Tailwind CSS**, **Lucide React**, and **Chart.js**. All data is saved locally in your browser via `localStorage`—no backend, authentication, or paid APIs required.

## Key Features

- **Dashboard**: View total habits, completed habits today, pending habits, overall completion percentage, today's date, quick filter tabs, a 7-day trend chart, and active streaks.
- **Habit Management**: Add, edit, and delete habits with empty-name and duplicate-name validation. Supports five categories (**Study**, **Coding**, **Reading**, **Fitness**, **Personal Development**) and **daily** or **weekly** frequencies.
- **Tracking & Streaks**: One-click complete/undo toggles with instant toast Undo, completion history across dates, and automatic current & all-time streak calculation.
- **Monthly Calendar**: Browse months, see color-coded completion intensity and daily counts, select any date to inspect progress, and toggle completions for today or past dates.
- **Progress Analytics**: Interactive Chart.js visualizations including a 7-day stacked bar chart, 30-day completion line chart, category distribution doughnut chart, and a habit-wise performance table.
- **Settings & Persistence**: Automatic LocalStorage saving, Light & Dark theme switcher, display name customization, Monday/Sunday week start preference, JSON backup export/import, sample habit restoration, and full data reset.

## Folder Structure

```text
src/
├── components/
│   ├── ChartCanvas.tsx     # Reusable Chart.js v4 React wrapper
│   ├── ConfirmDialog.tsx   # Accessible confirmation modal
│   ├── EmptyState.tsx      # Reusable empty state prompt
│   ├── HabitModal.tsx      # Add / Edit habit form modal with validation
│   ├── HabitRow.tsx        # Habit item with toggle, streak, edit & delete
│   ├── Header.tsx          # Responsive page header & primary Add action
│   ├── Sidebar.tsx         # Desktop sidebar & mobile navigation drawer
│   ├── StatCard.tsx        # Flat KPI summary card
│   └── Toast.tsx           # Notification toast with Undo support
├── hooks/
│   ├── useHabits.ts        # Habit CRUD, validation, streaks & backup logic
│   ├── useLocalStorage.ts  # Safe generic localStorage persistence hook
│   └── useTheme.ts         # Persistent light/dark theme toggle hook
├── pages/
│   ├── AnalyticsPage.tsx   # Charts & habit-wise performance table
│   ├── CalendarPage.tsx    # Interactive monthly calendar & day editor
│   ├── DashboardPage.tsx   # Daily overview & quick checklist
│   ├── HabitsPage.tsx      # Search, filter, sort & manage all habits
│   └── SettingsPage.tsx    # Preferences, theme, backup & reset
├── types/
│   └── habit.ts            # Shared TypeScript interfaces & constants
├── utils/
│   ├── dateUtils.ts        # Local date keys, streaks & calendar grid math
│   └── sampleData.ts       # Default demo habits for first-time users
├── App.tsx                 # Main app shell & state coordination
├── index.css               # Tailwind v4 styles & dark mode setup
└── main.tsx                # Application entry point
```

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Start the development server**
   ```bash
   npm run dev
   ```
3. **Build for production**
   ```bash
   npm run build
   ```
4. **Type-check**
   ```bash
   npm run lint
   ```

## Testing Checklist

- [ ] **Add Habit**: Open the Add Habit modal, try submitting an empty name (shows validation error), try a duplicate name (shows validation error), then create a valid habit across categories and frequencies.
- [ ] **Edit & Delete Habit**: Edit an existing habit's name, category, frequency, and note. Delete a habit, confirm in the dialog, and test the Undo toast action.
- [ ] **Complete & Undo**: Check off habits on the Dashboard and Calendar pages, verify KPIs and progress bars update immediately, and undo completions via the toggle button or toast.
- [ ] **Streak Calculations**: Confirm consecutive-day streaks update accurately when toggling today and recent past dates in the Calendar view.
- [ ] **Analytics Charts**: Visit Analytics and verify the weekly bar chart, monthly line chart, category doughnut chart, and habit-wise table update live after changes and adapt cleanly between Light and Dark themes.
- [ ] **LocalStorage Persistence**: Refresh the page and verify all habits, completion history, display name, week-start setting, and selected theme remain saved.
- [ ] **Backup & Reset**: Export a JSON backup in Settings, clear data to inspect empty states, and re-import the backup JSON file.
- [ ] **Mobile Responsiveness**: Resize the viewport below `1024px` and verify the slide-over mobile navigation drawer, single-row header, stacked grids, and scrollable performance table work smoothly without horizontal overflow.
