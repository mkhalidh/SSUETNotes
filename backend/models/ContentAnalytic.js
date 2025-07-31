const mongoose = require("mongoose");

const ContentAnalyticSchema = new mongoose.Schema(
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

    // Engagement metrics
    viewCount: {
      total: { type: Number, default: 0 },
      uniqueUsers: { type: Number, default: 0 },
      history: [
        {
          date: { type: Date, default: Date.now },
          count: { type: Number, default: 0 },
        },
      ],
    },
    downloadCount: {
      total: { type: Number, default: 0 },
      uniqueUsers: { type: Number, default: 0 },
      history: [
        {
          date: { type: Date, default: Date.now },
          count: { type: Number, default: 0 },
        },
      ],
    },
    averageViewTime: {
      seconds: { type: Number, default: 0 },
      samplesCount: { type: Number, default: 0 },
    },

    // User interaction metrics
    ratings: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
      distribution: {
        1: { type: Number, default: 0 },
        2: { type: Number, default: 0 },
        3: { type: Number, default: 0 },
        4: { type: Number, default: 0 },
        5: { type: Number, default: 0 },
      },
    },
    bookmarks: {
      count: { type: Number, default: 0 },
      history: [
        {
          date: { type: Date, default: Date.now },
          count: { type: Number, default: 0 },
        },
      ],
    },
    comments: {
      count: { type: Number, default: 0 },
      history: [
        {
          date: { type: Date, default: Date.now },
          count: { type: Number, default: 0 },
        },
      ],
    },

    // Demographic data
    userDemographics: {
      universities: [
        {
          universityId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "University",
          },
          count: { type: Number, default: 0 },
        },
      ],
      fieldOfStudy: [
        {
          field: { type: String },
          count: { type: Number, default: 0 },
        },
      ],
      semesters: [
        {
          semester: { type: String },
          count: { type: Number, default: 0 },
        },
      ],
    },

    // Device & access data
    accessPatterns: {
      byPlatform: {
        web: { type: Number, default: 0 },
        mobile: { type: Number, default: 0 },
        tablet: { type: Number, default: 0 },
        api: { type: Number, default: 0 },
      },
      byBrowser: [
        {
          browser: { type: String },
          count: { type: Number, default: 0 },
        },
      ],
      byLocation: [
        {
          location: { type: String },
          count: { type: Number, default: 0 },
        },
      ],
      byTimeOfDay: {
        morning: { type: Number, default: 0 }, // 6am-12pm
        afternoon: { type: Number, default: 0 }, // 12pm-6pm
        evening: { type: Number, default: 0 }, // 6pm-12am
        night: { type: Number, default: 0 }, // 12am-6am
      },
      byDayOfWeek: {
        monday: { type: Number, default: 0 },
        tuesday: { type: Number, default: 0 },
        wednesday: { type: Number, default: 0 },
        thursday: { type: Number, default: 0 },
        friday: { type: Number, default: 0 },
        saturday: { type: Number, default: 0 },
        sunday: { type: Number, default: 0 },
      },
    },

    // Conversion data
    conversionMetrics: {
      impressionsToViews: { type: Number, default: 0 }, // % of impressions that led to views
      viewsToDownloads: { type: Number, default: 0 }, // % of views that led to downloads
      viewsToBookmarks: { type: Number, default: 0 }, // % of views that led to bookmarks
      viewsToSubscriptions: { type: Number, default: 0 }, // % of views that led to new subscriptions
    },

    // Recommendation data
    recommendationData: {
      impressions: { type: Number, default: 0 },
      clicks: { type: Number, default: 0 },
      ctr: { type: Number, default: 0 }, // Click-through rate
      sources: [
        {
          source: { type: String }, // Where the recommendation appeared (e.g., homepage, related content)
          impressions: { type: Number, default: 0 },
          clicks: { type: Number, default: 0 },
        },
      ],
    },

    // Tracking data
    uniqueViewers: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        viewCount: { type: Number, default: 1 },
        downloadCount: { type: Number, default: 0 },
        lastViewed: { type: Date, default: Date.now },
        viewTimeTotal: { type: Number, default: 0 }, // In seconds
      },
    ],

    // Update tracking
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
    dataCollectionStartDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Create a compound index for faster lookups
ContentAnalyticSchema.index({ contentType: 1, contentId: 1 }, { unique: true });

