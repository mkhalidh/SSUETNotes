const User = require("../models/User");

// Middleware to check and update subscription status
const checkSubscriptionExpiration = async (req, res, next) => {
  try {
    if (!req.user) {
      return next();
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return next();
    }

    // Check if trial has expired and update status
    if (user.subscription.plan === "trial" && user.subscription.isActive) {
      if (new Date() > user.subscription.endDate) {
        // Trial has expired, update status
        user.subscription.isActive = false;
        await user.save();
        
        console.log(`🔄 User ${user.email} trial expired`);
        
        // Update request user object
        req.user.subscription = user.subscription;
      }
    }

    // Check if paid subscription has expired
    if ((user.subscription.plan === "monthly" || user.subscription.plan === "yearly") && 
        user.subscription.isActive && 
        new Date() > user.subscription.endDate) {
      
      user.subscription.isActive = false;
      await user.save();
      
      console.log(`🔄 User ${user.email} subscription expired`);
      
      // Update request user object
      req.user.subscription = user.subscription;
    }

    next();
  } catch (error) {
    console.error('Error checking subscription expiration:', error);
    next(); // Continue even if there's an error
  }
};

// Middleware to require video access (trial or paid subscription)
const requireVideoAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "Authentication required"
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    // Check if user can access videos
    if (!user.canAccessVideos()) {
      return res.status(403).json({
        success: false,
        error: "Video access restricted",
        message: "Your trial has expired. Please pay 500 PKR for the monthly plan to access all videos.",
        requiresPayment: true,
        trialExpired: user.subscription.plan === "trial" && !user.isInTrialPeriod()
      });
    }

    next();
  } catch (error) {
    console.error('Error checking video access:', error);
    return res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

// Middleware to require active subscription for certain routes
const requireActiveSubscription = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "Authentication required"
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    // Check if subscription has expired
    if (user.isSubscribed && user.subscriptionExpiresAt && new Date() > user.subscriptionExpiresAt) {
      // Deactivate expired subscription
      user.isSubscribed = false;
      user.subscriptionExpiresAt = null;
      user.subscription = {
        ...user.subscription,
        isActive: false,
        endDate: null
      };
      user.subscriptionPlan = null;
      
      await user.save();
    }

    // Check if user has active subscription
    if (!user.isSubscribed || !user.subscriptionExpiresAt || new Date() > user.subscriptionExpiresAt) {
      return res.status(403).json({
        success: false,
        error: "Active subscription required",
        subscriptionRequired: true
      });
    }

    next();
  } catch (error) {
    console.error('Error checking subscription requirement:', error);
    return res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

module.exports = {
  checkSubscriptionExpiration,
  requireActiveSubscription,
  requireVideoAccess
}; 