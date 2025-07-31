const Video = require("../models/Video");
const University = require("../models/University");

// @desc    Get all videos
// @route   GET /api/videos
// @access  Public (but will restrict to verified users)
exports.getVideos = async (req, res) => {
  try {
    // First check if user is verified
    if (!req.user || (!req.user.isVerified && req.user.role !== "admin")) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only verified users can view videos.",
      });
    }
    
    const { university, field, semester, subject, search, isPremium } =
      req.query;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // Build query
    const query = {};

    // Add filters if provided
    if (university) query.university = university;
    if (field) query.field = field;
    if (semester) query.semester = semester;
    if (subject) query.subject = subject;
    if (isPremium !== undefined) query.isPremium = isPremium === "true";

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Execute query with pagination
    const videos = await Video.find(query)
      .populate("university", "name")
      .populate("author", "name")
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);

    // Get total count
    const total = await Video.countDocuments(query);

    res.status(200).json({
      success: true,
      count: videos.length,
      total,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
      },
      data: videos,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching videos",
      error: error.message,
    });
  }
};

// @desc    Get single video
// @route   GET /api/videos/:id
// @access  Public/Private (depends on premium status and verification)
exports.getVideo = async (req, res) => {
  try {
    // First check if user is verified
    if (!req.user || (!req.user.isVerified && req.user.role !== "admin")) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only verified users can view videos.",
      });
    }
    
    const video = await Video.findById(req.params.id)
      .populate("university", "name location")
      .populate("author", "name")
      .populate("reviews.user", "name");

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    // Increment view count
    video.viewCount += 1;
    await video.save();

    // Check if premium video and user has access
    if (video.isPremium && (!req.user || req.user.subscription === "free")) {
      return res.status(200).json({
        success: true,
        isPremium: true,
        data: {
          _id: video._id,
          title: video.title,
          description: video.description,
          thumbnailUrl: video.thumbnailUrl,
          university: video.university,
          field: video.field,
          semester: video.semester,
          subject: video.subject,
          author: video.author,
          instructor: video.instructor,
          rating: video.rating,
          viewCount: video.viewCount,
          isPremium: video.isPremium,
          createdAt: video.createdAt,
        },
      });
    }

    res.status(200).json({
      success: true,
      data: video,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching video",
      error: error.message,
    });
  }
};

// @desc    Create new video
// @route   POST /api/videos
// @access  Private
exports.createVideo = async (req, res) => {
  try {
    // Add author to request body
    req.body.author = req.user.id;

    // Check if university exists
    const university = await University.findById(req.body.university);
    if (!university) {
      return res.status(404).json({
        success: false,
        message: "University not found",
      });
    }

    const video = await Video.create(req.body);

    res.status(201).json({
      success: true,
      data: video,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating video",
      error: error.message,
    });
  }
};

// @desc    Update video
// @route   PUT /api/videos/:id
// @access  Private
exports.updateVideo = async (req, res) => {
  try {
    let video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    // Check if user is video owner or admin
    if (video.author.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this video",
      });
    }

    video = await Video.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: video,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating video",
      error: error.message,
    });
  }
};

// @desc    Delete video
// @route   DELETE /api/videos/:id
// @access  Private
exports.deleteVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    // Check if user is video owner or admin
    if (video.author.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this video",
      });
    }

    await video.remove();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting video",
      error: error.message,
    });
  }
};

// @desc    Add review to video
// @route   POST /api/videos/:id/reviews
// @access  Private
exports.addReview = async (req, res) => {
  try {
    const { rating, text } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rating between 1 and 5",
      });
    }

    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    // Check if user already reviewed
    const alreadyReviewed = video.reviews.find(
      (review) => review.user.toString() === req.user.id
    );

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this video",
      });
    }

    // Add review
    const review = {
      text,
      rating: Number(rating),
      user: req.user.id,
    };

    video.reviews.push(review);

    // Calculate average rating
    video.rating =
      video.reviews.reduce((acc, item) => item.rating + acc, 0) /
      video.reviews.length;

    await video.save();

    res.status(201).json({
      success: true,
      data: video,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error adding review",
      error: error.message,
    });
  }
};

// @desc    Save/Unsave a video
// @route   PUT /api/videos/:id/save
// @access  Private
exports.toggleSaveVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    // Check if user already saved this video
    const isSaved = video.savedBy.includes(req.user.id);

    if (isSaved) {
      // Remove user from savedBy array
      video.savedBy = video.savedBy.filter(
        (userId) => userId.toString() !== req.user.id
      );
    } else {
      // Add user to savedBy array
      video.savedBy.push(req.user.id);
    }

    await video.save();

    res.status(200).json({
      success: true,
      saved: !isSaved,
      data: video,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error saving/unsaving video",
      error: error.message,
    });
  }
};
