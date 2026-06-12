const express = require("express");
const router = express.Router();
const {
  trackPageView,
  trackProductView,
  trackBuyClicked,
  getSummary,
} = require("../controllers/analyticsController");
const { protect } = require("../middleware/auth");

// Public tracking endpoints (fire-and-forget from frontend)
router.post("/pageview", trackPageView);
router.post("/productview", trackProductView);
router.post("/buyclicked", trackBuyClicked);

// Admin-only summary endpoint
router.get("/summary", protect, getSummary);

module.exports = router;
