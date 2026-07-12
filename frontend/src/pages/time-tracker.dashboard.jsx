import { useEffect, useState } from "react";
import { getTasks, addTask, deleteTask, updateTask } from "../services/time-tracker.api";
import logo from "../assets/ys-logo.svg";
import { toast } from "react-hot-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    hours: "",
    project: "",
    status: "",
  });

  const [editingTask, setEditingTask] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [isAdding, setIsAdding] = useState(false);
  const [buttonState, setButtonState] = useState("idle");

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    const data = await getTasks();
    if (data && data.length > 0) setTasks(data);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setButtonState("loading");
    const loadingToast = toast.loading("Adding task... ⏳");

    try {
      await addTask(form);
      setForm({
        title: "",
        description: "",
        date: "",
        hours: "",
        project: "",
        status: "",
      });

      await loadTasks();
      toast.dismiss(loadingToast);
      toast.success("✅ Task added successfully!");
      setButtonState("success");
      setTimeout(() => setButtonState("idle"), 2000);
    } catch {
      toast.dismiss(loadingToast);
      toast.error("❌ Failed to add task. Try again later.");
      setButtonState("idle");
    }
  }

  const handleDelete = (id) => {
    toast.custom(
      (t) => (
        <div
          className={`${
            t.visible ? "animate-enter" : "animate-leave"
          } bg-white p-6 rounded-2xl shadow-xl text-gray-800 w-[320px] text-center`}
          style={{ marginTop: "20vh" }}
        >
          <p className="font-semibold text-lg mb-3">
            Delete this task permanently?
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={async () => {
                try {
                  await deleteTask(id);
                  setTasks((prev) => prev.filter((task) => task.id !== id));
                  toast.dismiss(t.id);
                  toast.success(" Task deleted successfully!");
                  if (editingTask && editingTask.id === id) setEditingTask(null);
                } catch {
                  toast.dismiss(t.id);
                  toast.error(" Failed to delete task. Try again later.");
                }
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded-md font-medium transition text-[14px]"
            >
              Yes
            </button>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-1 rounded-md font-medium transition text-[14px]"
            >
              Cancel
            </button>
          </div>
        </div>
      ),
      { position: "top-center", duration: Infinity }
    );
  };

  const handleEditChange = (field, value) => {
  setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setEditForm({ ...task });
  };
  const saveEdit = async () => {
  if (!editingTask) return;
  const updatedTask = { ...editingTask, ...editForm };

  try {
    await updateTask(updatedTask); // backend call
    setTasks((prev) =>
      prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
    );
    toast.success("✅ Task updated successfully!");
    setEditingTask(null);
  } catch {
    toast.error("❌ Failed to update task. Try again later.");
  }
};


const cancelEdit = () => {
  setEditingTask(null);
};

const closeEditModal = async () => {
  if (editingTask) {
    const updatedTask = { ...editingTask, ...editForm };

    try {
      await updateTask(updatedTask); // save to backend
      setTasks((prev) =>
        prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
      );
      toast.success("Task updated successfully!");
    } catch {
      toast.error("Failed to update task. Try again later.");
    }
  }
  setEditingTask(null); // close modal
};


  function SummaryView({ tasks }) {
    const { weeklyHours, monthlyHours, weeklyData, monthlyData, insights } =
      getSummaryData(tasks);

    return (
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full md:w-[600px] transition-all">
        <h2 className="text-2xl font-semibold text-[#1E40AF] mb-4">
          Summary Overview
        </h2>
        <div className="space-y-4 mb-6">
          <div className="bg-gradient-to-r from-blue-100 to-blue-50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-blue-700">This Week</h3>
            <p className="text-2xl font-bold text-blue-800">{weeklyHours} hrs</p>
          </div>
          <div className="bg-gradient-to-r from-blue-100 to-blue-50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-blue-700">This Month</h3>
            <p className="text-2xl font-bold text-blue-800">{monthlyHours} hrs</p>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <h4 className="text-md font-semibold text-blue-700 mb-2">
              Weekly Breakdown
            </h4>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} barSize={30}>
                  <XAxis dataKey="day" stroke="#2563eb" />
                  <YAxis />
                  <Tooltip />
                  <Bar
                    dataKey="hours"
                    fill="url(#blueGradient)"
                    radius={[8, 8, 0, 0]}
                  />
                  <defs>
                    <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1E40AF" stopOpacity={0.9} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.8} />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h4 className="text-md font-semibold text-blue-700 mb-2">
              Monthly Trend
            </h4>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" stroke="#2563eb" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="hours"
                    stroke="#1E40AF"
                    strokeWidth={3}
                    dot={{ r: 5, fill: "#3B82F6" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4">
          <h4 className="text-md font-semibold text-blue-700 mb-2">
            Insights 💡
          </h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>
              • Average Daily Hours:{" "}
              <strong>{insights.avgDaily.toFixed(1)}</strong>
            </li>
            <li>
              • Most Productive Day: <strong>{insights.topDay}</strong>
            </li>
            <li>
              • Potential Bottleneck: <strong>{insights.bottleneck}</strong>
            </li>
          </ul>
        </div>
      </div>
    );
  }

 function getSummaryData(tasks) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Weekly start (Monday)
  const currentWeekStart = new Date(today);
  currentWeekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));

  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  let weeklyHours = 0;
  let monthlyHours = 0;
  const dailyHours = {};
  const weeklyTotals = {};

  // Monday-start week number for month
  function getWeekOfMonth(date) {
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    const offset = (firstDay.getDay() + 6) % 7;
    return Math.ceil((date.getDate() + offset) / 7);
  }

  tasks.forEach((task) => {
    const taskDate = new Date(task.date + "T00:00"); // timezone-safe
    if (isNaN(taskDate)) return;
    const taskHours = Number(task.hours) || 0;

    // Weekly summary
    if (
      taskDate >= currentWeekStart &&
      taskDate <= new Date(currentWeekStart.getTime() + 6 * 24 * 60 * 60 * 1000)
    ) {
      const dayName = taskDate.toLocaleDateString("en-US", { weekday: "short" });
      weeklyHours += taskHours;
      dailyHours[dayName] = (dailyHours[dayName] || 0) + taskHours;
    }

    // Monthly summary
    if (taskDate.getMonth() === currentMonth && taskDate.getFullYear() === currentYear) {
      monthlyHours += taskHours;
      const weekNum = getWeekOfMonth(taskDate);
      weeklyTotals[`Week ${weekNum}`] = (weeklyTotals[`Week ${weekNum}`] || 0) + taskHours;
    }
  });

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weeklyData = days.map((day) => ({ day, hours: dailyHours[day] || 0 }));
  const monthlyData = Object.keys(weeklyTotals).map((week) => ({
    week,
    hours: weeklyTotals[week],
  }));

  const totalDays = Object.values(dailyHours).length || 1;
  const avgDaily = weeklyHours / totalDays;
  const topDay = Object.entries(dailyHours).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
  const bottleneck = days.find((day) => !dailyHours[day] || dailyHours[day] === 0) || "None";

  return { weeklyHours, monthlyHours, weeklyData, monthlyData, insights: { avgDaily, topDay, bottleneck } };
}

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-[Outfit]">
      <header className="w-full bg-white shadow-sm flex items-center justify-between px-8 py-4 mb-6">
        <img src={logo} alt="YouSource Logo" width="150" />
        <span className="text-sm text-gray-500">YouSource Inc.</span>
      </header>

      <div className="flex justify-center gap-8 px-8 overflow-x-hidden">
        {/* Task Panel with Scroll */}
        <div className="w-full max-w-2xl bg-white shadow-lg rounded-2xl p-6 relative h-[80vh] flex flex-col">
          <h1 className="text-2xl font-semibold text-[#1E40AF] mb-6 text-left">
            Time Tracker Dashboard
          </h1>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4"
          >
            <input
              type="text"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="text"
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="number"
              placeholder="Hours"
              value={form.hours}
              onChange={(e) => setForm({ ...form, hours: e.target.value })}
              className="border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="text"
              placeholder="Project"
              value={form.project}
              onChange={(e) => setForm({ ...form, project: e.target.value })}
              className="border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              required
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="" disabled>
                Select Status
              </option>
              <option value="New">New</option>
              <option value="Active">Active</option>
              <option value="For QA">For QA</option>
              <option value="Completed">Completed</option>
              <option value="Inactive">Inactive</option>
            </select>

            <button
              type="submit"
              disabled={buttonState === "loading"}
              className={`col-span-1 sm:col-span-2 text-white font-medium py-2 rounded-lg transition-all flex items-center justify-center gap-2
              ${
                buttonState === "loading"
                  ? "bg-blue-400 cursor-not-allowed"
                  : buttonState === "success"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {buttonState === "loading" && (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              )}
              {buttonState === "loading"
                ? "Adding task..."
                : buttonState === "success"
                ? "Task added successfully!"
                : "Add Task"}
            </button>
          </form>

          {/* Scrollable Task List */}
          <div className="flex-1 overflow-y-auto pr-2">
            {tasks.length === 0 ? (
              <p className="text-gray-500 text-center italic">No tasks yet.</p>
            ) : (
              <ul className="space-y-3">
                {tasks.map((t) => (
                  <li
                    key={t.id}
                    className="border border-gray-200 rounded-lg p-4 shadow-sm transition-all flex flex-col cursor-pointer hover:shadow-md relative"
                    onClick={() => openEditModal(t)}
                  >
                    <h2 className="text-lg font-semibold text-blue-600">
                      {t.title}
                    </h2>
                    <p className="text-gray-700">{t.description}</p>
                    <div className="text-sm text-gray-500 mt-1">
                      {t.project} • {t.hours}h • {t.status}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(t.id);
                      }}
                      className="absolute bottom-2 right-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded-md font-medium text-[14px] transition"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Expanded Summary */}
        <div className="w-[600px]">
          <SummaryView tasks={tasks} />
        </div>
      </div>

     {/* Edit Modal */}
{editingTask && (
  <div
    className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
    onClick={closeEditModal} // click outside saves
  >
    <div
      className="bg-white rounded-2xl p-6 w-full max-w-lg relative"
      onClick={(e) => e.stopPropagation()} // prevents modal click from closing
    >
      <button
        onClick={cancelEdit} // ✕ button cancels
        className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 font-bold"
      >
        ✕
      </button>

      <h2 className="text-xl font-semibold text-blue-600 mb-4">Edit Task</h2>

      <div className="space-y-2">
        <input
          type="text"
          value={editForm.title}
          onChange={(e) => handleEditChange("title", e.target.value)}
          className="border rounded-lg p-2 w-full"
        />
        <input
          type="text"
          value={editForm.description}
          onChange={(e) => handleEditChange("description", e.target.value)}
          className="border rounded-lg p-2 w-full"
        />
        <input
          type="date"
          value={editForm.date}
          onChange={(e) => handleEditChange("date", e.target.value)}
          className="border rounded-lg p-2 w-full"
        />
        <input
          type="number"
          value={editForm.hours}
          onChange={(e) => handleEditChange("hours", e.target.value)}
          className="border rounded-lg p-2 w-full"
        />
        <input
          type="text"
          value={editForm.project}
          onChange={(e) => handleEditChange("project", e.target.value)}
          className="border rounded-lg p-2 w-full"
        />
        <select
          value={editForm.status}
          onChange={(e) => handleEditChange("status", e.target.value)}
          className="border rounded-lg p-2 w-full"
        >
          <option value="New">New</option>
          <option value="Active">Active</option>
          <option value="For QA">For QA</option>
          <option value="Completed">Completed</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <button onClick={cancelEdit} className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg">
          Cancel
        </button>
        <button onClick={saveEdit} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
          Save
        </button>
      </div>
    </div>
  </div>
)}



      <footer className="text-center py-4 text-gray-500 text-sm mt-8">
        © 2025 YouSource Internal Tracker — Built by Yul Eborde
      </footer>
    </div>
  );
}

export default Dashboard;
