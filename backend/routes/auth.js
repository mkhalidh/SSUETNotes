const express = require("express");
const {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  updateDetails,
  updatePassword,
  updateUserRole,
  verifyUser,
  registerAdmin,
} = require("../controllers/authController");
const asyncHandler = require("../middleware/async");
const crypto = require("crypto");
const User = require("../models/User"); // Required for token lookup


const router = express.Router();

const { protect } = require("../middleware/auth");
const activityLogger = require("../middleware/activityLogger");
const { authorize } = require("../middleware/auth");

// Add activity logging to authentication routes
router.post("/register", register);
router.post("/register-admin", registerAdmin);
router.post("/login", login, activityLogger.createLoggers.login());
router.get("/logout", protect, activityLogger.createLoggers.logout(), logout);
router.get("/me", protect, getMe);
router.post("/forgotpassword", forgotPassword);
router.put("/resetpassword/:resettoken", resetPassword);
router.put(
  "/updatedetails",
  protect,
  activityLogger(
    "profile_update",
    () => "User updated profile details",
    (req) => ({ fields: Object.keys(req.body) })
  ),
  updateDetails
);
router.put(
  "/updatepassword",
  protect,
  activityLogger(
    "password_reset",
    () => "User updated password",
    () => ({})
  ),
  updatePassword
);

// @route   PUT /api/auth/users/:id/role
router.put("/users/:id/role", protect, authorize("admin"), updateUserRole);

// @route   PUT /api/auth/users/:id/verify
router.put("/users/:id/verify", protect, authorize("admin"), verifyUser);

router.get("/resetpassword/:resettoken", asyncHandler(async (req, res) => {
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(req.params.resettoken)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(404).json({ message: "Invalid or expired token" });
  }

  res.status(200).json({ success: true, message: "Token is valid" });
}));


module.exports = router;
