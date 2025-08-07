const PaymentRequest = require("../models/PaymentRequest");
const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");

// @desc    Submit payment proof
// @route   POST /api/payment-proof
// @access  Public (no auth required)
const submitPaymentProof = asyncHandler(async (req, res, next) => {
  const { name, email, amount, paymentDate } = req.body;
  
  // Validate required fields
  if (!name || !email || !amount || !paymentDate) {
    return next(new ErrorResponse("Please provide all required fields", 400));
  }
  
  // Validate amount
  if (isNaN(amount) || amount <= 0) {
    return next(new ErrorResponse("Please provide a valid amount", 400));
  }
  
  // Validate payment date
  const paymentDateObj = new Date(paymentDate);
  if (isNaN(paymentDateObj.getTime())) {
    return next(new ErrorResponse("Please provide a valid payment date", 400));
  }
  
  if (paymentDateObj > new Date()) {
    return next(new ErrorResponse("Payment date cannot be in the future", 400));
  }
  
  // Check if receipt image was uploaded
  if (!req.file) {
    return next(new ErrorResponse("Please upload a receipt image", 400));
  }
  
  // Try to find existing user by email
  let userId = null;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      userId = existingUser._id;
    }
  } catch (error) {
    // Continue without user ID if user not found
    console.log("No existing user found for email:", email);
  }
  
  // Create payment request
  const paymentRequest = await PaymentRequest.create({
    name,
    email,
    userId,
    amount: parseFloat(amount),
    paymentDate: paymentDateObj,
    receiptImage: req.file.filename
  });
  
  // Send notification to admin (you can implement this later)
  // await sendAdminNotification(paymentRequest);
  
  console.log(`📝 New payment request submitted: ${paymentRequest._id} by ${name} (${email})`);
  
  res.status(201).json({
    success: true,
    message: "Payment proof submitted successfully. We'll review it within 24 hours.",
    data: {
      id: paymentRequest._id,
      status: paymentRequest.status,
      submittedAt: paymentRequest.createdAt
    }
  });
});

// @desc    Get all payment requests (admin only)
// @route   GET /api/payment-requests
// @access  Private (admin only)
const getAllPaymentRequests = asyncHandler(async (req, res, next) => {
  const { status, page = 1, limit = 10, sort = "-createdAt" } = req.query;
  
  // Build query
  const query = {};
  if (status && ["pending", "approved", "rejected"].includes(status)) {
    query.status = status;
  }
  
  // Build sort object
  const sortObj = {};
  if (sort.startsWith("-")) {
    sortObj[sort.slice(1)] = -1;
  } else {
    sortObj[sort] = 1;
  }
  
  // Pagination
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;
  
  // Execute query
  const paymentRequests = await PaymentRequest.find(query)
    .populate("userId", "name email")
    .populate("processedBy", "name")
    .sort(sortObj)
    .skip(skip)
    .limit(limitNum);
  
  // Get total count for pagination
  const total = await PaymentRequest.countDocuments(query);
  
  res.status(200).json({
    success: true,
    count: paymentRequests.length,
    total,
    pagination: {
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum)
    },
    data: paymentRequests
  });
});

// @desc    Get single payment request (admin only)
// @route   GET /api/payment-requests/:id
// @access  Private (admin only)
const getPaymentRequest = asyncHandler(async (req, res, next) => {
  const paymentRequest = await PaymentRequest.findById(req.params.id)
    .populate("userId", "name email role")
    .populate("processedBy", "name");
  
  if (!paymentRequest) {
    return next(new ErrorResponse("Payment request not found", 404));
  }
  
  res.status(200).json({
    success: true,
    data: paymentRequest
  });
});

// @desc    Approve payment request (admin only)
// @route   PATCH /api/payment-requests/:id/approve
// @access  Private (admin only)
const approvePaymentRequest = asyncHandler(async (req, res, next) => {
  const { adminNotes } = req.body;
  
  const paymentRequest = await PaymentRequest.findById(req.params.id);
  
  if (!paymentRequest) {
    return next(new ErrorResponse("Payment request not found", 404));
  }
  
  if (paymentRequest.status !== "pending") {
    return next(new ErrorResponse("Payment request has already been processed", 400));
  }
  
  // Update payment request status
  paymentRequest.status = "approved";
  paymentRequest.processedBy = req.user.id;
  paymentRequest.processedAt = new Date();
  if (adminNotes) {
    paymentRequest.adminNotes = adminNotes;
  }
  
  await paymentRequest.save();
  
  // Update user subscription if user exists
  if (paymentRequest.userId) {
    const user = await User.findById(paymentRequest.userId);
    if (user) {
      const subscriptionExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days from now
      
      user.isSubscribed = true;
      user.subscriptionExpiresAt = subscriptionExpiresAt;
      user.subscription = {
        ...user.subscription,
        isActive: true,
        startDate: new Date(),
        endDate: subscriptionExpiresAt,
        plan: "monthly"
      };
      user.subscriptionPlan = "monthly";
      await user.save();
      
      console.log(`✅ User ${user.email} subscription activated until ${subscriptionExpiresAt}`);
    }
  }
  
  // Send notification to user (you can implement this later)
  // await sendUserNotification(paymentRequest, "approved");
  
  console.log(`✅ Payment request ${paymentRequest._id} approved by admin ${req.user.id}`);
  
  res.status(200).json({
    success: true,
    message: "Payment request approved successfully",
    data: paymentRequest
  });
});

