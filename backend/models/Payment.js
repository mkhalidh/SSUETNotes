const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: "PKR",
  },
  paymentMethod: {
    type: String,
    enum: ["JazzCash", "EasyPaisa", "SadaPay"],
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "completed", "failed", "expired"],
    default: "pending",
  },
  subscriptionPlan: {
    type: String,
    enum: ["monthly", "yearly", "trial"],
    required: true,
  },
  transactionId: {
    type: String,
    unique: true,
  },
  paymentDate: {
    type: Date,
    default: Date.now,
  },
  expiryDate: {
    type: Date,
    required: true,
  },
  orderDetails: {
    type: Object,
  },
  responseData: {
    type: Object,
  },
  notificationCount: {
    type: Number,
    default: 0,
  },
  lastNotified: {
    type: Date,
    default: null,
  },
  promo: {
    applied: {
      type: Boolean,
      default: false,
    },
    code: {
      type: String,
      trim: true,
    },
    discountType: {
      type: String,
      enum: ["percentage", "fixed"],
    },
    discountValue: {
      type: Number,
    },
    discountAmount: {
      type: Number,
    },
    promoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Promo",
    },
  },
});

module.exports = mongoose.model("Payment", PaymentSchema);
