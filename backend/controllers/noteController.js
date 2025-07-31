const Note = require("../models/Note");
const University = require("../models/University");

// @desc    Get all notes
// @route   GET /api/notes
// @access  Public (but will restrict to verified users)
exports.getNotes = async (req, res) => {
  try {
    // First check if user is verified
    if (!req.user || (!req.user.isVerified && req.user.role !== "admin")) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only verified users can view notes.",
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
    const notes = await Note.find(query)
      .populate("university", "name")
      .populate("author", "name")
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);

    // Get total count
    const total = await Note.countDocuments(query);

    res.status(200).json({
      success: true,
      count: notes.length,
      total,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
      },
      data: notes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching notes",
      error: error.message,
    });
  }
};

// @desc    Get single note
// @route   GET /api/notes/:id
// @access  Public/Private (depends on premium status and verification)
exports.getNote = async (req, res) => {
  try {
    // First check if user is verified
    if (!req.user || (!req.user.isVerified && req.user.role !== "admin")) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only verified users can view notes.",
      });
    }
    
    const note = await Note.findById(req.params.id)
      .populate("university", "name location")
      .populate("author", "name")
      .populate("reviews.user", "name");

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    // Increment view count
    note.viewCount += 1;
    await note.save();

    // Check if premium note and user has access
    if (note.isPremium && (!req.user || req.user.subscription === "free")) {
      return res.status(200).json({
        success: true,
        isPremium: true,
        data: {
          _id: note._id,
          title: note.title,
          description: note.description,
          university: note.university,
          field: note.field,
          semester: note.semester,
          subject: note.subject,
          author: note.author,
          rating: note.rating,
          viewCount: note.viewCount,
          isPremium: note.isPremium,
          createdAt: note.createdAt,
        },
      });
    }

    res.status(200).json({
      success: true,
      data: note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching note",
      error: error.message,
    });
  }
};

// @desc    Create new note
// @route   POST /api/notes
// @access  Private
exports.createNote = async (req, res) => {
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

    const note = await Note.create(req.body);

    res.status(201).json({
      success: true,
      data: note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating note",
      error: error.message,
    });
  }
};

// @desc    Update note
// @route   PUT /api/notes/:id
// @access  Private
exports.updateNote = async (req, res) => {
  try {
    let note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    // Check if user is note owner or admin
    if (note.author.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this note",
      });
    }

    note = await Note.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating note",
      error: error.message,
    });
  }
};

// @desc    Delete note
// @route   DELETE /api/notes/:id
// @access  Private
exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    // Check if user is note owner or admin
    if (note.author.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this note",
      });
    }

    await note.remove();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting note",
      error: error.message,
    });
  }
};




// @desc    Add review to note
// @route   POST /api/notes/:id/reviews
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

    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    // Check if user already reviewed
    const alreadyReviewed = note.reviews.find(
      (review) => review.user.toString() === req.user.id
    );

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this note",
      });
    }

    // Add review
    const review = {
      text,
      rating: Number(rating),
      user: req.user.id,
    };

    note.reviews.push(review);

    // Calculate average rating
    note.rating =
      note.reviews.reduce((acc, item) => item.rating + acc, 0) /
      note.reviews.length;

    await note.save();

    res.status(201).json({
      success: true,
      data: note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error adding review",
      error: error.message,
    });
  }
};

// @desc    Toggle save note for user
// @route   PUT /api/notes/:id/save
// @access  Private
exports.toggleSaveNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    // Check if user has already saved this note
    const index = note.savedBy.indexOf(req.user.id);

    if (index === -1) {
      // Add user ID to savedBy array
      note.savedBy.push(req.user.id);
    } else {
      // Remove user ID from savedBy array
      note.savedBy.splice(index, 1);
    }

    await note.save();

    res.status(200).json({
      success: true,
      saved: index === -1, // Returns true if note was saved, false if unsaved
      data: note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error toggling save status",
      error: error.message,
    });
  }
};

// @desc    Download note
// @route   GET /api/notes/:id/download
// @access  Private
exports.downloadNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    // Subscription check commented out: all students can download notes
    /*
    if (note.isPremium && (!req.user || req.user.subscription === "free")) {
      return res.status(403).json({
        success: false,
        message: "Premium subscription required to download this note",
      });
    }
    */

    // Increment download count
    note.downloadCount += 1;
    await note.save();

    // In a real implementation, you might generate a signed URL or
    // set appropriate headers for the file download

    // For now, we'll just return the file URL
    res.status(200).json({
      success: true,
      downloadUrl: note.fileUrl,
      data: note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error downloading note",
      error: error.message,
    });
  }
};
