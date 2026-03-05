import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("rozgar.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role TEXT NOT NULL,
    name TEXT NOT NULL,
    mobile TEXT UNIQUE NOT NULL,
    nationality TEXT,
    location_lat REAL,
    location_lng REAL,
    location_name TEXT,
    skills TEXT,
    experience TEXT,
    company TEXT,
    photo TEXT,
    availability TEXT DEFAULT 'available_today',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contractor_id INTEGER,
    job_type TEXT NOT NULL,
    workers_needed INTEGER NOT NULL,
    location_lat REAL,
    location_lng REAL,
    location_name TEXT,
    wage TEXT NOT NULL,
    duration TEXT NOT NULL,
    start_date TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(contractor_id) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/register", (req, res) => {
    const { role, name, mobile, nationality, location, skills, experience, company } = req.body;
    try {
      const stmt = db.prepare(`
        INSERT INTO users (role, name, mobile, nationality, location_lat, location_lng, location_name, skills, experience, company)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(
        role, 
        name, 
        mobile, 
        nationality, 
        location?.lat || null, 
        location?.lng || null, 
        location?.name || null,
        Array.isArray(skills) ? skills.join(",") : skills,
        experience,
        company
      );
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(result.lastInsertRowid);
      res.json(user);
    } catch (error: any) {
      if (error.message.includes("UNIQUE constraint failed")) {
        // If user exists, just return the existing user for this simple demo
        const user = db.prepare("SELECT * FROM users WHERE mobile = ?").get(mobile);
        res.json(user);
      } else {
        res.status(500).json({ error: error.message });
      }
    }
  });

  app.get("/api/users/:mobile", (req, res) => {
    const user = db.prepare("SELECT * FROM users WHERE mobile = ?").get(req.params.mobile);
    if (user) res.json(user);
    else res.status(404).json({ error: "User not found" });
  });

  app.post("/api/users/availability", (req, res) => {
    const { id, availability } = req.body;
    try {
      db.prepare("UPDATE users SET availability = ? WHERE id = ?").run(availability, id);
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/jobs", (req, res) => {
    const { contractor_id, job_type, workers_needed, location, wage, duration, start_date, description } = req.body;
    try {
      const stmt = db.prepare(`
        INSERT INTO jobs (contractor_id, job_type, workers_needed, location_lat, location_lng, location_name, wage, duration, start_date, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(
        contractor_id,
        job_type,
        workers_needed,
        location?.lat || null,
        location?.lng || null,
        location?.name || null,
        wage,
        duration,
        start_date,
        description
      );
      res.json({ id: result.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/jobs", (req, res) => {
    const jobs = db.prepare(`
      SELECT jobs.*, users.name as contractor_name, users.mobile as contractor_mobile 
      FROM jobs 
      JOIN users ON jobs.contractor_id = users.id
      ORDER BY jobs.created_at DESC
    `).all();
    res.json(jobs);
  });

  app.get("/api/workers", (req, res) => {
    const workers = db.prepare("SELECT * FROM users WHERE role = 'labor' ORDER BY created_at DESC").all();
    res.json(workers);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
