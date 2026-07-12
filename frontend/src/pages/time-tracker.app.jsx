import { useState } from "react";
import Dashboard from "./time-tracker.dashboard";
import TimeTrackerSummary from "./time-tracker.summary";

function AppContent() {
  const [view, setView] = useState("dashboard");

  return (
    <div>
      <nav className="flex justify-center gap-4 py-4 bg-white shadow-sm">
        <button
          onClick={() => setView("dashboard")}
          className={`px-4 py-2 rounded-md ${
            view === "dashboard" ? "bg-blue-600 text-white" : "bg-gray-100"
          }`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setView("summary")}
          className={`px-4 py-2 rounded-md ${
            view === "summary" ? "bg-blue-600 text-white" : "bg-gray-100"
          }`}
        >
          Summary
        </button>
      </nav>

      {view === "dashboard" ? <Dashboard /> : <TimeTrackerSummary />}
    </div>
  );
}

export default AppContent;
