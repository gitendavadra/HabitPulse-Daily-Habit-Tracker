HabitPulse – Daily Habit Tracker

Build better habits. Track your progress. Stay consistent.

HabitPulse is a modern, beginner-friendly habit tracking application designed to help users build consistency, monitor daily routines, and visualize personal growth through interactive analytics.

Built with React, TypeScript, Tailwind CSS, and Chart.js, HabitPulse provides a clean, responsive dashboard with browser-based data persistence. No backend, authentication, or paid APIs required.

---

✨ Key Features

📊 1. Interactive Dashboard

- Total habits, completed habits, and pending habits.
- Overall daily completion percentage.
- Today's date and quick habit filters.
- 7-day completion trend chart.
- Active habit streaks.

📝 2. Habit Management

- Create, edit, and delete habits.
- Duplicate-name and empty-name validation.
- Five habit categories:
  - Study
  - Coding
  - Reading
  - Fitness
  - Personal Development
- Daily and weekly habit frequencies.

🔥 3. Habit Tracking & Streaks

- One-click habit completion and undo.
- Instant toast notifications with Undo support.
- Completion history across multiple dates.
- Automatic current streak and longest streak calculations.

📅 4. Monthly Calendar

- Interactive monthly calendar.
- Color-coded daily completion intensity.
- Daily habit completion counts.
- Select dates to inspect progress.
- Update today's and previous dates' completions.

📈 5. Progress Analytics

Interactive Chart.js visualizations:

- 7-day stacked bar chart.
- 30-day completion line chart.
- Category distribution doughnut chart.
- Habit-wise performance table.

⚙️ 6. Settings & Data Management

- Automatic LocalStorage persistence.
- Light and Dark themes.
- Custom display name.
- Monday/Sunday week-start preference.
- Export and import JSON backups.
- Restore sample habits.
- Reset application data.

---

🛠️ Tech Stack

Technology| Purpose
React| UI development
TypeScript| Type safety
Tailwind CSS| Styling and responsive design
Lucide React| Icons
Chart.js| Data visualization
LocalStorage| Browser-based persistence
Vite| Development and build tooling

---

📁 Project Structure

src/
├── components/
│   ├── ChartCanvas.tsx
│   ├── ConfirmDialog.tsx
│   ├── EmptyState.tsx
│   ├── HabitModal.tsx
│   ├── HabitRow.tsx
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── StatCard.tsx
│   └── Toast.tsx
│
├── hooks/
│   ├── useHabits.ts
│   ├── useLocalStorage.ts
│   └── useTheme.ts
│
├── pages/
│   ├── AnalyticsPage.tsx
│   ├── CalendarPage.tsx
│   ├── DashboardPage.tsx
│   ├── HabitsPage.tsx
│   └── SettingsPage.tsx
│
├── types/
│   └── habit.ts
│
├── utils/
│   ├── dateUtils.ts
│   └── sampleData.ts
│
├── App.tsx
├── index.css
└── main.tsx

---

🚀 Getting Started

Follow these steps to run HabitPulse locally.

Prerequisites

- Node.js (LTS version recommended)
- npm
- Git

1. Clone the Repository

git clone YOUR_GITHUB_REPOSITORY_URL

2. Navigate to the Project

cd HabitPulse

3. Install Dependencies

npm install

4. Start Development Server

npm run dev

Open the local URL displayed in your terminal.

5. Build for Production

npm run build

6. Run Lint Checks

npm run lint

---

🧪 Testing Checklist

Feature| Test
Add Habit| Create habits and validate empty/duplicate names
Edit Habit| Update habit details
Delete Habit| Confirm deletion and test Undo
Habit Tracking| Complete and undo habits
Streaks| Verify consecutive-day calculations
Calendar| Inspect and update historical progress
Analytics| Verify charts and performance table
Persistence| Refresh and verify saved data
Backup| Export and import JSON
Reset| Verify application data reset
Responsiveness| Test desktop and mobile layouts
Themes| Verify Light and Dark modes

---

💾 Data Storage

HabitPulse uses browser "localStorage" to save:

- Habit information.
- Daily completion history.
- User display preferences.
- Theme settings.
- Week-start preferences.

Important: Data is stored locally in the browser. Clearing browser storage or switching browsers/devices may result in data loss. Export a JSON backup to preserve your information.

---

🔮 Future Improvements

Potential enhancements:

- Habit reminders and notifications.
- Custom habit categories.
- Advanced progress reports.
- More analytics and insights.
- Optional cloud synchronization.

---

🤝 Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Open a Pull Request.

---

👨‍💻 Author

Gitendavadra

- GitHub: "@gitendavadra" (https://github.com/gitendavadra)
- LinkedIn: "Connect with me" (https://www.linkedin.com/in/gecr240200107030/)

---

📄 License

This project is available under the MIT License if an MIT LICENSE file is included in the repository.

---

HabitPulse – Small habits. Consistent progress. Better results.