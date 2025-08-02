// Import Promo model
const Promo = require("../models/Promo");
const Payment = require("../models/Payment");
const User = require("../models/User");
const Subscription = require("../models/Subscription");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");
const PaymentRequest = require("../models/PaymentRequest"); // Added PaymentRequest model

// @desc    Process a payment
// @route   POST /api/payments/process
// @access  Private
exports.processPayment = asyncHandler(async (req, res, next) => {
  let { amount, paymentMethod, subscriptionPlan, promoCode } = req.body;

  // Check if required fields are present
  if (!amount) {
    // Use default values based on subscription plan if amount is missing
    if (subscriptionPlan === "monthly") {
      amount = 500;
    } else if (subscriptionPlan === "yearly") {
      amount = 5000;
    } else {
      return next(new ErrorResponse("Amount is required", 400));
    }
  }

  if (!paymentMethod) {
    return next(new ErrorResponse("Payment method is required", 400));
  }

  if (!subscriptionPlan) {
    return next(new ErrorResponse("Subscription plan is required", 400));
  }

  // Calculate subscription duration based on plan
  const durationDays = subscriptionPlan === "monthly" ? 30 : 365;
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + durationDays);

  // Log the data before creating the record
  console.log("Creating payment with:", {
    user: req.user.id,
    amount,
    paymentMethod,
    subscriptionPlan,
    expiryDate,
  });

  // Create payment record with explicit amount
  const payment = await Payment.create({
    user: req.user.id,
    amount: Number(amount), // Ensure amount is a number
    paymentMethod,
    status: "completed",
    subscriptionPlan,
    promoCode,
    expiryDate,
    transactionId: `TRANS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
  });

  // If payment is for a subscription, create/update subscription
  if (subscriptionPlan) {
    // Calculate subscription duration based on plan
    const durationDays = subscriptionPlan === "monthly" ? 30 : 365;
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    // Check if user already has a subscription
    let subscription = await Subscription.findOne({ user: req.user.id });

    if (subscription) {
      // Update existing subscription
      subscription.planType = subscriptionPlan;
      subscription.status = "active";
      subscription.startDate = new Date();
      subscription.endDate = endDate;
      subscription.paymentHistory.push({
        paymentId: payment._id,
        amount: amount,
        date: new Date(),
      });
      await subscription.save();
    } else {
      // Create new subscription
      subscription = await Subscription.create({
        user: req.user.id,
        planType: subscriptionPlan,
        status: "active",
        startDate: new Date(),
        endDate,
        paymentHistory: [
          {
            paymentId: payment._id,
            amount: amount,
            date: new Date(),
          },
        ],
      });
    }

    // Update user subscription status
    await User.findByIdAndUpdate(req.user.id, {
      isSubscribed: true,
      subscriptionPlan,
      subscriptionId: subscription._id,
    });

    // Add subscription to payment response
    payment.subscription = subscription._id;
    await payment.save();
  }

  res.status(200).json({
    success: true,
    data: payment,
  });
});

// @desc    Verify a payment
// @route   GET /api/payments/verify/:paymentId
// @access  Private
exports.verifyPayment = asyncHandler(async (req, res, next) => {
  const payment = await Payment.findById(req.params.paymentId);

  if (!payment) {
    return next(new ErrorResponse("Payment not found", 404));
  }

  // Check if payment belongs to user
  if (payment.user.toString() !== req.user.id && req.user.role !== "admin") {
    return next(
      new ErrorResponse("Not authorized to access this payment", 401)
    );
  }

  res.status(200).json({
    success: true,
    data: payment,
  });
});

// @desc    Get user payment history
// @route   GET /api/payments/history
// @access  Private
exports.getPaymentHistory = asyncHandler(async (req, res, next) => {
  const payments = await Payment.find({ user: req.user.id }).sort({
    createdAt: -1,
  });

  res.status(200).json({
    success: true,
    count: payments.length,
    data: payments,
  });
});

// @desc    Get all payments (admin)
// @route   GET /api/payments
// @access  Private/Admin
exports.getAllPayments = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Payment.countDocuments();

  const payments = await Payment.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .skip(startIndex)
    .limit(limit);

  // Pagination result
  const pagination = {};

  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit,
    };
  }

  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit,
    };
  }

  res.status(200).json({
    success: true,
    count: payments.length,
    pagination,
    data: payments,
  });
});

// @desc    Get single payment
// @route   GET /api/payments/:id
// @access  Private/Admin
exports.getPaymentById = asyncHandler(async (req, res, next) => {
  const payment = await Payment.findById(req.params.id).populate(
    "user",
    "name email"
  );

  if (!payment) {
    return next(
      new ErrorResponse(`No payment found with id ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: payment,
  });
});

// @desc    Create payment (admin)
// @route   POST /api/payments
// @access  Private/Admin
exports.createPayment = asyncHandler(async (req, res, next) => {
  // Validate user exists
  const user = await User.findById(req.body.user);
  if (!user) {
    return next(
      new ErrorResponse(`No user found with id ${req.body.user}`, 404)
    );
  }

  const payment = await Payment.create(req.body);

  res.status(201).json({
    success: true,
    data: payment,
  });
});

// @desc    Update payment
// @route   PUT /api/payments/:id
// @access  Private/Admin
exports.updatePayment = asyncHandler(async (req, res, next) => {
  let payment = await Payment.findById(req.params.id);

  if (!payment) {
    return next(
      new ErrorResponse(`No payment found with id ${req.params.id}`, 404)
    );
  }

  payment = await Payment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: payment,
  });
});

