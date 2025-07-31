const User = require("../models/User");
const Payment = require("../models/Payment");
const crypto = require("crypto");
const axios = require("axios");
const Subscription = require("../models/Subscription");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");
const sendEmail = require("../utils/sendEmail");
const sendWhatsApp = require("../utils/sendWhatsApp");
const mongoose = require("mongoose");
const SubscriptionPlan = require("../models/SubscriptionPlan");
// Add Stripe integration
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const { v4: uuidv4 } = require("uuid");

/**
 * Calculate subscription expiry date based on plan type
 * @param {string} planType - Type of subscription plan
 * @returns {Date} - Expiry date
 */
const calculateExpiryDate = (planType) => {
  const today = new Date();
  const expiryDate = new Date(today);
  
  switch (planType.toLowerCase()) {
    case 'monthly':
      expiryDate.setMonth(today.getMonth() + 1);
      break;
    case 'quarterly':
      expiryDate.setMonth(today.getMonth() + 3);
      break;
    case 'biannual':
      expiryDate.setMonth(today.getMonth() + 6);
      break;
    case 'annual':
      expiryDate.setFullYear(today.getFullYear() + 1);
      break;
    default:
      // Default to monthly if plan type is unknown
      expiryDate.setMonth(today.getMonth() + 1);
  }
  
  return expiryDate;
};

