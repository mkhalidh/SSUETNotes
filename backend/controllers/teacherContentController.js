const TeacherContent = require("../models/TeacherContent");

const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

// @desc    Upload educational content with file or external URL
// @route   POST /api/teacher-content/teacher/upload
// @access  Private (Teacher only)
exports.uploadTeacherContent = asyncHandler(async (req, res, next) => {
  let contentData = {
    title: req.body.title,
    description: req.body.description,
    subject: req.body.subject,
    semester: req.body.semester,
    technology: req.body.technology || null,
    university: req.body.university,
    teacher: req.user.id,
    // Auto-approve all content
    status: "approved",
    approvedAt: new Date(),
  };

  // Check if file was uploaded directly or if file information is provided in request body
  if (req.file) {
    // File was uploaded with this request
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    let fileType;

    if (fileExtension === ".pdf") {
      fileType = "pdf";
    } else if (fileExtension === ".doc") {
      fileType = "doc";
    } else if (fileExtension === ".docx") {
      fileType = "docx";
    } else if ([".mp4", ".avi", ".mov", ".webm"].includes(fileExtension)) {
      fileType = "video";
    } else {
      // Remove uploaded file if not a valid type
      fs.unlinkSync(req.file.path);
      return next(
        new ErrorResponse(
          "Invalid file type. Only PDF, Word documents, and videos are allowed",
          400
        )
      );
    }

    contentData.fileUrl = `/uploads/${req.file.filename}`;
    contentData.fileType = fileType;
    contentData.originalFileName = req.file.originalname;
  } else if (req.body.fileUrl) {
    // File URL provided in request body (could be Google Drive or other external URL)
    contentData.fileUrl = req.body.fileUrl;

    // Check if this is a Google Drive URL
    if (req.body.fileUrl.includes("drive.google.com")) {
      // If Google Drive URL but no fileType specified, set it to 'drive'
      contentData.fileType = req.body.fileType || "drive";
    } else {
      // For other external URLs, use the provided fileType or 'external'
      contentData.fileType = req.body.fileType || "external";
    }

    contentData.originalFileName = req.body.originalFileName || "external-file";

    // Basic validation for external URLs
    if (
      !contentData.fileUrl.startsWith("http://") &&
      !contentData.fileUrl.startsWith("https://")
    ) {
      return next(
        new ErrorResponse(
          "Invalid URL format. URL must start with http:// or https://",
          400
        )
      );
    }
  } else {
    return next(
      new ErrorResponse("Please upload a file or provide file URL", 400)
    );
  }

  // Validate required fields
  if (
    !contentData.title ||
    !contentData.description ||
    !contentData.subject ||
    !contentData.semester ||
    !contentData.university ||
    !contentData.fileUrl
  ) {
    return next(new ErrorResponse("Please provide all required fields", 400));
  }

  try {
    // Create content
    const content = await TeacherContent.create(contentData);

    // Update teacher's uploaded content - remove pendingContent since it's auto-approved
    await User.findByIdAndUpdate(req.user.id, {
      $push: { uploadedContent: content._id },
    });

    res.status(201).json({
      success: true,
      data: content,
    });
  } catch (error) {
    console.error("Error creating content:", error);
    return next(new ErrorResponse(error.message, 500));
  }
});

// @desc    Get all teacher content (admin)
// @route   GET /api/admin/teacher-content
// @access  Private (Admin only)
exports.getAllTeacherContent = asyncHandler(async (req, res, next) => {
  res.status(200).json(res.advancedResults);
});


// controllers/teacherContentController.js
// Preview Teacher Content
// controllers/teacherContentController.js

