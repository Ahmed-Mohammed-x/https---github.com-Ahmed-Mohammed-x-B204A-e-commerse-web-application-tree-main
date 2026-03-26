import { Router } from "express";
import { Order } from "../models/Order.js";
// import { requireAuth } from "../middleware/auth.js";

const router = Router();

// ✅ TEST MODE (public):
// router.get("/", requireAuth, async (req, res) => {
router.get("/", async (req, res) => {
  try {
    // ✅ TEST MODE: show all orders (no token needed)
    const orders = await Order.find().sort({ createdAt: -1 }).limit(50);
    return res.json(orders);

    /*
    testing (change later):
    const filter = req.user.role === "admin" ? {} : { userId: req.user.userId };
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(50);
    res.json(orders);
    */
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Failed to load orders" });
  }
});

export default router;