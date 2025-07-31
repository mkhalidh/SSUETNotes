const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
  {
    phone: { type: String }, // Not required for email OTP
    email: { type: String }, // Not required for phone OTP
    type: { type: String, enum: ['phone', 'email'], required: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    isVerified: { type: Boolean, default: false }
  },
  { timestamps: true }
);

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Otp", otpSchema);