exports.previewTeacherContent = asyncHandler(async (req, res, next) => {
  console.log("🔥 previewTeacherContent controller triggered");

  const content = await TeacherContent.findById(req.params.id);

  if (!content) {
    console.log("⚠️ Content not found for ID:", req.params.id);
    return next(new ErrorResponse("Content not found", 404));
  }

  // Normalize malformed URLs (e.g., fix "https//..." to "https://...")
  let normalizedFileUrl = content.fileUrl;
  if (normalizedFileUrl.startsWith('https//')) {
    normalizedFileUrl = normalizedFileUrl.replace('https//', 'https://');
  } else if (normalizedFileUrl.startsWith('http//')) {
    normalizedFileUrl = normalizedFileUrl.replace('http//', 'http://');
  } else if (!normalizedFileUrl.startsWith('http://') && !normalizedFileUrl.startsWith('https://')) {
    // Only prepend the host URL if it's not external
    normalizedFileUrl = `${req.protocol}://${req.get("host")}${normalizedFileUrl}`;
  }

  console.log("✅ Final normalized file URL:", normalizedFileUrl);
  res.status(200).json({ success: true, fileUrl: normalizedFileUrl });
});

// @desc    Get teacher's own content
// @route   GET /api/teacher/content
// @access  Private (Teacher only)
exports.getTeacherOwnContent = asyncHandler(async (req, res, next) => {
  console.log("Getting teacher's own content", req.user.id);

  // Start with base query for teacher's own content
  const query = { teacher: req.user.id };

  // Add filters if provided
  if (req.query.fileType) {
    query.fileType = req.query.fileType;
    console.log("Filtering by fileType:", req.query.fileType);
  }

  if (req.query.status) {
    query.status = req.query.status;
    console.log("Filtering by status:", req.query.status);
  }

  if (req.query.subject) {
    query.subject = req.query.subject;
    console.log("Filtering by subject:", req.query.subject);
  }

  // Add search if provided
  if (req.query.search) {
    query.$or = [
      { title: { $regex: req.query.search, $options: "i" } },
      { description: { $regex: req.query.search, $options: "i" } },
    ];
    console.log("Searching for:", req.query.search);
  }

  console.log("Final query:", JSON.stringify(query));

  // Get sorting
  const sort = req.query.sort || "-createdAt";

  // Find content with query
  const content = await TeacherContent.find(query).sort(sort);

  console.log(`Found ${content.length} items for teacher ${req.user.id}`);

  res.status(200).json({
    success: true,
    count: content.length,
    data: content,
  });
});

// @desc    Get single content
// @route   GET /api/teacher-content/:id
// @access  Public (but restricted to verified users)
exports.getTeacherContent = asyncHandler(async (req, res, next) => {
  // Check if user is verified
  if (!req.user || (!req.user.isVerified && req.user.role !== "admin")) {
    return next(
      new ErrorResponse("Access denied. Only verified users can view content.", 403)
    );
  }

  const content = await TeacherContent.findById(req.params.id)
    .populate({
      path: "teacher",
      select: "name",
    })
    .populate({
      path: "university",
      select: "name",
    });

  if (!content) {
    return next(
      new ErrorResponse(`Content not found with id of ${req.params.id}`, 404)
    );
  }

  // Increment view count
  content.viewCount += 1;
  await content.save();

  res.status(200).json({
    success: true,
    data: content,
  });
});

