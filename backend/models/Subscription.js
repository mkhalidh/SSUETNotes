const mongoose = require("mongoose");

const SubscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubscriptionPlan",
      required: true,
    },
    planType: {
      type: String,
      enum: ["monthly", "yearly", "trial", "custom"],
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "expired", "cancelled", "trial"],
      default: "active",
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: true,
    },
    autoRenew: {
      type: Boolean,
      default: true,
    },
    paymentHistory: [
      {
        paymentId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Payment",
        },
        amount: {
          type: Number,
          required: true,
        },
        date: {
          type: Date,
          default: Date.now,
        },
        promo: {
          applied: {
            type: Boolean,
            default: false,
          },
          code: String,
          discountAmount: Number,
        },
      },
    ],
    notificationsSent: [
      {
        type: {
          type: String,
          enum: ["renewal", "expiration", "payment", "trial_ending"],
          required: true,
        },
        date: {
          type: Date,
          default: Date.now,
        },
        medium: {
          type: String,
          enum: ["email", "whatsapp", "in-app"],
          required: true,
        },
      },
    ],
    lastAccessed: {
      type: Date,
      default: Date.now,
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
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual field to easily check if subscription is active
SubscriptionSchema.virtual("isActive").get(function () {
  return this.status === "active" && this.endDate > new Date();
});

// Virtual field to check days remaining
SubscriptionSchema.virtual("daysRemaining").get(function () {
  const now = new Date();
  const endDate = new Date(this.endDate);
  if (endDate < now) return 0;

  const diffTime = Math.abs(endDate - now);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Add method to check if notification should be sent
SubscriptionSchema.methods.shouldSendRenewalNotification = function () {
  // Check if subscription is ending in 10 days or less
  const daysRemaining = this.daysRemaining;
  if (daysRemaining <= 10 && daysRemaining > 0 && this.autoRenew) {
    // Check if renewal notification was already sent in the last 24 hours
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentNotifications = this.notificationsSent.filter(
      (notification) =>
        notification.type === "renewal" && notification.date > yesterday
    );

    return recentNotifications.length === 0;
  }

  return false;
};

// Add method to record notification sent
SubscriptionSchema.methods.recordNotification = async function (type, medium) {
  this.notificationsSent.push({
    type,
    medium,
    date: new Date(),
  });

  return this.save();
};

// Update lastAccessed when subscriber uses the platform
SubscriptionSchema.methods.updateLastAccessed = async function () {
  this.lastAccessed = new Date();
  return this.save();
};

// Calculate the total revenue from this subscription
SubscriptionSchema.methods.getTotalRevenue = function () {
  return this.paymentHistory.reduce(
    (total, payment) => total + payment.amount,
    0
  );
};

module.exports = mongoose.model("Subscription", SubscriptionSchema);
