const mongoose = require('mongoose');
require('dotenv').config();
const SubscriptionPlan = require('../models/SubscriptionPlan');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/syednotes');
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Seed initial subscription plans
const seedPlans = async () => {
  try {
    // Clear existing plans
    await SubscriptionPlan.deleteMany();
    console.log('Existing subscription plans cleared');

    // Create default plans
    const plans = [
      {
        name: 'Basic Monthly',
        type: 'monthly',
        price: 500,
        duration: 30,
        description: 'Access to all notes and videos for 30 days',
        features: [
          'Unlimited access to notes',
          'Unlimited access to videos',
          'Download materials',
          'Mobile access'
        ],
        active: true,
        featured: false
      },
      {
        name: 'Premium Monthly',
        type: 'monthly',
        price: 800,
        duration: 30,
        description: 'Full access to all content including premium materials for 30 days',
        features: [
          'All Basic features',
          'Premium content access',
          'Priority support',
          'No advertisements'
        ],
        active: true,
        featured: true
      },
      {
        name: 'Basic Yearly',
        type: 'yearly',
        price: 5000,
        duration: 365,
        description: 'Access to all notes and videos for a full year (Save 17%)',
        features: [
          'Unlimited access to notes',
          'Unlimited access to videos',
          'Download materials',
          'Mobile access'
        ],
        active: true,
        featured: false
      },
      {
        name: 'Premium Yearly',
        type: 'yearly',
        price: 8000,
        duration: 365,
        description: 'Full access to all content including premium materials for a full year (Save 17%)',
        features: [
          'All Basic features',
          'Premium content access',
          'Priority support',
          'No advertisements',
          'Exclusive yearly subscriber content'
        ],
        active: true,
        featured: true
      },
      {
        name: 'Free Trial',
        type: 'trial',
        price: 0,
        duration: 7,
        description: 'Try our premium features for 7 days, no payment required',
        features: [
          'Limited access to notes',
          'Limited access to videos',
          'Preview premium features'
        ],
        active: true,
        featured: false
      }
    ];

    await SubscriptionPlan.insertMany(plans);
    console.log(`${plans.length} subscription plans added successfully`);

    mongoose.disconnect();
    console.log('MongoDB disconnected');
  } catch (error) {
    console.error('Error seeding subscription plans:', error);
    process.exit(1);
  }
};

// Run the seeder
connectDB().then(() => {
  seedPlans();
}); 