// @desc    Update content
// @route   PUT /api/teacher/content/:id
// @access  Private (Teacher only)
exports.updateTeacherContent = asyncHandler(async (req, res, next) => {
  let content = await TeacherContent.findById(req.params.id);

  if (!content) {
    return next(
      new ErrorResponse(`Content not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is content owner
  if (content.teacher.toString() !== req.user.id && req.user.role !== "admin") {
    return next(
      new ErrorResponse("Not authorized to update this content", 401)
    );
  }

  content = await TeacherContent.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: content,
  });
});

// @desc    Delete content
// @route   DELETE /api/teacher/content/:id
// @access  Private (Teacher or Admin)
exports.deleteTeacherContent = asyncHandler(async (req, res, next) => {
  const content = await TeacherContent.findById(req.params.id);

  if (!content) {
    return next(
      new ErrorResponse(`Content not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is content owner or admin
  if (content.teacher.toString() !== req.user.id && req.user.role !== "admin") {
    return next(
      new ErrorResponse("Not authorized to delete this content", 401)
    );
  }

  // Remove file from storage
  const filePath = path.join(__dirname, "..", content.fileUrl);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
      console.log(`File deleted: ${filePath}`);
    } catch (err) {
      console.error(`Error deleting file: ${err.message}`);
      // Continue with deletion even if file removal fails
    }
  } else {
    console.log(`File not found: ${filePath}`);
  }

  // Delete the content document
  await TeacherContent.deleteOne({ _id: req.params.id });

  // Update the teacher's content arrays
  if (content.teacher) {
    await User.findByIdAndUpdate(content.teacher, {
      $pull: {
        uploadedContent: content._id,
        pendingContent: content._id,
        approvedContent: content._id,
        rejectedContent: content._id,
      },
    });
  }

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Update content status
// @route   PUT /api/teacher-content/admin/:id/status
// @access  Private/Admin
exports.updateContentStatus = asyncHandler(async (req, res, next) => {
  const { status, rejectedReason } = req.body;

  if (!status || !["pending", "approved", "rejected"].includes(status)) {
    return next(new ErrorResponse("Invalid status value", 400));
  }

  const content = await TeacherContent.findById(req.params.id);

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  // Update status
  content.status = status;
  if (status === "rejected" && rejectedReason) {
    content.rejectedReason = rejectedReason;
  }

  await content.save();

  res.status(200).json({
    success: true,
    data: content,
  });
});

/**
 * @desc    Download teacher content
 * @route   GET /api/teacher-content/download/:teacherContentId
 * @access  Private (Student, but restricted to verified users)
 */
exports.downloadContent = asyncHandler(async (req, res) => {
  // Verification check commented out: all students can download teacher content
  /*
  if (!req.user || (!req.user.isVerified && req.user.role !== "admin")) {
    return res.status(403).json({
      success: false,
      status: 403,
      message: "Access denied. Only verified users can download content.",
    });
  }
  */

  const { teacherContentId } = req.params;

  // Check if teacherContentId exists
  if (!teacherContentId || !mongoose.Types.ObjectId.isValid(teacherContentId)) {
    return res.status(400).json({
      success: false,
      status: 400,
      message: "Invalid teacher content ID",
    });
  }

  const teacherContent = await TeacherContent.findById(teacherContentId);

  if (!teacherContent) {
    return res.status(404).json({
      success: false,
      status: 404,
      message: "Teacher content not found",
    });
  }

  // Check if fileUrl is a Google Drive URL or other external URL
  if (
    teacherContent.fileUrl.startsWith("http") ||
    teacherContent.fileUrl.startsWith("https")
  ) {
    // For Google Drive or other external URLs, redirect to the file URL
    return res.status(200).json({
      success: true,
      status: 200,
      message: "External content URL",
      data: {
        fileUrl: teacherContent.fileUrl,
        fileType: teacherContent.fileType,
        fileName: teacherContent.originalFileName || "download",
        isExternal: true,
      },
    });
  }

  // Handle locally stored files
  const filePath = path.join(__dirname, "..", teacherContent.fileUrl);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      success: false,
      status: 404,
      message: "File not found",
    });
  }

  // Set appropriate headers for file download
  res.setHeader("Content-Type", "application/octet-stream");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${teacherContent.originalFileName || "download"}"`
  );

  // Send the file
  const fileStream = fs.createReadStream(filePath);
  fileStream.pipe(res);
});

// @desc    Search teacher content
// @route   GET /api/teacher-content/search
// @access  Public (but restricted to verified users)
exports.searchTeacherContent = asyncHandler(async (req, res, next) => {
  // Check if user is verified
  if (!req.user || (!req.user.isVerified && req.user.role !== "admin")) {
    return next(
      new ErrorResponse("Access denied. Only verified users can view content.", 403)
    );
  }

  const { query, subject, semester, university } = req.query;

  const searchQuery = {};

  // Only include approved content in search results for regular users
  if (req.user && req.user.role === "admin") {
    // Admin can see all content
  } else if (req.user && req.user.role === "teacher") {
    // Teachers can see their own content and approved content
    searchQuery.$or = [{ teacher: req.user.id }, { status: "approved" }];
  } else {
    // Regular users or guests can only see approved content
    searchQuery.status = "approved";
  }

  // Add text search if query is provided
  if (query) {
    searchQuery.$text = { $search: query };
  }

  // Filter by subject
  if (subject) {
    searchQuery.subject = subject;
  }

  // Filter by semester
  if (semester) {
    searchQuery.semester = semester;
  }

  // Filter by university
  if (university) {
    searchQuery.university = university;
  }

  const results = await TeacherContent.find(searchQuery)
    .populate({
      path: "teacher",
      select: "name",
    })
    .populate({
      path: "university",
      select: "name",
    })
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: results.length,
    data: results,
  });
});

