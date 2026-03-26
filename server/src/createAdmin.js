// I was trying to make a dummy admin when I was trying to make a proper authentication

import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "./models/User.js";  // Adjust the path as needed

dotenv.config(); // Load environment variables

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log("MongoDB connected successfully!");
  } catch (err) {
    console.error("Error connecting to MongoDB:", err);
  }
};

const createAdmin = async () => {
  try {
    const admin = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      passwordHash: "hashedpassword", 
      role: "admin",
    });

    console.log("Admin user created:", admin);
  } catch (err) {
    console.error("Error creating admin:", err);
  }
};

connectDB();
createAdmin();