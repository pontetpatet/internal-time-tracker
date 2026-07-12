import { Toaster } from "react-hot-toast";
import Dashboard from "./pages/time-tracker.dashboard";

function App() {
  return (
    <>
      <div className="min-h-screen bg-gray-50 text-gray-900 font-[Outfit]">
        {/* Main Page Content */}
        <Dashboard />
      </div>

      {/* Toast Notifications */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#ffffff",
            color: "#1f2937",
            fontFamily: "Outfit, sans-serif",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
          },
          success: { iconTheme: { primary: "#2563eb", secondary: "#ffffff" } },
          error: { iconTheme: { primary: "#dc2626", secondary: "#ffffff" } },
        }}
      />
    </>
  );
}

export default App;
