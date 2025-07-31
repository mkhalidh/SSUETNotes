const mongoose = require("mongoose");

const ContentSchema = new mongoose.Schema(
  {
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
    category: {
      type: String,
      required: [true, "Please specify the category"],
      trim: true,
    },
    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "University",
      required: [true, "Please specify the university"],
    },
    semester: {
      type: String,
      required: [true, "Please specify the semester"],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, "Please specify the subject"],
      trim: true,
    },
    technology: {
      type: String,
      trim: true,
    },
    fileUrl: {
      type: String,
    },
    fileType: {
      type: String,
      enum: ["pdf", "doc", "docx", "video", "other"],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author is required"],
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    views: {
      type: Number,
      default: 0,
    },
    downloads: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    rejectionReason: {
      type: String,
    },
    tags: [String],
    isPremium: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Add index for search
ContentSchema.index({
  title: "text",
  description: "text",
  category: "text",
  subject: "text",
  technology: "text",
  tags: "text",
});

// Update the updatedAt field before saving
ContentSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for reviews
ContentSchema.virtual("reviews", {
  ref: "Review",
  localField: "_id",
  foreignField: "content",
  justOne: false,
});

module.exports = mongoose.model("Content", ContentSchema);
