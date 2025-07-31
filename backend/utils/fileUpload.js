const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Create upload directories if they don't exist
const createDirs = () => {
  const dirs = [
    "./uploads",
    "./uploads/notes",
    "./uploads/videos",
    "./uploads/thumbnails",
    "./uploads/profiles",
  ];

  dirs.forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

createDirs();

// Storage configuration for notes
const noteStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/notes");
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `note-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

// Storage configuration for videos
const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/videos");
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `video-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

// Storage configuration for thumbnails
const thumbnailStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/thumbnails");
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `thumbnail-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

// Storage configuration for profile pictures
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/profiles");
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `profile-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

// File filter for documents
const documentFilter = (req, file, cb) => {
  const filetypes = /pdf|doc|docx|ppt|pptx|xls|xlsx|txt/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error("Only document files are allowed!"), false);
  }
};

// File filter for videos
const videoFilter = (req, file, cb) => {
  const filetypes = /mp4|avi|mov|wmv|flv|mkv/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = file.mimetype.startsWith("video/");

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error("Only video files are allowed!"), false);
  }
};

// File filter for images
const imageFilter = (req, file, cb) => {
  const filetypes = /jpeg|jpg|png|gif/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = file.mimetype.startsWith("image/");

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"), false);
  }
};

// Initialize multer uploads
const noteUpload = multer({
  storage: noteStorage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
  fileFilter: documentFilter,
});

const videoUpload = multer({
  storage: videoStorage,
  limits: { fileSize: 1000 * 1024 * 1024 }, // 1GB limit
  fileFilter: videoFilter,
});

const thumbnailUpload = multer({
  storage: thumbnailStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: imageFilter,
});

const profileUpload = multer({
  storage: profileStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: imageFilter,
});

module.exports = {
  noteUpload,
  videoUpload,
  thumbnailUpload,
  profileUpload,
};
