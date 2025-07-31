const express = require("express");
const {
  submitContact,
  getUserContacts,
  getContact,
  updateContactStatus,
  getAllContacts,
} = require("../controllers/contactController");
const { protect, authorize, checkSubscription } = require("../middleware/auth");

const router = express.Router();

// User routes
router.post("/", protect, checkSubscription("basic"), submitContact);
router.get("/", protect, getUserContacts);
router.get("/:id", protect, getContact);

// Admin routes
router.put("/:id", protect, authorize("admin"), updateContactStatus);
router.get("/admin/all", protect, authorize("admin"), getAllContacts);

module.exports = router;
