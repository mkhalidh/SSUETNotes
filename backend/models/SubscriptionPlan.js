const mongoose = require('mongoose');

const SubscriptionPlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a plan name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  type: {
    type: String,
    required: [true, 'Please add a plan type'],
    enum: ['monthly', 'yearly', 'trial', 'custom'],
    default: 'monthly'
  },
  price: {
    type: Number,
    required: [true, 'Please add a price'],
    min: [0, 'Price cannot be negative']
  },
  duration: {
    type: Number,
    required: [true, 'Please add a duration in days'],
    min: [1, 'Duration must be at least 1 day']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  features: {
    type: [String],
    default: []
  },
  active: {
    type: Boolean,
    default: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Create a virtual for formatted price
SubscriptionPlanSchema.virtual('formattedPrice').get(function() {
  return `PKR ${this.price.toFixed(2)}`;
});

// Create a virtual for formatted duration
SubscriptionPlanSchema.virtual('formattedDuration').get(function() {
  if (this.duration === 30) {
    return '1 month';
  } else if (this.duration === 365) {
    return '1 year';
  } else if (this.duration === 7) {
    return '1 week';
  } else if (this.duration % 30 === 0) {
    return `${this.duration / 30} months`;
  } else if (this.duration % 365 === 0) {
    return `${this.duration / 365} years`;
  } else {
    return `${this.duration} days`;
  }
});

module.exports = mongoose.model('SubscriptionPlan', SubscriptionPlanSchema); 