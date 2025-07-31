const Promo = require("../models/Promo");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");

// @desc    Create new promo code
// @route   POST /api/v1/promo
// @access  Private (Admin)
exports.createPromo = asyncHandler(async (req, res, next) => {
  // Set creator
  req.body.createdBy = req.user.id;

  const promo = await Promo.create(req.body);

  res.status(201).json({
    success: true,
    data: promo,
  });
});

// @desc    Get all promo codes
// @route   GET /api/v1/promo
// @access  Private (Admin)
exports.getPromos = asyncHandler(async (req, res, next) => {
  res.status(200).json(res.advancedResults);
});

// @desc    Get single promo code
// @route   GET /api/v1/promo/:id
// @access  Private (Admin)
exports.getPromo = asyncHandler(async (req, res, next) => {
  const promo = await Promo.findById(req.params.id);

  if (!promo) {
    return next(
      new ErrorResponse(`Promo code not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: promo,
  });
});

// @desc    Update promo code
// @route   PUT /api/v1/promo/:id
// @access  Private (Admin)
exports.updatePromo = asyncHandler(async (req, res, next) => {
  let promo = await Promo.findById(req.params.id);

  if (!promo) {
    return next(
      new ErrorResponse(`Promo code not found with id of ${req.params.id}`, 404)
    );
  }

  promo = await Promo.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: promo,
  });
});

// @desc    Delete promo code
// @route   DELETE /api/v1/promo/:id
// @access  Private (Admin)
exports.deletePromo = asyncHandler(async (req, res, next) => {
  const promo = await Promo.findById(req.params.id);

  if (!promo) {
    return next(
      new ErrorResponse(`Promo code not found with id of ${req.params.id}`, 404)
    );
  }

  await promo.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Validate promo code
// @route   POST /api/v1/promo/validate
// @access  Private
exports.validatePromoCode = asyncHandler(async (req, res, next) => {
  const { code, subscriptionType, amount } = req.body;

  if (!code) {
    return next(new ErrorResponse("Please provide a promo code", 400));
  }

  const promo = await Promo.findOne({ code: code.toUpperCase() });

  if (!promo) {
    return next(new ErrorResponse("Invalid promo code", 404));
  }

  // Check if promo is valid
  if (!promo.isValid()) {
    return next(new ErrorResponse("Promo code is expired or inactive", 400));
  }

  // Check if user has already used this promo
  const userHasUsed = promo.usedBy.some(
    (usage) => usage.user.toString() === req.user.id
  );
  if (userHasUsed) {
    return next(
      new ErrorResponse("You have already used this promo code", 400)
    );
  }

  // Check if promo applies to this subscription type
  if (promo.appliesTo !== "both" && promo.appliesTo !== subscriptionType) {
    return next(
      new ErrorResponse(
        `This promo code is not applicable for ${subscriptionType} subscriptions`,
        400
      )
    );
  }

  // Check minimum purchase amount if provided
  if (
    amount &&
    promo.minPurchaseAmount > 0 &&
    amount < promo.minPurchaseAmount
  ) {
    return next(
      new ErrorResponse(
        `Minimum purchase amount of ${promo.minPurchaseAmount} required`,
        400
      )
    );
  }

  // Calculate discount
  const discountAmount = amount ? promo.calculateDiscount(amount) : null;

  res.status(200).json({
    success: true,
    data: {
      promoId: promo._id,
      code: promo.code,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      discountAmount,
      finalAmount: amount ? amount - discountAmount : null,
    },
  });
});

// @desc    Apply promo code to purchase
// @route   POST /api/v1/promo/apply
// @access  Private
exports.applyPromoCode = asyncHandler(async (req, res, next) => {
  const { promoId, orderId } = req.body;

  if (!promoId || !orderId) {
    return next(new ErrorResponse("Please provide promo ID and order ID", 400));
  }

  const promo = await Promo.findById(promoId);

  if (!promo) {
    return next(new ErrorResponse("Invalid promo code", 404));
  }

  // Check if promo is valid
  if (!promo.isValid()) {
    return next(new ErrorResponse("Promo code is expired or inactive", 400));
  }

  // Apply promo to user
  await promo.applyToUser(req.user.id, orderId);

  res.status(200).json({
    success: true,
    message: "Promo code applied successfully",
  });
});

// @desc    Get promo code statistics
// @route   GET /api/v1/promo/stats
// @access  Private (Admin)
exports.getPromoStats = asyncHandler(async (req, res, next) => {
  const stats = await Promo.aggregate([
    {
      $facet: {
        activePromos: [{ $match: { isActive: true } }, { $count: "count" }],
        expiredPromos: [
          { $match: { validUntil: { $lt: new Date() } } },
          { $count: "count" },
        ],
        totalUsage: [
          { $group: { _id: null, total: { $sum: "$currentUses" } } },
        ],
        byDiscountType: [
          { $group: { _id: "$discountType", count: { $sum: 1 } } },
        ],
        topPromos: [
          { $sort: { currentUses: -1 } },
          { $limit: 5 },
          {
            $project: {
              code: 1,
              name: 1,
              currentUses: 1,
              discountType: 1,
              discountValue: 1,
            },
          },
        ],
      },
    },
    {
      $project: {
        activePromos: {
          $ifNull: [{ $arrayElemAt: ["$activePromos.count", 0] }, 0],
        },
        expiredPromos: {
          $ifNull: [{ $arrayElemAt: ["$expiredPromos.count", 0] }, 0],
        },
        totalUsage: {
          $ifNull: [{ $arrayElemAt: ["$totalUsage.total", 0] }, 0],
        },
        byDiscountType: 1,
        topPromos: 1,
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: stats[0],
  });
});
