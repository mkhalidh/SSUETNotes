const mongoose = require("mongoose");

const ContentRecommendationSchema = new mongoose.Schema(
  {
    // Recommendation target information
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },

    // Content being recommended
    recommendedContent: [
      {
        contentType: {
          type: String,
          enum: ["note", "video"],
          required: true,
        },
        contentId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
          refPath: "recommendedContent.contentType",
        },
        sortOrder: {
          type: Number,
          default: 0,
        },
        reason: {
          type: String,
          trim: true,
        },
        customTitle: {
          type: String,
          trim: true,
        },
        customDescription: {
          type: String,
          trim: true,
        },
        emphasize: {
          type: Boolean,
          default: false,
        },
      },
    ],

    // Targeting criteria
    targetAudience: {
      type: String,
      enum: [
        "all",
        "new_users",
        "returning_users",
        "premium_users",
        "free_users",
        "custom",
      ],
      default: "all",
    },

    // Demographic targeting
    targetUniversities: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "University",
      },
    ],
    targetFields: [
      {
        type: String,
        trim: true,
      },
    ],
    targetSemesters: [
      {
        type: String,
        trim: true,
      },
    ],

    // Behavior-based targeting
    targetByBehavior: {
      type: Boolean,
      default: false,
    },
    viewedContent: [
      {
        contentType: {
          type: String,
          enum: ["note", "video"],
        },
        contentId: {
          type: mongoose.Schema.Types.ObjectId,
          refPath: "viewedContent.contentType",
        },
        operator: {
          type: String,
          enum: ["must_have", "must_not_have"],
          default: "must_have",
        },
        minViewDuration: {
          type: Number, // in seconds
          default: 0,
        },
      },
    ],

    // Activity-based targeting
    lastActiveWithin: {
      type: Number, // in days
      default: null,
    },
    inactiveSince: {
      type: Number, // in days
      default: null,
    },

    // Placement and visibility settings
    placement: {
      type: String,
      enum: [
        "homepage",
        "sidebar",
        "content_page",
        "profile",
        "email",
        "notification",
        "multiple",
      ],
      default: "homepage",
    },
    placementDetails: [
      {
        location: {
          type: String,
          enum: [
            "homepage",
            "sidebar",
            "content_page",
            "profile",
            "email",
            "notification",
          ],
        },
        position: {
          type: String,
          enum: ["top", "middle", "bottom", "after_content", "before_content"],
          default: "top",
        },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    priority: {
      type: Number,
      default: 5,
      min: 1,
      max: 10,
    },

    // Timing constraints
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      default: null, // null means no end date
    },
    showDays: [
      {
        // 0 = Sunday, 6 = Saturday
        type: Number,
        min: 0,
        max: 6,
      },
    ],
    showTimeStart: {
      // 24-hour format; e.g., "08:00"
      type: String,
      validate: {
        validator: function (v) {
          return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
        },
        message: (props) =>
          `${props.value} is not a valid time format (HH:MM)!`,
      },
    },
    showTimeEnd: {
      // 24-hour format; e.g., "17:00"
      type: String,
      validate: {
        validator: function (v) {
          return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
        },
        message: (props) =>
          `${props.value} is not a valid time format (HH:MM)!`,
      },
    },

    // Frequency capping
    maxImpressions: {
      type: Number,
      default: null, // null means unlimited
    },
    maxImpressionsPerUser: {
      type: Number,
      default: null, // null means unlimited
    },
    impressionCooldown: {
      type: Number, // in hours
      default: null, // null means no cooldown
    },

    // Tracking
    totalImpressions: {
      type: Number,
      default: 0,
    },
    totalClicks: {
      type: Number,
      default: 0,
    },
    uniqueImpressions: {
      type: Number,
      default: 0,
    },
    uniqueClicks: {
      type: Number,
      default: 0,
    },
    ctr: {
      type: Number,
      default: 0,
    },

    // User tracking
    userImpressions: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        impressions: {
          type: Number,
          default: 1,
        },
        clicks: {
          type: Number,
          default: 0,
        },
        lastImpression: {
          type: Date,
          default: Date.now,
        },
        lastClick: {
          type: Date,
        },
      },
    ],

    // Admin and metadata
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes for better performance
ContentRecommendationSchema.index({ isActive: 1, startDate: 1, endDate: 1 });
ContentRecommendationSchema.index({
  "recommendedContent.contentType": 1,
  "recommendedContent.contentId": 1,
});

