const SubscriptionPlan = require("../models/SubscriptionPlan");
const Subscription = require("../models/Subscription");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");

/**
 * @desc    Get all subscription plans
 * @route   GET /api/subscription-plans
 * @access  Private/Admin
 */
exports.getSubscriptionPlans = asyncHandler(async (req, res, next) => {
  try {
    // Allow filtering by type and active status
    const filter = {};
    
    if (req.query.type) {
      filter.type = req.query.type;
    }
    
    if (req.query.active !== undefined) {
      filter.active = req.query.active === 'true';
    }
    
    if (req.query.featured !== undefined) {
      filter.featured = req.query.featured === 'true';
    }
    
    // Get plans with filters
    const plans = await SubscriptionPlan.find(filter).sort({ price: 1 });
    
    res.status(200).json({
      success: true,
      count: plans.length,
      data: plans
    });
  } catch (error) {
    console.error('Error fetching subscription plans:', error);
    return next(new ErrorResponse('Error fetching subscription plans', 500));
  }
});

/**
 * @desc    Get single subscription plan
 * @route   GET /api/subscription-plans/:id
 * @access  Private/Admin
 */
exports.getSubscriptionPlan = asyncHandler(async (req, res, next) => {
  const plan = await SubscriptionPlan.findById(req.params.id);
  
  if (!plan) {
    return next(new ErrorResponse(`Subscription plan not found with id of ${req.params.id}`, 404));
  }
  
  res.status(200).json({
    success: true,
    data: plan
  });
});

/**
 * @desc    Create new subscription plan
 * @route   POST /api/subscription-plans
 * @access  Private/Admin
 */
exports.createSubscriptionPlan = asyncHandler(async (req, res, next) => {
  // Validate request body
  const { name, type, price, duration, description, active, featured } = req.body;
  
  if (!name || !type || !price || !duration) {
    return next(new ErrorResponse('Please provide name, type, price, and duration', 400));
  }
  
  // Create plan
  const plan = await SubscriptionPlan.create({
    name,
    type,
    price,
    duration,
    description: description || '',
    active: active !== undefined ? active : true,
    featured: featured || false
  });
  
  res.status(201).json({
    success: true,
    data: plan
  });
});

/**
 * @desc    Update subscription plan
 * @route   PUT /api/subscription-plans/:id
 * @access  Private/Admin
 */
exports.updateSubscriptionPlan = asyncHandler(async (req, res, next) => {
  let plan = await SubscriptionPlan.findById(req.params.id);
  
  if (!plan) {
    return next(new ErrorResponse(`Subscription plan not found with id of ${req.params.id}`, 404));
  }
  
  // Update plan
  plan = await SubscriptionPlan.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: plan
  });
});

/**
 * @desc    Delete subscription plan
 * @route   DELETE /api/subscription-plans/:id
 * @access  Private/Admin
 */
exports.deleteSubscriptionPlan = asyncHandler(async (req, res, next) => {
  const plan = await SubscriptionPlan.findById(req.params.id);
  
  if (!plan) {
    return next(new ErrorResponse(`Subscription plan not found with id of ${req.params.id}`, 404));
  }
  
  // Check if the plan is being used by active subscriptions
  const activeSubscriptions = await Subscription.countDocuments({
    plan: req.params.id,
    status: 'active'
  });
  
  if (activeSubscriptions > 0) {
    return next(new ErrorResponse(`Cannot delete plan with active subscriptions. Please mark it as inactive instead.`, 400));
  }
  
  await plan.deleteOne();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

/**
 * @desc    Get subscription analytics
 * @route   GET /api/subscriptions/analytics
 * @access  Private/Admin
 */
exports.getSubscriptionAnalytics = asyncHandler(async (req, res, next) => {
  try {
    // Get active subscriptions count
    const activeSubscriptions = await Subscription.countDocuments({ status: 'active' });
    
    // Calculate monthly revenue (subscriptions created in the last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentSubscriptions = await Subscription.find({
      createdAt: { $gte: thirtyDaysAgo }
    }).populate('plan');
    
    let monthlyRevenue = 0;
    recentSubscriptions.forEach(sub => {
      if (sub.plan && sub.plan.price) {
        monthlyRevenue += sub.plan.price;
      }
    });
    
    // Calculate total revenue (all time)
    const allSubscriptions = await Subscription.find().populate('plan');
    let totalRevenue = 0;
    allSubscriptions.forEach(sub => {
      if (sub.plan && sub.plan.price) {
        totalRevenue += sub.plan.price;
      }
    });
    
    // Get plan distribution (count of active subscriptions per plan)
    const planDistribution = await Subscription.aggregate([
      { $match: { status: 'active' } },
      { $lookup: { from: 'subscriptionplans', localField: 'plan', foreignField: '_id', as: 'planDetails' } },
      { $unwind: '$planDetails' },
      { $group: { _id: '$plan', name: { $first: '$planDetails.name' }, count: { $sum: 1 } } },
      { $project: { _id: 0, id: '$_id', name: 1, count: 1 } }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        activeSubscriptions,
        monthlyRevenue,
        totalRevenue,
        planDistribution
      }
    });
  } catch (error) {
    console.error('Error fetching subscription analytics:', error);
    return next(new ErrorResponse('Error fetching subscription analytics', 500));
  }
});