const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");
const Otp = require("../models/Otp");
const University = require("../models/University");


// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
  console.log("Registration request body:", req.body);

  const {
    name,
    email,
    password,
    university,
    field,
    semester,
    phone,
    role,
    profileImageUrl,
  } = req.body;

  // Validate required fields (skip some for admin)
  const missingFields = [];
  if (!name) missingFields.push("name");
  if (!email) missingFields.push("email");
  if (!password) missingFields.push("password");
  if (!phone) missingFields.push("phone");
  if (role !== "admin") {
    if (!university) missingFields.push("university");
    if (!field) missingFields.push("field");
    if (!semester) missingFields.push("semester");
  }

  if (missingFields.length > 0) {
    return next(
      new ErrorResponse(
        `Missing required fields: ${missingFields.join(", ")}`,
        400
      )
    );
  }

  // 1. Check duplicate email or phone
  const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
  if (existingUser) {
    return next(new ErrorResponse("Email or phone already registered", 400));
  }

  // 2. Check OTP verification
  const otpVerified = await Otp.findOne({ phone, isVerified: true, type: 'phone' });
  if (!otpVerified) {
    return next(
      new ErrorResponse(
        "Phone not verified. Please verify OTP before registration.",
        400
      )
    );
  }

  // 3. Validate university (skip for admin)
  if (role !== "admin") {
    const universityExists = await University.findById(university);
    if (!universityExists) {
      return next(new ErrorResponse("University not found", 400));
    }
  }

  // 4. Prepare user data
  const userData = {
    name,
    email,
    password,
    university,
    field,
    semester,
    phone,
    isPhoneVerified: true,
    ...(profileImageUrl && { profileImageUrl }),
    ...(role && { role }),
  };

  // Role-specific verification logic
  if (role === "teacher") {
    userData.bio = req.body.bio || "";
    userData.expertise = req.body.expertise || [];
    userData.subjects = req.body.subjects || [];
    userData.verificationStatus = "pending";
    userData.isVerified = false; // teachers need admin approval
    userData.qualifications = req.body.qualifications || [];
    userData.experience = req.body.experience || [];
  } else if (role === "admin") {
    userData.verificationStatus = "approved";
    userData.isVerified = true;
  } else if (role === "student") {
    // Students are auto-verified (no admin approval required)
    userData.verificationStatus = "approved";
    userData.isVerified = true;
  }

  // 5. Create user
  const user = await User.create(userData);

  // 6. Delete OTP after use
  await Otp.deleteMany({ phone, type: 'phone' });

  sendTokenResponse(user, 200, res);
});

// @desc    Register admin
// @route   POST /api/auth/register-admin
// @access  Public (but protected by secret code)
exports.registerAdmin = asyncHandler(async (req, res, next) => {
  const { name, email, password, secretCode } = req.body;
  if (!name || !email || !password || !secretCode) {
    return next(new ErrorResponse('Name, email, password, and secret code are required', 400));
  }
  if (secretCode !== process.env.ADMIN_SECRET_CODE) {
    return next(new ErrorResponse('Invalid secret code', 403));
  }
  try {
    const user = await User.create({
      name,
      email,
      password,
      role: 'admin',
      verificationStatus: 'approved',
      isVerified: true
    });
    sendTokenResponse(user, 201, res);
  } catch (err) {
    return next(new ErrorResponse(err.message, 400));
  }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Validate email & password
  if (!email || !password) {
    return next(new ErrorResponse("Please provide an email and password", 400));
  }

  // Check for user
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return next(new ErrorResponse("Invalid credentials", 401));
  }

  // Check if password matches
  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return next(new ErrorResponse("Invalid credentials", 401));
  }
    // ❌ Block login if phone not verified (for all except admins)
    if (!user.isPhoneVerified && user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Phone number not verified. Please verify via WhatsApp OTP before logging in.",
      });
    }
// Check if phone is not verified (applies to ALL users)
if (!user.isPhoneVerified && !user.role =="admin") {
  return next(
    new ErrorResponse(
      "Phone number not verified. Please verify via WhatsApp OTP before logging in.",
      403
    )
  );
}

