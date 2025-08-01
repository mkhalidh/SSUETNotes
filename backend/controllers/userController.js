const User = require("../models/User");

const Subscription = require("../models/Subscription");
const UserActivity = require("../models/UserActivity");
const Otp = require("../models/Otp");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");
const sendEmail = require("../utils/sendEmail");
const sendWhatsApp = require("../utils/sendWhatsApp");
const sendWhatsAppOTP = require("../utils/sendWhatsAppOtp");
const otpGenerator = require("otp-generator");
const mongoose = require("mongoose");

// @desc    Send OTP via WhatsApp
// @route   POST /api/users/send-otp
// @access  Public
exports.sendOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: "Phone required" });

    // Prevent sending OTP to already registered phone
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'This phone number is already registered.' });
    }

    // Generate 6-digit OTP
    const otp = otpGenerator.generate(6, { upperCase: false, specialChars: false, alphabets: false });

    // Remove previous OTP for same phone
    await Otp.deleteMany({ phone, type: 'phone' });

    // Save new OTP
    await Otp.create({
      phone,
      otp,
      type: 'phone',
      expiresAt: new Date(Date.now() + 2 * 60 * 1000)
    });

    // Send OTP via WhatsApp
    await sendWhatsAppOTP(phone, otp);

    res.json({ success: true, message: "OTP sent via WhatsApp" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Verify OTP
// @route   POST /api/users/verify-otp
// @access  Public
exports.verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    // Prevent verifying OTP for already registered phone
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'This phone number is already registered.' });
    }

    const record = await Otp.findOne({ phone, otp, type: 'phone' });
    if (!record) return res.status(400).json({ success: false, message: "Invalid OTP" });

    if (record.expiresAt < new Date())
      return res.status(400).json({ success: false, message: "OTP expired" });

    // Mark as verified
    record.isVerified = true;
    await record.save();

    res.json({ success: true, message: "OTP verified successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Register user with mandatory phone verification
// @route   POST /api/users/register
// @access  Public

// @desc    Login user
// @route   POST /api/users/login
// @access  Public
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide an email and password",
      });
    }

    // Check for user
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }
    

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }
   

    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error logging in",
      error: error.message,
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/users/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate(
      "university",
      "name location"
    );

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching user profile",
      error: error.message,
    });
  }
};

// @desc    Update user details
// @route   PUT /api/users/me
// @access  Private
exports.updateDetails = async (req, res) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      email: req.body.email,
      field: req.body.field,
      semester: req.body.semester,
    };

    // Filter out undefined fields
    Object.keys(fieldsToUpdate).forEach(
      (key) => fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating profile",
      error: error.message,
    });
  }
};

// @desc    Update password
// @route   PUT /api/users/updatepassword
// @access  Private
exports.updatePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("+password");

    // Check current password
    if (!(await user.matchPassword(req.body.currentPassword))) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = req.body.newPassword;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating password",
      error: error.message,
    });
  }
};

// @desc    Update profile image
// @route   PUT /api/users/profile-image
// @access  Private
exports.updateProfileImage = async (req, res) => {
  try {
    const { profileImageUrl } = req.body;

    if (!profileImageUrl) {
      return res.status(400).json({
        success: false,
        message: "Please provide profile image URL",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { profileImageUrl },
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating profile image",
      error: error.message,
    });
  }
};

// @desc    Update subscription
// @route   PUT /api/users/subscription
// @access  Private
exports.updateSubscription = async (req, res) => {
  try {
    const { subscription, expiryDate } = req.body;

    // Validate subscription type
    if (!["free", "basic", "premium"].includes(subscription)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription type",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        subscription,
        subscriptionExpiry: expiryDate || null,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating subscription",
      error: error.message,
    });
  }
};

// Helper function to get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken();

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    success: true,
    token,
    data: user,
  });
};

