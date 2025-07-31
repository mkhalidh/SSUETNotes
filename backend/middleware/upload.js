const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure upload directories exist
const createUploadDirs = () => {
  const baseDir = path.join(__dirname, "..", "uploads");
  const subDirs = ["pdfs", "documents", "videos"];

  // Create main upload directory
  if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir, { recursive: true });
    console.log("Created main uploads directory");
  }

  // Create subdirectories
  subDirs.forEach((dir) => {
    const dirPath = path.join(baseDir, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      console.log(`Created ${dir} directory`);
    }
  });
};

// Create directories before configuring storage
createUploadDirs();

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Determine the upload directory based on file type
    let uploadDir = path.join(__dirname, "..", "uploads");
    if (file.mimetype.startsWith("video/")) {
      uploadDir = path.join(uploadDir, "videos");
    } else if (file.mimetype === "application/pdf") {
      uploadDir = path.join(uploadDir, "pdfs");
    } else if (file.mimetype.includes("word")) {
      uploadDir = path.join(uploadDir, "documents");
    } else if (file.mimetype.startsWith("image/")) {
      uploadDir = path.join(uploadDir, "notifications");
      // Ensure notifications directory exists
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Create unique filename
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  // Accept only specific file types
  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "video/mp4",
    "video/avi",
    "video/quicktime",
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/gif"
  ];

  if (allowedTypes.includes(file.mimetype) || file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid file type. Only PDF, Word documents, videos, and images are allowed."
      ),
      false
    );
  }
};

// Create multer upload instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
});

module.exports = upload;
