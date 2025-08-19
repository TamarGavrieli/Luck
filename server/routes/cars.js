import express from "express";
import db from "../db.js";

const router = express.Router();

// שליפה — מטבלת EV_cars + מיפוי rowid ל-id
router.get("/", async (req, res) => {
  try {
    const rows = await db.all("SELECT rowid AS id, * FROM EV_cars");
    res.json(rows);
  } catch (e) {
    console.error("GET /api/cars error:", e);
    res.status(500).json({ error: e.message });
  }
});

// הוספה (כל השדות)
router.post("/", async (req, res) => {
  try {
    const { Car_name, Efficiency, Fast_charge, Price, Range, Top_speed, Acceleration } = req.body;
    const r = await db.run(
      `INSERT INTO EV_cars (Car_name, Efficiency, Fast_charge, Price, Range, Top_speed, Acceleration)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [Car_name, Efficiency, Fast_charge, Price, Range, Top_speed, Acceleration]
    );
    res.status(201).json({ id: r.lastID, ...req.body });
  } catch (e) {
    console.error("POST /api/cars error:", e);
    res.status(500).json({ error: e.message });
  }
});

// עדכון לפי rowid
router.put("/:id", async (req, res) => {
  try {
    const { Car_name, Efficiency, Fast_charge, Price, Range, Top_speed, Acceleration } = req.body;
    await db.run(
      `UPDATE EV_cars
       SET Car_name=?, Efficiency=?, Fast_charge=?, Price=?, Range=?, Top_speed=?, Acceleration=?
       WHERE rowid=?`,
      [Car_name, Efficiency, Fast_charge, Price, Range, Top_speed, Acceleration, req.params.id]
    );
    res.json({ success: true });
  } catch (e) {
    console.error("PUT /api/cars/:id error:", e);
    res.status(500).json({ error: e.message });
  }
});

// מחיקה לפי rowid
router.delete("/:id", async (req, res) => {
  try {
    await db.run("DELETE FROM EV_cars WHERE rowid = ?", [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    console.error("DELETE /api/cars/:id error:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;
