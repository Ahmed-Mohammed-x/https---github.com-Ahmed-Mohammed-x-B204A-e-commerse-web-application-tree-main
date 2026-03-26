import { Router } from "express";
import { Product } from "../models/Product.js";
import { z } from "zod";
import jwt from "jsonwebtoken";

const router = Router();

// --- GET PRODUCTS (public, with optional search) ---
router.get("/", async (req, res) => {
  try {
    const search = req.query.search || "";
    const query = search
      ? { name: { $regex: search, $options: "i" } }
      : {};
    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

// --- GET SINGLE PRODUCT ---
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// --- CREATE PRODUCT (admin only) ---
const createSchema = z.object({
  name: z.string(),
  description: z.string().optional().default(""),
  price: z.number(),
  stock: z.number(),
  category: z.string().optional().default(""),
  imageUrl: z.string().optional().default("")
});

router.post("/", async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

  try {
    // Ensure currency is set to USD
    const productData = {
      ...parsed.data,
      currency: "USD"  // Explicitly set currency to USD
    };

    const product = await Product.create(productData);
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: "Failed to create product" });
  }
});

// --- UPDATE PRODUCT (admin only) ---
const updateSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  price: z.number().optional(),
  stock: z.number().optional(),
  category: z.string().optional(),
  imageUrl: z.string().optional()
});

router.put("/:id", async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

  try {
    const product = await Product.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Failed to update product" });
  }
});

// --- DELETE PRODUCT (admin only) ---
router.delete("/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete product" });
  }
});

export default router;