// Helper function to generate a unique order ID
const generateOrderId = () => {
  return `ORD-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
};

// @desc    Get subscription pricing
// @route   GET /api/subscription/pricing
// @access  Public
exports.getPricing = async (req, res) => {
  try {
    const pricing = {
      monthly: {
        plan: "monthly",
        name: "Monthly Subscription",
        price: 500, // PKR
        description: "Full access to all course materials for one month",
      },
      yearly: {
        plan: "yearly",
        name: "Yearly Subscription",
        price: 5000, // PKR
        description:
          "Full access to all course materials for one year (Save 17%)",
      },
      trial: {
        plan: "trial",
        name: "7-Day Free Trial",
        price: 0,
        description: "Try our premium features for 7 days",
      },
    };

    res.status(200).json({
      success: true,
      data: pricing,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching subscription pricing",
      error: error.message,
    });
  }
};

// @desc    Get user subscription status
// @route   GET /api/subscription/status
// @access  Private
exports.getSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Calculate subscription status
    const isActive = user.hasActiveSubscription();
    const isInTrial = user.isInTrialPeriod();

    let daysRemaining = 0;
    if (isActive && user.subscriptionExpiry) {
      const now = new Date();
      const expiry = new Date(user.subscriptionExpiry);
      daysRemaining = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
    } else if (isInTrial && user.trialEnds) {
      const now = new Date();
      const trialEnd = new Date(user.trialEnds);
      daysRemaining = Math.ceil((trialEnd - now) / (1000 * 60 * 60 * 24));
    }

    // Get last payment
    const lastPayment = await Payment.findOne({
      user: user._id,
      status: "completed",
    }).sort({ paymentDate: -1 });

    res.status(200).json({
      success: true,
      data: {
        subscription: user.subscription,
        subscriptionType: user.subscriptionType,
        isActive,
        isInTrial,
        daysRemaining,
        expiry: user.subscriptionExpiry,
        trialEnds: user.trialEnds,
        lastPayment: lastPayment
          ? {
              amount: lastPayment.amount,
              method: lastPayment.paymentMethod,
              date: lastPayment.paymentDate,
              plan: lastPayment.subscriptionPlan,
            }
          : null,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching subscription status",
      error: error.message,
    });
  }
};

// @desc    Start trial period
// @route   POST /api/subscription/start-trial
// @access  Private
exports.startTrial = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if user already had a trial
    if (user.isTrial || user.subscription !== "free") {
      return res.status(400).json({
        success: false,
        message:
          "You have already used your trial period or have an active subscription",
      });
    }

    // Set trial period
    const trialEndDate = calculateExpiryDate("trial");

    user.isTrial = true;
    user.trialEnds = trialEndDate;
    user.subscription = "premium"; // Give premium features during trial
    user.subscriptionType = "trial";

    await user.save();

    // Create a payment record for the trial
    await Payment.create({
      user: user._id,
      amount: 0,
      paymentMethod: "trial",
      status: "completed",
      subscriptionPlan: "trial",
      transactionId: `TRIAL-${user._id}-${Date.now()}`,
      expiryDate: trialEndDate,
    });

    res.status(200).json({
      success: true,
      message: "Your 7-day free trial has started",
      data: {
        subscription: user.subscription,
        trialEnds: user.trialEnds,
        daysRemaining: 7,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error starting trial period",
      error: error.message,
    });
  }
};

// @desc    Initialize JazzCash payment
// @route   POST /api/subscription/initialize-jazzcash
// @access  Private
exports.initializeJazzCash = async (req, res) => {
  try {
    const { planType } = req.body;

    if (!planType || !["monthly", "yearly"].includes(planType)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid subscription plan (monthly or yearly)",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get plan pricing
    const plans = {
      monthly: 500,
      yearly: 5000,
    };

    const amount = plans[planType];
    const orderId = generateOrderId();
    const expiryDate = calculateExpiryDate(planType);

    // Create payment record with pending status
    const payment = await Payment.create({
      user: user._id,
      amount,
      paymentMethod: "JazzCash",
      status: "pending",
      subscriptionPlan: planType,
      transactionId: orderId,
      expiryDate,
      orderDetails: {
        orderId,
        amount,
        plan: planType,
        customerInfo: {
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
      },
    });

    // Here would be the actual JazzCash API integration
    // For this example, we're using a simulated response
    // In production, you would make an API call to JazzCash

    // Simulated JazzCash payment URL and details
    const paymentDetails = {
      merchantId: "YOUR_MERCHANT_ID", // Replace with actual merchant ID
      paymentUrl: `https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform?orderId=${orderId}`,
      orderId: orderId,
      amount: amount,
      description: `Subscription: ${planType} plan`,
      customerInfo: {
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    };

    res.status(200).json({
      success: true,
      message: "Payment initialized",
      data: {
        paymentId: payment._id,
        paymentDetails,
        redirectUrl: paymentDetails.paymentUrl,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error initializing payment",
      error: error.message,
    });
  }
};

// @desc    Initialize EasyPaisa payment
// @route   POST /api/subscription/initialize-easypaisa
// @access  Private
exports.initializeEasyPaisa = async (req, res) => {
  try {
    const { planType } = req.body;

    if (!planType || !["monthly", "yearly"].includes(planType)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid subscription plan (monthly or yearly)",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get plan pricing
    const plans = {
      monthly: 500,
      yearly: 5000,
    };

    const amount = plans[planType];
    const orderId = generateOrderId();
    const expiryDate = calculateExpiryDate(planType);

    // Create payment record with pending status
    const payment = await Payment.create({
      user: user._id,
      amount,
      paymentMethod: "EasyPaisa",
      status: "pending",
      subscriptionPlan: planType,
      transactionId: orderId,
      expiryDate,
      orderDetails: {
        orderId,
        amount,
        plan: planType,
        customerInfo: {
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
      },
    });

    // Prepare EasyPaisa API request
    const merchantId = process.env.EASYPAISA_MERCHANT_ID;
    const merchantKey = process.env.EASYPAISA_MERCHANT_KEY;
    const timestamp = Math.floor(Date.now() / 1000).toString();

    // Generate hash for security
    const hashString = `${merchantId}${orderId}${amount}${merchantKey}${timestamp}`;
    const hash = crypto.createHash("sha256").update(hashString).digest("hex");

    const easyPaisaPayload = {
      merchantId,
      storeId: merchantId, // Usually same as merchantId
      orderId,
      transactionAmount: amount,
      mobileAccountNo: user.phone,
      emailAddress: user.email,
      transactionType: "MA", // MA for Mobile Account
      tokenExpiry: "20240331", // Format: YYYYMMDD
      bankIdentificationNumber: "0001",
      merchantHashedReq: hash,
      timestamp,
    };

    // Make request to EasyPaisa API
    const response = await axios.post(
      process.env.EASYPAISA_API_URL,
      easyPaisaPayload,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }
    );

    // Update payment record with EasyPaisa response
    payment.responseData = response.data;
    await payment.save();

    res.status(200).json({
      success: true,
      message: "Payment initialized",
      data: {
        paymentId: payment._id,
        paymentDetails: response.data,
        redirectUrl: response.data.paymentUrl || response.data.redirectUrl,
      },
    });
  } catch (error) {
    console.error("EasyPaisa initialization error:", error);
    res.status(500).json({
      success: false,
      message: "Error initializing payment",
      error: error.message,
    });
  }
};

// @desc    Initialize SadaPay payment
// @route   POST /api/subscription/initialize-sadapay
// @access  Private
exports.initializeSadaPay = async (req, res) => {
  try {
    const { planType } = req.body;

    if (!planType || !["monthly", "yearly"].includes(planType)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid subscription plan (monthly or yearly)",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get plan pricing
    const plans = {
      monthly: 500,
      yearly: 5000,
    };

    const amount = plans[planType];
    const orderId = generateOrderId();
    const expiryDate = calculateExpiryDate(planType);

    // Create payment record with pending status
    const payment = await Payment.create({
      user: user._id,
      amount,
      paymentMethod: "SadaPay",
      status: "pending",
      subscriptionPlan: planType,
      transactionId: orderId,
      expiryDate,
      orderDetails: {
        orderId,
        amount,
        plan: planType,
        customerInfo: {
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
      },
    });

    // Here would be the actual SadaPay API integration
    // For this example, we're using a simulated response
    // In production, you would make an API call to SadaPay

    // Simulated SadaPay payment URL and details
    const paymentDetails = {
      merchantId: "YOUR_MERCHANT_ID", // Replace with actual merchant ID
      paymentUrl: `https://sandbox.sadapay.pk/checkout?orderId=${orderId}`,
      orderId: orderId,
      amount: amount,
      description: `Subscription: ${planType} plan`,
      customerInfo: {
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    };

    res.status(200).json({
      success: true,
      message: "Payment initialized",
      data: {
        paymentId: payment._id,
        paymentDetails,
        redirectUrl: paymentDetails.paymentUrl,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error initializing payment",
      error: error.message,
    });
  }
};

