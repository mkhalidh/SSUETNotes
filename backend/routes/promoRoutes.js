const express = require("express");
const {
  createPromo,
  getPromos,
  getPromo,
  updatePromo,
  deletePromo,
  validatePromoCode,
  applyPromoCode,
  getPromoStats,
} = require("../controllers/promoController");

const Promo = require("../models/Promo");

const router = express.Router();

const { protect, authorize } = require("../middleware/auth");
const advancedResults = require("../middleware/advancedResults");

// Routes that require admin access
router
  .route("/")
  .get(protect, authorize("admin"), advancedResults(Promo), getPromos)
  .post(protect, authorize("admin"), createPromo);

router.route("/stats").get(protect, authorize("admin"), getPromoStats);

// Routes that all authenticated users can access
router.route("/validate").post(protect, validatePromoCode);

router.route("/apply").post(protect, applyPromoCode);

// Routes that require admin access with ID parameter
router
  .route("/:id")
  .get(protect, authorize("admin"), getPromo)
  .put(protect, authorize("admin"), updatePromo)
  .delete(protect, authorize("admin"), deletePromo);

module.exports = router;
