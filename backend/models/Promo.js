const mongoose = require("mongoose");

const PromoSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, "Please provide a promo code"],
    unique: true,
    trim: true,
    uppercase: true,
  },
  name: {
    type: String,
    required: [true, "Please provide a name for the promotion"],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  discountType: {
    type: String,
    enum: ["percentage", "fixed"],
    required: [true, "Please specify discount type"],
  },
  discountValue: {
    type: Number,
    required: [true, "Please specify discount value"],
    min: [1, "Discount must be at least 1"],
  },
  validFrom: {
    type: Date,
    default: Date.now,
  },
  validUntil: {
    type: Date,
    required: [true, "Please specify expiration date"],
  },
  maxUses: {
    type: Number,
    default: null,
  },
  currentUses: {
    type: Number,
    default: 0,
  },
  appliesTo: {
    type: String,
    enum: ["monthly", "yearly", "both"],
    default: "both",
  },
  minPurchaseAmount: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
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
  usedBy: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      usedAt: {
        type: Date,
        default: Date.now,
      },
      orderId: String,
    },
  ],
});

// Check if promo code is valid and available
PromoSchema.methods.isValid = function () {
  const now = new Date();

  // Check if active
  if (!this.isActive) {
    return false;
  }

  // Check date validity
  if (now < this.validFrom || now > this.validUntil) {
    return false;
  }

  // Check usage limit
  if (this.maxUses !== null && this.currentUses >= this.maxUses) {
    return false;
  }

  return true;
};

// Calculate discount amount
PromoSchema.methods.calculateDiscount = function (originalAmount) {
  if (this.discountType === "percentage") {
    // Cap percentage discount at 100%
    const percentage = Math.min(this.discountValue, 100);
    return (originalAmount * percentage) / 100;
  } else {
    // For fixed discount, don't exceed the original amount
    return Math.min(this.discountValue, originalAmount);
  }
};

// Apply promo code to a user purchase
PromoSchema.methods.applyToUser = async function (userId, orderId) {
  // Add user to usedBy array
  this.usedBy.push({
    user: userId,
    usedAt: new Date(),
    orderId,
  });

  // Increment usage counter
  this.currentUses += 1;

  // Save changes
  await this.save();

  return true;
};

module.exports = mongoose.model("Promo", PromoSchema);
