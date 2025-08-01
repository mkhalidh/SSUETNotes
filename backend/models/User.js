const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const validator = require("validator");
const crypto = require('crypto');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a name"],
    },
    email: {
      type: String,
      required: [true, "Please add an email"],
      unique: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please add a valid email",
      ],
    },
    
   phone: {
  type: String,
  required: function () { return this.role !== 'admin'; },
  unique: true, // <---- add this
  sparse: true  // <---- ensures uniqueness only when phone is provided
},
isPhoneVerified: {
  type: Boolean,
  default: false
},
isEmailVerified: {
  type: Boolean,
  default: false
},
emailVerifiedAt: {
  type: Date,
  default: null
},


    password: {
      type: String,
      required: [true, "Please add a password"],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ["student", "teacher", "admin"],
      default: "student",
    },
    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "University",
      required: function() { return this.role !== 'admin'; },
    },
    field: {
      type: String,
      required: function() { return this.role !== 'admin'; },
    },
    semester: {
      type: String,
      required: function() { return this.role !== 'admin'; },
    },
    subscription: {
      plan: {
        type: String,
        enum: ["trial", "monthly", "yearly"],
        default: "trial",
      },
      isActive: {
        type: Boolean,
        default: true,
      },
      startDate: {
        type: Date,
        default: Date.now,
      },
      endDate: {
        type: Date,
        default: function() {
          // Set trial end date to 3 days from creation
          const trialEnd = new Date();
          trialEnd.setDate(trialEnd.getDate() + 3);
          return trialEnd;
        },
      },
      autoRenew: {
        type: Boolean,
        default: false,
      },
    },
    uploadedContent: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Content",
      },
    ],
    approvedContent: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Content",
      },
    ],
    pendingContent: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Content",
      },
    ],
    rejectedContent: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Content",
      },
    ],
    // Teacher specific fields
    subjects: [
      {
        type: String,
        required: function () {
          return this.role === "teacher";
        },
      },
    ],
    expertise: {
      type: [String],
      required: function () {
        return this.role === "teacher";
      },
    },
    bio: {
      type: String,
      required: function () {
        return this.role === "teacher";
      },
      default: function () {
        return this.role === "teacher" ? "" : undefined;
      },
    },
    isVerified: {
      type: Boolean,
      default: function () {
        return this.role === "admin";
      },
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: function () {
        return this.role === "admin" ? "approved" : "pending";
      },
    },
    verificationDocuments: [
      {
        type: String,
        required: function () {
          return this.role === "teacher";
        },
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    profileImageUrl: {
      type: String,
      default: null,
    },
    isSubscribed: {
      type: Boolean,
      default: false,
    },
    subscriptionExpiresAt: {
      type: Date,
      default: null,
    },
    subscriptionPlan: {
      type: String,
      enum: ["monthly", "yearly", null],
      default: null,
    },
    subscriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
      default: null,
    },
    whatsapp: {
      type: String,
      match: [
        /^(\+\d{1,3}[- ]?)?\d{10}$/,
        "Please add a valid WhatsApp number",
      ],
    },
    notificationPreferences: {
      email: {
        type: Boolean,
        default: true,
      },
      whatsapp: {
        type: Boolean,
        default: true,
      },
      inApp: {
        type: Boolean,
        default: true,
      },
    },
    lastActive: {
      type: Date,
      default: Date.now,
    },
    // Add fields to store saved content
    savedNotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "TeacherContent"
      }
    ],
    savedVideos: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "TeacherContent"
      }
    ]
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for saved notes
UserSchema.virtual("savedNotesVirtual", {
  ref: "Note",
  localField: "_id",
  foreignField: "savedBy",
  justOne: false,
});

// Virtual for saved videos
UserSchema.virtual("savedVideosVirtual", {
  ref: "Video",
  localField: "_id",
  foreignField: "savedBy",
  justOne: false,
});

// Virtual for payments
UserSchema.virtual("payments", {
  ref: "Payment",
  localField: "_id",
  foreignField: "user",
  justOne: false,
});

// Encrypt password using bcrypt
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Ensure admin users are always verified
UserSchema.pre("save", function(next) {
  if (this.role === "admin") {
    this.isVerified = true;
    this.verificationStatus = "approved";
  }
  next();
});

// Sign JWT and return
UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Check if user subscription is active
UserSchema.methods.hasActiveSubscription = function () {
  if (!this.subscription.isActive || !this.subscription.endDate) {
    return false;
  }

  return new Date(this.subscription.endDate) > new Date();
};

// Check if user is in trial period
UserSchema.methods.isInTrialPeriod = function () {
  if (this.subscription.plan !== "trial" || !this.subscription.isActive || !this.subscription.endDate) {
    return false;
  }

  return new Date(this.subscription.endDate) > new Date();
};

// Check if user can access videos (trial or paid subscription)
UserSchema.methods.canAccessVideos = function () {
  // Allow access if trial is active
  if (this.isInTrialPeriod()) {
    return true;
  }
  
  // Allow access if paid subscription is active
  if (this.subscription.plan === "monthly" || this.subscription.plan === "yearly") {
    return this.hasActiveSubscription();
  }
  
  return false;
};

// Get trial days remaining
UserSchema.methods.getTrialDaysRemaining = function () {
  if (!this.isInTrialPeriod()) {
    return 0;
  }
  
  const now = new Date();
  const endDate = new Date(this.subscription.endDate);
  const diffTime = endDate - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return Math.max(0, diffDays);
};

// Add getResetPasswordToken method
UserSchema.methods.getResetPasswordToken = function () {
  const resetToken = crypto.randomBytes(20).toString('hex');
  this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
  return resetToken;
};

module.exports = mongoose.model("User", UserSchema);
