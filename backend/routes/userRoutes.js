const express = require("express");
const {
  loginUser,
  getMe,
  updateDetails,
  updatePassword,
  updateSubscription,
  getUserProfile,
  getAllUsers,
  getAdvancedUserList,
  bulkUserActions,
  getUserActivity,
  trackUserActivity,
  getUserActivitySummary,
  getInactiveUsers,
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getPendingTeachers,
  getPendingStudents,
  verifyUser,
  updateProfileImage,
  searchUsers,
  getUsersByRole,
  getActiveUsersToday,
  sendOtp,
  verifyOtp,
  sendEmailOtp,
  verifyEmailOtp,
  getSubscriptionStatus,
  updateUserSubscription
} = require("../controllers/userController");


const { protect, authorize } = require("../middleware/auth");
const User = require("../models/User");

const router = express.Router();

// Public routes
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);

router.post("/login", loginUser);

// Protected routes
router.post("/send-email-otp", protect, sendEmailOtp);
router.post("/verify-email-otp", protect, verifyEmailOtp);
router.get("/me", protect, getMe);
router.put("/me", protect, updateDetails);
router.put("/updatepassword", protect, updatePassword);
router.put("/profile-image", protect, updateProfileImage);
router.put("/subscription", protect, updateSubscription);
router.get("/subscription-status", protect, getSubscriptionStatus);

// Add route for active users today (admin only) -- moved above parameterized routes
router.get("/active-today", protect, authorize("admin"), getActiveUsersToday);

// Get all users (admin only)
router.get("/", protect, authorize("admin"), getAllUsers);

// Search users (admin only)
router.get("/search", protect, authorize("admin"), searchUsers);

// Get users by role (admin only)
router.get("/role/:role?", protect, authorize("admin"), getUsersByRole);

// Get specific user by ID (admin only)
router.get("/:id", protect, authorize("admin"), getUserProfile);

// Update user subscription (admin only)
router.put("/:id/subscription", protect, authorize("admin"), updateUserSubscription);

// Advanced user management routes (Admin only)
router.route("/advanced").get(protect, authorize("admin"), getAdvancedUserList);

router.route("/bulk").post(protect, authorize("admin"), bulkUserActions);

router.route("/inactive").get(protect, authorize("admin"), getInactiveUsers);

// User activity tracking routes
router.route("/track-activity").post(protect, trackUserActivity);

router.route("/:id/activity").get(protect, getUserActivity);

router.route("/:id/activity-summary").get(protect, getUserActivitySummary);

// Add route for active users today (admin only)
router.get("/active-today", protect, authorize("admin"), getActiveUsersToday);

// Add route for getting saved content count
router.get("/saved/count", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // Get counts from user document
    const user = await req.user.populate("savedNotes savedVideos");

    res.json({
      success: true,
      savedNotes: user.savedNotes.length || 0,
      savedVideos: user.savedVideos.length || 0,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Error fetching saved content count",
    });
  }
});

// Routes for saved notes
router.get("/saved/notes", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: "savedNotes",
      populate: { path: "university" },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // Filter for notes only (not videos)
    const notes = user.savedNotes.filter(
      (content) => content.fileType && !content.fileType.includes("video")
    );

    res.json({
      success: true,
      data: notes || [],
    });
  } catch (error) {
    console.error("Error fetching saved notes:", error);
    res.status(500).json({
      success: false,
      error: "Error fetching saved notes",
    });
  }
});

router.post("/save/note/:id", protect, async (req, res) => {
  try {
    const noteId = req.params.id;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // Check if note is already saved
    if (user.savedNotes.includes(noteId)) {
      return res.json({
        success: true,
        message: "Note already saved",
      });
    }

    // Add note to saved notes
    user.savedNotes.push(noteId);
    await user.save();

    res.json({
      success: true,
      message: "Note saved successfully",
    });
  } catch (error) {
    console.error("Error saving note:", error);
    res.status(500).json({
      success: false,
      error: "Error saving note",
    });
  }
});

router.delete("/unsave/note/:id", protect, async (req, res) => {
  try {
    const noteId = req.params.id;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // Remove note from saved notes
    user.savedNotes = user.savedNotes.filter((id) => id.toString() !== noteId);
    await user.save();

    res.json({
      success: true,
      message: "Note removed from saved items",
    });
  } catch (error) {
    console.error("Error unsaving note:", error);
    res.status(500).json({
      success: false,
      error: "Error removing note from saved items",
    });
  }
});

// Routes for saved videos
router.get("/saved/videos", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: "savedVideos",
      populate: { path: "university" },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // Filter for videos only
    const videos = user.savedVideos.filter(
      (content) => content.fileType && content.fileType.includes("video")
    );

    res.json({
      success: true,
      data: videos || [],
    });
  } catch (error) {
    console.error("Error fetching saved videos:", error);
    res.status(500).json({
      success: false,
      error: "Error fetching saved videos",
    });
  }
});

router.post("/save/video/:id", protect, async (req, res) => {
  try {
    const videoId = req.params.id;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // Check if video is already saved
    if (user.savedVideos.includes(videoId)) {
      return res.json({
        success: true,
        message: "Video already saved",
      });
    }

    // Add video to saved videos
    user.savedVideos.push(videoId);
    await user.save();

    res.json({
      success: true,
      message: "Video saved successfully",
    });
  } catch (error) {
    console.error("Error saving video:", error);
    res.status(500).json({
      success: false,
      error: "Error saving video",
    });
  }
});

router.delete("/unsave/video/:id", protect, async (req, res) => {
  try {
    const videoId = req.params.id;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // Remove video from saved videos
    user.savedVideos = user.savedVideos.filter(
      (id) => id.toString() !== videoId
    );
    await user.save();

    res.json({
      success: true,
      message: "Video removed from saved items",
    });
  } catch (error) {
    console.error("Error unsaving video:", error);
    res.status(500).json({
      success: false,
      error: "Error removing video from saved items",
    });
  }
});

// Protected admin routes
router.use(protect);
router.use(authorize("admin"));

router.get("/teachers/pending", protect, authorize("admin"), getPendingTeachers);
router.get("/students/pending", protect, authorize("admin"), getPendingStudents);
router.route("/:id/verify").post(verifyUser);



router.route("/").get(getUsers).post(createUser);

router.route("/:id").get(getUser).put(updateUser).delete(deleteUser);

module.exports = router;