// @desc    Filter teacher content by criteria
// @route   GET /api/teacher-content/filter
// @access  Public (but restricted to verified users)
exports.filterTeacherContent = asyncHandler(async (req, res, next) => {
  // Check if user is verified
  if (!req.user || (!req.user.isVerified && req.user.role !== "admin")) {
    return next(
      new ErrorResponse("Access denied. Only verified users can view content.", 403)
    );
  }

  const { university, semester, technology, subject, debug, teacherOnly } =
    req.query;

  const filterQuery = {};

  // If teacherOnly parameter is provided and user is a teacher, show only their content
  if (teacherOnly === "true" && req.user && req.user.role === "teacher") {
    console.log(
      "TeacherOnly mode: showing only current teacher's content for teacher ID:",
      req.user.id
    );
    filterQuery.teacher = req.user.id;
  }
  // Otherwise use regular filtering logic
  else if (debug === "true") {
    // In debug mode, show all content regardless of status
    console.log("Debug mode: showing all content");
  } else if (req.user && req.user.role === "admin") {
    // Admin can see all content
  } else if (req.user && req.user.role === "teacher") {
    // Teachers can see their own content and approved content
    filterQuery.$or = [{ teacher: req.user.id }, { status: "approved" }];
  } else {
    // Regular users or guests can only see approved content
    filterQuery.status = "approved";
  }

  // Filter by university
  if (university) {
    filterQuery.university = university;
  }

  // Filter by semester
  if (semester) {
    filterQuery.semester = semester;
  }

  // Filter by technology
  if (technology) {
    filterQuery.technology = technology;
  }

  // Filter by subject
  if (subject) {
    filterQuery.subject = subject;
  }

  console.log("Filter query:", filterQuery);

  const results = await TeacherContent.find(filterQuery)
    .populate({
      path: "teacher",
      select: "name",
    })
    .populate({
      path: "university",
      select: "name",
    })
    .sort({ createdAt: -1 });

  console.log("Results count:", results.length);

  res.status(200).json({
    success: true,
    count: results.length,
    data: results,
  });
});

// @desc    Upload new content
// @route   POST /api/teacher-content/upload
// @access  Private/Teacher
exports.uploadContent = asyncHandler(async (req, res, next) => {
  // Add user to req.body
  req.body.teacher = req.user.id;

  // Validate required fields
  const requiredFields = [
    "title",
    "description",
    "subject",
    "semester",
    "fileUrl",
    "fileType",
  ];
  for (const field of requiredFields) {
    if (!req.body[field]) {
      return next(new ErrorResponse(`Please provide ${field}`, 400));
    }
  }

  // Create content
  const content = await TeacherContent.create({
    title: req.body.title,
    description: req.body.description,
    subject: req.body.subject,
    semester: req.body.semester,
    technology: req.body.technology,
    university: req.body.university,
    fileUrl: req.body.fileUrl,
    fileType: req.body.fileType,
    originalFileName: req.body.originalFileName,
    teacher: req.user.id,
    status: "pending",
    viewCount: 0,
    downloadCount: 0,
  });

  res.status(201).json({
    success: true,
    data: content,
  });
});

