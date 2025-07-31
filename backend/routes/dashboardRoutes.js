const express = require("express");
const {
  getDashboardOverview,
  getUserAnalytics,
  getRevenueAnalytics,
  getContentAnalytics,
  getSupportAnalytics,
  getPromoAnalytics,
  getUserActivityAnalytics,
  getActiveUsersAnalytics,
} = require("../controllers/dashboardController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// All routes are protected and require admin access
router.use(protect);
router.use(authorize("admin"));

// Dashboard overview
router.get("/overview", getDashboardOverview);

// Analytics routes
router.get("/analytics/users", getUserAnalytics);
router.get("/analytics/revenue", getRevenueAnalytics);
router.get("/analytics/content", getContentAnalytics);
router.get("/analytics/support", getSupportAnalytics);

// Add promo analytics route
router
  .route("/analytics/promos")
  .get(protect, authorize("admin"), getPromoAnalytics);

// User activity routes
router
  .route("/analytics/user-activity")
  .get(protect, authorize("admin"), getUserActivityAnalytics);

router
  .route("/analytics/active-users")
  .get(protect, authorize("admin"), getActiveUsersAnalytics);

module.exports = router;
