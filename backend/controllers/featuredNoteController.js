const FeaturedNote = require('../models/FeaturedNote');
const Note = require('../models/Note');
const moment = require('moment-timezone');

// Add a featured note
exports.addFeaturedNote = async (req, res) => {
  try {
    const featuredNote = await FeaturedNote.create({
      ...req.body,
      createdBy: req.user._id,
    });
    res.status(201).json({ success: true, data: featuredNote });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update a featured note
exports.updateFeaturedNote = async (req, res) => {
  try {
    const featuredNote = await FeaturedNote.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!featuredNote) {
      return res.status(404).json({ success: false, error: 'Featured note not found' });
    }
    res.json({ success: true, data: featuredNote });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete a featured note
exports.deleteFeaturedNote = async (req, res) => {
  try {
    const featuredNote = await FeaturedNote.findByIdAndDelete(req.params.id);
    if (!featuredNote) {
      return res.status(404).json({ success: false, error: 'Featured note not found' });
    }
    res.json({ success: true, message: 'Featured note deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get all featured notes (admin)
exports.getAllFeaturedNotes = async (req, res) => {
  try {
    const featuredNotes = await FeaturedNote.find().populate('noteId').sort({ priority: 1, featureStartDate: -1 });
    res.json({ success: true, data: featuredNotes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get active featured notes (for dashboard)
exports.getActiveFeaturedNotes = async (req, res) => {
  try {
    const now = moment().tz('Asia/Karachi').toDate();
    const featuredNotes = await FeaturedNote.find({
      featureStartDate: { $lte: now },
      featureEndDate: { $gte: now },
    })
      .populate('noteId')
      .sort({ priority: 1, featureStartDate: -1 });

    // Debug logging
    console.log('DEBUG: Found featuredNotes:', featuredNotes.length);
    featuredNotes.forEach(fn => {
      if (!fn.noteId) {
        console.warn('DEBUG: FeaturedNote with _id', fn._id, 'has null noteId after population');
      } else {
        console.log('DEBUG: FeaturedNote', fn._id, 'populated noteId:', fn.noteId._id);
      }
    });

    // Format for frontend: use customTitle/Description if present, else note's
    const formatted = featuredNotes
      .filter(fn => fn.noteId) // Only include notes with a valid populated noteId
      .map(fn => ({
        id: fn._id,
        noteId: fn.noteId._id,
        title: fn.customTitle || fn.noteId.title,
        description: fn.customDescription || fn.noteId.description,
        semester: fn.semester,
        subject: fn.subject,
        university: fn.university,
        teacherName: fn.teacherName,
        featureStartDate: fn.featureStartDate,
        featureEndDate: fn.featureEndDate,
        priority: fn.priority,
        fileUrl: fn.noteId.fileUrl,
        createdAt: fn.createdAt,
      }));
    res.json({ success: true, data: formatted });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
// NOTE: featureStartDate and featureEndDate should include time (hour, minute, second, AM/PM)
// The controller expects full Date objects with time for accurate filtering 