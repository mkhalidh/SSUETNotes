const mongoose = require('mongoose');

const FeaturedNoteSchema = new mongoose.Schema({
  noteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TeacherContent',
    required: true,
    index: true,
  },
  semester: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    required: true,
  },
  university: {
    type: String,
    required: true,
  },
  teacherName: {
    type: String,
    required: true,
  },
  featureStartDate: {
    type: Date, // Should include date and time (hour, minute, second, AM/PM)
    required: true,
  },
  featureEndDate: {
    type: Date, // Should include date and time (hour, minute, second, AM/PM)
    required: true,
  },
  customTitle: {
    type: String,
    default: '',
  },
  customDescription: {
    type: String,
    default: '',
  },
  priority: {
    type: Number,
    default: 1,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('FeaturedNote', FeaturedNoteSchema); 