const mongoose = require("mongoose");

const NoteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Please add a title"],
    trim: true,
    maxlength: [100, "Title cannot exceed 100 characters"],
  },
  description: {
    type: String,
    required: [true, "Please add a description"],
    maxlength: [500, "Description cannot exceed 500 characters"],
  },
  content: {
    type: String,
    required: [true, "Content is required"],
  },
  fileUrl: {
    type: String,
    required: [true, "File URL is required"],
  },
  university: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "University",
    required: [true, "Please specify the university"],
  },
  field: {
    type: String,
    required: [true, "Please specify the field of study"],
  },
  semester: {
    type: String,
    required: [true, "Please specify the semester"],
  },
  subject: {
    type: String,
    required: [true, "Please specify the subject"],
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  rating: {
    type: Number,
    min: [1, "Rating must be at least 1"],
    max: [5, "Rating cannot exceed 5"],
  },
  reviews: [
    {
      text: String,
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  viewCount: {
    type: Number,
    default: 0,
  },
  downloadCount: {
    type: Number,
    default: 0,
  },
  isPremium: {
    type: Boolean,
    default: false,
  },
  tags: [String],
  savedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  // New fields for versioning and publishing
  isPublished: {
    type: Boolean,
    default: false,
  },
  publishedAt: {
    type: Date,
  },
  expiredAt: {
    type: Date,
  },
  lastPublishedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  lastUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  currentVersion: {
    type: Number,
    default: 1,
  },
});

// Add index for search
NoteSchema.index({
  title: "text",
  description: "text",
  field: "text",
  subject: "text",
  tags: "text",
});

// Update the updatedAt field before saving
NoteSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for versions
NoteSchema.virtual("versions", {
  ref: "ContentVersion",
  localField: "_id",
  foreignField: "contentId",
  justOne: false,
  options: {
    match: { contentType: "note" },
    sort: { versionNumber: -1 },
  },
});

// Virtual for schedules
NoteSchema.virtual("schedules", {
  ref: "ContentSchedule",
  localField: "_id",
  foreignField: "contentId",
  justOne: false,
  options: {
    match: { contentType: "note" },
    sort: { publishDate: 1 },
  },
});

// Virtual for analytics
NoteSchema.virtual("analytics", {
  ref: "ContentAnalytic",
  localField: "_id",
  foreignField: "contentId",
  justOne: true,
  options: {
    match: { contentType: "note" },
  },
});

// Only compile model if it hasn't been compiled before
module.exports = mongoose.models.Note || mongoose.model("Note", NoteSchema);
