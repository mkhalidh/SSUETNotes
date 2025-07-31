const mongoose = require("mongoose");

const ContentScheduleSchema = new mongoose.Schema(
  {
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
    publishDate: {
      type: Date,
      required: true,
      index: true,
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    visibilityType: {
      type: String,
      enum: ["public", "premium", "university", "custom"],
      default: "public",
    },
    visibleTo: [
      {
        type: String,
        enum: [
          "all",
          "premium_users",
          "specific_universities",
          "specific_users",
        ],
      },
    ],
    universities: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "University",
      },
    ],
    users: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    status: {
      type: String,
      enum: ["scheduled", "published", "expired", "cancelled"],
      default: "scheduled",
    },
    isProcessed: {
      type: Boolean,
      default: false,
      index: true,
    },
    sendNotification: {
      type: Boolean,
      default: false,
    },
    notificationType: {
      type: String,
      enum: ["email", "push", "both", "none"],
      default: "none",
    },
    notificationTitle: {
      type: String,
      trim: true,
    },
    notificationMessage: {
      type: String,
      trim: true,
    },
    notificationsSent: {
      type: Number,
      default: 0,
    },
    viewsAfterPublish: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    publishedAt: {
      type: Date,
    },
    expiredAt: {
      type: Date,
    },
    notes: {
      type: String,
      trim: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringPattern: {
      frequency: {
        type: String,
        enum: ["daily", "weekly", "monthly", "yearly"],
        default: "weekly",
      },
      interval: {
        type: Number,
        default: 1,
      },
      endDate: {
        type: Date,
      },
      daysOfWeek: [
        {
          type: Number,
          min: 0,
          max: 6,
        },
      ],
      dayOfMonth: {
        type: Number,
        min: 1,
        max: 31,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Create compound indexes for faster lookups
ContentScheduleSchema.index({ contentType: 1, contentId: 1 });
ContentScheduleSchema.index(
  {
    publishDate: 1,
    status: 1,
    isProcessed: 1,
  },
  {
    name: "idx_publish_status_processed",
  }
);

// Method to check if a scheduled content is due for publishing
ContentScheduleSchema.methods.isDueForPublishing = function () {
  return (
    this.status === "scheduled" &&
    !this.isProcessed &&
    this.publishDate <= new Date()
  );
};

// Method to check if content should be expired
ContentScheduleSchema.methods.shouldBeExpired = function () {
  return (
    this.status === "published" &&
    this.expiryDate &&
    this.expiryDate <= new Date()
  );
};

// Method to publish the content
ContentScheduleSchema.methods.publish = async function (userId) {
  try {
    // Update the referenced content document to change its status to published
    const contentModel = mongoose.model(
      this.contentType === "note" ? "Note" : "Video"
    );
    await contentModel.findByIdAndUpdate(this.contentId, {
      isPublished: true,
      publishedAt: new Date(),
      lastPublishedBy: userId || this.createdBy,
    });

    // Update this schedule record
    this.status = "published";
    this.isProcessed = true;
    this.publishedAt = new Date();
    this.updatedBy = userId || this.createdBy;

    // Send notifications if configured
    if (this.sendNotification) {
      await this.sendPublishNotifications();
    }

    return await this.save();
  } catch (error) {
    throw new Error(`Failed to publish content: ${error.message}`);
  }
};

// Method to expire the content
ContentScheduleSchema.methods.expire = async function (userId) {
  try {
    // Update the referenced content document
    const contentModel = mongoose.model(
      this.contentType === "note" ? "Note" : "Video"
    );
    await contentModel.findByIdAndUpdate(this.contentId, {
      isPublished: false,
      expiredAt: new Date(),
      lastUpdatedBy: userId || this.updatedBy || this.createdBy,
    });

    // Update this schedule record
    this.status = "expired";
    this.expiredAt = new Date();
    this.updatedBy = userId || this.updatedBy || this.createdBy;

    return await this.save();
  } catch (error) {
    throw new Error(`Failed to expire content: ${error.message}`);
  }
};

// Method to cancel the scheduled publication
ContentScheduleSchema.methods.cancel = async function (userId) {
  if (this.status !== "scheduled") {
    throw new Error("Cannot cancel - content is already published or expired");
  }

  this.status = "cancelled";
  this.isProcessed = true;
  this.updatedBy = userId || this.updatedBy || this.createdBy;

  return await this.save();
};

// Method to handle sending notifications (stub implementation)
ContentScheduleSchema.methods.sendPublishNotifications = async function () {
  // This would connect to your notification system
  // For now, we'll just increment the counter
  this.notificationsSent += 1;
  return this;
};

// Method to create the next occurrence for recurring schedules
ContentScheduleSchema.methods.createNextOccurrence = async function () {
  if (!this.isRecurring || !this.recurringPattern) {
    return null;
  }

  // Check if we've reached the end date
  if (
    this.recurringPattern.endDate &&
    new Date() >= this.recurringPattern.endDate
  ) {
    return null;
  }

  // Calculate the next occurrence date based on the recurring pattern
  let nextDate = new Date(this.publishDate);

  switch (this.recurringPattern.frequency) {
    case "daily":
      nextDate.setDate(nextDate.getDate() + this.recurringPattern.interval);
      break;

    case "weekly":
      nextDate.setDate(nextDate.getDate() + 7 * this.recurringPattern.interval);

      // If specific days of week are specified
      if (
        this.recurringPattern.daysOfWeek &&
        this.recurringPattern.daysOfWeek.length > 0
      ) {
        // Find the next day of week that matches
        let found = false;
        let tempDate = new Date(nextDate);
        let maxIterations = 7; // Prevent infinite loop

        while (!found && maxIterations > 0) {
          if (this.recurringPattern.daysOfWeek.includes(tempDate.getDay())) {
            nextDate = tempDate;
            found = true;
          } else {
            tempDate.setDate(tempDate.getDate() + 1);
            maxIterations--;
          }
        }
      }
      break;

    case "monthly":
      nextDate.setMonth(nextDate.getMonth() + this.recurringPattern.interval);

      // If a specific day of month is specified
      if (this.recurringPattern.dayOfMonth) {
        nextDate.setDate(
          Math.min(
            this.recurringPattern.dayOfMonth,
            new Date(
              nextDate.getFullYear(),
              nextDate.getMonth() + 1,
              0
            ).getDate()
          )
        );
      }
      break;

    case "yearly":
      nextDate.setFullYear(
        nextDate.getFullYear() + this.recurringPattern.interval
      );
      break;
  }

  // Create a new schedule with the same properties but the new date
  const newSchedule = new this.constructor({
    contentType: this.contentType,
    contentId: this.contentId,
    publishDate: nextDate,
    expiryDate: this.expiryDate
      ? new Date(nextDate.getTime() + (this.expiryDate - this.publishDate))
      : null,
    visibilityType: this.visibilityType,
    visibleTo: this.visibleTo,
    universities: this.universities,
    users: this.users,
    sendNotification: this.sendNotification,
    notificationType: this.notificationType,
    notificationTitle: this.notificationTitle,
    notificationMessage: this.notificationMessage,
    createdBy: this.createdBy,
    notes: this.notes,
    tags: this.tags,
    isRecurring: this.isRecurring,
    recurringPattern: this.recurringPattern,
  });

  return await newSchedule.save();
};

// Static method to find all due schedules
ContentScheduleSchema.statics.findDueSchedules = function () {
  const now = new Date();

  return this.find({
    status: "scheduled",
    isProcessed: false,
    publishDate: { $lte: now },
  });
};

// Static method to find all schedules that should be expired
ContentScheduleSchema.statics.findExpirableSchedules = function () {
  const now = new Date();

  return this.find({
    status: "published",
    expiryDate: { $lte: now, $ne: null },
  });
};

// Static method to get upcoming schedules
ContentScheduleSchema.statics.getUpcomingSchedules = function (limit = 10) {
  const now = new Date();

  return this.find({
    status: "scheduled",
    publishDate: { $gt: now },
  })
    .sort({ publishDate: 1 })
    .limit(limit)
    .populate("contentId", "title")
    .populate("createdBy", "name");
};

module.exports = mongoose.model("ContentSchedule", ContentScheduleSchema);