// @desc    Process payment webhook/callback
// @route   POST /api/subscription/payment-callback
// @access  Public (Protected by webhook signature)
exports.processPaymentCallback = async (req, res) => {
  try {
    // In a real implementation, you would:
    // 1. Verify the webhook signature or API callback
    // 2. Extract the payment details from the payload

    const { paymentMethod, orderId, amount, status, transactionId } = req.body;

    // Find the pending payment by orderId
    const payment = await Payment.findOne({ transactionId: orderId });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Update payment status based on callback
    payment.status = status === "success" ? "completed" : "failed";
    payment.responseData = req.body;

    await payment.save();

    // If payment successful, update user subscription
    if (status === "success") {
      const user = await User.findById(payment.user);

      if (user) {
        user.subscription = "premium";
        user.subscriptionType = payment.subscriptionPlan;
        user.subscriptionExpiry = payment.expiryDate;
        user.isTrial = false;

        await user.save();
      }
    }

    res.status(200).json({
      success: true,
      message: "Payment callback processed",
    });
  } catch (error) {
    console.error("Payment callback error:", error);
    res.status(500).json({
      success: false,
      message: "Error processing payment callback",
    });
  }
};

// @desc    Verify payment status (client polling)
// @route   GET /api/subscription/verify-payment/:paymentId
// @access  Private
exports.verifyPaymentStatus = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Authorize user
    if (payment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to access this payment",
      });
    }

    // In a real implementation, you might want to check the payment
    // status with the payment provider API directly

    // For demo purposes, simulate checking the payment status
    // In production, you would make an API call to the payment provider

    // Simulated verification (random success/failure for demo)
    if (payment.status === "pending") {
      // Simulate 80% success rate
      const isSuccess = Math.random() < 0.8;

      if (isSuccess) {
        payment.status = "completed";

        // Update user subscription
        const user = await User.findById(payment.user);

        if (user) {
          user.subscription = "premium";
          user.subscriptionType = payment.subscriptionPlan;
          user.subscriptionExpiry = payment.expiryDate;
          user.isTrial = false;

          await user.save();
        }
      } else {
        payment.status = "failed";
      }

      await payment.save();
    }

    res.status(200).json({
      success: true,
      data: {
        status: payment.status,
        paymentMethod: payment.paymentMethod,
        amount: payment.amount,
        plan: payment.subscriptionPlan,
        expiry: payment.expiryDate,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error verifying payment status",
      error: error.message,
    });
  }
};

// @desc    Get payment history
// @route   GET /api/subscription/payment-history
// @access  Private
exports.getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({
      user: req.user.id,
    }).sort({ paymentDate: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching payment history",
      error: error.message,
    });
  }
};

// @desc    Cancel subscription
// @route   POST /api/subscription/cancel
// @access  Private
exports.cancelSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Keep current subscription until expiry, just prevent auto-renewal
    // You might want to handle this differently based on your business logic

    // For demonstration, we'll update a flag that would prevent renewal
    user.autoRenew = false;

    await user.save();

    res.status(200).json({
      success: true,
      message:
        "Your subscription has been canceled. You will have access until the current period ends.",
      data: {
        subscription: user.subscription,
        expiry: user.subscriptionExpiry,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error canceling subscription",
      error: error.message,
    });
  }
};

// @desc    Get all subscriptions
// @route   GET /api/v1/subscriptions
// @access  Private (Admin)
exports.getSubscriptions = asyncHandler(async (req, res, next) => {
  res.status(200).json(res.advancedResults);
});

// @desc    Get active subscriptions
// @route   GET /api/v1/subscriptions/active
// @access  Private (Admin)
exports.getActiveSubscriptions = asyncHandler(async (req, res, next) => {
  const currentDate = new Date();

  const subscriptions = await Subscription.find({
    status: "active",
    endDate: { $gt: currentDate },
  }).populate({
    path: "user",
    select: "name email whatsapp",
  });

  res.status(200).json({
    success: true,
    count: subscriptions.length,
    data: subscriptions,
  });
});

