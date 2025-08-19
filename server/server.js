// server/server.js
import express from "express";
import cors from "cors";
import carsRouter from "./routes/cars.js";

const app = express();
app.use(cors());
app.use(express.json());

// פינג מהיר
app.get("/ping", (req, res) => res.send("pong"));

// חיבור הראוטר
app.use("/api/cars", carsRouter);

// לוג שגיאות כללי
app.use((err, req, res, next) => {
  console.error("UNCAUGHT ERROR:", err);
  res.status(500).json({ error: "Server error" });
});

const PORT = process.env.PORT || 4000;
const HOST = "127.0.0.1";

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});

// לוג חריגות אסינכרוניות
process.on("unhandledRejection", (e) => console.error("unhandledRejection:", e));
process.on("uncaughtException", (e) => console.error("uncaughtException:", e));