// @desc    Delete payment
// @route   DELETE /api/payments/:id
// @access  Private/Admin
exports.deletePayment = asyncHandler(async (req, res, next) => {
  const payment = await Payment.findById(req.params.id);

  if (!payment) {
    return next(
      new ErrorResponse(`No payment found with id ${req.params.id}`, 404)
    );
  }

  await payment.remove();

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Get payment analytics
// @route   GET /api/payments/analytics
// @access  Private/Admin
exports.getPaymentAnalytics = asyncHandler(async (req, res, next) => {
  // Get total revenue
  const totalResult = await Payment.aggregate([
    { $match: { status: "completed" } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  const totalRevenue = totalResult.length > 0 ? totalResult[0].total : 0;

  // Get revenue by subscription plan
  const revenueByPlan = await Payment.aggregate([
    { $match: { status: "completed", subscriptionPlan: { $exists: true } } },
    { $group: { _id: "$subscriptionPlan", total: { $sum: "$amount" } } },
  ]);

  // Get revenue by month (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const revenueByMonth = await Payment.aggregate([
    {
      $match: {
        status: "completed",
        createdAt: { $gte: sixMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  // Format month data for easier frontend consumption
  const formattedMonthData = revenueByMonth.map((item) => ({
    month: `${item._id.year}-${item._id.month.toString().padStart(2, "0")}`,
    total: item.total,
  }));

  // Get payment count by status
  const paymentsByStatus = await Payment.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  // Get payment count by method
  const paymentsByMethod = await Payment.aggregate([
    { $group: { _id: "$method", count: { $sum: 1 } } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalRevenue,
      revenueByPlan,
      revenueByMonth: formattedMonthData,
      paymentsByStatus,
      paymentsByMethod,
    },
  });
});

// @desc    Submit payment proof and update subscription
// @route   POST /api/payment-proof
// @access  Private
exports.submitPaymentProof = async (req, res) => {
  try {
    const { name, email, amount, paymentDate, paymentTime, subscriptionPlan } = req.body;
    const receipt = req.file;

    console.log('🔄 Payment proof submission started');
    console.log('📋 Request body:', req.body);
    console.log('📁 Request file:', req.file);

    // Validate required fields
    if (!name || !email || !amount || !paymentDate || !paymentTime || !receipt) {
      console.log('❌ Missing required fields:', { 
        name: !!name, 
        email: !!email, 
        amount: !!amount, 
        paymentDate: !!paymentDate,
        paymentTime: !!paymentTime,
        receipt: !!receipt
      });
      return res.status(400).json({
        success: false,
        message: "All fields are required including receipt, date, and time"
      });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Validate amount (should be 500 PKR for monthly plan)
    if (parseFloat(amount) !== 500) {
      return res.status(400).json({
        success: false,
        message: "Amount must be 500 PKR for monthly plan"
      });
    }

    console.log('✅ Found user:', user.email);
    console.log('📋 Selected plan: Monthly Plan, Price: 500 PKR');

    // Combine date and time to create proper datetime
    const combinedDateTime = new Date(`${paymentDate}T${paymentTime}`);
    console.log('📅 Combined date/time:', combinedDateTime);

    // Create payment request (without subscription plan fields)
    const paymentRequestData = {
      userId: user._id,
      name,
      email,
      amount: parseFloat(amount),
      paymentDate: combinedDateTime,
      receiptImage: receipt.filename,
      status: 'pending'
    };

    console.log('📝 Creating payment request with data:', paymentRequestData);
    const paymentRequest = await PaymentRequest.create(paymentRequestData);
    console.log('✅ Payment request created:', paymentRequest._id);

    // Calculate subscription end date (30 days from now)
    const subscriptionEndDate = new Date();
    subscriptionEndDate.setDate(subscriptionEndDate.getDate() + 30);

    // Update user subscription
    user.subscription = {
      plan: 'monthly',
      isActive: true,
      startDate: new Date(),
      endDate: subscriptionEndDate,
      autoRenew: false
    };

    await user.save();
    console.log('✅ User subscription updated to monthly');

    // Send notification to admin about the payment request
    try {
      const sendEmail = require('../utils/sendEmail');
      const adminUsers = await User.find({ role: 'admin' });
      
      for (const admin of adminUsers) {
        await sendEmail({
          email: admin.email,
          subject: 'New Payment Proof Submission',
          message: `
            A new payment proof has been submitted:
            
            User: ${name} (${email})
            Plan: Monthly Plan - monthly
            Amount: ${amount} PKR
            Payment Date: ${combinedDateTime.toLocaleString()}
            Duration: 30 days
            
            Please review the payment proof in the admin dashboard.
          `
        });
      }
      console.log('📧 Admin notifications sent');
    } catch (emailError) {
      console.error('❌ Error sending admin notifications:', emailError);
    }

    res.status(200).json({
      success: true,
      message: "Payment proof submitted successfully. Your subscription has been updated to monthly plan.",
      data: {
        paymentRequestId: paymentRequest._id,
        subscription: user.subscription,
        plan: {
          name: 'Monthly Plan',
          type: 'monthly',
          duration: 30,
          price: 500
        }
      }
    });

  } catch (error) {
    console.error('❌ Payment proof submission error:', error);
    console.error('❌ Error details:', { name: error.name, message: error.message, stack: error.stack });
    res.status(500).json({
      success: false,
      message: "Error submitting payment proof",
      error: error.message
    });
  }
};