// @desc    Get subscriptions expiring soon
// @route   GET /api/subscription/expiring
// @access  Admin
exports.getExpiringSubscriptions = asyncHandler(async (req, res, next) => {
  // Default to 30 days if not specified
  const daysThreshold = parseInt(req.query.days) || 30;
  
  // Calculate the date threshold
  const thresholdDate = new Date();
  thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);
  
  // Find subscriptions that will expire within the threshold
  const expiringSubscriptions = await Subscription.find({
    status: "active",
    endDate: { $lte: thresholdDate, $gte: new Date() }
  }).populate({
    path: 'user',
    select: 'name email phone lastLogin'
  }).sort({ endDate: 1 }); // Sort by expiration date
  
  // Calculate days remaining for each subscription
  const subscriptionsWithDetails = expiringSubscriptions.map(subscription => {
    const daysRemaining = Math.ceil((subscription.endDate - new Date()) / (1000 * 60 * 60 * 24));
    
    return {
      _id: subscription._id,
      plan: subscription.plan,
      startDate: subscription.startDate,
      endDate: subscription.endDate,
      daysRemaining,
      autoRenew: subscription.autoRenew,
      user: subscription.user,
      lastAccessed: subscription.lastAccessed,
      notificationsSent: subscription.notificationsSent
    };
  });

  res.status(200).json({
    success: true,
    count: subscriptionsWithDetails.length,
    data: subscriptionsWithDetails
  });
});

// @desc    Get user subscription
// @route   GET /api/v1/subscriptions/me
// @access  Private
exports.getMySubscription = asyncHandler(async (req, res, next) => {
  const subscription = await Subscription.findOne({
    user: req.user.id,
    status: { $in: ["active", "trial"] },
  });

  if (!subscription) {
    return next(new ErrorResponse("No active subscription found", 404));
  }

  res.status(200).json({
    success: true,
    data: subscription,
  });
});

// @desc    Create new subscription
// @route   POST /api/v1/subscriptions
// @access  Private (Admin)
exports.createSubscription = asyncHandler(async (req, res, next) => {
  // Check if user already has an active subscription
  const existingSubscription = await Subscription.findOne({
    user: req.body.user,
    status: { $in: ["active", "trial"] },
  });

  if (existingSubscription) {
    return next(
      new ErrorResponse("User already has an active subscription", 400)
    );
  }

  // Handle plan - could be either an ID or a type string like "monthly"
  let planId = req.body.plan;
  let planType = req.body.planType;
  
  // If plan is a string like "monthly", "yearly", etc., find the corresponding plan
  if (typeof planId === 'string' && !mongoose.Types.ObjectId.isValid(planId)) {
    // This is not an ObjectId, so it's likely a plan type like "monthly"
    const planTypeString = planId;
    
    // Find the first active plan of this type
    const subscriptionPlan = await SubscriptionPlan.findOne({
      type: planTypeString,
      active: true
    });
    
    if (!subscriptionPlan) {
      return next(
        new ErrorResponse(`No active subscription plan found of type ${planTypeString}`, 404)
      );
    }
    
    planId = subscriptionPlan._id;
    planType = subscriptionPlan.type;
  } else if (!planType) {
    // If planType isn't provided but planId is a valid ObjectId
    const subscriptionPlan = await SubscriptionPlan.findById(planId);
    
    if (!subscriptionPlan) {
      return next(
        new ErrorResponse(`Subscription plan not found with id ${planId}`, 404)
      );
    }
    
    planType = subscriptionPlan.type;
  }
  
  // Calculate end date based on plan type and/or provided dates
  let startDate = new Date(req.body.startDate || Date.now());
  let endDate = req.body.endDate ? new Date(req.body.endDate) : null;
  
  if (!endDate) {
    // If no end date provided, calculate based on plan type
    endDate = new Date(startDate);
    
    if (planType === "monthly") {
    endDate.setMonth(endDate.getMonth() + 1);
    } else if (planType === "yearly") {
    endDate.setFullYear(endDate.getFullYear() + 1);
    } else if (planType === "trial") {
      endDate.setDate(endDate.getDate() + 7); // 7-day trial
  } else {
      return next(new ErrorResponse("Invalid subscription plan type", 400));
    }
  }

  // Create subscription
  const subscription = await Subscription.create({
    user: req.body.user,
    plan: planId,
    planType: planType,
    status: req.body.status || "active",
    startDate,
    endDate,
    autoRenew: req.body.autoRenew !== undefined ? req.body.autoRenew : true
  });

  // Update user's subscription status
  await User.findByIdAndUpdate(req.body.user, {
    isSubscribed: true,
    subscriptionPlan: planType
  });

  res.status(201).json({
    success: true,
    data: subscription,
  });
});

// @desc    Update subscription
// @route   PUT /api/v1/subscriptions/:id
// @access  Private (Admin)
exports.updateSubscription = asyncHandler(async (req, res, next) => {
  let subscription = await Subscription.findById(req.params.id);

  if (!subscription) {
    return next(
      new ErrorResponse(
        `Subscription not found with id of ${req.params.id}`,
        404
      )
    );
  }

  // If status is being updated to 'cancelled' or 'expired', update user's subscription status
  if (
    req.body.status &&
    (req.body.status === "cancelled" || req.body.status === "expired")
  ) {
    await User.findByIdAndUpdate(subscription.user, {
      isSubscribed: false,
    });
  }

  // If plan is being updated, recalculate end date
  if (req.body.plan && req.body.plan !== subscription.plan) {
    const startDate = new Date(req.body.startDate || subscription.startDate);
    let endDate;

    if (req.body.plan === "monthly") {
      endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + 1);
    } else if (req.body.plan === "yearly") {
      endDate = new Date(startDate);
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    req.body.endDate = endDate;

    // Update user's subscription plan
    await User.findByIdAndUpdate(subscription.user, {
      subscriptionPlan: req.body.plan,
    });
  }

  // Update subscription
  subscription = await Subscription.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: subscription,
  });
});

