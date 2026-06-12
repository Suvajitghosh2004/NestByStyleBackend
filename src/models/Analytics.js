const mongoose = require("mongoose");

// ── Page View ────────────────────────────────────────────────────────────────
const pageViewSchema = new mongoose.Schema(
  {
    page: { type: String, required: true, trim: true },
    hashedIp: { type: String, required: true },
    device: { type: String, enum: ["mobile", "desktop"], default: "desktop" },
    referrer: { type: String, default: "" },
  },
  { timestamps: true }
);

pageViewSchema.index({ createdAt: -1 });
pageViewSchema.index({ hashedIp: 1, createdAt: -1 });

// ── Product View ─────────────────────────────────────────────────────────────
const productViewSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    productName: { type: String, default: "" },
    hashedIp: { type: String, required: true },
  },
  { timestamps: true }
);

productViewSchema.index({ productId: 1 });
productViewSchema.index({ createdAt: -1 });

// ── Buy Click ────────────────────────────────────────────────────────────────
const buyClickSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    productName: { type: String, default: "" },
    price: { type: String, default: "" },
    referrer: { type: String, default: "" },
    hashedIp: { type: String, default: "" },
  },
  { timestamps: true }
);

buyClickSchema.index({ productId: 1 });
buyClickSchema.index({ createdAt: -1 });

const PageView = mongoose.model("PageView", pageViewSchema);
const ProductView = mongoose.model("ProductView", productViewSchema);
const BuyClick = mongoose.model("BuyClick", buyClickSchema);

module.exports = { PageView, ProductView, BuyClick };
