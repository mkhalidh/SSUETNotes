const mongoose = require("mongoose");

const PaymentRequestSchema = new mongoose.Schema({
  // User information
  name: {
    type: String,
    required: [true, "Please provide your full name"],
    trim: true,
    maxlength: [100, "Name cannot exceed 100 characters"]
  },
  email: {
    type: String,
    required: [true, "Please provide your email"],
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      "Please provide a valid email"
    ]
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false, // Optional - user might not be registered yet
    sparse: true
  },
  
  // Payment details
  amount: {
    type: Number,
    required: [true, "Please provide the payment amount"],
    min: [1, "Amount must be at least 1"]
  },
  paymentDate: {
    type: Date,
    required: [true, "Please provide the payment date"],
    max: [Date.now, "Payment date cannot be in the future"]
  },
  
  // Receipt image
  receiptImage: {
    type: String,
    required: [true, "Please upload a receipt image"]
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  
  // Admin processing
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false
  },
  processedAt: {
    type: Date,
    required: false
  },
  adminNotes: {
    type: String,
    trim: true,
    maxlength: [500, "Notes cannot exceed 500 characters"]
  },
  
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for formatted payment date
PaymentRequestSchema.virtual('formattedPaymentDate').get(function() {
  return this.paymentDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Virtual for formatted amount
PaymentRequestSchema.virtual('formattedAmount').get(function() {
  return `PKR ${this.amount.toLocaleString()}`;
});

// Virtual for status badge
PaymentRequestSchema.virtual('statusBadge').get(function() {
  const badges = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  };
  return badges[this.status] || 'secondary';
});

// Pre-save middleware to update updatedAt
PaymentRequestSchema.pre('save', function(next) {
  console.log('💾 PaymentRequest pre-save:', {
    name: this.name,
    email: this.email,
    amount: this.amount,
    receiptImage: this.receiptImage,
    status: this.status
  });
  this.updatedAt = Date.now();
  next();
});

// Pre-validate middleware to log validation attempts
PaymentRequestSchema.pre('validate', function(next) {
  console.log('🔍 PaymentRequest pre-validate:', {
    name: this.name,
    email: this.email,
    amount: this.amount,
    receiptImage: this.receiptImage,
    status: this.status
  });
  next();
});

// Index for efficient queries
PaymentRequestSchema.index({ status: 1, createdAt: -1 });
PaymentRequestSchema.index({ email: 1 });
PaymentRequestSchema.index({ userId: 1 });

module.exports = mongoose.model("PaymentRequest", PaymentRequestSchema); 