// @desc    Reject payment request (admin only)
// @route   PATCH /api/payment-requests/:id/reject
// @access  Private (admin only)
const rejectPaymentRequest = asyncHandler(async (req, res, next) => {
  const { adminNotes } = req.body;
  
  if (!adminNotes) {
    return next(new ErrorResponse("Please provide a reason for rejection", 400));
  }
  
  const paymentRequest = await PaymentRequest.findById(req.params.id);
  
  if (!paymentRequest) {
    return next(new ErrorResponse("Payment request not found", 404));
  }
  
  if (paymentRequest.status !== "pending") {
    return next(new ErrorResponse("Payment request has already been processed", 400));
  }
  
  // Update payment request status
  paymentRequest.status = "rejected";
  paymentRequest.processedBy = req.user.id;
  paymentRequest.processedAt = new Date();
  paymentRequest.adminNotes = adminNotes;
  
  await paymentRequest.save();
  
  // Do NOT update user subscription fields here. Rejection should have no impact on user subscription.

  // Send notification to user (you can implement this later)
  // await sendUserNotification(paymentRequest, "rejected");
  
  console.log(`❌ Payment request ${paymentRequest._id} rejected by admin ${req.user.id}. Reason: ${adminNotes}`);
  
  res.status(200).json({
    success: true,
    message: "Payment request rejected successfully",
    data: paymentRequest
  });
});

// @desc    Get payment request statistics (admin only)
// @route   GET /api/payment-requests/stats
// @access  Private (admin only)
const getPaymentRequestStats = asyncHandler(async (req, res, next) => {
  const stats = await PaymentRequest.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
        totalAmount: { $sum: "$amount" }
      }
    }
  ]);
  
  // Format stats
  const formattedStats = {
    pending: { count: 0, totalAmount: 0 },
    approved: { count: 0, totalAmount: 0 },
    rejected: { count: 0, totalAmount: 0 }
  };
  
  stats.forEach(stat => {
    formattedStats[stat._id] = {
      count: stat.count,
      totalAmount: stat.totalAmount
    };
  });
  
  // Get total stats
  const totalStats = await PaymentRequest.aggregate([
    {
      $group: {
        _id: null,
        totalCount: { $sum: 1 },
        totalAmount: { $sum: "$amount" }
      }
    }
  ]);
  
  res.status(200).json({
    success: true,
    data: {
      byStatus: formattedStats,
      total: totalStats[0] || { totalCount: 0, totalAmount: 0 }
    }
  });
});

// @desc    Get user's own payment requests
// @route   GET /api/payment-requests/my-requests
// @access  Private (authenticated users)
const getMyPaymentRequests = asyncHandler(async (req, res, next) => {
  console.log('🔍 Debug - getMyPaymentRequests called');
  console.log('🔍 Debug - req.user:', req.user);
  console.log('🔍 Debug - req.user.id:', req.user?.id);
  console.log('🔍 Debug - req.user.email:', req.user?.email);
  
  const query = {
    $or: [
      { userId: req.user.id },
      { email: req.user.email }
    ]
  };
  
  console.log('🔍 Debug - Query:', JSON.stringify(query, null, 2));
  
  const paymentRequests = await PaymentRequest.find(query)
    .sort({ createdAt: -1 })
    .populate("processedBy", "name");
  
  console.log('🔍 Debug - Found payment requests:', paymentRequests.length);
  
  res.status(200).json({
    success: true,
    count: paymentRequests.length,
    data: paymentRequests
  });
});

module.exports = {
  submitPaymentProof,
  getAllPaymentRequests,
  getPaymentRequest,
  approvePaymentRequest,
  rejectPaymentRequest,
  getPaymentRequestStats,
  getMyPaymentRequests
}; 