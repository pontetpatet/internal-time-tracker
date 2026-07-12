# Internal Time Tracker

A full-stack time-tracking dashboard for logging work hours by task, project, and status — with weekly and monthly analytics to spot productivity patterns.

Originally built during my Software Engineering internship at YouSource Inc., then redesigned with a cleaner "ledger and punch clock" aesthetic.

## Features

- Add, edit, and delete tasks (title, description, date, hours, project, status)
- Live task list with status tracking (New, Active, For QA, Completed, Inactive)
- Weekly and monthly hours summary with bar/line charts
- Automatic insights: average daily hours, most productive day, potential bottleneck day
- Toast notifications for all actions

## Tech stack

**Frontend:** React 19, Vite, Tailwind CSS, Recharts, Day.js, react-hot-toast
**Backend:** Express 5, SQLite3, CORS

## Screenshots

*(add your screenshots here)*

## Running locally

**Backend:**
```bash
cd backend
npm install
node index.js
```
Runs on `http://localhost:4000`

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`

## Notes

This is a single-user internal tool by design — no authentication layer is included. A `users` table and session-based auth would be the natural next step for a multi-user deployment.