// Method to record a view
ContentAnalyticSchema.methods.recordView = async function (
  userId,
  viewTimeSeconds = 0,
  platform = "web",
  browser = "unknown",
  location = "unknown"
) {
  // Update total view count
  this.viewCount.total += 1;

  // Add to history for time-based analysis
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let dayEntry = this.viewCount.history.find(
    (entry) =>
      new Date(entry.date).setHours(0, 0, 0, 0).toString() === today.toString()
  );

  if (dayEntry) {
    dayEntry.count += 1;
  } else {
    this.viewCount.history.push({
      date: today,
      count: 1,
    });
  }

  // Update user-specific data
  if (userId) {
    let userEntry = this.uniqueViewers.find(
      (viewer) => viewer.userId.toString() === userId.toString()
    );

    if (userEntry) {
      userEntry.viewCount += 1;
      userEntry.lastViewed = new Date();
      if (viewTimeSeconds > 0) {
        userEntry.viewTimeTotal += viewTimeSeconds;
      }
    } else {
      this.uniqueViewers.push({
        userId,
        viewCount: 1,
        downloadCount: 0,
        lastViewed: new Date(),
        viewTimeTotal: viewTimeSeconds,
      });
      this.viewCount.uniqueUsers += 1;
    }
  }

  // Update average view time if provided
  if (viewTimeSeconds > 0) {
    const currentTotal =
      this.averageViewTime.seconds * this.averageViewTime.samplesCount;
    this.averageViewTime.samplesCount += 1;
    this.averageViewTime.seconds =
      (currentTotal + viewTimeSeconds) / this.averageViewTime.samplesCount;
  }

  // Update platform data
  if (platform) {
    if (this.accessPatterns.byPlatform[platform] !== undefined) {
      this.accessPatterns.byPlatform[platform] += 1;
    }
  }

  // Update browser data
  if (browser) {
    let browserEntry = this.accessPatterns.byBrowser.find(
      (entry) => entry.browser.toLowerCase() === browser.toLowerCase()
    );

    if (browserEntry) {
      browserEntry.count += 1;
    } else {
      this.accessPatterns.byBrowser.push({
        browser,
        count: 1,
      });
    }
  }

  // Update location data
  if (location) {
    let locationEntry = this.accessPatterns.byLocation.find(
      (entry) => entry.location.toLowerCase() === location.toLowerCase()
    );

    if (locationEntry) {
      locationEntry.count += 1;
    } else {
      this.accessPatterns.byLocation.push({
        location,
        count: 1,
      });
    }
  }

  // Update time of day data
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) {
    this.accessPatterns.byTimeOfDay.morning += 1;
  } else if (hour >= 12 && hour < 18) {
    this.accessPatterns.byTimeOfDay.afternoon += 1;
  } else if (hour >= 18 && hour < 24) {
    this.accessPatterns.byTimeOfDay.evening += 1;
  } else {
    this.accessPatterns.byTimeOfDay.night += 1;
  }

  // Update day of week data
  const dayOfWeek = new Date().getDay();
  const days = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  this.accessPatterns.byDayOfWeek[days[dayOfWeek]] += 1;

  // Update last updated
  this.lastUpdated = new Date();

  return this.save();
};

// Method to record a download
ContentAnalyticSchema.methods.recordDownload = async function (userId) {
  // Update total download count
  this.downloadCount.total += 1;

  // Add to history
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let dayEntry = this.downloadCount.history.find(
    (entry) =>
      new Date(entry.date).setHours(0, 0, 0, 0).toString() === today.toString()
  );

  if (dayEntry) {
    dayEntry.count += 1;
  } else {
    this.downloadCount.history.push({
      date: today,
      count: 1,
    });
  }

  // Update user-specific data
  if (userId) {
    let userEntry = this.uniqueViewers.find(
      (viewer) => viewer.userId.toString() === userId.toString()
    );

    if (userEntry) {
      userEntry.downloadCount += 1;
    } else {
      // If somehow the user downloaded without viewing first
      this.uniqueViewers.push({
        userId,
        viewCount: 0,
        downloadCount: 1,
        lastViewed: new Date(),
      });
      this.downloadCount.uniqueUsers += 1;
    }
  }

  // Update conversion metric
  if (this.viewCount.total > 0) {
    this.conversionMetrics.viewsToDownloads =
      (this.downloadCount.total / this.viewCount.total) * 100;
  }

  // Update last updated
  this.lastUpdated = new Date();

  return this.save();
};