// @desc    Get all users with advanced filtering
// @route   GET /api/v1/users/advanced
// @access  Private (Admin)
exports.getAdvancedUserList = asyncHandler(async (req, res, next) => {
  // Extract query parameters for advanced filtering
  const {
    name,
    email,
    role,
    isSubscribed,
    subscriptionPlan,
    university,
    fieldOfStudy,
    semester,
    lastActiveFrom,
    lastActiveTo,
    createdFrom,
    createdTo,
    sortBy,
    sortOrder,
    page = 1,
    limit = 10,
  } = req.query;

  // Build query
  const query = {};

  // Search by name (case-insensitive partial match)
  if (name) {
    query.name = { $regex: name, $options: "i" };
  }

  // Search by email (case-insensitive partial match)
  if (email) {
    query.email = { $regex: email, $options: "i" };
  }

  // Filter by role
  if (role) {
    query.role = role;
  }

  // Filter by subscription status
  if (isSubscribed !== undefined) {
    query.isSubscribed = isSubscribed === "true";
  }

  // Filter by subscription plan
  if (subscriptionPlan) {
    query.subscriptionPlan = subscriptionPlan;
  }

  // Filter by university
  if (university) {
    query.university = { $regex: university, $options: "i" };
  }

  // Filter by field of study
  if (fieldOfStudy) {
    query.fieldOfStudy = { $regex: fieldOfStudy, $options: "i" };
  }

  // Filter by semester
  if (semester) {
    query.semester = semester;
  }

  // Filter by last active date range
  if (lastActiveFrom || lastActiveTo) {
    query.lastActive = {};
    if (lastActiveFrom) {
      query.lastActive.$gte = new Date(lastActiveFrom);
    }
    if (lastActiveTo) {
      query.lastActive.$lte = new Date(lastActiveTo);
    }
  }

  // Filter by creation date range
  if (createdFrom || createdTo) {
    query.createdAt = {};
    if (createdFrom) {
      query.createdAt.$gte = new Date(createdFrom);
    }
    if (createdTo) {
      query.createdAt.$lte = new Date(createdTo);
    }
  }

  // Pagination
  const skip = (page - 1) * limit;

  // Sorting
  const sort = {};
  if (sortBy) {
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;
  } else {
    sort.createdAt = -1; // Default: newest first
  }

  // Execute query with pagination and sorting
  const users = await User.find(query)
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .select("-password");

  // Get total count for pagination
  const total = await User.countDocuments(query);

  // Calculate pagination data
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.status(200).json({
    success: true,
    count: users.length,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages,
      hasNextPage,
      hasPrevPage,
    },
    data: users,
  });
});

// @desc    Perform bulk actions on users
// @route   POST /api/v1/users/bulk
// @access  Private (Admin)
exports.bulkUserActions = asyncHandler(async (req, res, next) => {
  const { action, userIds, data } = req.body;

  if (!action || !userIds || !Array.isArray(userIds) || userIds.length === 0) {
    return next(
      new ErrorResponse(
        "Please provide a valid action and list of user IDs",
        400
      )
    );
  }

  let result;

  switch (action) {
    // Update multiple users
    case "update":
      if (!data || Object.keys(data).length === 0) {
        return next(
          new ErrorResponse("Please provide data to update users", 400)
        );
      }

      // Prevent updating sensitive fields via bulk action
      const safeData = { ...data };
      delete safeData.password;
      delete safeData.email;
      delete safeData.role; // Role changes should be deliberate, one-by-one actions

      result = await User.updateMany(
        { _id: { $in: userIds } },
        { $set: safeData },
        { runValidators: true }
      );

      break;

    // Update subscription status for multiple users
    case "updateSubscription":
      if (!data || !data.status) {
        return next(
          new ErrorResponse("Please provide subscription status", 400)
        );
      }

      result = await User.updateMany(
        { _id: { $in: userIds } },
        { $set: { isSubscribed: data.status === "active" } }
      );

      // If setting to inactive, update related subscriptions
      if (data.status !== "active") {
        await Subscription.updateMany(
          { user: { $in: userIds }, status: "active" },
          { $set: { status: "cancelled" } }
        );
      }

      break;

    // Send bulk notifications
    case "notify":
      if (!data || !data.message || !data.subject) {
        return next(
          new ErrorResponse("Please provide notification details", 400)
        );
      }

      const users = await User.find({ _id: { $in: userIds } });
      const notifications = {
        email: 0,
        whatsapp: 0,
        failed: 0,
      };

      // Send notifications to each user
      for (const user of users) {
        try {
          // Send email notification
          if (user.email && user.notificationPreferences.email) {
            await sendEmail({
              email: user.email,
              subject: data.subject,
              message: data.message,
            });
            notifications.email++;
          }

          // Send WhatsApp notification
          if (user.whatsapp && user.notificationPreferences.whatsapp) {
            await sendWhatsApp({
              to: user.whatsapp,
              body: data.message,
            });
            notifications.whatsapp++;
          }

          // Log the notification as an activity
          await UserActivity.create({
            user: user._id,
            activityType: "notification_received",
            description: `Received bulk notification: ${data.subject}`,
            details: {
              subject: data.subject,
              channel: user.email
                ? "email"
                : user.whatsapp
                ? "whatsapp"
                : "none",
            },
          });
        } catch (err) {
          notifications.failed++;
          console.error(`Failed to notify user ${user._id}:`, err);
        }
      }

      result = {
        processed: users.length,
        notifications,
      };

      break;

    // Delete multiple users
    case "delete":
      if (!data || !data.confirm || data.confirm !== true) {
        return next(new ErrorResponse("Please confirm the delete action", 400));
      }

      // Create activity log entry for deleted users
      for (const userId of userIds) {
        const user = await User.findById(userId);
        if (user) {
          // Log action under admin's ID
          await UserActivity.create({
            user: req.user.id,
            activityType: "user_deleted",
            description: `Admin deleted user: ${user.email}`,
            details: {
              deletedUserId: user._id,
              deletedUserEmail: user.email,
            },
          });
        }
      }

      result = await User.deleteMany({ _id: { $in: userIds } });

      // Delete related subscriptions
      await Subscription.deleteMany({ user: { $in: userIds } });

      break;

    // Export user data
    case "export":
      const exportUsers = await User.find({ _id: { $in: userIds } })
        .select("-password")
        .lean();

      const exportData = exportUsers.map((user) => {
        // Format data as needed for export
        return {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isSubscribed: user.isSubscribed,
          subscriptionPlan: user.subscriptionPlan,
          createdAt: user.createdAt,
        };
      });

      result = {
        exportedUsers: exportData.length,
        data: exportData,
      };

      break;

    default:
      return next(new ErrorResponse(`Unsupported bulk action: ${action}`, 400));
  }

  // Log the bulk action
  await UserActivity.create({
    user: req.user.id,
    activityType: "bulk_user_action",
    description: `Admin performed bulk action: ${action}`,
    details: {
      action,
      affectedUsers: userIds.length,
      result,
    },
  });

  res.status(200).json({
    success: true,
    action,
    affectedUsers: userIds.length,
    result,
  });
});

