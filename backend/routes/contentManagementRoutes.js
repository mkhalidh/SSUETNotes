const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const contentManagementController = require("../controllers/contentManagementController");
const { Note } = require("../models/Note");
const { Video } = require("../models/Video");
const TeacherContent = require("../models/TeacherContent");

const router = express.Router();

// Content upload routes
router.post(
  "/upload",
  protect,
  authorize("teacher"),
  contentManagementController.uploadContent
);

router.get("/content", protect, contentManagementController.getContent);

router.get("/content/:id", protect, contentManagementController.getContentById);

router.put(
  "/content/:id",
  protect,
  authorize("teacher", "admin"),
  contentManagementController.updateContent
);

router.delete(
  "/content/:id",
  protect,
  authorize("teacher", "admin"),
  contentManagementController.deleteContent
);

// Content approval routes
router.put(
  "/content/:id/approve",
  protect,
  authorize("admin"),
  contentManagementController.approveContent
);

router.put(
  "/content/:id/reject",
  protect,
  authorize("admin"),
  contentManagementController.rejectContent
);

// Content view/download tracking
router.post(
  "/content/:id/view",
  protect,
  contentManagementController.recordContentView
);

router.post(
  "/content/:id/download",
  protect,
  contentManagementController.recordContentDownload
);

// Content scheduling routes
router
  .route("/schedule")
  .get(protect, contentManagementController.getContentSchedules)
  .post(
    protect,
    authorize("admin", "editor"),
    contentManagementController.scheduleContent
  );

router
  .route("/schedule/:id")
  .get(protect, contentManagementController.getContentSchedule)
  .put(
    protect,
    authorize("admin", "editor"),
    contentManagementController.updateContentSchedule
  )
  .delete(
    protect,
    authorize("admin", "editor"),
    contentManagementController.deleteContentSchedule
  );

router
  .route("/schedule/:id/publish")
  .post(
    protect,
    authorize("admin", "editor"),
    contentManagementController.publishScheduledContent
  );

router
  .route("/schedule/:id/cancel")
  .post(
    protect,
    authorize("admin", "editor"),
    contentManagementController.cancelScheduledContent
  );

// Content versioning routes
router
  .route("/versions/:contentType/:contentId")
  .get(protect, contentManagementController.getContentVersions)
  .post(
    protect,
    authorize("admin", "editor"),
    contentManagementController.createContentVersion
  );

router
  .route("/versions/:id")
  .get(protect, contentManagementController.getContentVersion)
  .post(
    protect,
    authorize("admin", "editor"),
    contentManagementController.restoreContentVersion
  );

// Content analytics routes
router
  .route("/analytics/:contentType/:contentId")
  .get(protect, contentManagementController.getContentAnalytics);

router
  .route("/analytics/record-view/:contentType/:contentId")
  .post(contentManagementController.recordContentView);

router
  .route("/analytics/record-download/:contentType/:contentId")
  .post(protect, contentManagementController.recordContentDownload);

router
  .route("/analytics/record-rating/:contentType/:contentId")
  .post(protect, contentManagementController.recordContentRating);

router
  .route("/analytics/record-bookmark/:contentType/:contentId")
  .post(protect, contentManagementController.recordContentBookmark);

// Content recommendation routes
router
  .route("/recommendations")
  .get(
    protect,
    authorize("admin", "editor"),
    contentManagementController.getContentRecommendations
  )
  .post(
    protect,
    authorize("admin", "editor"),
    contentManagementController.createContentRecommendation
  );

router
  .route("/recommendations/:id")
  .get(protect, contentManagementController.getContentRecommendation)
  .put(
    protect,
    authorize("admin", "editor"),
    contentManagementController.updateContentRecommendation
  )
  .delete(
    protect,
    authorize("admin", "editor"),
    contentManagementController.deleteContentRecommendation
  );

router
  .route("/recommendations/active/:placement")
  .get(contentManagementController.getActiveRecommendations);

router
  .route("/recommendations/personalized/:placement")
  .get(protect, contentManagementController.getPersonalizedRecommendations);

router
  .route("/recommendations/:id/impression")
  .post(contentManagementController.recordRecommendationImpression);

router
  .route("/recommendations/:id/click")
  .post(contentManagementController.recordRecommendationClick);

// Get recent content
router.get("/recent", protect, async (req, res) => {
  try {
    const limit = 5;
    console.log("Fetching recent content...");

    // Fetch recent content
    const recentContent = await TeacherContent.find({
      status: "approved",
      isPublished: true,
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("teacher", "name")
      .populate("university", "name")
      .lean();

    console.log("Successfully fetched content:", recentContent.length);

    // Format the content
    const formattedContent = recentContent.map((item) => ({
      id: item._id.toString(),
      title: item.title || "Untitled",
      description: item.description || "",
      author: item.teacher?.name || "Unknown",
      university: item.university?.name || "Unknown",
      createdAt: item.createdAt,
      type: item.fileType.includes("video") ? "video" : "note",
      fileUrl: item.fileUrl,
      viewCount: item.viewCount || 0,
      downloadCount: item.downloadCount || 0,
    }));

    console.log(
      "Sending response with content items:",
      formattedContent.length
    );

    res.json({
      success: true,
      data: formattedContent,
    });
  } catch (error) {
    console.error("Main error in /recent endpoint:", error);
    res.status(500).json({
      success: false,
      error: "Error fetching recent content",
      details: error.message,
    });
  }
});

// Get featured content
router.get("/featured", protect, async (req, res) => {
  try {
    const limit = 6;
    console.log("Fetching featured content...");

    // Fetch featured content (based on view count)
    const featuredContent = await TeacherContent.find({
      status: "approved",
      isPublished: true,
    })
      .sort({ viewCount: -1, createdAt: -1 }) // Sort by views and then by date
      .limit(limit)
      .populate("teacher", "name")
      .populate("university", "name")
      .lean();

    console.log("Successfully fetched content:", featuredContent.length);

    // Format the content
    const formattedContent = featuredContent.map((item) => ({
      id: item._id.toString(),
      title: item.title || "Untitled",
      description: item.description || "",
      author: item.teacher?.name || "Unknown",
      university: item.university?.name || "Unknown",
      createdAt: item.createdAt,
      type: item.fileType.includes("video") ? "video" : "note",
      fileUrl: item.fileUrl,
      viewCount: item.viewCount || 0,
      downloadCount: item.downloadCount || 0,
    }));

    console.log(
      "Sending response with featured items:",
      formattedContent.length
    );

    res.json({
      success: true,
      data: formattedContent,
    });
  } catch (error) {
    console.error("Main error in /featured endpoint:", error);
    res.status(500).json({
      success: false,
      error: "Error fetching featured content",
      details: error.message,
    });
  }
});

module.exports = router;
