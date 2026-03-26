// server/src/seedAdmin.js
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "./models/User.js"; // adjust if your models folder is elsewhere

// --- Check env ---
if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI is missing in .env");
  process.exit(1);
}

// --- Connect to MongoDB ---
try {
  await mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });
  console.log("✅ Connected to MongoDB");
} catch (err) {
  console.error("❌ Failed to connect to MongoDB:", err);
  process.exit(1);
}

// --- Seed admin user ---
const adminEmail = "admin@example.com"; // change if you want a different email
const adminPassword = "admin123";       // change for your default password

const existingAdmin = await User.findOne({ email: adminEmail });
if (existingAdmin) {
  console.log("⚠️ Admin user already exists:", adminEmail);
  process.exit(0);
}

const passwordHash = await bcrypt.hash(adminPassword, 10);

const admin = await User.create({
  name: "Admin",
  email: adminEmail,
  passwordHash,
  role: "admin"
});

console.log("✅ Admin created successfully:", admin.email);
process.exit(0);