// @desc    Get user activity log
// @route   GET /api/v1/users/:id/activity
// @access  Private (Admin or User for own activity)
exports.getUserActivity = asyncHandler(async (req, res, next) => {
  const userId = req.params.id;

  // Check if user exists
  const user = await User.findById(userId);
  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${userId}`, 404));
  }

  // Authorization check - only admin or the user themselves can view activity
  if (req.user.role !== "admin" && req.user.id !== userId) {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to access this activity log`,
        401
      )
    );
  }

  // Extract query parameters for filtering
  const {
    activityType,
    startDate,
    endDate,
    sortBy = "timestamp",
    sortOrder = "desc",
    page = 1,
    limit = 20,
  } = req.query;

  // Build query
  const query = { user: userId };

  // Filter by activity type
  if (activityType) {
    query.activityType = activityType;
  }

  // Filter by date range
  if (startDate || endDate) {
    query.timestamp = {};
    if (startDate) {
      query.timestamp.$gte = new Date(startDate);
    }
    if (endDate) {
      query.timestamp.$lte = new Date(endDate);
    }
  }

  // Pagination
  const skip = (page - 1) * limit;

  // Sorting
  const sort = {};
  sort[sortBy] = sortOrder === "asc" ? 1 : -1;

  // Execute query with pagination and sorting
  const activities = await UserActivity.find(query)
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count for pagination
  const total = await UserActivity.countDocuments(query);

  // Calculate pagination data
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.status(200).json({
    success: true,
    count: activities.length,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages,
      hasNextPage,
      hasPrevPage,
    },
    data: activities,
  });
});

// @desc    Track user activity
// @route   POST /api/v1/users/track-activity
// @access  Private
exports.trackUserActivity = asyncHandler(async (req, res, next) => {
  const { activityType, description, details } = req.body;
  const userId = req.user.id;

  if (!activityType) {
    return next(new ErrorResponse("Please provide activity type", 400));
  }

  // Create activity log entry
  const activity = await UserActivity.create({
    user: userId,
    activityType,
    description: description || `User performed ${activityType}`,
    details: details || {},
  });

  // Update user's last active timestamp
  await User.findByIdAndUpdate(userId, { lastActive: Date.now() });

  res.status(201).json({
    success: true,
    data: activity,
  });
});

