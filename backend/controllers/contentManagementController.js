const asyncHandler = require("../middleware/async");
const ErrorResponse = require("../utils/errorResponse");
const path = require("path");
const fs = require("fs");
const Note = require("../models/Note");
const Video = require("../models/Video");

// @desc    Upload content
// @route   POST /api/content-management/upload
// @access  Private (Teacher only)
exports.uploadContent = asyncHandler(async (req, res, next) => {
  const { type, ...contentData } = req.body;

  let content;
  if (type === "video") {
    content = await Video.create(contentData);
  } else {
    content = await Note.create(contentData);
  }

  res.status(201).json({
    success: true,
    data: content,
  });
});

// @desc    Get all content
// @route   GET /api/content-management/content
// @access  Private
exports.getContent = asyncHandler(async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = "-createdAt",
      type,
      status,
    } = req.query;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};
    if (type) filter.type = type;
    if (status) filter.status = status;

    // Get notes and videos
    const [notes, videos] = await Promise.all([
      Note.find(filter)
        .populate("author", "name email")
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Video.find(filter)
        .populate("author", "name email")
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
    ]);

    // Combine and sort content
    const content = [...notes, ...videos]
      .sort((a, b) => {
        if (sort === "-createdAt") {
          return new Date(b.createdAt) - new Date(a.createdAt);
        }
        return new Date(a.createdAt) - new Date(b.createdAt);
      })
      .slice(0, limit);

    // Get total counts
    const [totalNotes, totalVideos] = await Promise.all([
      Note.countDocuments(filter),
      Video.countDocuments(filter),
    ]);

    const totalContent = totalNotes + totalVideos;
    const totalPages = Math.ceil(totalContent / limit);

    res.status(200).json({
      success: true,
      count: content.length,
      totalContent,
      totalPages,
      currentPage: parseInt(page),
      content: content.map((item) => ({
        id: item._id,
        title: item.title,
        type: item.videoUrl ? "video" : "note",
        status: item.status || "pending",
        author: item.author,
        createdAt: item.createdAt,
        isPremium: item.isPremium,
        viewCount: item.viewCount,
        downloadCount: item.downloadCount,
        rating: item.rating,
      })),
    });
  } catch (error) {
    next(new ErrorResponse("Error fetching content", 500));
  }
});

// @desc    Get content by ID
// @route   GET /api/content-management/content/:id
// @access  Private
exports.getContentById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { type } = req.query;

  let content;
  if (type === "video") {
    content = await Video.findById(id).populate("author", "name email");
  } else {
    content = await Note.findById(id).populate("author", "name email");
  }

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  res.status(200).json({
    success: true,
    data: content,
  });
});

// @desc    Update content
// @route   PUT /api/content-management/content/:id
// @access  Private (Teacher/Admin)
exports.updateContent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { type } = req.query;
  const updates = req.body;

  let content;
  if (type === "video") {
    content = await Video.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate("author", "name email");
  } else {
    content = await Note.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate("author", "name email");
  }

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  res.status(200).json({
    success: true,
    data: content,
  });
});

// @desc    Delete content
// @route   DELETE /api/content-management/content/:id
// @access  Private (Teacher/Admin)
exports.deleteContent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { type } = req.query;

  let content;
  if (type === "video") {
    content = await Video.findByIdAndDelete(id);
  } else {
    content = await Note.findByIdAndDelete(id);
  }

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  res.status(200).json({
    success: true,
    message: "Content deleted successfully",
  });
});

// @desc    Approve content
// @route   PUT /api/content-management/content/:id/approve
// @access  Private (Admin)
exports.approveContent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { type } = req.query;
  const { userId } = req.body;

  const update = {
    status: "approved",
    lastPublishedBy: userId,
    publishedAt: new Date(),
    isPublished: true,
  };

  let content;
  if (type === "video") {
    content = await Video.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).populate("author", "name email");
  } else {
    content = await Note.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).populate("author", "name email");
  }

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  res.status(200).json({
    success: true,
    data: content,
  });
});

