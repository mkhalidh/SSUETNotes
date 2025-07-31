const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const { paymentReceiptUpload, handleUploadError } = require("../middleware/paymentUpload");
const {
  submitPaymentProof,
  getAllPaymentRequests,
  getPaymentRequest,
  approvePaymentRequest,
  rejectPaymentRequest,
  getPaymentRequestStats,
  getMyPaymentRequests
} = require("../controllers/paymentRequestController");

const router = express.Router();

// Public route - submit payment proof (no auth required)
router.post(
  "/payment-proof",
  paymentReceiptUpload.single("receipt"),
  handleUploadError,
  submitPaymentProof
);

// User routes - require authentication
router.get("/payment-requests/my-requests", protect, getMyPaymentRequests);

// Admin routes - require authentication and admin authorization
router.get("/payment-requests", protect, authorize("admin"), getAllPaymentRequests);
router.get("/payment-requests/stats", protect, authorize("admin"), getPaymentRequestStats);
router.get("/payment-requests/:id", protect, authorize("admin"), getPaymentRequest);
router.patch("/payment-requests/:id/approve", protect, authorize("admin"), approvePaymentRequest);
router.patch("/payment-requests/:id/reject", protect, authorize("admin"), rejectPaymentRequest);

module.exports = router; 