// @desc    Renew subscription
// @route   PUT /api/v1/subscriptions/:id/renew
// @access  Private (Admin)
exports.renewSubscription = asyncHandler(async (req, res, next) => {
  const subscription = await Subscription.findById(req.params.id);

  if (!subscription) {
    return next(
      new ErrorResponse(
        `Subscription not found with id of ${req.params.id}`,
        404
      )
    );
  }

  // Calculate new end date
  let newEndDate;
  if (subscription.plan === "monthly") {
    newEndDate = new Date(subscription.endDate);
    newEndDate.setMonth(newEndDate.getMonth() + 1);
  } else {
    newEndDate = new Date(subscription.endDate);
    newEndDate.setFullYear(newEndDate.getFullYear() + 1);
  }

  // Update subscription
  const updatedSubscription = await Subscription.findByIdAndUpdate(
    req.params.id,
    {
      endDate: newEndDate,
      status: "active",
      $push: {
        paymentHistory: {
          amount: req.body.amount,
          date: Date.now(),
          paymentId: req.body.paymentId,
          promo: req.body.promo || {
            applied: false,
          },
        },
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  // Update user's subscription status
  await User.findByIdAndUpdate(subscription.user, {
    isSubscribed: true,
    subscriptionPlan: subscription.plan,
  });

  // Send confirmation email
  const user = await User.findById(subscription.user);

  try {
    await sendEmail({
      email: user.email,
      subject: "Subscription Renewed Successfully",
      message: `Your ${
        subscription.plan
      } subscription has been renewed and is valid until ${newEndDate.toDateString()}.`,
    });

    // Record notification
    await subscription.recordNotification("renewal", "email");
  } catch (err) {
    console.log("Email could not be sent", err);
  }

  // Send WhatsApp notification if number exists
  if (user.whatsapp) {
    try {
      await sendWhatsApp({
        to: user.whatsapp,
        body: `Your ${
          subscription.plan
        } subscription has been renewed and is valid until ${newEndDate.toDateString()}.`,
      });

      // Record notification
      await subscription.recordNotification("renewal", "whatsapp");
    } catch (err) {
      console.log("WhatsApp message could not be sent", err);
    }
  }

  res.status(200).json({
    success: true,
    data: updatedSubscription,
  });
});

// @desc    Cancel subscription
// @route   PUT /api/v1/subscriptions/:id/cancel
// @access  Private
exports.cancelSubscription = asyncHandler(async (req, res, next) => {
  const subscription = await Subscription.findById(req.params.id);

  if (!subscription) {
    return next(
      new ErrorResponse(
        `Subscription not found with id of ${req.params.id}`,
        404
      )
    );
  }

  // Make sure user is subscription owner or admin
  if (
    subscription.user.toString() !== req.user.id &&
    req.user.role !== "admin"
  ) {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to cancel this subscription`,
        401
      )
    );
  }

  // Update subscription
  const updatedSubscription = await Subscription.findByIdAndUpdate(
    req.params.id,
    {
      status: "cancelled",
      autoRenew: false,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  // Update user's subscription status (they can still use until end date)
  await User.findByIdAndUpdate(subscription.user, {
    isSubscribed: true, // Keep true until end date
  });

  // Send confirmation email
  const user = await User.findById(subscription.user);

  try {
    await sendEmail({
      email: user.email,
      subject: "Subscription Cancelled",
      message: `Your ${
        subscription.plan
      } subscription has been cancelled. You will still have access until ${subscription.endDate.toDateString()}.`,
    });

    // Record notification
    await subscription.recordNotification("cancellation", "email");
  } catch (err) {
    console.log("Email could not be sent", err);
  }

  res.status(200).json({
    success: true,
    data: updatedSubscription,
  });
});
// @desc    Send renewal notifications
// @route   POST /api/subscription/send-notifications
// @access  Admin
exports.sendRenewalNotifications = asyncHandler(async (req, res, next) => {
  const { subscriptionIds, notificationType, notificationMethod } = req.body;
  
  if (!subscriptionIds || !Array.isArray(subscriptionIds) || subscriptionIds.length === 0) {
    return next(new ErrorResponse('Please provide subscription IDs for notifications', 400));
  }
  
  if (!notificationType || !['renewal', 'expiration'].includes(notificationType)) {
    return next(new ErrorResponse('Please provide a valid notification type (renewal or expiration)', 400));
  }
  
  if (!notificationMethod || !['email', 'whatsapp', 'both'].includes(notificationMethod)) {
    return next(new ErrorResponse('Please provide a valid notification method (email, whatsapp, or both)', 400));
  }
  
  const results = {
    total: subscriptionIds.length,
    successful: 0,
    failed: 0,
    details: []
  };
  
  // Process each subscription
  for (const subscriptionId of subscriptionIds) {
    try {
      const subscription = await Subscription.findById(subscriptionId).populate({
        path: 'user',
        select: 'name email phone'
      });
      
      if (!subscription) {
        results.failed++;
        results.details.push({
          subscriptionId,
          status: 'failed',
          message: 'Subscription not found'
        });
        continue;
      }
      
      // Send notifications based on specified method
      let emailSent = false;
      let whatsappSent = false;
      
      if (notificationMethod === 'email' || notificationMethod === 'both') {
        // Prepare email content based on notification type
        const subject = notificationType === 'renewal' 
          ? 'Your subscription is due for renewal' 
          : 'Your subscription is expiring soon';
          
      const daysRemaining = subscription.daysRemaining;
        
        const message = `
          <h1>Hello ${subscription.user.name},</h1>
          <p>${notificationType === 'renewal' 
            ? 'Your subscription is due for renewal soon.' 
            : `Your subscription will expire in ${daysRemaining} days.`}</p>
          <p>Subscription details:</p>
          <ul>
            <li>Plan: ${subscription.plan}</li>
            <li>End date: ${new Date(subscription.endDate).toLocaleDateString()}</li>
            <li>Auto-renew: ${subscription.autoRenew ? 'Enabled' : 'Disabled'}</li>
          </ul>
          <p>Please log in to your account to renew your subscription and continue enjoying our services.</p>
          <p>Thank you for being a valued subscriber!</p>
        `;
        
        // Send email
      try {
        await sendEmail({
            email: subscription.user.email,
            subject: subject,
            message: message
          });
          emailSent = true;
        } catch (error) {
          console.error(`Email notification failed for ${subscriptionId}:`, error);
        }
      }
      
      if (notificationMethod === 'whatsapp' || notificationMethod === 'both') {
        // Send WhatsApp notification if phone number available
        if (subscription.user.phone) {
          try {
            const daysRemaining = subscription.daysRemaining;
            const message = notificationType === 'renewal'
              ? `Your subscription is due for renewal. Please renew to continue accessing premium content.`
              : `Your subscription will expire in ${daysRemaining} days. Please renew to continue accessing premium content.`;
              
          await sendWhatsApp({
              to: subscription.user.phone,
              message: message
            });
            whatsappSent = true;
          } catch (error) {
            console.error(`WhatsApp notification failed for ${subscriptionId}:`, error);
          }
        }
      }
      
      // Record the notification in subscription history
      if (emailSent || whatsappSent) {
        if (emailSent) {
          subscription.notificationsSent.push({
            type: notificationType,
            medium: 'email',
            date: new Date()
          });
        }
        
        if (whatsappSent) {
          subscription.notificationsSent.push({
            type: notificationType,
            medium: 'whatsapp',
            date: new Date()
          });
        }
        
        await subscription.save();
        
        results.successful++;
        results.details.push({
          subscriptionId,
          status: 'success',
          methods: {
            email: emailSent,
            whatsapp: whatsappSent
          }
        });
      } else {
        results.failed++;
        results.details.push({
          subscriptionId,
          status: 'failed',
          message: 'Failed to send notifications'
        });
      }
    } catch (error) {
      results.failed++;
      results.details.push({
        subscriptionId,
        status: 'failed',
        message: error.message
      });
    }
  }

  res.status(200).json({
    success: true,
    data: results
  });
});

// @desc    Get a single notification history
// @route   GET /api/subscription/:id/notifications
// @access  Admin
exports.getNotificationHistory = asyncHandler(async (req, res, next) => {
  const subscription = await Subscription.findById(req.params.id).populate({
    path: 'user',
    select: 'name email'
  });
  
  if (!subscription) {
    return next(new ErrorResponse(`Subscription not found with id ${req.params.id}`, 404));
  }
  
  res.status(200).json({
    success: true,
    data: {
      subscription: {
        _id: subscription._id,
        plan: subscription.plan,
        status: subscription.status,
        endDate: subscription.endDate,
        daysRemaining: subscription.daysRemaining
      },
      user: subscription.user,
      notifications: subscription.notificationsSent.sort((a, b) => b.date - a.date)
    }
  });
});

// @desc    Get subscription analytics
// @route   GET /api/v1/subscriptions/analytics
// @access  Private (Admin)
exports.getSubscriptionAnalytics = asyncHandler(async (req, res, next) => {
  const analytics = await Subscription.aggregate([
    {
      $facet: {
        totalSubscriptions: [{ $count: "count" }],
        activeSubscriptions: [
          { $match: { status: "active", endDate: { $gt: new Date() } } },
          { $count: "count" },
        ],
        trialSubscriptions: [
          { $match: { status: "trial", endDate: { $gt: new Date() } } },
          { $count: "count" },
        ],
        expiringSubscriptions: [
          {
            $match: {
              status: "active",
              endDate: {
                $gt: new Date(),
                $lt: new Date(new Date().getTime() + 10 * 24 * 60 * 60 * 1000),
              },
            },
          },
          { $count: "count" },
        ],
        cancelledSubscriptions: [
          { $match: { status: "cancelled" } },
          { $count: "count" },
        ],
        expiredSubscriptions: [
          { $match: { status: "expired" } },
          { $count: "count" },
        ],
        byPlan: [{ $group: { _id: "$plan", count: { $sum: 1 } } }],
        monthlyGrowth: [
          {
            $project: {
              yearMonth: { $substrBytes: [{ $toString: "$createdAt" }, 0, 7] },
            },
          },
          { $group: { _id: "$yearMonth", count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ],
        revenueByMonth: [
          { $unwind: "$paymentHistory" },
          {
            $project: {
              yearMonth: {
                $substrBytes: [{ $toString: "$paymentHistory.date" }, 0, 7],
              },
              amount: "$paymentHistory.amount",
            },
          },
          {
            $group: {
              _id: "$yearMonth",
              totalRevenue: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
        recentSubscriptions: [
          { $sort: { createdAt: -1 } },
          { $limit: 10 },
          {
            $project: {
              user: 1,
              plan: 1,
              status: 1,
              startDate: 1,
              endDate: 1,
              createdAt: 1,
            },
          },
        ],
      },
    },
    {
      $project: {
        totalSubscriptions: {
          $ifNull: [{ $arrayElemAt: ["$totalSubscriptions.count", 0] }, 0],
        },
        activeSubscriptions: {
          $ifNull: [{ $arrayElemAt: ["$activeSubscriptions.count", 0] }, 0],
        },
        trialSubscriptions: {
          $ifNull: [{ $arrayElemAt: ["$trialSubscriptions.count", 0] }, 0],
        },
        expiringSubscriptions: {
          $ifNull: [{ $arrayElemAt: ["$expiringSubscriptions.count", 0] }, 0],
        },
        cancelledSubscriptions: {
          $ifNull: [{ $arrayElemAt: ["$cancelledSubscriptions.count", 0] }, 0],
        },
        expiredSubscriptions: {
          $ifNull: [{ $arrayElemAt: ["$expiredSubscriptions.count", 0] }, 0],
        },
        byPlan: 1,
        monthlyGrowth: 1,
        revenueByMonth: 1,
        recentSubscriptions: 1,
      },
    },
  ]);

  // Get detailed user information for recent subscriptions
  const recentSubscriptionsWithUserInfo = await Promise.all(
    analytics[0].recentSubscriptions.map(async (subscription) => {
      const user = await User.findById(subscription.user).select(
        "name email whatsapp"
      );
      return {
        ...subscription,
        user,
      };
    })
  );

  analytics[0].recentSubscriptions = recentSubscriptionsWithUserInfo;

  res.status(200).json({
    success: true,
    data: analytics[0],
  });
});

// @desc    Initialize Stripe payment
// @route   POST /api/subscription/initialize-stripe
// @access  Private
exports.initializeStripe = async (req, res) => {
  try {
    const { planType } = req.body;

    if (!planType || !["monthly", "yearly"].includes(planType)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid subscription plan (monthly or yearly)",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get plan pricing
    const plans = {
      monthly: 500, // PKR
      yearly: 5000, // PKR
    };

    const amount = plans[planType];
    const orderId = `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const expiryDate = calculateExpiryDate(planType);

    // Create a product and price in Stripe
    const product = await stripe.products.create({
      name: `SyedNotes ${planType.charAt(0).toUpperCase() + planType.slice(1)} Subscription`,
      description: `Access to all premium content for ${planType === "monthly" ? "one month" : "one year"}`,
    });

    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: amount * 100, // amount in cents
      currency: 'pkr',
    });

    // Create a checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: price.id,
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.STRIPE_SUCCESS_URL}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: process.env.STRIPE_CANCEL_URL,
      metadata: {
        userId: user._id.toString(),
        planType: planType,
        orderId: orderId,
      },
    });

    // Create payment record with pending status
    const payment = await Payment.create({
      user: user._id,
      amount,
      paymentMethod: "Stripe",
      status: "pending",
      subscriptionPlan: planType,
      transactionId: orderId,
      expiryDate,
      orderDetails: {
        orderId,
        amount,
        plan: planType,
        customerInfo: {
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
        stripeSessionId: session.id,
      },
    });

    res.status(200).json({
      success: true,
      message: "Payment initialized",
      data: {
        paymentId: payment._id,
        sessionId: session.id,
        checkoutUrl: session.url,
      },
    });
  } catch (error) {
    console.error("Stripe payment initialization error:", error);
    res.status(500).json({
      success: false,
      message: "Error initializing payment",
      error: error.message,
    });
  }
};

