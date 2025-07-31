const express = require("express");
const router = express.Router();
const {
  getTeacherProfile,
  updateTeacherProfile,
  uploadContent,
  getTeacherContent,
  updateContent,
  deleteContent,
  getContentStats,
} = require("../controllers/teacherController");
const { protect, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");

// All routes require authentication and teacher role
router.use(protect);
router.use(authorize("teacher"));

// Profile routes
router.get("/profile", getTeacherProfile);
router.put("/profile", updateTeacherProfile);

// Content management routes
router.post("/content", uploadContent);
router.get("/content", getTeacherContent);
router.put("/content/:id", updateContent);
router.delete("/content/:id", deleteContent);
router.get("/content/stats", getContentStats);

// New teacher content file upload route
router.post("/content/upload-file", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please upload a file",
    });
  }

  res.status(200).json({
    success: true,
    fileUrl: `/uploads/${req.file.filename}`,
    fileName: req.file.originalname,
    fileType: req.file.mimetype,
  });
});

module.exports = router;
