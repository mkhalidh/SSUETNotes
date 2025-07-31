const mongoose = require("mongoose");

const UserActivitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    activityType: {
      type: String,
      required: true,
      enum: [
        // Authentication activities
        "login",
        "logout",
        "password_reset",
        "profile_update",

        // Content interaction
        "note_viewed",
        "note_downloaded",
        "video_watched",
        "content_rated",
        "content_bookmarked",
        "search_performed",

        // Subscription activities
        "subscription_created",
        "subscription_renewed",
        "subscription_cancelled",
        "payment_made",
        "promo_code_used",

        // Community activities
        "comment_added",
        "comment_liked",
        "forum_post_created",
        "forum_post_replied",

        // Admin activities
        "user_created",
        "user_updated",
        "user_deleted",
        "content_uploaded",
        "content_updated",
        "content_deleted",
        "bulk_user_action",

        // Notification activities
        "notification_sent",
        "notification_received",

        // Other
        "contact_form_submitted",
        "page_visited",
        "feature_used",
        "error_encountered",
      ],
    },
    description: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    ipAddress: {
      type: String,
    },
    userAgent: {
      type: String,
    },
    details: {
      type: Object,
      default: {},
    },
    metadata: {
      platform: {
        type: String,
        enum: ["web", "mobile", "tablet", "api"],
        default: "web",
      },
      location: {
        type: String,
      },
      referrer: {
        type: String,
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for faster queries
UserActivitySchema.index({ user: 1, timestamp: -1 });
UserActivitySchema.index({ activityType: 1 });
UserActivitySchema.index({ timestamp: -1 });

// Virtual for activity age in seconds
UserActivitySchema.virtual("ageInSeconds").get(function () {
  return Math.floor((Date.now() - this.timestamp) / 1000);
});

// Static method to log activity
UserActivitySchema.statics.logActivity = async function (activityData) {
  try {
    return await this.create(activityData);
  } catch (err) {
    console.error("Error logging user activity:", err);
    // Don't throw, just return null to avoid crashing the main application flow
    return null;
  }
};

// Static method to get user activity summary
UserActivitySchema.statics.getUserSummary = async function (userId, days = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  try {
    // Total activity count
    const total = await this.countDocuments({
      user: userId,
      timestamp: { $gte: cutoffDate },
    });

    // Activity by type
    const byType = await this.aggregate([
      {
        $match: {
          user: mongoose.Types.ObjectId(userId),
          timestamp: { $gte: cutoffDate },
        },
      },
      {
        $group: {
          _id: "$activityType",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Daily activity
    const dailyActivity = await this.aggregate([
      {
        $match: {
          user: mongoose.Types.ObjectId(userId),
          timestamp: { $gte: cutoffDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$timestamp" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return {
      userId,
      period: `${days} days`,
      total,
      byType,
      dailyActivity,
    };
  } catch (err) {
    console.error("Error getting user activity summary:", err);
    throw err;
  }
};

// Method to anonymize activity (for GDPR compliance)
UserActivitySchema.methods.anonymize = async function () {
  this.ipAddress = null;
  this.userAgent = null;
  this.metadata.location = null;

  // Keep the activity record but remove identifying information
  if (this.details && this.details.personalData) {
    delete this.details.personalData;
  }

  return this.save();
};

module.exports = mongoose.model("UserActivity", UserActivitySchema);
