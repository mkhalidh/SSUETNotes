const User = require("../models/User");

// Function to check and expire subscriptions
const checkExpiredSubscriptions = async () => {
  try {
    console.log('🕐 Checking for expired subscriptions...');
    
    const now = new Date();
    const expiredUsers = await User.find({
      isSubscribed: true,
      subscriptionExpiresAt: { $lt: now }
    });

    if (expiredUsers.length === 0) {
      console.log('✅ No expired subscriptions found');
      return;
    }

    console.log(`🔄 Found ${expiredUsers.length} expired subscriptions`);

    // Update all expired subscriptions
    const updatePromises = expiredUsers.map(async (user) => {
      user.isSubscribed = false;
      user.subscriptionExpiresAt = null;
      user.subscription = {
        ...user.subscription,
        isActive: false,
        endDate: null
      };
      user.subscriptionPlan = null;
      
      await user.save();
      console.log(`❌ User ${user.email} subscription expired`);
    });

    await Promise.all(updatePromises);
    console.log(`✅ Successfully expired ${expiredUsers.length} subscriptions`);

  } catch (error) {
    console.error('❌ Error checking expired subscriptions:', error);
  }
};

// Function to get subscription statistics
const getSubscriptionStats = async () => {
  try {
    const now = new Date();
    
    const stats = await User.aggregate([
      {
        $facet: {
          totalUsers: [{ $count: "count" }],
          activeSubscriptions: [
            { $match: { isSubscribed: true, subscriptionExpiresAt: { $gt: now } } },
            { $count: "count" }
          ],
          expiredSubscriptions: [
            { $match: { isSubscribed: true, subscriptionExpiresAt: { $lt: now } } },
            { $count: "count" }
          ],
          expiringSoon: [
            { 
              $match: { 
                isSubscribed: true, 
                subscriptionExpiresAt: { 
                  $gt: now,
                  $lt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
                } 
              } 
            },
            { $count: "count" }
          ]
        }
      }
    ]);

    const result = stats[0];
    console.log('📊 Subscription Statistics:');
    console.log(`   Total Users: ${result.totalUsers[0]?.count || 0}`);
    console.log(`   Active Subscriptions: ${result.activeSubscriptions[0]?.count || 0}`);
    console.log(`   Expired Subscriptions: ${result.expiredSubscriptions[0]?.count || 0}`);
    console.log(`   Expiring Soon (7 days): ${result.expiringSoon[0]?.count || 0}`);

    return result;
  } catch (error) {
    console.error('❌ Error getting subscription stats:', error);
    return null;
  }
};

// Function to send expiration warnings (placeholder for future email integration)
const sendExpirationWarnings = async () => {
  try {
    const now = new Date();
    const warningDate = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000); // 3 days from now
    
    const usersExpiringSoon = await User.find({
      isSubscribed: true,
      subscriptionExpiresAt: { 
        $gt: now,
        $lt: warningDate
      }
    });

    console.log(`📧 Found ${usersExpiringSoon.length} users with subscriptions expiring soon`);
    
    // TODO: Implement email notifications
    // usersExpiringSoon.forEach(user => {
    //   sendExpirationWarningEmail(user);
    // });

  } catch (error) {
    console.error('❌ Error sending expiration warnings:', error);
  }
};

// Schedule the subscription checks
const scheduleSubscriptionChecks = () => {
  // Check for expired subscriptions every hour
  setInterval(checkExpiredSubscriptions, 60 * 60 * 1000);
  
  // Get subscription stats daily
  setInterval(getSubscriptionStats, 24 * 60 * 60 * 1000);
  
  // Send expiration warnings daily
  setInterval(sendExpirationWarnings, 24 * 60 * 60 * 1000);
  
  console.log('⏰ Subscription scheduler started');
};

module.exports = {
  checkExpiredSubscriptions,
  getSubscriptionStats,
  sendExpirationWarnings,
  scheduleSubscriptionChecks
}; 