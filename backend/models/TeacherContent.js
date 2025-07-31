const mongoose = require("mongoose");

const TeacherContentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please add a title"],
      trim: true,
      maxlength: [100, "Title cannot be more than 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Please add a description"],
    },
    subject: {
      type: String,
      required: [true, "Please add a subject"],
    },
    semester: {
      type: String,
      required: [true, "Please add a semester"],
    },
    technology: {
      type: String,
    },
    university: {
      type: mongoose.Schema.ObjectId,
      ref: "University",
      required: [true, "Please add a university"],
    },
    fileUrl: {
      type: String,
      required: [true, "Please add a file URL"],
    },
    fileType: {
      type: String,
      required: [true, "Please specify the file type"],
      enum: ["video", "note", "pdf", "document"],
    },
    originalFileName: {
      type: String,
    },
    teacher: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "Please add a teacher"],
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    approvedAt: {
      type: Date,
    },
    rejectedReason: {
      type: String,
    },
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
    isPublished: {
      type: Boolean,
      default: false,
    },
    tags: [String],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Add index for faster queries
TeacherContentSchema.index({ teacher: 1, createdAt: -1 });
TeacherContentSchema.index({ subject: 1, fileType: 1 });
TeacherContentSchema.index({ title: "text", description: "text" });

// Populate references when querying
TeacherContentSchema.pre(/^find/, function (next) {
  this.populate({
    path: "teacher",
    select: "name email",
  }).populate({
    path: "university",
    select: "name",
  });
  next();
});

// Update the updatedAt field before saving
TeacherContentSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("TeacherContent", TeacherContentSchema);
