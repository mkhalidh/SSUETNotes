const User = require("../models/User");
const Note = require("../models/Note");
const Video = require("../models/Video");
const Payment = require("../models/Payment");
const Contact = require("../models/Contact");
const Promo = require("../models/Promo");
const Subscription = require("../models/Subscription");
const UserActivity = require("../models/UserActivity");
const PaymentRequest = require("../models/PaymentRequest");
const mongoose = require("mongoose");
const asyncHandler = require("../middleware/async");
const FeaturedNote = require('../models/FeaturedNote');
const moment = require('moment-timezone');

// @desc    Get overview dashboard data
// @route   GET /api/dashboard/overview
// @access  Private (Admin)
exports.getDashboardOverview = asyncHandler(async (req, res) => {
  try {
    // Get current date
    const now = new Date();
    const today = new Date(now.setHours(0, 0, 0, 0));
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisYear = new Date(now.getFullYear(), 0, 1);

    // User statistics
    const totalUsers = await User.countDocuments();
    
    // Count active subscriptions from Subscription model
    const activeSubscriptions = await Subscription.countDocuments({
      status: "active",
      endDate: { $gt: today }
    });
    
    // Count new users today and this month
    const newUsersToday = await User.countDocuments({
      createdAt: { $gte: today },
    });
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: thisMonth },
    });

    // Content statistics - include TeacherContent model
    const TeacherContent = require('../models/TeacherContent');
    const totalNotes = await Note.countDocuments();
    const totalVideos = await Video.countDocuments();
    const totalTeacherContent = await TeacherContent.countDocuments();
    const premiumNotes = await Note.countDocuments({ isPremium: true });
    const premiumVideos = await Video.countDocuments({ isPremium: true });

    // Count pending approvals from TeacherContent model
    const pendingTeacherContent = await TeacherContent.countDocuments({ status: "pending" });
    const pendingNotes = await Note.countDocuments({ status: "pending" });
    const pendingVideos = await Video.countDocuments({ status: "pending" });
    const totalPendingApprovals = pendingTeacherContent + pendingNotes + pendingVideos;

    // Count pending user verifications
    const pendingTeacherVerifications = await User.countDocuments({ 
      role: 'teacher', 
      isVerified: false, 
      verificationStatus: { $ne: 'rejected' } 
    });
    const pendingStudentVerifications = await User.countDocuments({ 
      role: 'student', 
      isVerified: false, 
      verificationStatus: { $ne: 'rejected' } 
    });

    // Count pending payment requests
    const pendingPaymentRequests = await PaymentRequest.countDocuments({ 
      status: 'pending' 
    });

    // Revenue statistics
    const totalRevenue = await Payment.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const revenueThisMonth = await Payment.aggregate([
      { $match: { status: "completed", paymentDate: { $gte: thisMonth } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const revenueThisYear = await Payment.aggregate([
      { $match: { status: "completed", paymentDate: { $gte: thisYear } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    // Subscription statistics
    const subscriptionBreakdown = await Subscription.aggregate([
      {
        $match: {
          status: "active",
          endDate: { $gt: today },
        },
      },
      { $group: { _id: "$plan", count: { $sum: 1 } } },
    ]);

    // Support statistics
    const pendingSupport = await Contact.countDocuments({ status: "pending" });
    const resolvedThisMonth = await Contact.countDocuments({
      status: "resolved",
      updatedAt: { $gte: thisMonth },
    });

    // Featured Notes Count (active only, PKT)
    const nowPKT = moment().tz('Asia/Karachi').toDate();
    const activeFeaturedNotesCount = await FeaturedNote.countDocuments({
      featureStartDate: { $lte: nowPKT },
      featureEndDate: { $gte: nowPKT },
    });

    // Calculate the total content count
    const totalContent = totalNotes + totalVideos + totalTeacherContent;

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeSubscriptions,
        totalContent,
        pendingApprovals: totalPendingApprovals,
        newUsersToday,
        newUsersThisMonth,
        revenue: {
          total: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
          thisMonth:
            revenueThisMonth.length > 0 ? revenueThisMonth[0].total : 0,
          thisYear: revenueThisYear.length > 0 ? revenueThisYear[0].total : 0,
        },
        content: {
          notes: totalNotes,
          videos: totalVideos,
          teacherContent: totalTeacherContent,
          premium: premiumNotes + premiumVideos,
        },
        support: {
          pending: pendingSupport,
          resolvedThisMonth,
        },
        subscriptionBreakdown: subscriptionBreakdown,
        featuredNotesCount: activeFeaturedNotesCount,
        pendingTeacherVerifications: pendingTeacherVerifications,
        pendingStudentVerifications: pendingStudentVerifications,
        pendingPaymentRequests: pendingPaymentRequests,
      },
    });
  } catch (error) {
    console.error("Dashboard overview error:", error);
    res.status(500).json({
      success: false,
      message: "Error retrieving dashboard overview",
      error: error.message,
    });
  }
});

// @desc    Get user analytics
// @route   GET /api/dashboard/analytics/users
// @access  Private (Admin)
exports.getUserAnalytics = async (req, res) => {
  try {
    const { period = "month", startDate, endDate } = req.query;
    let dateFilter = {};
    let groupBy = {};

    // Determine date range based on period
    if (startDate && endDate) {
      dateFilter = {
        createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
      };
    } else {
      const now = new Date();
      if (period === "week") {
        // Last 7 days
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 7);
        dateFilter = { createdAt: { $gte: weekAgo } };
        groupBy = {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        };
      } else if (period === "month") {
        // Last 30 days
        const monthAgo = new Date(now);
        monthAgo.setDate(now.getDate() - 30);
        dateFilter = { createdAt: { $gte: monthAgo } };
        groupBy = {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        };
      } else if (period === "year") {
        // Last 12 months
        const yearAgo = new Date(now);
        yearAgo.setFullYear(now.getFullYear() - 1);
        dateFilter = { createdAt: { $gte: yearAgo } };
        groupBy = {
          $dateToString: { format: "%Y-%m", date: "$createdAt" },
        };
      }
    }

    // Get user registration trends
    const registrationTrend = await User.aggregate([
      { $match: dateFilter },
      { $group: { _id: groupBy, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    // Get subscription conversion data
    const conversionTrend = await Payment.aggregate([
      { $match: { ...dateFilter, status: "completed" } },
      { $group: { _id: groupBy, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    // Get user demographics
    const usersByUniversity = await User.aggregate([
      {
        $lookup: {
          from: "universities",
          localField: "university",
          foreignField: "_id",
          as: "universityInfo",
        },
      },
      { $unwind: "$universityInfo" },
      { $group: { _id: "$universityInfo.name", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const usersByField = await User.aggregate([
      { $group: { _id: "$field", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Get user activity metrics
    const mostActiveUsers = await User.aggregate([
      {
        $lookup: {
          from: "notes",
          localField: "_id",
          foreignField: "savedBy",
          as: "savedNotes",
        },
      },
      {
        $lookup: {
          from: "videos",
          localField: "_id",
          foreignField: "savedBy",
          as: "savedVideos",
        },
      },
      {
        $project: {
          name: 1,
          email: 1,
          university: 1,
          field: 1,
          subscription: 1,
          activityScore: {
            $add: [{ $size: "$savedNotes" }, { $size: "$savedVideos" }],
          },
        },
      },
      { $sort: { activityScore: -1 } },
      { $limit: 10 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        registrationTrend,
        conversionTrend,
        demographics: {
          byUniversity: usersByUniversity,
          byField: usersByField,
        },
        activity: {
          mostActiveUsers,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving user analytics",
      error: error.message,
    });
  }
};

// @desc    Get revenue analytics
// @route   GET /api/dashboard/analytics/revenue
// @access  Private (Admin)
exports.getRevenueAnalytics = async (req, res) => {
  try {
    const { period = "month", startDate, endDate } = req.query;
    let dateFilter = {};
    let groupBy = {};

    // Determine date range based on period
    if (startDate && endDate) {
      dateFilter = {
        paymentDate: { $gte: new Date(startDate), $lte: new Date(endDate) },
      };
    } else {
      const now = new Date();
      if (period === "week") {
        // Last 7 days
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 7);
        dateFilter = { paymentDate: { $gte: weekAgo } };
        groupBy = {
          $dateToString: { format: "%Y-%m-%d", date: "$paymentDate" },
        };
      } else if (period === "month") {
        // Last 30 days
        const monthAgo = new Date(now);
        monthAgo.setDate(now.getDate() - 30);
        dateFilter = { paymentDate: { $gte: monthAgo } };
        groupBy = {
          $dateToString: { format: "%Y-%m-%d", date: "$paymentDate" },
        };
      } else if (period === "year") {
        // Last 12 months
        const yearAgo = new Date(now);
        yearAgo.setFullYear(now.getFullYear() - 1);
        dateFilter = { paymentDate: { $gte: yearAgo } };
        groupBy = {
          $dateToString: { format: "%Y-%m", date: "$paymentDate" },
        };
      }
    }

    // Revenue trend over time
    const revenueTrend = await Payment.aggregate([
      { $match: { ...dateFilter, status: "completed" } },
      { $group: { _id: groupBy, amount: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
    ]);

    // Revenue by subscription plan
    const revenueByPlan = await Payment.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: "$subscriptionPlan",
          amount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { amount: -1 } },
    ]);

    // Revenue by payment method
    const revenueByMethod = await Payment.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: "$paymentMethod",
          amount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { amount: -1 } },
    ]);

    // Calculate key metrics
    const monthlyRecurringRevenue = await Payment.aggregate([
      { $match: { status: "completed", subscriptionPlan: "monthly" } },
      { $group: { _id: null, amount: { $sum: "$amount" } } },
    ]);

    const yearlyRecurringRevenue = await Payment.aggregate([
      { $match: { status: "completed", subscriptionPlan: "yearly" } },
      { $group: { _id: null, amount: { $sum: "$amount" } } },
    ]);

    // Convert yearly to monthly equivalent for MRR calculation
    const yearlyMonthlyEquivalent =
      (yearlyRecurringRevenue.length > 0
        ? yearlyRecurringRevenue[0].amount
        : 0) / 12;
    const mrr =
      (monthlyRecurringRevenue.length > 0
        ? monthlyRecurringRevenue[0].amount
        : 0) + yearlyMonthlyEquivalent;

    res.status(200).json({
      success: true,
      data: {
        revenueTrend,
        revenueByPlan,
        revenueByMethod,
        metrics: {
          mrr, // Monthly Recurring Revenue
          arr: mrr * 12, // Annual Recurring Revenue
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving revenue analytics",
      error: error.message,
    });
  }
};

// @desc    Get content analytics
// @route   GET /api/dashboard/analytics/content
// @access  Private (Admin)
exports.getContentAnalytics = async (req, res) => {
  try {
    // Most viewed notes
    const topNotes = await Note.aggregate([
      { $sort: { viewCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "universities",
          localField: "university",
          foreignField: "_id",
          as: "universityInfo",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "author",
          foreignField: "_id",
          as: "authorInfo",
        },
      },
      {
        $project: {
          title: 1,
          description: 1,
          field: 1,
          semester: 1,
          subject: 1,
          viewCount: 1,
          downloadCount: 1,
          rating: 1,
          isPremium: 1,
          university: { $arrayElemAt: ["$universityInfo.name", 0] },
          author: { $arrayElemAt: ["$authorInfo.name", 0] },
        },
      },
    ]);

    // Most viewed videos
    const topVideos = await Video.aggregate([
      { $sort: { viewCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "universities",
          localField: "university",
          foreignField: "_id",
          as: "universityInfo",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "author",
          foreignField: "_id",
          as: "authorInfo",
        },
      },
      {
        $project: {
          title: 1,
          description: 1,
          field: 1,
          semester: 1,
          subject: 1,
          viewCount: 1,
          rating: 1,
          isPremium: 1,
          university: { $arrayElemAt: ["$universityInfo.name", 0] },
          author: { $arrayElemAt: ["$authorInfo.name", 0] },
        },
      },
    ]);

    // Content by university
    const contentByUniversity = await Note.aggregate([
      {
        $lookup: {
          from: "universities",
          localField: "university",
          foreignField: "_id",
          as: "universityInfo",
        },
      },
      { $unwind: "$universityInfo" },
      { $group: { _id: "$universityInfo.name", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Content by field of study
    const contentByField = await Note.aggregate([
      { $group: { _id: "$field", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Content by semester
    const contentBySemester = await Note.aggregate([
      { $group: { _id: "$semester", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    // Average ratings
    const avgNoteRating = await Note.aggregate([
      { $match: { rating: { $exists: true, $ne: null } } },
      { $group: { _id: null, avgRating: { $avg: "$rating" } } },
    ]);

    const avgVideoRating = await Video.aggregate([
      { $match: { rating: { $exists: true, $ne: null } } },
      { $group: { _id: null, avgRating: { $avg: "$rating" } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        topContent: {
          notes: topNotes,
          videos: topVideos,
        },
        contentDistribution: {
          byUniversity: contentByUniversity,
          byField: contentByField,
          bySemester: contentBySemester,
        },
        ratings: {
          notes: avgNoteRating.length > 0 ? avgNoteRating[0].avgRating : 0,
          videos: avgVideoRating.length > 0 ? avgVideoRating[0].avgRating : 0,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving content analytics",
      error: error.message,
    });
  }
};

// @desc    Get support and engagement analytics
// @route   GET /api/dashboard/analytics/support
// @access  Private (Admin)
exports.getSupportAnalytics = async (req, res) => {
  try {
    // Support request volume
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Support tickets by status
    const ticketsByStatus = await Contact.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    // Support tickets by date
    const ticketTrend = await Contact.aggregate([
      { $match: { createdAt: { $gte: thisMonth } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Average resolution time
    const avgResolutionTime = await Contact.aggregate([
      {
        $match: {
          status: "resolved",
          createdAt: { $exists: true },
          updatedAt: { $exists: true },
        },
      },
      {
        $project: {
          resolutionTime: { $subtract: ["$updatedAt", "$createdAt"] },
        },
      },
      {
        $group: {
          _id: null,
          avgTime: { $avg: "$resolutionTime" },
        },
      },
    ]);

    // Convert milliseconds to hours
    const avgResolutionHours =
      avgResolutionTime.length > 0
        ? (avgResolutionTime[0].avgTime / (1000 * 60 * 60)).toFixed(2)
        : 0;

    // Top issues by subject keywords
    const topIssues = await Contact.aggregate([
      {
        $project: {
          subject: 1,
          words: { $split: ["$subject", " "] },
        },
      },
      { $unwind: "$words" },
      {
        $match: {
          words: {
            $not: /^(the|a|an|and|or|but|in|on|at|to|for|with|from|by)$/i,
          },
          $expr: { $gt: [{ $strLenCP: "$words" }, 3] },
        },
      },
      { $group: { _id: "$words", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        ticketsByStatus,
        ticketTrend,
        metrics: {
          avgResolutionHours,
          pendingTickets: await Contact.countDocuments({ status: "pending" }),
          resolvedToday: await Contact.countDocuments({
            status: "resolved",
            updatedAt: { $gte: today },
          }),
        },
        topIssues,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving support analytics",
      error: error.message,
    });
  }
};

// @desc    Get promo analytics
// @route   GET /api/v1/dashboard/analytics/promos
// @access  Private (Admin)
exports.getPromoAnalytics = asyncHandler(async (req, res, next) => {
  // Get time range from query or default to last 30 days
  const { period = "month" } = req.query;

  let startDate, endDate;
  const currentDate = new Date();

  // Set date range based on period
  switch (period) {
    case "week":
      startDate = new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case "month":
      startDate = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case "quarter":
      startDate = new Date(currentDate.getTime() - 90 * 24 * 60 * 60 * 1000);
      break;
    case "year":
      startDate = new Date(currentDate.getTime() - 365 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  endDate = new Date();

  const promoAnalytics = await Promo.aggregate([
    {
      $facet: {
        totalPromos: [{ $count: "count" }],
        activePromos: [{ $match: { isActive: true } }, { $count: "count" }],
        recentlyCreated: [
          { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
          { $count: "count" },
        ],
        usageOverTime: [
          { $unwind: "$usedBy" },
          { $match: { "usedBy.usedAt": { $gte: startDate, $lte: endDate } } },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$usedBy.usedAt" },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
        discountTypesDistribution: [
          {
            $group: {
              _id: "$discountType",
              count: { $sum: 1 },
              averageDiscount: { $avg: "$discountValue" },
            },
          },
        ],
        mostUsedPromos: [
          { $sort: { currentUses: -1 } },
          { $limit: 10 },
          {
            $project: {
              code: 1,
              name: 1,
              currentUses: 1,
              discountType: 1,
              discountValue: 1,
              validUntil: 1,
            },
          },
        ],
        leastUsedPromos: [
          { $match: { isActive: true } },
          { $sort: { currentUses: 1 } },
          { $limit: 10 },
          {
            $project: {
              code: 1,
              name: 1,
              currentUses: 1,
              discountType: 1,
              discountValue: 1,
              validUntil: 1,
            },
          },
        ],
        expiringPromos: [
          {
            $match: {
              isActive: true,
              validUntil: { $gte: new Date() },
            },
          },
          { $sort: { validUntil: 1 } },
          { $limit: 10 },
          {
            $project: {
              code: 1,
              name: 1,
              currentUses: 1,
              maxUses: 1,
              discountType: 1,
              discountValue: 1,
              validUntil: 1,
            },
          },
        ],
      },
    },
    {
      $project: {
        totalPromos: {
          $ifNull: [{ $arrayElemAt: ["$totalPromos.count", 0] }, 0],
        },
        activePromos: {
          $ifNull: [{ $arrayElemAt: ["$activePromos.count", 0] }, 0],
        },
        recentlyCreated: {
          $ifNull: [{ $arrayElemAt: ["$recentlyCreated.count", 0] }, 0],
        },
        usageOverTime: 1,
        discountTypesDistribution: 1,
        mostUsedPromos: 1,
        leastUsedPromos: 1,
        expiringPromos: 1,
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: promoAnalytics[0],
  });
});

// @desc    Get user activity analytics
// @route   GET /api/v1/dashboard/analytics/user-activity
// @access  Private (Admin)
exports.getUserActivityAnalytics = asyncHandler(async (req, res, next) => {
  // Get time range from query or default to last 30 days
  const { period = "month", userId } = req.query;

  let startDate, endDate;
  const currentDate = new Date();

  // Set date range based on period
  switch (period) {
    case "day":
      startDate = new Date(currentDate.getTime() - 24 * 60 * 60 * 1000);
      break;
    case "week":
      startDate = new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case "month":
      startDate = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case "quarter":
      startDate = new Date(currentDate.getTime() - 90 * 24 * 60 * 60 * 1000);
      break;
    case "year":
      startDate = new Date(currentDate.getTime() - 365 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  endDate = new Date();

  // Build the match conditions
  const matchConditions = {
    timestamp: { $gte: startDate, $lte: endDate },
  };

  // Add user filter if specified
  if (userId) {
    matchConditions.user = mongoose.Types.ObjectId(userId);
  }

  // Run aggregation pipeline to get activity analytics
  const activityAnalytics = await UserActivity.aggregate([
    {
      $facet: {
        activityOverTime: [
          { $match: matchConditions },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$timestamp" },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
        activityByType: [
          { $match: matchConditions },
          {
            $group: {
              _id: "$activityType",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
        ],
        activityByUser: [
          { $match: matchConditions },
          {
            $group: {
              _id: "$user",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ],
        activityByHour: [
          { $match: matchConditions },
          {
            $group: {
              _id: { $hour: "$timestamp" },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
        activityByDay: [
          { $match: matchConditions },
          {
            $group: {
              _id: { $dayOfWeek: "$timestamp" },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
        contentInteractions: [
          {
            $match: {
              ...matchConditions,
              activityType: {
                $in: [
                  "note_viewed",
                  "note_downloaded",
                  "video_watched",
                  "content_rated",
                  "content_bookmarked",
                ],
              },
            },
          },
          {
            $group: {
              _id: "$activityType",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
        ],
        subscriptionActivity: [
          {
            $match: {
              ...matchConditions,
              activityType: {
                $in: [
                  "subscription_created",
                  "subscription_renewed",
                  "subscription_cancelled",
                  "payment_made",
                  "promo_code_used",
                ],
              },
            },
          },
          {
            $group: {
              _id: "$activityType",
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
        topPlatforms: [
          { $match: matchConditions },
          {
            $group: {
              _id: "$metadata.platform",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
        ],
        recentActivity: [
          { $match: matchConditions },
          { $sort: { timestamp: -1 } },
          { $limit: 20 },
          {
            $project: {
              user: 1,
              activityType: 1,
              description: 1,
              timestamp: 1,
              metadata: 1,
            },
          },
        ],
        totalCount: [{ $match: matchConditions }, { $count: "count" }],
      },
    },
  ]);

  // Get user details for activityByUser
  if (
    activityAnalytics[0].activityByUser &&
    activityAnalytics[0].activityByUser.length > 0
  ) {
    const userIds = activityAnalytics[0].activityByUser.map((item) => item._id);
    const users = await User.find({ _id: { $in: userIds } }).select(
      "name email isSubscribed"
    );

    // Create a map of user details by ID
    const userMap = {};
    users.forEach((user) => {
      userMap[user._id] = {
        name: user.name,
        email: user.email,
        isSubscribed: user.isSubscribed,
      };
    });

    // Add user details to the activityByUser results
    activityAnalytics[0].activityByUser =
      activityAnalytics[0].activityByUser.map((item) => ({
        _id: item._id,
        count: item.count,
        user: userMap[item._id] || { name: "Unknown User" },
      }));
  }

  // Get user details for recent activity
  if (
    activityAnalytics[0].recentActivity &&
    activityAnalytics[0].recentActivity.length > 0
  ) {
    const userIds = [
      ...new Set(activityAnalytics[0].recentActivity.map((item) => item.user)),
    ];
    const users = await User.find({ _id: { $in: userIds } }).select(
      "name email"
    );

    // Create a map of user details by ID
    const userMap = {};
    users.forEach((user) => {
      userMap[user._id] = {
        name: user.name,
        email: user.email,
      };
    });

    // Add user details to the recentActivity results
    activityAnalytics[0].recentActivity =
      activityAnalytics[0].recentActivity.map((item) => ({
        ...item,
        userDetails: userMap[item.user] || { name: "Unknown User" },
      }));
  }

  res.status(200).json({
    success: true,
    period,
    startDate,
    endDate,
    totalActivities:
      activityAnalytics[0].totalCount.length > 0
        ? activityAnalytics[0].totalCount[0].count
        : 0,
    data: activityAnalytics[0],
  });
});

// @desc    Get active users analytics
// @route   GET /api/v1/dashboard/analytics/active-users
// @access  Private (Admin)
exports.getActiveUsersAnalytics = asyncHandler(async (req, res, next) => {
  // Determine periods for analytics
  const now = new Date();

  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Get active users by period
  const dailyActiveUsers = await User.countDocuments({
    lastActive: { $gte: dayAgo },
  });

  const weeklyActiveUsers = await User.countDocuments({
    lastActive: { $gte: weekAgo },
  });

  const monthlyActiveUsers = await User.countDocuments({
    lastActive: { $gte: monthAgo },
  });

  // Get total users count
  const totalUsers = await User.countDocuments();

  // Get user activity trends by day for the last 30 days
  const dailyActiveUserTrends = await UserActivity.aggregate([
    {
      $match: {
        timestamp: { $gte: monthAgo },
      },
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
          user: "$user",
        },
      },
    },
    {
      $group: {
        _id: "$_id.date",
        activeUsers: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  // Get most active hours of the day
  const activeHours = await UserActivity.aggregate([
    {
      $match: {
        timestamp: { $gte: weekAgo },
      },
    },
    {
      $group: {
        _id: {
          hour: { $hour: "$timestamp" },
          user: "$user",
        },
      },
    },
    {
      $group: {
        _id: "$_id.hour",
        activeUsers: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  // Get activity by device type/platform
  const activityByPlatform = await UserActivity.aggregate([
    {
      $match: {
        timestamp: { $gte: monthAgo },
      },
    },
    {
      $group: {
        _id: "$metadata.platform",
        count: { $sum: 1 },
      },
    },
    {
      $sort: { count: -1 },
    },
  ]);

  // Get most active users
  const mostActiveUsers = await UserActivity.aggregate([
    {
      $match: {
        timestamp: { $gte: monthAgo },
      },
    },
    {
      $group: {
        _id: "$user",
        activityCount: { $sum: 1 },
      },
    },
    {
      $sort: { activityCount: -1 },
    },
    {
      $limit: 10,
    },
  ]);

  // Get user details for most active users
  const userDetails = await User.find({
    _id: { $in: mostActiveUsers.map((u) => u._id) },
  }).select("name email isSubscribed lastActive");

  // Merge user details with activity data
  const mostActiveUsersWithDetails = mostActiveUsers.map((user) => {
    const userDetail = userDetails.find(
      (u) => u._id.toString() === user._id.toString()
    );
    return {
      ...user,
      userDetails: userDetail || { name: "Unknown User" },
    };
  });

  // Calculate engagement rates
  const dailyEngagementRate = (dailyActiveUsers / totalUsers) * 100;
  const weeklyEngagementRate = (weeklyActiveUsers / totalUsers) * 100;
  const monthlyEngagementRate = (monthlyActiveUsers / totalUsers) * 100;

  res.status(200).json({
    success: true,
    data: {
      activeUsers: {
        daily: dailyActiveUsers,
        weekly: weeklyActiveUsers,
        monthly: monthlyActiveUsers,
        total: totalUsers,
      },
      engagementRates: {
        daily: dailyEngagementRate.toFixed(2),
        weekly: weeklyEngagementRate.toFixed(2),
        monthly: monthlyEngagementRate.toFixed(2),
      },
      dailyActiveUserTrends,
      activeHours,
      activityByPlatform,
      mostActiveUsers: mostActiveUsersWithDetails,
    },
  });
});
