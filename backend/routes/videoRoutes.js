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

const router = express.Router();

// Previously public routes - now protected to ensure verification check works
router.get("/", protect, getVideos);
router.get("/:id", protect, getVideo);

// Protected routes
router.post("/", protect, createVideo);
router.put("/:id", protect, updateVideo);
router.delete("/:id", protect, deleteVideo);
router.post("/:id/reviews", protect, addReview);
router.put("/:id/save", protect, toggleSaveVideo);

module.exports = router;
