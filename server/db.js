import sqlite3 from "sqlite3";
import { open } from "sqlite";

const db = await open({
  filename: "./cars.db",
  driver: sqlite3.Database,
});

// יצירת טבלה אם אין
await db.exec(`
  CREATE TABLE IF NOT EXISTS cars (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    Car_name TEXT NOT NULL,
    Efficiency REAL,
    Fast_charge REAL,
    Price REAL,
    Range REAL,
    Top_speed REAL,
    Acceleration REAL
  );
`);

export default db;
