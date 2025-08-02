const express = require("express");
const router = express.Router();
// const upload = require("../middleware/upload");
const { protect, authorize } = require("../middleware/auth");
// const advancedResults = require("../middleware/advancedResults");
// const TeacherContent = require("../models/TeacherContent");

const {
  uploadTeacherContent,
  getTeacherOwnContent,
  getTeacherContent,
  updateTeacherContent,
  deleteTeacherContent,
  getAllTeacherContent,
  updateContentStatus,
  downloadContent,
  searchTeacherContent,
  filterTeacherContent,
  uploadContent,
  getContentById,
  updateContent,
  deleteContent,
  filterContent,
  getContentCount,
  getPublicTeacherContent,
  getPublicContentById,
  getPublicContentCount,
  previewTeacherContent,
  getNoteById,
} = require("../controllers/teacherContentController");

// Ensure /notes/:id is matched before any generic /:id routes
router.get("/notes/:id", getNoteById);
router.get("/preview/:id", protect, previewTeacherContent); // Now requires auth

// Public routes for students to access approved content
router.get("/public/filter", protect, getPublicTeacherContent);
router.get("/public/count", protect, getPublicContentCount);
router.get("/public/featured", protect, (req, res, next) => {
  req.query.featured = 'true';
  next();
}, getPublicTeacherContent);
router.get("/public/:id", protect, getPublicContentById);

// Teacher-specific routes
const teacherRouter = express.Router();
router.use('/teacher', protect, authorize("teacher"), teacherRouter);

// Teacher content management routes
teacherRouter.get("/", getTeacherOwnContent);
teacherRouter.post("/", uploadTeacherContent);
teacherRouter.post("/upload", uploadTeacherContent);
teacherRouter.route("/:id").put(updateTeacherContent).delete(deleteTeacherContent);

// Previously public routes - now protected to ensure verification check works
router.get("/search", protect, searchTeacherContent);
router.get("/filter", protect, filterTeacherContent);

// Regular content routes
router.get("/:id", protect, getTeacherContent);
router.get("/download/:teacherContentId", downloadContent);

// Admin specific routes
router.use("/admin", protect, authorize("admin"));
router.get("/admin", getAllTeacherContent);
router.put("/admin/:id/status", updateContentStatus);

// Content count endpoint
router.get("/count", protect, getContentCount);

// Protected teacher routes for non-nested access
router.use(protect);
router.use(authorize("teacher"));

// Content routes
router.route("/upload").post(uploadContent);

router
  .route("/:id")
  .get(getContentById)
  .put(updateContent)
  .delete(deleteContent);

// Specific filter endpoint for teachers' own content
router.get("/filter/own", filterContent);

module.exports = router;