// Check if teacher is not admin-approved
// Teacher admin approval check ONLY for teachers
if (user.role && user.role.toLowerCase() === "teacher" && !user.isVerified) {
  return next(
    new ErrorResponse(
      "Your account is pending verification by the admin. You will be notified once approved.",
      403
    )
  );
}


  // Update last active
  user.lastActive = Date.now();
  await user.save({ validateBeforeSave: false });

  // Log login activity
  const UserActivity = require("../models/UserActivity");
  await UserActivity.create({
    user: user._id,
    activityType: "login",
    description: "User logged in",
    timestamp: new Date(),
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  sendTokenResponse(user, 200, res);
});

// @desc    Log user out / clear cookie
// @route   GET /api/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate(
    "university",
    "name location"
  );

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Update user details
// @route   PUT /api/auth/updatedetails
// @access  Private
exports.updateDetails = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email,
    field: req.body.field,
    semester: req.body.semester,
    phone: req.body.phone,
  };

  // Handle teacher-specific fields
  if (req.user.role === 'teacher') {
    if (req.body.subjects) fieldsToUpdate.subjects = req.body.subjects;
    if (req.body.expertise) fieldsToUpdate.expertise = req.body.expertise;
    if (req.body.bio !== undefined) fieldsToUpdate.bio = req.body.bio;
  }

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
});

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
exports.updatePassword = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select("+password");

  // Check current password
  if (!(await user.matchPassword(req.body.currentPassword))) {
    return next(new ErrorResponse("Current password is incorrect", 401));
  }

  user.password = req.body.newPassword;
  await user.save();

  sendTokenResponse(user, 200, res);
});

// @desc    Forgot password
// @route   POST /api/auth/forgotpassword
// @access  Public
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return next(new ErrorResponse("No user with that email", 404));
  }

  // Get reset token
  const resetToken = user.getResetPasswordToken();

  await user.save({ validateBeforeSave: false });

  // Use frontend URL instead of API URL
  const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password/${resetToken}`;

  const message = `
You are receiving this email because you (or someone else) has requested the reset of a password.

Please click the link below to reset your password:
${resetUrl}
`;

  try {
    await sendEmail({
      email: user.email,
      subject: "Password Reset Request",
      message,
    });

    res.status(200).json({ success: true, data: "Email sent" });
  } catch (err) {
    console.error(err);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save({ validateBeforeSave: false });

    return next(new ErrorResponse("Email could not be sent", 500));
  }
});


// @desc    Reset password
// @route   PUT /api/auth/resetpassword/:resettoken
// @access  Public
exports.resetPassword = asyncHandler(async (req, res, next) => {
  // Get hashed token
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(req.params.resettoken)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(new ErrorResponse("Invalid token", 400));
  }

  // Set new password
  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res);
});



// @desc    Update user role (Admin only)
// @route   PUT /api/auth/users/:id/role
// @access  Private (Admin only)
exports.updateUserRole = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse("User not found", 404));
  }

  const { role } = req.body;

  // Validate role
  if (!["student", "teacher", "admin"].includes(role)) {
    return next(new ErrorResponse("Invalid role", 400));
  }

  // Update role
  user.role = role;

  // If role is teacher, set verification status to pending
  if (role === "teacher") {
    user.verificationStatus = "pending";
    user.isVerified = false;
  }

  await user.save();

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Verify user (Admin only)
// @route   PUT /api/auth/users/:id/verify
// @access  Private (Admin only)
exports.verifyUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse("User not found", 404));
  }

  const { status, reason } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    return next(
      new ErrorResponse("Invalid status. Must be 'approved' or 'rejected'", 400)
    );
  }

  user.verificationStatus = status;
  user.isVerified = status === "approved";
  user.verificationReason = reason;

  await user.save();

  res.status(200).json({
    success: true,
    data: user,
  });
});

// Get token from model, create cookie and send response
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