// @desc    Get filtered content
// @route   GET /api/teacher-content/filter
// @access  Private/Teacher
exports.filterContent = asyncHandler(async (req, res, next) => {
  console.log("Teacher ID:", req.user.id); // Log the teacher ID
  console.log("Using filterContent endpoint - teacher specific");

  const query = { teacher: req.user.id };

  // Add filters if provided
  if (req.query.fileType) {
    query.fileType = req.query.fileType;
    console.log("Filtering by fileType:", req.query.fileType);
  }
  if (req.query.status) {
    query.status = req.query.status;
    console.log("Filtering by status:", req.query.status);
  }
  if (req.query.subject) {
    query.subject = req.query.subject;
    console.log("Filtering by subject:", req.query.subject);
  }

  // Add search if provided
  if (req.query.search) {
    query.$or = [
      { title: { $regex: req.query.search, $options: "i" } },
      { description: { $regex: req.query.search, $options: "i" } },
    ];
    console.log("Searching for:", req.query.search);
  }

  console.log("Final query:", JSON.stringify(query));

  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;

  const content = await TeacherContent.find(query)
    .skip(startIndex)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await TeacherContent.countDocuments(query);

  console.log(`Found ${content.length} items for teacher ${req.user.id}`);

  res.status(200).json({
    success: true,
    count: content.length,
    total,
    data: content,
  });
});

// @desc    Get single content
// @route   GET /api/teacher-content/:id
// @access  Private/Teacher
exports.getContentById = asyncHandler(async (req, res, next) => {
  const content = await TeacherContent.findById(req.params.id);

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  // Make sure user owns the content
  if (content.teacher.toString() !== req.user.id) {
    return next(
      new ErrorResponse("Not authorized to access this content", 401)
    );
  }

  res.status(200).json({
    success: true,
    data: content,
  });
});

// @desc    Update content
// @route   PUT /api/teacher-content/:id
// @access  Private/Teacher
exports.updateContent = asyncHandler(async (req, res, next) => {
  let content = await TeacherContent.findById(req.params.id);

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  // Make sure user owns the content
  if (content.teacher.toString() !== req.user.id) {
    return next(
      new ErrorResponse("Not authorized to update this content", 401)
    );
  }

  content = await TeacherContent.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: content,
  });
});

// @desc    Delete content
// @route   DELETE /api/teacher-content/:id
// @access  Private/Teacher
exports.deleteContent = asyncHandler(async (req, res, next) => {
  const content = await TeacherContent.findById(req.params.id);

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  // Make sure user owns the content
  if (content.teacher.toString() !== req.user.id) {
    return next(
      new ErrorResponse("Not authorized to delete this content", 401)
    );
  }

  await content.remove();

  res.status(200).json({
    success: true,
    data: {},
  });
});

/**
 * @desc    Get content counts
 * @route   GET /api/teacher-content/count
 * @access  Private (Student/Teacher)
 */
exports.getContentCount = asyncHandler(async (req, res) => {
  // Count documents by content type
  const notesCount = await TeacherContent.countDocuments({
    status: "approved",
    fileType: { $nin: [/video/i, /mp4/i, /mov/i] },
  });

  const videosCount = await TeacherContent.countDocuments({
    status: "approved",
    fileType: { $regex: /video|mp4|mov/i },
  });

  res.status(200).json({
    success: true,
    notes: notesCount,
    videos: videosCount,
  });
});

// @desc    Filter teacher content by criteria (public version)
// @route   GET /api/teacher-content/public/filter
// @access  Public
exports.getPublicTeacherContent = asyncHandler(async (req, res, next) => {
  // Only approved content is available to the public
  const filterQuery = { status: "approved" };

  // Get query parameters
  const { university, semester, technology, subject, fileType, featured, limit, sort } = req.query;

  // Filter by university
  if (university) {
    filterQuery.university = university;
  }

  // Filter by semester
  if (semester) {
    filterQuery.semester = semester;
  }

  // Filter by technology (use regex for partial/case-insensitive match)
  if (technology) {
    filterQuery.technology = { $regex: technology, $options: "i" };
  }

  // Filter by subject (use regex for partial/case-insensitive match)
  if (subject) {
    filterQuery.subject = { $regex: subject, $options: "i" };
  }

  // Filter by fileType
  if (fileType) {
    filterQuery.fileType = fileType;
  }

  // Filter featured content
  if (featured === 'true') {
    filterQuery.featured = true;
  }

  // Set up pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 10;
  const startIndex = (page - 1) * limitNum;

  // Set up sort order
  const sortOrder = sort || '-createdAt';

  // Get total count for pagination
  const total = await TeacherContent.countDocuments(filterQuery);

  // Execute query with pagination and sorting
  let query = TeacherContent.find(filterQuery)
    .populate({
      path: "teacher",
      select: "name",
    })
    .populate({
      path: "university",
      select: "name",
    })
    .sort(sortOrder)
    .skip(startIndex)
    .limit(limitNum);

  const results = await query;

  res.status(200).json({
    success: true,
    count: results.length,
    total,
    data: results,
  });
});

