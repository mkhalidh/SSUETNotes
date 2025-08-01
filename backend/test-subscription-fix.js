const mongoose = require('mongoose');
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/syednotes');

async function testSubscriptionUpdate() {
  try {
    console.log('🧪 Testing Subscription Update Logic...\n');

    // Test 1: Find a user with monthly subscription
    console.log('1. Finding user with monthly subscription...');
    const user = await User.findOne({ 
      'subscription.plan': 'monthly',
      'subscription.isActive': true 
    });

    if (!user) {
      console.log('❌ No user with monthly subscription found. Creating test user...');
      
      // Create a test user with monthly subscription
      const testUser = new User({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        role: 'student',
        university: '507f1f77bcf86cd799439011',
        field: 'Computer Science',
        semester: '3',
        phone: '1234567890',
        subscription: {
          plan: 'monthly',
          isActive: true,
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          autoRenew: false
        },
        isSubscribed: true,
        subscriptionPlan: 'monthly'
      });

      await testUser.save();
      console.log('✅ Created test user with monthly subscription');
      
      // Test the update
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 3);
      
      const updatedUser = await User.findByIdAndUpdate(
        testUser._id,
        {
          isSubscribed: false,
          subscriptionExpiresAt: null,
          subscription: {
            plan: 'trial',
            isActive: true,
            startDate: new Date(),
            endDate: trialEndDate,
            autoRenew: false
          },
          subscriptionPlan: null,
          subscriptionId: null
        },
        { new: true, runValidators: true }
      );

      console.log('✅ Updated user subscription to trial');
      console.log('   Plan:', updatedUser.subscription.plan);
      console.log('   Is Active:', updatedUser.subscription.isActive);
      console.log('   Is Subscribed:', updatedUser.isSubscribed);
      console.log('   Can Access Videos:', updatedUser.canAccessVideos());
      console.log('   Is In Trial Period:', updatedUser.isInTrialPeriod());

      // Clean up
      await User.findByIdAndDelete(testUser._id);
      console.log('✅ Test user cleaned up');

    } else {
      console.log('✅ Found user with monthly subscription:', user.email);
      console.log('   Current plan:', user.subscription.plan);
      console.log('   Is Active:', user.subscription.isActive);
      console.log('   Is Subscribed:', user.isSubscribed);
      
      // Test the update
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 3);
      
      const updatedUser = await User.findByIdAndUpdate(
        user._id,
        {
          isSubscribed: false,
          subscriptionExpiresAt: null,
          subscription: {
            plan: 'trial',
            isActive: true,
            startDate: new Date(),
            endDate: trialEndDate,
            autoRenew: false
          },
          subscriptionPlan: null,
          subscriptionId: null
        },
        { new: true, runValidators: true }
      );

      console.log('✅ Updated user subscription to trial');
      console.log('   Plan:', updatedUser.subscription.plan);
      console.log('   Is Active:', updatedUser.subscription.isActive);
      console.log('   Is Subscribed:', updatedUser.isSubscribed);
      console.log('   Can Access Videos:', updatedUser.canAccessVideos());
      console.log('   Is In Trial Period:', updatedUser.isInTrialPeriod());
    }

    console.log('\n✅ Test completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    mongoose.connection.close();
  }
}

testSubscriptionUpdate(); 