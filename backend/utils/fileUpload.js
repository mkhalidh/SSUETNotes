const multer = require("multer");
const path = require("path");
const fs = require("fs");
const cloudinary = require('./cloudinary');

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
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: imageFilter,
});

const receiptUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: imageFilter,
});

const notificationUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: imageFilter,
});

// Helper to convert buffer to data URI for Cloudinary
const getDataUri = (file) => {
  return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
};

// Cloudinary upload handler for profile images and receipts
const cloudinaryUpload = async (file, type = 'profile') => {
  if (!file) throw new Error('No file provided');
  const fileStr = getDataUri(file);
  let folder;
  switch (type) {
    case 'receipt':
      folder = 'receipts';
      break;
    case 'notification':
      folder = 'notifications';
      break;
    default:
      folder = 'profiles';
  }
  const result = await cloudinary.uploader.upload(fileStr, {
    folder,
    resource_type: 'image',
  });
  return result.secure_url;
};

module.exports = {
  noteUpload,
  videoUpload,
  thumbnailUpload,
  profileUpload,
  receiptUpload,
  notificationUpload,
  cloudinaryUpload,
};
