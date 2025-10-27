import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();
const { Pool } = pkg;

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Connect to Neon
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// --- TEST ROUTE ---
app.get("/", (req, res) => {
  res.send("✅ Warehouse Backend is running with Neon!");
});

// --- USERS ---
app.get("/api/users", async (req, res) => {
  const { rows } = await pool.query("SELECT username, password, role FROM users");
  res.json(rows);
});

app.post("/api/users", async (req, res) => {
  const { username, password, role } = req.body;
  await pool.query("INSERT INTO users (username, password, role) VALUES ($1,$2,$3)", [username, password, role]);
  res.json({ success: true });
});

// --- SCHEDULE ---
app.get("/api/schedule", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM schedule");
    res.json(rows);
  } catch (err) {
    console.error("Error fetching schedule:", err);
    res.status(500).json({ error: "Failed to fetch schedule" });
  }
});

app.post("/api/schedule", async (req, res) => {
  try {
    const { data } = req.body;
    const { rows } = await pool.query(
      "INSERT INTO schedule (data) VALUES ($1) RETURNING *",
      [data]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error("Error adding schedule:", err);
    res.status(500).json({ error: "Failed to add schedule" });
  }
});

// --- SHIPMENT ---
app.get("/api/shipment", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM shipment");
    res.json(rows);
  } catch (err) {
    console.error("Error fetching shipment:", err);
    res.status(500).json({ error: "Failed to fetch shipment" });
  }
});

app.post("/api/shipment", async (req, res) => {
  try {
    const { data } = req.body;
    const { rows } = await pool.query(
      "INSERT INTO shipment (data) VALUES ($1) RETURNING *",
      [data]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error("Error adding shipment:", err);
    res.status(500).json({ error: "Failed to add shipment" });
  }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));
