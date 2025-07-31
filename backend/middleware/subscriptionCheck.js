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

    // Check if subscription has expired
    if (user.isSubscribed && user.subscriptionExpiresAt && new Date() > user.subscriptionExpiresAt) {
      // Update user subscription status
      user.isSubscribed = false;
      user.subscriptionExpiresAt = null;
      user.subscription = {
        ...user.subscription,
        isActive: false,
        endDate: null
      };
      user.subscriptionPlan = null;
      
      await user.save();
      
      console.log(`🔄 User ${user.email} subscription expired and has been deactivated`);
      
      // Add subscription status to request for frontend use
      req.user.isSubscribed = false;
      req.user.subscriptionExpiresAt = null;
    } else {
      // Update request user object with current subscription status
      req.user.isSubscribed = user.isSubscribed;
      req.user.subscriptionExpiresAt = user.subscriptionExpiresAt;
    }

    next();
  } catch (error) {
    console.error('Error checking subscription expiration:', error);
    next(); // Continue even if there's an error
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
  requireActiveSubscription
}; 