// @desc    Process Stripe webhook
// @route   POST /api/subscription/stripe-webhook
// @access  Public
exports.stripeWebhook = async (req, res) => {
  // Get the signature from the headers
  const signature = req.headers['stripe-signature'];

  let event;
  
  try {
    // Verify the event came from Stripe
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      
      // Get metadata from the session
      const { userId, planType, orderId } = session.metadata;
      
      // Find the payment record
      const payment = await Payment.findOne({ 
        transactionId: orderId,
        status: "pending" 
      });
      
      if (!payment) {
        console.error(`Payment record not found for order: ${orderId}`);
        return res.status(404).json({
          success: false,
          message: "Payment record not found",
        });
      }

      // Update payment status
      payment.status = "completed";
      payment.paymentDate = Date.now();
      await payment.save();
      
      // Get user and update subscription
      const user = await User.findById(userId);
      
      if (!user) {
        console.error(`User not found with id: ${userId}`);
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }
      
      // Set subscription end date based on plan
      const endDate = calculateExpiryDate(planType);
      
      // Update user with new subscription details
      user.isSubscribed = true;
      user.subscriptionPlan = planType;
      user.subscriptionExpiry = endDate;
      user.isVerified = true; // Enable user to download content
      user.verificationStatus = "approved";
      
      await user.save();
      
      // Try to find existing subscription
      let subscription = await Subscription.findOne({ user: userId, status: "active" });
      
      if (subscription) {
        // Update existing subscription
        subscription.planType = planType;
        subscription.endDate = endDate;
        subscription.status = "active";
        subscription.autoRenew = true;
        
        // Add to payment history
        subscription.paymentHistory.push({
          amount: payment.amount,
          date: new Date(),
          paymentId: payment._id
        });
        
        await subscription.save();
      } else {
        // Create new subscription document
        subscription = await Subscription.create({
          user: userId,
          planType: planType,
          status: "active",
          startDate: new Date(),
          endDate: endDate,
          autoRenew: true,
          paymentHistory: [{
            amount: payment.amount,
            date: new Date(),
            paymentId: payment._id
          }]
        });
        
        // Update user with subscription reference
        user.subscriptionId = subscription._id;
        await user.save();
      }
      
      // Send confirmation email
      try {
        await sendEmail({
          email: user.email,
          subject: "Subscription Payment Successful",
          message: `Your payment for the ${planType} plan was successful. Your subscription is valid until ${endDate.toDateString()}.`,
        });
      } catch (err) {
        console.log("Email could not be sent", err);
      }
      
      break;
      
    case 'payment_intent.payment_failed':
      // Handle failed payment if needed
      const paymentIntent = event.data.object;
      console.log(`❌ Payment failed: ${paymentIntent.last_payment_error?.message}`);
      break;
      
    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  // Return a 200 response to acknowledge receipt of the event
  res.status(200).json({ received: true });
};

// @desc    Get subscription plans
// @route   GET /api/subscription/plans
// @access  Private
exports.getSubscriptionPlans = async (req, res) => {
  try {
    // Get all active subscription plans
    const plans = await SubscriptionPlan.find({ active: true }).sort({ price: 1 });
    
    return res.status(200).json({
      success: true,
      data: plans
    });
  } catch (error) {
    console.error("Error fetching subscription plans:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscription plans"
    });
  }
};

