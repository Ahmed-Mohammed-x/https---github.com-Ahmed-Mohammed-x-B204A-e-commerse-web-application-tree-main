import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: String,
        price: Number,
        qty: Number
      }
    ],
    total: { type: Number, required: true },
    currency: { type: String, default: "EUR" },
    status: { type: String, enum: ["PENDING", "PAID", "FAILED"], default: "PENDING" },
    paypalOrderId: { type: String, default: "" }
  },
  { timestamps: true }
);

export const Order = mongoose.model("Order", OrderSchema);