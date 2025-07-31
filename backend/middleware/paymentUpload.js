const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure payment receipts directory exists
const createPaymentReceiptsDir = () => {
  const receiptsDir = path.join(__dirname, "..", "uploads", "receipts");
  if (!fs.existsSync(receiptsDir)) {
    fs.mkdirSync(receiptsDir, { recursive: true });
    console.log("Created payment receipts directory");
  }
  return receiptsDir;
};

// Create directory before configuring storage
const receiptsDir = createPaymentReceiptsDir();

// Configure storage for payment receipts
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, receiptsDir);
  },
  filename: function (req, file, cb) {
    // Create secure filename with timestamp and random suffix
    const timestamp = Date.now();
    const randomSuffix = Math.round(Math.random() * 1e9);
    const originalExt = path.extname(file.originalname);
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    
    cb(null, `receipt-${timestamp}-${randomSuffix}${originalExt}`);
  },
});

// Enhanced file filter for payment receipts
const fileFilter = (req, file, cb) => {
  // Only allow image files for receipts
  const allowedMimeTypes = [
    "image/jpeg",
    "image/jpg", 
    "image/png",
    "image/gif",
    "image/webp"
  ];
  
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const fileExtension = path.extname(file.originalname).toLowerCase();
  
  // Check MIME type
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(
      new Error("Invalid file type. Only JPG, PNG, GIF, and WebP images are allowed for receipts."),
      false
    );
  }
  
  // Double-check file extension
  if (!allowedExtensions.includes(fileExtension)) {
    return cb(
      new Error("Invalid file extension. Only JPG, PNG, GIF, and WebP files are allowed."),
      false
    );
  }
  
  // Additional security check - verify it's actually an image
  if (!file.mimetype.startsWith('image/')) {
    return cb(
      new Error("File must be an image."),
      false
    );
  }
  
  cb(null, true);
};

// Create multer upload instance for payment receipts
const paymentReceiptUpload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit for receipts
    files: 1 // Only allow 1 file per request
  },
});

// Middleware to handle upload errors
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: "File too large. Receipt images must be under 5MB."
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: "Too many files. Only one receipt image is allowed."
      });
    }
    return res.status(400).json({
      success: false,
      error: "File upload error: " + error.message
    });
  }
  
  if (error.message.includes("Invalid file type") || error.message.includes("Invalid file extension")) {
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
  
  return res.status(500).json({
    success: false,
    error: "File upload failed. Please try again."
  });
};

module.exports = {
  paymentReceiptUpload,
  handleUploadError
}; 