// @desc    Verify checkout session
// @route   GET /api/subscription/verify-session/:sessionId
// @access  Private
exports.verifySession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: "Session ID is required"
      });
    }
    
    // Retrieve the session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found"
      });
    }
    
    // Check if payment is complete
    if (session.payment_status === 'paid') {
      return res.status(200).json({
        success: true,
        data: {
          sessionId,
          paymentStatus: session.payment_status,
          customerEmail: session.customer_details?.email,
          amountTotal: session.amount_total / 100, // Convert from cents
          status: 'success'
        }
      });
    } else {
      return res.status(200).json({
        success: true,
        data: {
          sessionId,
          paymentStatus: session.payment_status,
          status: 'pending'
        }
      });
    }
  } catch (error) {
    console.error("Error verifying session:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to verify payment session"
    });
  }
};

// @desc    Create checkout session for subscription
// @route   POST /api/subscription/create-checkout-session
// @access  Private
exports.createSession = async (req, res) => {
  try {
    const { planId } = req.body;
    
    if (!planId) {
      return res.status(400).json({
        success: false,
        message: "Plan ID is required"
      });
    }
    
    // Get the plan details
    const plan = await SubscriptionPlan.findById(planId);
    
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found"
      });
    }
    
    // Generate an order ID for tracking
    const orderId = `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    
    // Create a payment record with pending status
    const payment = await Payment.create({
      user: req.user.id,
      amount: plan.price,
      paymentMethod: 'stripe',
      status: 'pending',
      subscriptionPlan: plan.type,
      transactionId: orderId,
    });
    
    // Create a Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: plan.name,
              description: plan.description,
            },
            unit_amount: plan.price * 100, // Stripe uses cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/payment/stripe-redirect?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment/stripe-redirect?canceled=true`,
      customer_email: req.user.email,
      metadata: {
        userId: req.user.id,
        planType: plan.type,
        orderId: orderId,
      },
    });
    
    res.status(200).json({
      success: true,
      data: {
        sessionId: session.id,
        url: session.url,
      }
    });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    res.status(500).json({
      success: false,
      message: "Error creating checkout session"
    });
  }
};