// Method to record a rating
ContentAnalyticSchema.methods.recordRating = async function (rating) {
  if (rating < 1 || rating > 5) {
    throw new Error("Rating must be between 1 and 5");
  }

  // Update rating distribution
  this.ratings.distribution[rating] += 1;

  // Recalculate average rating
  const totalRatings = Object.values(this.ratings.distribution).reduce(
    (sum, count) => sum + count,
    0
  );
  let weightedSum = 0;

  for (let i = 1; i <= 5; i++) {
    weightedSum += i * this.ratings.distribution[i];
  }

  this.ratings.average = totalRatings > 0 ? weightedSum / totalRatings : 0;
  this.ratings.count = totalRatings;

  // Update last updated
  this.lastUpdated = new Date();

  return this.save();
};

// Method to record a bookmark
ContentAnalyticSchema.methods.recordBookmark = async function () {
  // Update bookmark count
  this.bookmarks.count += 1;

  // Add to history
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let dayEntry = this.bookmarks.history.find(
    (entry) =>
      new Date(entry.date).setHours(0, 0, 0, 0).toString() === today.toString()
  );

  if (dayEntry) {
    dayEntry.count += 1;
  } else {
    this.bookmarks.history.push({
      date: today,
      count: 1,
    });
  }

  // Update conversion metric
  if (this.viewCount.total > 0) {
    this.conversionMetrics.viewsToBookmarks =
      (this.bookmarks.count / this.viewCount.total) * 100;
  }

  // Update last updated
  this.lastUpdated = new Date();

  return this.save();
};

// Method to record a recommendation impression
ContentAnalyticSchema.methods.recordRecommendationImpression = async function (
  source = "unknown"
) {
  this.recommendationData.impressions += 1;

  let sourceEntry = this.recommendationData.sources.find(
    (entry) => entry.source === source
  );

  if (sourceEntry) {
    sourceEntry.impressions += 1;
  } else {
    this.recommendationData.sources.push({
      source,
      impressions: 1,
      clicks: 0,
    });
  }

  // Update CTR
  if (this.recommendationData.impressions > 0) {
    this.recommendationData.ctr =
      (this.recommendationData.clicks / this.recommendationData.impressions) *
      100;
  }

  // Update last updated
  this.lastUpdated = new Date();

  return this.save();
};

// Method to record a recommendation click
ContentAnalyticSchema.methods.recordRecommendationClick = async function (
  source = "unknown"
) {
  this.recommendationData.clicks += 1;

  let sourceEntry = this.recommendationData.sources.find(
    (entry) => entry.source === source
  );

  if (sourceEntry) {
    sourceEntry.clicks += 1;
  } else {
    this.recommendationData.sources.push({
      source,
      impressions: 0,
      clicks: 1,
    });
  }

  // Update CTR
  if (this.recommendationData.impressions > 0) {
    this.recommendationData.ctr =
      (this.recommendationData.clicks / this.recommendationData.impressions) *
      100;
  }

  // Update last updated
  this.lastUpdated = new Date();

  return this.save();
};

// Method to update user demographics
ContentAnalyticSchema.methods.updateUserDemographics = async function (userId) {
  if (!userId) return this;

  const User = mongoose.model("User");
  const user = await User.findById(userId).populate("university");

  if (!user) return this;

  // Update university count
  if (user.university) {
    let uniEntry = this.userDemographics.universities.find(
      (entry) =>
        entry.universityId &&
        entry.universityId.toString() === user.university._id.toString()
    );

    if (uniEntry) {
      uniEntry.count += 1;
    } else {
      this.userDemographics.universities.push({
        universityId: user.university._id,
        count: 1,
      });
    }
  }

  // Update field of study count
  if (user.field) {
    let fieldEntry = this.userDemographics.fieldOfStudy.find(
      (entry) => entry.field.toLowerCase() === user.field.toLowerCase()
    );

    if (fieldEntry) {
      fieldEntry.count += 1;
    } else {
      this.userDemographics.fieldOfStudy.push({
        field: user.field,
        count: 1,
      });
    }
  }

  // Update semester count
  if (user.semester) {
    let semEntry = this.userDemographics.semesters.find(
      (entry) => entry.semester === user.semester
    );

    if (semEntry) {
      semEntry.count += 1;
    } else {
      this.userDemographics.semesters.push({
        semester: user.semester,
        count: 1,
      });
    }
  }

  // Update last updated
  this.lastUpdated = new Date();

  return this.save();
};

// Static method to create or update analytics for content
ContentAnalyticSchema.statics.createOrUpdate = async function (
  contentType,
  contentId
) {
  const analytics = await this.findOne({ contentType, contentId });

  if (analytics) {
    return analytics;
  }

  return this.create({
    contentType,
    contentId,
    dataCollectionStartDate: new Date(),
  });
};

module.exports = mongoose.model("ContentAnalytic", ContentAnalyticSchema);
