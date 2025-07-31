const mongoose = require("mongoose");

const ContentVersionSchema = new mongoose.Schema({
  contentType: {
    type: String,
    enum: ["note", "video"],
    required: true,
  },
  contentId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: "contentType",
  },
  versionNumber: {
    type: Number,
    required: true,
  },
  changes: {
    type: String,
    required: true,
  },
  data: {
    type: Object,
    required: true,
  },
  fileUrl: {
    type: String,
  },
  isActive: {
    type: Boolean,
    default: false,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  restoredAt: {
    type: Date,
  },
  restoredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  restorationNote: {
    type: String,
  },
});

// Compound index to ensure version number uniqueness per content
ContentVersionSchema.index(
  { contentType: 1, contentId: 1, versionNumber: 1 },
  { unique: true }
);

// Static method to create a new version
ContentVersionSchema.statics.createNewVersion = async function (
  contentType,
  contentId,
  data,
  changes,
  fileUrl,
  createdBy
) {
  // Find the latest version number
  const latestVersion = await this.findOne(
    { contentType, contentId },
    { versionNumber: 1 },
    { sort: { versionNumber: -1 } }
  );

  const newVersionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;

  // Create a new version record
  return this.create({
    contentType,
    contentId,
    versionNumber: newVersionNumber,
    changes,
    data,
    fileUrl,
    createdBy,
    isActive: true,
  });
};

// Method to restore this version
ContentVersionSchema.methods.restore = async function (userId, note) {
  try {
    // Deactivate all other versions
    await this.constructor.updateMany(
      {
        contentType: this.contentType,
        contentId: this.contentId,
        _id: { $ne: this._id },
      },
      { isActive: false }
    );

    // Mark this version as active
    this.isActive = true;
    this.restoredAt = new Date();
    this.restoredBy = userId;
    this.restorationNote = note || `Restored to version ${this.versionNumber}`;

    // Save changes
    await this.save();

    return true;
  } catch (err) {
    console.error("Error restoring version:", err);
    return false;
  }
};

module.exports = mongoose.model("ContentVersion", ContentVersionSchema);
