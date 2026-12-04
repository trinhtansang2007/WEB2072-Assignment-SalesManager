import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    sku: { type: Number, default: 0 },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: "/products/mi-y-sot-kem.png" },
    status: { type: String, enum: ["available", "unavailable"], default: "available" },
    stock: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", productSchema);
