const express = require("express");
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect } = require("../middleware/auth");
const { upload } = require("../config/cloudinary");

// Public routes
router.get("/", getProducts);
router.get("/:id", getProduct);

// Admin-only routes (JWT protected)
router.post(
  "/",
  protect,
  upload.single("image"),
  createProduct
);

router.put(
  "/:id",
  protect,
  upload.single("image"),
  updateProduct
);

router.delete("/:id", protect, deleteProduct);

module.exports = router;
