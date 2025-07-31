const express = require("express");
const path = require("path");
const { protect, authorize } = require("../middleware/auth");
const {
  noteUpload,
  videoUpload,
  thumbnailUpload,
  profileUpload,
} = require("../utils/fileUpload");
const multer = require("multer");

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
router.post("/profile", protect, (req, res) => {
  profileUpload.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image",
      });
    }

    res.status(200).json({
      success: true,
      profileUrl: `/uploads/profiles/${req.file.filename}`,
    });
  });
});

// Upload profile picture during registration (no auth required)
router.post("/register/profile", (req, res) => {
  // Use a modified upload handler with a unique filename function
  // that doesn't depend on req.user since it won't be available
  const registerProfileUpload = multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, "./uploads/profiles");
      },
      filename: (req, file, cb) => {
        // Use timestamp and random string since we don't have user id
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(2, 15);
        cb(
          null,
          `profile-${timestamp}-${randomStr}${path.extname(file.originalname)}`
        );
      },
    }),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
      const filetypes = /jpeg|jpg|png|gif/;
      const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = file.mimetype.startsWith("image/");

      if (extname && mimetype) {
        return cb(null, true);
      } else {
        cb(new Error("Only image files are allowed!"), false);
      }
    },
  }).single("file");

  registerProfileUpload(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image",
      });
    }

    res.status(200).json({
      success: true,
      profileUrl: `/uploads/profiles/${req.file.filename}`,
    });
  });
});

module.exports = router;
