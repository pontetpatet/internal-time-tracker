// Falls back to localhost:4000 for local dev; override with VITE_API_URL in a .env file for other environments
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export async function getTasks() {
  try {
    const res = await fetch(`${API_URL}/tasks`);
    if (!res.ok) throw new Error(`Server error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("❌ Failed to fetch tasks:", err.message);
    return [];
  }
}

export async function addTask(task) {
  try {
    const res = await fetch(`${API_URL}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });
    if (!res.ok) throw new Error(`Server error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("❌ Failed to add task:", err.message);
    throw err;
  }
}

export async function deleteTask(id) {
  try {
    const res = await fetch(`${API_URL}/tasks/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error(`Server error: ${res.status}`);
    return true;
  } catch (err) {
    console.error("❌ Failed to delete task:", err.message);
    throw err;
  }
}

export const updateTask = async (task) => {
  try {
    const response = await fetch(`${API_URL}/tasks/${task.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(task),
    });
    if (!response.ok) throw new Error("Failed to update task");
    return await response.json();
  } catch (error) {
    console.error("Update Task Error:", error);
    throw error;
  }
};

