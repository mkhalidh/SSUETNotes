const express = require("express");
const {
  getPricing,
  getSubscriptionStatus,
  startTrial,
  initializeJazzCash,
  initializeEasyPaisa,
  initializeSadaPay,
  processPaymentCallback,
  verifyPaymentStatus,
  getPaymentHistory,
  cancelSubscription,
  getSubscriptions,
  getActiveSubscriptions,
  getExpiringSubscriptions,
  getMySubscription,
  createSubscription,
  updateSubscription,
  renewSubscription,
  sendRenewalNotifications,
  getSubscriptionAnalytics,
  getNotificationHistory,
} = require("../controllers/subscriptionController");
const { protect, authorize } = require("../middleware/auth");
const advancedResults = require("../middleware/advancedResults");
const Subscription = require("../models/Subscription");

const router = express.Router();

// Public routes
router.get("/pricing", getPricing);
router.post("/payment-callback", processPaymentCallback);

// Protected routes
router.use(protect);
router.get("/status", getSubscriptionStatus);
router.get("/me", getMySubscription);
router.post("/start-trial", startTrial);
router.post("/initialize-jazzcash", initializeJazzCash);
router.post("/initialize-easypaisa", initializeEasyPaisa);
router.post("/initialize-sadapay", initializeSadaPay);
router.get("/verify-payment/:paymentId", verifyPaymentStatus);
router.get("/payment-history", getPaymentHistory);
router.post("/cancel", cancelSubscription);

// Admin-only routes
router
  .route("/")
  .get(
    protect,
    authorize("admin"),
    advancedResults(Subscription, {
      path: "user",
      select: "name email whatsapp",
    }),
    getSubscriptions
  )
  .post(protect, authorize("admin"), createSubscription);

router
  .route("/active")
  .get(protect, authorize("admin"), getActiveSubscriptions);

router
  .route("/expiring")
  .get(protect, authorize("admin"), getExpiringSubscriptions);

router
  .route("/send-notifications")
  .post(protect, authorize("admin"), sendRenewalNotifications);

router
  .route("/analytics")
  .get(protect, authorize("admin"), getSubscriptionAnalytics);

router.route("/:id").put(protect, authorize("admin"), updateSubscription);

router.route("/:id/renew").put(protect, authorize("admin"), renewSubscription);

// Get subscriptions by user ID
router.route("/user/:userId").get(protect, authorize("admin"), async (req, res) => {
  try {
    const { userId } = req.params;
    
    const subscriptions = await Subscription.find({ user: userId })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: subscriptions.length,
      data: subscriptions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user subscriptions',
      error: error.message
    });
  }
});

// Get notification history for a specific subscription
router.route("/:id/notifications").get(protect, authorize("admin"), getNotificationHistory);

module.exports = router;
