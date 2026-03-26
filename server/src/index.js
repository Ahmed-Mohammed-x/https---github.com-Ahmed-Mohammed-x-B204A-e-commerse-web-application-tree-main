import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";

import uploadRouter from "./routes/upload.js";
import productsRouter from "./routes/products.js";
import ordersRouter from "./routes/orders.js";

// ✅ Part 2 (3.4) additions
import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";

// ✅ PayPal route
import paypalRouter from "./routes/paypal.js";

// At the top of your server entry file (like index.js or server.js)
import dotenv from 'dotenv';
dotenv.config();  // This loads the .env file and makes variables available in process.env

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// ✅ Ensure uploads folder exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// ✅ Serve images
app.use("/uploads", express.static(uploadsDir));

// ✅ Routes
app.use("/api/upload", uploadRouter);
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);

// ✅ Part 2 (3.4) routes
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);

// ✅ PayPal sandbox route
app.use("/api/paypal", paypalRouter);

app.get("/api/health", (req, res) => res.json({ ok: true }));

// ✅ MongoDB connection
const MONGO_URI = process.env.MONGODB_URI;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");

    const port = process.env.PORT || 4000;
    app.listen(port, () => {
      console.log(`✅ API running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
  });