// @desc    Reject content
// @route   PUT /api/content-management/content/:id/reject
// @access  Private (Admin)
exports.rejectContent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { type } = req.query;
  const { userId, reason } = req.body;

  const update = {
    status: "rejected",
    lastUpdatedBy: userId,
    rejectionReason: reason,
  };

  let content;
  if (type === "video") {
    content = await Video.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).populate("author", "name email");
  } else {
    content = await Note.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).populate("author", "name email");
  }

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  res.status(200).json({
    success: true,
    data: content,
  });
});

// @desc    Record content view
// @route   POST /api/content-management/content/:id/view
// @access  Private
exports.recordContentView = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { type } = req.query;

  let content;
  if (type === "video") {
    content = await Video.findByIdAndUpdate(
      id,
      { $inc: { viewCount: 1 } },
      { new: true }
    );
  } else {
    content = await Note.findByIdAndUpdate(
      id,
      { $inc: { viewCount: 1 } },
      { new: true }
    );
  }

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  res.status(200).json({
    success: true,
    data: { viewCount: content.viewCount },
  });
});

// @desc    Record content download
// @route   POST /api/content-management/content/:id/download
// @access  Private
exports.recordContentDownload = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { type } = req.query;

  let content;
  if (type === "video") {
    content = await Video.findByIdAndUpdate(
      id,
      { $inc: { downloadCount: 1 } },
      { new: true }
    );
  } else {
    content = await Note.findByIdAndUpdate(
      id,
      { $inc: { downloadCount: 1 } },
      { new: true }
    );
  }

  if (!content) {
    return next(new ErrorResponse("Content not found", 404));
  }

  res.status(200).json({
    success: true,
    data: { downloadCount: content.downloadCount },
  });
});

// Content scheduling functions
exports.getContentSchedules = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: [],
  });
});

exports.scheduleContent = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: "schedule-1",
      ...req.body,
    },
  });
});

exports.getContentSchedule = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: req.params.id,
      contentId: "content-1",
      publishDate: new Date(),
    },
  });
});

exports.updateContentSchedule = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: req.params.id,
      ...req.body,
    },
  });
});

exports.deleteContentSchedule = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {},
  });
});

exports.publishScheduledContent = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: req.params.id,
      published: true,
    },
  });
});

exports.cancelScheduledContent = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: req.params.id,
      cancelled: true,
    },
  });
});

// Content versioning functions
exports.getContentVersions = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: [],
  });
});

exports.createContentVersion = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: "version-1",
      contentId: req.params.contentId,
      contentType: req.params.contentType,
      versionNumber: 1,
    },
  });
});

exports.getContentVersion = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: req.params.id,
      contentId: "content-1",
      versionNumber: 1,
    },
  });
});

exports.restoreContentVersion = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: req.params.id,
      restored: true,
    },
  });
});

// Content analytics function
exports.getContentAnalytics = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      contentId: req.params.contentId,
      contentType: req.params.contentType,
      views: 100,
      downloads: 50,
    },
  });
});

exports.recordContentRating = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      contentId: req.params.contentId,
      contentType: req.params.contentType,
      rating: req.body.rating,
    },
  });
});

exports.recordContentBookmark = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      contentId: req.params.contentId,
      contentType: req.params.contentType,
      bookmarked: true,
    },
  });
});

// Content recommendation functions
exports.getContentRecommendations = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: [],
  });
});

exports.createContentRecommendation = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: "recommendation-1",
      ...req.body,
    },
  });
});

exports.getContentRecommendation = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: req.params.id,
      name: "Sample recommendation",
    },
  });
});

exports.updateContentRecommendation = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: req.params.id,
      ...req.body,
    },
  });
});

exports.deleteContentRecommendation = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {},
  });
});

exports.getActiveRecommendations = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: [],
  });
});

exports.getPersonalizedRecommendations = asyncHandler(
  async (req, res, next) => {
    res.status(200).json({
      success: true,
      data: [],
    });
  }
);

exports.recordRecommendationImpression = asyncHandler(
  async (req, res, next) => {
    res.status(200).json({
      success: true,
      data: {
        id: req.params.id,
        impressions: 1,
      },
    });
  }
);

exports.recordRecommendationClick = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {
      id: req.params.id,
      clicks: 1,
    },
  });
});
