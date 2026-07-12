const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());

// Only parse JSON for POST/PUT requests
app.use(express.json({
  type: ["application/json", "application/*+json"]
}));

// Initialize SQLite database
// Use an absolute path so the server works no matter which folder it's launched from
const DB_PATH = path.join(__dirname, "time-tracker.db");
const db = new sqlite3.Database(DB_PATH);
db.serialize(() => {
  // hours is REAL (not INTEGER) so fractional hours like 2.5 aren't truncated
  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      date TEXT NOT NULL,
      hours REAL NOT NULL,
      project TEXT,
      status TEXT
    )
  `);
});

// Shared validation for POST/PUT payloads
function validateTask(body) {
  const { title, date, hours } = body;
  if (!title || !String(title).trim()) return "Title is required";
  if (!date || isNaN(new Date(date))) return "A valid date is required";
  const hoursNum = Number(hours);
  if (hours === undefined || hours === "" || isNaN(hoursNum)) return "Hours must be a number";
  if (hoursNum < 0) return "Hours cannot be negative";
  if (hoursNum > 24) return "Hours cannot exceed 24 in a single entry";
  return null;
}

// GET all tasks (most recent date first)
app.get("/tasks", (req, res) => {
  db.all(`SELECT * FROM tasks ORDER BY date DESC, id DESC`, [], (err, rows) => {
    if (err) return res.status(500).send(err.message);
    res.json(rows);
  });
});

// POST add a task
app.post("/tasks", (req, res) => {
  const validationError = validateTask(req.body);
  if (validationError) return res.status(400).send(validationError);

  const { title, description, date, hours, project, status } = req.body;
  console.log("📩 Incoming task:", req.body);

  db.run(
    `INSERT INTO tasks (title, description, date, hours, project, status) VALUES (?, ?, ?, ?, ?, ?)`,
    [title.trim(), description, date, Number(hours), project, status],
    function (err) {
      if (err) return res.status(500).send(err.message);
      console.log("✅ Task added with ID:", this.lastID);
      res.json({ id: this.lastID });
    }
  );
});

// DELETE a task
app.delete("/tasks/:id", (req, res) => {
  const { id } = req.params;
  console.log("🗑 Deleting task with ID:", id);

  db.run(`DELETE FROM tasks WHERE id = ?`, [id], function (err) {
    if (err) {
      console.error(" Error deleting task:", err.message);
      return res.status(500).send(err.message);
    }
    if (this.changes === 0) {
      return res.status(404).send("Task not found");
    }
    console.log("✅ Task deleted successfully");
    res.status(200).send("Task deleted");
  });
});

// PUT update a task
app.put("/tasks/:id", (req, res) => {
  const { id } = req.params;
  const validationError = validateTask(req.body);
  if (validationError) return res.status(400).send(validationError);

  const { title, description, date, hours, project, status } = req.body;

  db.run(
    `UPDATE tasks SET title = ?, description = ?, date = ?, hours = ?, project = ?, status = ? WHERE id = ?`,
    [title.trim(), description, date, Number(hours), project, status, id],
    function (err) {
      if (err) {
        console.error("❌ Error updating task:", err.message);
        return res.status(500).send(err.message);
      }
      if (this.changes === 0) {
        return res.status(404).send("Task not found");
      }
      console.log(` Task with ID ${id} updated successfully`);
      res.json({ id: Number(id) });
    }
  );
});


// Start server
const PORT = process.env.PORT || 4000;
const server = app.listen(PORT, () => console.log(`✅ Backend running at http://localhost:${PORT}`));

// Close the DB connection cleanly on Ctrl+C
process.on("SIGINT", () => {
  server.close(() => {
    db.close(() => {
      console.log("👋 Server and database connection closed.");
      process.exit(0);
    });
  });
});