// Method to check if recommendation is active based on dates and times
ContentRecommendationSchema.methods.isActiveNow = function () {
  const now = new Date();

  // Check if the recommendation is marked as active
  if (!this.isActive) {
    return false;
  }

  // Check if the current date is within the start and end dates
  if (this.startDate && now < this.startDate) {
    return false;
  }

  if (this.endDate && now > this.endDate) {
    return false;
  }

  // Check if the current day is in the allowed days
  if (this.showDays && this.showDays.length > 0) {
    const dayOfWeek = now.getDay();
    if (!this.showDays.includes(dayOfWeek)) {
      return false;
    }
  }

  // Check if the current time is within the allowed time range
  if (this.showTimeStart && this.showTimeEnd) {
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeStr = `${currentHour
      .toString()
      .padStart(2, "0")}:${currentMinute.toString().padStart(2, "0")}`;

    if (
      currentTimeStr < this.showTimeStart ||
      currentTimeStr > this.showTimeEnd
    ) {
      return false;
    }
  }

  // Check impression limits
  if (
    this.maxImpressions !== null &&
    this.totalImpressions >= this.maxImpressions
  ) {
    return false;
  }

  return true;
};

// Method to check if a specific user should see this recommendation
ContentRecommendationSchema.methods.shouldShowToUser = async function (userId) {
  if (!userId) return true;

  // First check if the recommendation is active at all
  if (!this.isActiveNow()) {
    return false;
  }

  const User = mongoose.model("User");
  const user = await User.findById(userId).populate("university");

  if (!user) return false;

  // Check user-specific impression limits
  const userImpression = this.userImpressions.find(
    (imp) => imp.userId.toString() === userId.toString()
  );

  if (userImpression) {
    // Check impression limit per user
    if (
      this.maxImpressionsPerUser !== null &&
      userImpression.impressions >= this.maxImpressionsPerUser
    ) {
      return false;
    }

    // Check cooldown period
    if (this.impressionCooldown !== null && userImpression.lastImpression) {
      const cooldownTime = new Date(userImpression.lastImpression);
      cooldownTime.setHours(cooldownTime.getHours() + this.impressionCooldown);

      if (new Date() < cooldownTime) {
        return false;
      }
    }
  }

  // Check target audience
  if (this.targetAudience !== "all") {
    switch (this.targetAudience) {
      case "new_users":
        const userCreatedDaysAgo = Math.floor(
          (Date.now() - user.createdAt) / (1000 * 60 * 60 * 24)
        );
        if (userCreatedDaysAgo > 7) return false; // If user is more than 7 days old
        break;

      case "returning_users":
        const userCreatedDaysAgo2 = Math.floor(
          (Date.now() - user.createdAt) / (1000 * 60 * 60 * 24)
        );
        if (userCreatedDaysAgo2 <= 7) return false; // If user is less than 7 days old
        break;

      case "premium_users":
        if (!user.isPremium) return false;
        break;

      case "free_users":
        if (user.isPremium) return false;
        break;

      case "custom":
        // Check university targeting
        if (this.targetUniversities && this.targetUniversities.length > 0) {
          if (!user.university) return false;

          const userUniversityId = user.university._id.toString();
          if (
            !this.targetUniversities.some(
              (uniId) => uniId.toString() === userUniversityId
            )
          ) {
            return false;
          }
        }

        // Check field targeting
        if (this.targetFields && this.targetFields.length > 0) {
          if (!user.field) return false;

          if (!this.targetFields.includes(user.field)) {
            return false;
          }
        }

        // Check semester targeting
        if (this.targetSemesters && this.targetSemesters.length > 0) {
          if (!user.semester) return false;

          if (!this.targetSemesters.includes(user.semester)) {
            return false;
          }
        }
        break;
    }
  }

  // Check activity targeting
  if (this.lastActiveWithin !== null) {
    if (!user.lastActive) return false;

    const daysSinceLastActive = Math.floor(
      (Date.now() - user.lastActive) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceLastActive > this.lastActiveWithin) {
      return false;
    }
  }

  if (this.inactiveSince !== null) {
    if (!user.lastActive) return true; // Never active users should see this

    const daysSinceLastActive = Math.floor(
      (Date.now() - user.lastActive) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceLastActive < this.inactiveSince) {
      return false;
    }
  }

  // Behavior-based targeting would require complex content view history checks
  // This would typically be implemented in a more sophisticated recommendation system
  if (this.targetByBehavior && this.viewedContent.length > 0) {
    // Simplified implementation; in a real system this would query user's view history
    const ContentView = mongoose.model("ContentView");

    for (const contentCriteria of this.viewedContent) {
      const viewsExist = await ContentView.exists({
        userId: userId,
        contentType: contentCriteria.contentType,
        contentId: contentCriteria.contentId,
        viewDuration: { $gte: contentCriteria.minViewDuration },
      });

      if (contentCriteria.operator === "must_have" && !viewsExist) {
        return false;
      }

      if (contentCriteria.operator === "must_not_have" && viewsExist) {
        return false;
      }
    }
  }

  return true;
};

