const express = require("express");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();
const port = 3000;

app.use(express.json());

// PostgreSQL pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// Add a new customer
app.post("/customers", async (req, res) => {
  try {
    const { name, phone_number } = req.body;

    if (!name || !phone_number) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await pool.query(
      "INSERT INTO customers (name, phone_number) VALUES ($1, $2) RETURNING *",
      [name, phone_number],
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add customer" });
  }
});

// Get all tables
app.get("/tables", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM tables ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch tables" });
  }
});

// Create a reservation
app.post("/reservations", async (req, res) => {
  try {
    const { customer_id, table_id, reservation_time } = req.body;

    if (!customer_id || !table_id || !reservation_time) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await pool.query(
      "INSERT INTO reservations (customer_id, table_id, reservation_time) VALUES ($1, $2, $3) RETURNING *",
      [customer_id, table_id, reservation_time],
    );

    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      // UNIQUE violation error code
      return res
        .status(400)
        .json({ error: "Table is already reserved at that time." });
    }
    console.error(err);
    res.status(500).json({ error: "Failed to create reservation" });
  }
});

// Get all reservations with JOIN
app.get("/reservations", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        r.id AS reservation_id,
        c.name AS customer_name,
        r.table_id,
        r.reservation_time
      FROM reservations r
      JOIN customers c ON r.customer_id = c.id
      ORDER BY r.reservation_time
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch reservations" });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
