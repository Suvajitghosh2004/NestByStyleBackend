const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    image: {
      type: String,
      required: [true, "Image is required"],
    },
    imagePublicId: {
      type: String, // Cloudinary public_id for deletion
      default: null,
    },
    buyLink: {
      type: String,
      required: [true, "Buy link is required"],
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["Fashion", "Home", "Accessories", "Kitchen", "Other"],
      default: "Fashion",
    },
    price: {
      type: String,
      trim: true,
      default: "",
    },
    featured: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for fast queries
productSchema.index({ category: 1, createdAt: -1 });
productSchema.index({ title: "text", description: "text" });

// Format _id as id for frontend compatibility
productSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

// Transform output to match frontend Product type
productSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id;
    ret.createdAt = ret.createdAt?.toISOString();
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Product", productSchema);
