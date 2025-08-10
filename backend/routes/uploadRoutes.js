const express = require("express");
const path = require("path");
const { protect, authorize } = require("../middleware/auth");
const {
  noteUpload,
  videoUpload,
  thumbnailUpload,
  profileUpload,
  receiptUpload,
  notificationUpload,
  cloudinaryUpload,
} = require("../utils/fileUpload");
const multer = require("multer");
const multerMemory = multer({ storage: multer.memoryStorage() });

const router = express.Router();

// Upload note file
router.post("/notes", protect, (req, res) => {
  noteUpload.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a file",
      });
    }

    res.status(200).json({
      success: true,
      fileUrl: `/uploads/notes/${req.file.filename}`,
    });
  });
});

// Upload video file
router.post("/videos", protect, (req, res) => {
  videoUpload.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a file",
      });
    }

    res.status(200).json({
      success: true,
      videoUrl: `/uploads/videos/${req.file.filename}`,
    });
  });
});

// Upload thumbnail
router.post("/thumbnails", protect, (req, res) => {
  thumbnailUpload.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a file",
      });
    }

    res.status(200).json({
      success: true,
      thumbnailUrl: `/uploads/thumbnails/${req.file.filename}`,
    });
  });
});

// Upload profile picture
router.post("/profile", protect, profileUpload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      console.error("No file received. req.body:", req.body, "req.files:", req.files, "req.file:", req.file);
      return res.status(400).json({
        success: false,
        message: "Please upload an image (field name: 'file').",
      });
    }
    const url = await cloudinaryUpload(req.file, 'profile');
    res.status(200).json({
      success: true,
      profileUrl: url,
    });
  } catch (err) {
    console.error("Profile upload error:", err);
    res.status(400).json({
      success: false,
      message: err.message || "Unknown error during profile upload.",
    });
  }
});

// Upload profile picture during registration (no auth required)
router.post("/register/profile", profileUpload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image",
      });
    }
    const url = await cloudinaryUpload(req.file, 'profile');
    res.status(200).json({
      success: true,
      profileUrl: url,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

// Upload receipt image
router.post("/receipts", protect, receiptUpload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a receipt image",
      });
    }
    const url = await cloudinaryUpload(req.file, 'receipt');
    res.status(200).json({
      success: true,
      receiptUrl: url,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

// Upload notification image
router.post("/notifications", protect, notificationUpload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a notification image",
      });
    }
    const url = await cloudinaryUpload(req.file, 'notification');
    res.status(200).json({
      success: true,
      notificationUrl: url,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

module.exports = router;