// Method to record an impression
ContentRecommendationSchema.methods.recordImpression = async function (userId) {
  this.totalImpressions += 1;

  if (userId) {
    let userImpression = this.userImpressions.find(
      (imp) => imp.userId.toString() === userId.toString()
    );

    if (userImpression) {
      userImpression.impressions += 1;
      userImpression.lastImpression = new Date();
    } else {
      this.userImpressions.push({
        userId: userId,
        impressions: 1,
        clicks: 0,
        lastImpression: new Date(),
      });
      this.uniqueImpressions += 1;
    }
  }

  // Update CTR
  if (this.totalImpressions > 0) {
    this.ctr = (this.totalClicks / this.totalImpressions) * 100;
  }

  return this.save();
};

// Method to record a click
ContentRecommendationSchema.methods.recordClick = async function (
  userId,
  contentIndex = 0
) {
  this.totalClicks += 1;

  if (userId) {
    let userImpression = this.userImpressions.find(
      (imp) => imp.userId.toString() === userId.toString()
    );

    if (userImpression) {
      userImpression.clicks += 1;
      userImpression.lastClick = new Date();
    } else {
      // This is unusual but possible if tracking fails - record both impression and click
      this.userImpressions.push({
        userId: userId,
        impressions: 1,
        clicks: 1,
        lastImpression: new Date(),
        lastClick: new Date(),
      });
      this.uniqueImpressions += 1;
      this.uniqueClicks += 1;
    }

    // Only count unique clicks if this is the first click from this user
    if (userImpression && userImpression.clicks === 1) {
      this.uniqueClicks += 1;
    }
  }

  // Update CTR
  if (this.totalImpressions > 0) {
    this.ctr = (this.totalClicks / this.totalImpressions) * 100;
  }

  return this.save();
};

// Static method to get active recommendations for a specific placement
ContentRecommendationSchema.statics.getActiveRecommendations = function (
  placement,
  limit = 10
) {
  const now = new Date();

  return this.find({
    isActive: true,
    startDate: { $lte: now },
    $or: [{ endDate: null }, { endDate: { $gt: now } }],
    $or: [
      { placement: placement },
      { placement: "multiple", "placementDetails.location": placement },
    ],
  })
    .sort({ priority: -1 })
    .limit(limit);
};

// Static method to get personalized recommendations for a user
ContentRecommendationSchema.statics.getPersonalizedRecommendations =
  async function (userId, placement, limit = 5) {
    const now = new Date();

    // First get all potentially active recommendations
    const recommendations = await this.find({
      isActive: true,
      startDate: { $lte: now },
      $or: [{ endDate: null }, { endDate: { $gt: now } }],
      $or: [
        { placement: placement },
        { placement: "multiple", "placementDetails.location": placement },
      ],
    }).sort({ priority: -1 });

    // Filter recommendations to those that should be shown to this user
    const filteredRecs = [];

    for (const rec of recommendations) {
      if (await rec.shouldShowToUser(userId)) {
        filteredRecs.push(rec);

        if (filteredRecs.length >= limit) {
          break;
        }
      }
    }

    return filteredRecs;
  };

module.exports = mongoose.model(
  "ContentRecommendation",
  ContentRecommendationSchema
);