// @desc    Get activity summary for a user
// @route   GET /api/v1/users/:id/activity-summary
// @access  Private (Admin or User for own activity)
exports.getUserActivitySummary = asyncHandler(async (req, res, next) => {
  const userId = req.params.id;

  // Check if user exists
  const user = await User.findById(userId);
  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${userId}`, 404));
  }

  // Authorization check - only admin or the user themselves can view activity
  if (req.user.role !== "admin" && req.user.id !== userId) {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to access this activity summary`,
        401
      )
    );
  }

  // Get activity counts by type
  const activityCounts = await UserActivity.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId) } },
    { $group: { _id: "$activityType", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  // Get recent activity
  const recentActivity = await UserActivity.find({ user: userId })
    .sort({ timestamp: -1 })
    .limit(5);

  // Get activity by time of day
  const activityByHour = await UserActivity.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: { $hour: "$timestamp" },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Get activity by day of week
  const activityByDay = await UserActivity.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: { $dayOfWeek: "$timestamp" },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Get last 30 days activity
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const dailyActivity = await UserActivity.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        timestamp: { $gte: thirtyDaysAgo },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$timestamp" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      activityCounts,
      recentActivity,
      activityByHour,
      activityByDay,
      dailyActivity,
      lastActive: user.lastActive,
    },
  });
});

