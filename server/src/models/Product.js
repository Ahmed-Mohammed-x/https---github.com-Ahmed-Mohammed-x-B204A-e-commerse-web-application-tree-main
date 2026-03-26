import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    imageUrl: { type: String, default: "" },
    stock: { type: Number, default: 0, min: 0 },
    category: { type: String, default: "Uncategorized" },
    currency: { type: String, default: "USD" } // Default to USD
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", ProductSchema);