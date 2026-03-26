import { Router } from "express";
import { User } from "../models/User.js";

const router = Router();

// GET /api/users (lists users, hides passwordHash)
router.get("/", async (req, res) => {
  const users = await User.find({}, { passwordHash: 0 }).sort({ createdAt: -1 });
  res.json(users);
});

// GET /api/users/:id
router.get("/:id", async (req, res) => {
  const user = await User.findById(req.params.id, { passwordHash: 0 });
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

export default router;