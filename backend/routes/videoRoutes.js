const express = require("express");
const {
  getVideos,
  getVideo,
  createVideo,
  updateVideo,
  deleteVideo,
  addReview,
  toggleSaveVideo,
} = require("../controllers/videoController");
const { protect, authorize, checkSubscription } = require("../middleware/auth");
const { requireVideoAccess } = require("../middleware/subscriptionCheck");

const router = express.Router();

// Previously public routes - now protected to ensure verification check works
router.get("/", protect, getVideos);
router.get("/:id", protect, requireVideoAccess, getVideo);
router.post("/", protect, authorize("teacher", "admin"), createVideo);
router.put("/:id", protect, authorize("teacher", "admin"), updateVideo);
router.delete("/:id", protect, authorize("teacher", "admin"), deleteVideo);
router.post("/:id/reviews", protect, addReview);
router.post("/:id/save", protect, toggleSaveVideo);

module.exports = router;
