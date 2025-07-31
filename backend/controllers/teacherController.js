const User = require("../models/User");
const Content = require("../models/Content");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");
const multer = require("multer");
const path = require("path");

// @desc    Get teacher profile
// @route   GET /api/teacher/profile
// @access  Private (Teacher only)
exports.getTeacherProfile = asyncHandler(async (req, res, next) => {
  const teacher = await User.findById(req.user.id).select("-password");
  if (!teacher) {
    return next(new ErrorResponse("Teacher not found", 404));
  }
  res.status(200).json({
    success: true,
    data: teacher,
  });
});

// @desc    Update teacher profile
// @route   PUT /api/teacher/profile
// @access  Private (Teacher only)
exports.updateTeacherProfile = asyncHandler(async (req, res, next) => {
  const { subjects, expertise, bio } = req.body;
  const teacher = await User.findById(req.user.id);

  if (!teacher) {
    return next(new ErrorResponse("Teacher not found", 404));
  }

  // Update fields
  if (subjects) teacher.subjects = subjects;
  if (expertise) teacher.expertise = expertise;
  if (bio) teacher.bio = bio;

  await teacher.save();

  res.status(200).json({
    success: true,
    data: teacher,
  });
});

// @desc    Upload content
// @route   POST /api/teacher/content
// @access  Private (Teacher only)
exports.uploadContent = asyncHandler(async (req, res, next) => {
  req.body.teacher = req.user.id;

  const content = await Content.create(req.body);

  // Add content to teacher's uploaded content
  const teacher = await User.findById(req.user.id);
  teacher.uploadedContent.push(content._id);
  teacher.pendingContent.push(content._id);
  await teacher.save();

  res.status(201).json({
    success: true,
    data: content,
  });
});

// @desc    Get teacher's content
// @route   GET /api/teacher/content
// @access  Private (Teacher only)
exports.getTeacherContent = asyncHandler(async (req, res, next) => {
  const content = await Content.find({ teacher: req.user.id });

  res.status(200).json({
    success: true,
    count: content.length,
    data: content,
  });
});

// @desc    Update content
// @route   PUT /api/teacher/content/:id
// @access  Private (Teacher only)
exports.updateContent = asyncHandler(async (req, res, next) => {
  let content = await Content.findById(req.params.id);

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  // Make sure teacher owns the content
  if (content.teacher.toString() !== req.user.id) {
    return next(
      new ErrorResponse("Not authorized to update this content", 401)
    );
  }

  content = await Content.findByIdAndUpdate(req.params.id, req.body, {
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
// @access  Private (Teacher only)
exports.deleteContent = asyncHandler(async (req, res, next) => {
  const content = await Content.findById(req.params.id);

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  // Make sure teacher owns the content
  if (content.teacher.toString() !== req.user.id) {
    return next(
      new ErrorResponse("Not authorized to delete this content", 401)
    );
  }

  await content.remove();

  // Remove content from teacher's arrays
  const teacher = await User.findById(req.user.id);
  teacher.uploadedContent = teacher.uploadedContent.filter(
    (id) => id.toString() !== req.params.id
  );
  teacher.pendingContent = teacher.pendingContent.filter(
    (id) => id.toString() !== req.params.id
  );
  teacher.approvedContent = teacher.approvedContent.filter(
    (id) => id.toString() !== req.params.id
  );
  teacher.rejectedContent = teacher.rejectedContent.filter(
    (id) => id.toString() !== req.params.id
  );
  await teacher.save();

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Get content statistics
// @route   GET /api/teacher/content/stats
// @access  Private (Teacher only)
exports.getContentStats = asyncHandler(async (req, res, next) => {
  const teacher = await User.findById(req.user.id);

  const stats = {
    totalContent: teacher.uploadedContent.length,
    pendingContent: teacher.pendingContent.length,
    approvedContent: teacher.approvedContent.length,
    rejectedContent: teacher.rejectedContent.length,
  };

  res.status(200).json({
    success: true,
    data: stats,
  });
});
