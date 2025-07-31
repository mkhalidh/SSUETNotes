const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect routes
exports.protect = async (req, res, next) => {
  let token;

  // Check for token in headers
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    // Set token from Bearer token in header
    token = req.headers.authorization.split(" ")[1];
  }

  // Check if token exists
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized to access this route",
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Add user to req object
    req.user = await User.findById(decoded.id);

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Not authorized to access this route",
    });
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`,
      });
    }
    next();
  };
};

// Check subscription status
exports.checkSubscription = (minimumTier) => {
  return (req, res, next) => {
    const subscriptionTiers = ["free", "basic", "premium"];
    const userTierIndex = subscriptionTiers.indexOf(req.user.subscription);
    const requiredTierIndex = subscriptionTiers.indexOf(minimumTier);

    // Check if user's subscription is less than required
    if (userTierIndex < requiredTierIndex) {
      return res.status(403).json({
        success: false,
        message: `This resource requires a ${minimumTier} subscription`,
      });
    }

    // Check if user's subscription has expired
    if (
      req.user.subscriptionExpiry &&
      req.user.subscriptionExpiry < Date.now()
    ) {
      return res.status(403).json({
        success: false,
        message: "Your subscription has expired",
      });
    }

    next();
  };
};

// Admin-only middleware
exports.admin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access only',
    });
  }
  next();
};
