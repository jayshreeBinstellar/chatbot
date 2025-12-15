import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from 'path';
import pool from "./db.js";
import authRoutes from "./routes/auth/auth.js";
import cors from "cors";
import aiRoutes from "./routes/users/aiRouter.js";

const app = express();


app.use(express.json());

app.use(cors({
  origin: true,
  credentials: true
}));

pool.query("SELECT NOW()")
  .then(() => console.log("DB connected successfully"))
  .catch(err => console.log(err));

const PORT = 3000;

app.use("/api/auth", authRoutes);
app.use("/api/asst", aiRoutes);

// Serve uploaded files publicly so remote services (or the model) can fetch them
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://192.168.0.106:${PORT}`);  
});