// @desc    Get inactive users
// @route   GET /api/v1/users/inactive
// @access  Private (Admin)
exports.getInactiveUsers = asyncHandler(async (req, res, next) => {
  // Extract query parameters
  const { days = 30, page = 1, limit = 10 } = req.query;

  // Calculate the cutoff date
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));

  // Build query for inactive users
  const query = {
    lastActive: { $lt: cutoffDate },
  };

  // Pagination
  const skip = (page - 1) * limit;

  // Execute query with pagination
  const users = await User.find(query)
    .sort({ lastActive: 1 }) // Oldest activity first
    .skip(skip)
    .limit(parseInt(limit))
    .select("-password");

  // Get total count for pagination
  const total = await User.countDocuments(query);

  // Calculate pagination data
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.status(200).json({
    success: true,
    count: users.length,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages,
      hasNextPage,
      hasPrevPage,
    },
    data: users,
  });
});

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getAllUsers = asyncHandler(async (req, res, next) => {
  // First, ensure all admin users are verified
  await User.updateMany(
    { role: "admin" },
    {
      $set: {
        isVerified: true,
        verificationStatus: "approved",
      },
    }
  );

  // Then get all users
  const users = await User.find().select("-password");

  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUserProfile = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id)
    .select("-password")
    .populate("university", "name location")
    .populate("subscriptionId");

  if (!user) {
    return next(
      new ErrorResponse(`No user found with id ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Get all pending teacher verifications
// @route   GET /api/users/teachers/pending
// @access  Private/Admin
exports.getPendingTeachers = asyncHandler(async (req, res, next) => {
    const pendingTeachers = await User.find({
        role: 'teacher',
        isVerified: false,
        verificationStatus: { $ne: 'rejected' }
    })
    .select('name email subjects university documents verificationStatus createdAt')
    .populate('university', 'name');

    res.status(200).json({
        success: true,
        count: pendingTeachers.length,
        data: pendingTeachers
    });
});

// @desc    Get all pending student verifications
// @route   GET /api/users/students/pending
// @access  Private/Admin
exports.getPendingStudents = asyncHandler(async (req, res, next) => {
    const pendingStudents = await User.find({
        role: 'student',
        isVerified: false,
        verificationStatus: { $ne: 'rejected' }
    })
    .select('name email semester university verificationStatus createdAt')
    .populate('university', 'name');

    res.status(200).json({
        success: true,
        count: pendingStudents.length,
        data: pendingStudents
    });
});

// @desc    Verify or reject a user
// @route   POST /api/users/:id/verify
// @access  Private/Admin
exports.verifyUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  const { status } = req.body;

  if (!['approved', 'rejected'].includes(status)) {
    return next(new ErrorResponse('Invalid status. Must be either approved or rejected', 400));
  }

  user.isVerified = status === 'approved';
  user.verificationStatus = status;
  await user.save();

  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
    const users = await User.find().select('-password');
    
    res.status(200).json({
        success: true,
        count: users.length,
        data: users
    });
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUser = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
        return next(new ErrorResponse('User not found', 404));
    }

    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Create user
// @route   POST /api/users
// @access  Private/Admin
exports.createUser = asyncHandler(async (req, res, next) => {
    const user = await User.create(req.body);

    res.status(201).json({
        success: true,
        data: user
    });
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.updateUser = asyncHandler(async (req, res, next) => {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    }).select('-password');

    if (!user) {
        return next(new ErrorResponse('User not found', 404));
    }

    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return next(new ErrorResponse('User not found', 404));
        }

        // Check if it's an admin user (additional precaution)
        if (user.role === 'admin') {
            return next(new ErrorResponse('Cannot delete admin users', 403));
        }

        // For teachers, check if they have content - if your schema permits this check
        if (user.role === 'teacher') {
            // Check if we need to import TeacherContent model
            const TeacherContent = require('../models/TeacherContent');
            
            // Count teacher's content
            const contentCount = await TeacherContent.countDocuments({ teacher: user._id });
            
            if (contentCount > 0) {
                // Option 1: Prevent deletion if content exists
                // return next(new ErrorResponse('Cannot delete teacher with existing content. Please delete their content first.', 400));
                
                // Option 2: Delete all teacher content automatically (uncomment if this is preferred)
                await TeacherContent.deleteMany({ teacher: user._id });
            }
        }

        // Check for user subscriptions and clean them up
        const Subscription = require('../models/Subscription');
        await Subscription.deleteMany({ user: user._id });

        // Check for payments and update them
        const Payment = require('../models/Payment');
        await Payment.updateMany({ user: user._id }, { $set: { user: null, userDeleted: true } });

        // Delete user activity records
        try {
            const UserActivity = require('../models/UserActivity');
            await UserActivity.deleteMany({ user: user._id });
        } catch (err) {
            console.log('Error removing user activity:', err);
            // Continue with user deletion even if this fails
        }

        // Finally delete the user
        await User.deleteOne({ _id: req.params.id });

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (err) {
        console.error('Error deleting user:', err);
        
        // Send a descriptive error for debugging
        return next(new ErrorResponse(`Failed to delete user: ${err.message}`, 500));
    }
});

// @desc    Search users by name or email
// @route   GET /api/users/search
// @access  Private/Admin
exports.searchUsers = asyncHandler(async (req, res, next) => {
  const { query } = req.query;
  
  if (!query) {
    return next(new ErrorResponse('Please provide a search query', 400));
  }

  // Create a search query that matches either name or email
  const searchQuery = {
    $or: [
      { name: { $regex: query, $options: 'i' } },  // Case-insensitive name search
      { email: { $regex: query, $options: 'i' } }  // Case-insensitive email search
    ]
  };

  const users = await User.find(searchQuery).select('-password');

  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

// @desc    Get users filtered by role
// @route   GET /api/users/role/:role
// @access  Private/Admin
exports.getUsersByRole = asyncHandler(async (req, res, next) => {
  const { role } = req.params;
  
  // Validate role parameter
  const validRoles = ['admin', 'student', 'teacher'];
  if (role && !validRoles.includes(role)) {
    return next(new ErrorResponse(`Invalid role: ${role}`, 400));
  }
  
  // Build query - if role is not provided, get all users
  const query = role ? { role } : {};
  
  const users = await User.find(query).select('-password');
  
  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

// @desc    Get users who logged in today
// @route   GET /api/users/active-today
// @access  Private/Admin
exports.getActiveUsersToday = asyncHandler(async (req, res, next) => {
  const { role, page = 1, limit = 10 } = req.query;
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  // Find all login activities for today
  const activities = await UserActivity.find({
    activityType: "login",
    timestamp: { $gte: startOfDay, $lte: endOfDay }
  }).populate("user", "name email phone createdAt role");

  // Remove duplicate users (if they logged in multiple times)
  const userMap = {};
  activities.forEach(act => {
    if (act.user && act.user._id) {
      if (!userMap[act.user._id] || act.timestamp < userMap[act.user._id].loginTime) {
        userMap[act.user._id] = {
          name: act.user.name,
          email: act.user.email,
          phone: act.user.phone,
          loginTime: act.timestamp,
          userId: act.user._id,
          role: act.user.role
        };
      }
    }
  });

  let users = Object.values(userMap);

  // Filter by role if provided
  if (role && ["admin", "student", "teacher"].includes(role)) {
    users = users.filter(u => u.role === role);
  }

  // Pagination
  const total = users.length;
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const start = (pageNum - 1) * limitNum;
  const end = start + limitNum;
  const paginatedUsers = users.slice(start, end);

  res.json({
    success: true,
    count: paginatedUsers.length,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum),
    users: paginatedUsers
  });
});

/**
 * @desc    Send OTP to user's email for verification
 * @route   POST /api/users/send-email-otp
 * @access  Private (user must be logged in)
 */
exports.sendEmailOtp = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  if (user.isEmailVerified) {
    return res.status(400).json({ success: false, message: 'Email already verified' });
  }
  const email = user.email;
  // Generate 6-digit OTP
  const otp = otpGenerator.generate(6, { upperCase: false, specialChars: false, alphabets: false });
  // Remove previous OTPs for this email/type
  await Otp.deleteMany({ email, type: 'email' });
  // Save new OTP
  await Otp.create({
    email,
    type: 'email',
    otp,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 min expiry
  });
  // Send OTP via email
  const subject = 'Your Email Verification Code';
  const message = `Your verification code is: ${otp}\nThis code will expire in 10 minutes.`;
  await sendEmail({ email, subject, message });
  res.json({ success: true, message: 'OTP sent to email' });
});

/**
 * @desc    Verify email OTP
 * @route   POST /api/users/verify-email-otp
 * @access  Private (user must be logged in)
 */
exports.verifyEmailOtp = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  if (user.isEmailVerified) {
    return res.status(400).json({ success: false, message: 'Email already verified' });
  }
  const { otp } = req.body;
  if (!otp) {
    return res.status(400).json({ success: false, message: 'OTP is required' });
  }
  const record = await Otp.findOne({ email: user.email, type: 'email', otp });
  if (!record) {
    return res.status(400).json({ success: false, message: 'Invalid OTP' });
  }
  if (record.expiresAt < new Date()) {
    return res.status(400).json({ success: false, message: 'OTP expired' });
  }
  // Mark OTP as verified
  record.isVerified = true;
  await record.save();
  // Mark user as email verified
  user.isEmailVerified = true;
  user.emailVerifiedAt = new Date();
  await user.save();
  // Optionally delete all OTPs for this email/type
  await Otp.deleteMany({ email: user.email, type: 'email' });
  res.json({ success: true, message: 'Email verified successfully' });
});

// @desc    Get user subscription status
// @route   GET /api/users/subscription-status
// @access  Private
exports.getSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const isInTrial = user.isInTrialPeriod();
    const trialDaysRemaining = user.getTrialDaysRemaining();
    const canAccessVideos = user.canAccessVideos();
    const hasActiveSubscription = user.hasActiveSubscription();

    const subscriptionStatus = {
      plan: user.subscription.plan,
      isActive: user.subscription.isActive,
      startDate: user.subscription.startDate,
      endDate: user.subscription.endDate,
      isInTrial,
      trialDaysRemaining,
      canAccessVideos,
      hasActiveSubscription,
      autoRenew: user.subscription.autoRenew
    };

    res.status(200).json({
      success: true,
      data: subscriptionStatus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching subscription status",
      error: error.message
    });
  }
};

// @desc    Admin update user subscription
// @route   PUT /api/users/:id/subscription
// @access  Private/Admin
exports.updateUserSubscription = asyncHandler(async (req, res, next) => {
  try {
    const { subscription, isSubscribed, subscriptionExpiresAt, subscriptionPlan, subscriptionId } = req.body;
    
    console.log('🔄 Admin updating user subscription:', {
      userId: req.params.id,
      subscription,
      isSubscribed,
      subscriptionExpiresAt,
      subscriptionPlan,
      subscriptionId
    });
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    console.log('📋 Current user subscription:', user.subscription);

    // Update subscription fields
    const updateData = {};
    
    if (subscription !== undefined) {
      updateData.subscription = subscription;
    }
    
    if (isSubscribed !== undefined) {
      updateData.isSubscribed = isSubscribed;
    }
    
    if (subscriptionExpiresAt !== undefined) {
      updateData.subscriptionExpiresAt = subscriptionExpiresAt;
    }
    
    if (subscriptionPlan !== undefined) {
      updateData.subscriptionPlan = subscriptionPlan;
    }
    
    if (subscriptionId !== undefined) {
      updateData.subscriptionId = subscriptionId;
    }

    console.log('📝 Update data:', updateData);

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    ).select('-password');

    console.log('✅ Updated user subscription:', updatedUser.subscription);

    res.status(200).json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    console.error('❌ Error updating user subscription:', error);
    res.status(500).json({
      success: false,
      message: "Error updating user subscription",
      error: error.message,
    });
  }
});
