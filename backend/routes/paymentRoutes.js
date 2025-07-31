const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const {
  processPayment,
  verifyPayment,
  getPaymentHistory,
  getAllPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
  getPaymentAnalytics,
} = require("../controllers/paymentController");

const router = express.Router();

// User routes
router.post("/process", protect, processPayment);
router.get("/verify/:paymentId", protect, verifyPayment);
router.get("/history", protect, getPaymentHistory);

// Admin routes
router.get("/", protect, authorize("admin"), getAllPayments);
router.get("/analytics", protect, authorize("admin"), getPaymentAnalytics);
router.get("/:id", protect, authorize("admin"), getPaymentById);
router.post("/", protect, authorize("admin"), createPayment);
router.put("/:id", protect, authorize("admin"), updatePayment);
router.delete("/:id", protect, authorize("admin"), deletePayment);

module.exports = router;
