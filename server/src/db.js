import mongoose from "mongoose";

export async function connectDb(uri) {
  try {
    await mongoose.connect(uri);
    console.log("✅ MongoDB connected");
  } catch (e) {
    console.error("❌ MongoDB connection error:", e);
    process.exit(1);
  }
}