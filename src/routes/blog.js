const express = require("express");
const router = express.Router();
const {
  getBlogs,
  getAllBlogsAdmin,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
} = require("../controllers/blogController");
const { protect } = require("../middleware/auth");
const { upload } = require("../config/cloudinary");

// Public
router.get("/", getBlogs);
router.get("/:slug", getBlog);

// Admin only
router.get("/admin/all", protect, getAllBlogsAdmin);
router.post("/", protect, upload.single("coverImage"), createBlog);
router.put("/:id", protect, upload.single("coverImage"), updateBlog);
router.delete("/:id", protect, deleteBlog);

module.exports = router;
