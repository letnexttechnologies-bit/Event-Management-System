import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";

import db from "./config/db.js";
db();

import userRoutes from "./routes/userRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";

import "./cron/reminderJob.js";

const app = express();

// CORS
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

// ROUTES MUST COME BEFORE listen()
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api", invoiceRoutes);

app.get("/", (req, res) => {
  res.send("API is running...");
});

// START SERVER
app.listen(process.env.PORT, () => {
  console.log(`🚀 Server running on port ${process.env.PORT}`);
});