// @desc    Get public content by ID
// @route   GET /api/teacher-content/public/:id
// @access  Public
exports.getPublicContentById = asyncHandler(async (req, res, next) => {
  const content = await TeacherContent.findOne({
    _id: req.params.id,
    status: "approved"
  }).populate({
    path: "teacher",
    select: "name",
  }).populate({
    path: "university",
    select: "name",
  });

  if (!content) {
    return next(
      new ErrorResponse(`Content not found with id of ${req.params.id}`, 404)
    );
  }

  // Check if this is video content and user has access
  if (content.fileType && content.fileType.toLowerCase().includes('video')) {
    // Get user from database
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    // Check if user can access videos
    if (!user.canAccessVideos()) {
      return res.status(403).json({
        success: false,
        error: "Video access restricted",
        message: "Your trial has expired. Please pay 500 PKR for the monthly plan to access all videos.",
        requiresPayment: true,
        trialExpired: user.subscription.plan === "trial" && !user.isInTrialPeriod(),
        redirectTo: "/student/payment"
      });
    }
  }

  // Increment view count
  content.viewCount += 1;
  await content.save();

  res.status(200).json({
    success: true,
    data: content,
  });
});

// @desc    Get public content counts
// @route   GET /api/teacher-content/public/count
// @access  Public
exports.getPublicContentCount = asyncHandler(async (req, res) => {
  // Count documents by content type (only approved)
  const notesCount = await TeacherContent.countDocuments({
    status: "approved",
    fileType: { $nin: [/video/i, /mp4/i, /mov/i] },
  });

  const videosCount = await TeacherContent.countDocuments({
    status: "approved",
    fileType: { $regex: /video|mp4|mov/i },
  });

  res.status(200).json({
    success: true,
    notes: notesCount,
    videos: videosCount,
  });
});


// @desc    Get a single public note by ID
// @route   GET /api/teacher-content/public/:id
// @access  Public
exports.getNoteById = asyncHandler(async (req, res) => {
  const note = await TeacherContent.findById(req.params.id);

  if (!note) {
    res.status(404);
    throw new Error("Note not found");
  }

  res.status(200).json({
    success: true,
    data: note,
  });
});
// Make sure all the exported functions are also included in the module.exports
module.exports = {
  uploadTeacherContent: exports.uploadTeacherContent,
  getTeacherOwnContent: exports.getTeacherOwnContent,
  getTeacherContent: exports.getTeacherContent,
  updateTeacherContent: exports.updateTeacherContent,
  deleteTeacherContent: exports.deleteTeacherContent,
  getAllTeacherContent: exports.getAllTeacherContent,
  updateContentStatus: exports.updateContentStatus,
  downloadContent: exports.downloadContent,
  searchTeacherContent: exports.searchTeacherContent,
  filterTeacherContent: exports.filterTeacherContent,
  uploadContent: exports.uploadContent,
  getContentById: exports.getContentById,
  updateContent: exports.updateContent,
  deleteContent: exports.deleteContent,
  filterContent: exports.filterContent,
  getContentCount: exports.getContentCount,
  getPublicTeacherContent: exports.getPublicTeacherContent,
  getPublicContentById: exports.getPublicContentById,
  getPublicContentCount: exports.getPublicContentCount,
  previewTeacherContent: exports.previewTeacherContent, 
  getNoteById: exports.getNoteById,
};
