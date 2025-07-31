const UserActivity = require("../models/UserActivity");

/**
 * Middleware to log user activity
 * @param {String} activityType - Type of activity to log
 * @param {Function} getDescription - Function to generate description from req object
 * @param {Function} getDetails - Function to extract details from req object
 */
const activityLogger = (activityType, getDescription, getDetails) => {
  return async (req, res, next) => {
    // Store the original send function
    const originalSend = res.send;

    // Only proceed if user is authenticated
    if (!req.user) {
      return next();
    }

    try {
      // Create activity data object
      const activityData = {
        user: req.user.id,
        activityType,
        description:
          typeof getDescription === "function"
            ? getDescription(req)
            : activityType,
        ipAddress:
          req.ip ||
          req.headers["x-forwarded-for"] ||
          req.connection.remoteAddress,
        userAgent: req.headers["user-agent"],
        details: typeof getDetails === "function" ? getDetails(req) : {},
        metadata: {
          platform: detectPlatform(req.headers["user-agent"]),
          referrer: req.headers.referer || req.headers.referrer,
        },
      };

      // Override the send function to log activity after response is sent
      res.send = function (body) {
        // Call the original send function
        originalSend.call(this, body);

        // Log the activity after response is sent
        // Only log activity if response was successful (status code 2xx)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // Add response status to activity details
          activityData.details.responseStatus = res.statusCode;

          // If response is JSON, try to parse it to extract additional details
          if (
            typeof body === "string" &&
            body.startsWith("{") &&
            body.endsWith("}")
          ) {
            try {
              const responseData = JSON.parse(body);

              // Add success status from response if available
              if (responseData.success !== undefined) {
                activityData.details.success = responseData.success;
              }

              // Add any IDs from the response that might be useful for tracking
              if (responseData.data && responseData.data._id) {
                activityData.details.resourceId = responseData.data._id;
              }
            } catch (err) {
              // Ignore JSON parsing errors
            }
          }

          // Log the activity asynchronously (don't await)
          UserActivity.create(activityData).catch((err) => {
            console.error("Error logging user activity:", err);
          });

          // Update user's last active timestamp
          if (req.user) {
            const User = require("../models/User");
            User.findByIdAndUpdate(req.user.id, {
              lastActive: Date.now(),
            }).catch((err) => {
              console.error("Error updating user lastActive:", err);
            });
          }
        }
      };
    } catch (err) {
      console.error("Error in activity logger middleware:", err);
      // Don't block the request if logging fails
    }

    next();
  };
};

/**
 * Detect platform from user agent
 * @param {String} userAgent - User agent string
 * @returns {String} - Platform type
 */
function detectPlatform(userAgent) {
  if (!userAgent) return "unknown";

  const ua = userAgent.toLowerCase();

  if (/mobile|android|iphone|ipad|ipod|windows phone/i.test(ua)) {
    return "mobile";
  } else if (/tablet|ipad/i.test(ua)) {
    return "tablet";
  } else if (/postman|insomnia|curl|wget|python-requests/i.test(ua)) {
    return "api";
  } else {
    return "web";
  }
}

/**
 * Helper method to create common activity loggers
 */
activityLogger.createLoggers = {
  // Content interaction loggers
  contentViewed: (contentType) =>
    activityLogger(
      `${contentType}_viewed`,
      (req) => `User viewed ${contentType}: ${req.params.id}`,
      (req) => ({ contentId: req.params.id, contentType })
    ),

  contentDownloaded: (contentType) =>
    activityLogger(
      `${contentType}_downloaded`,
      (req) => `User downloaded ${contentType}: ${req.params.id}`,
      (req) => ({ contentId: req.params.id, contentType })
    ),

  searchPerformed: () =>
    activityLogger(
      "search_performed",
      (req) => `User performed search: ${req.query.q}`,
      (req) => ({
        query: req.query.q,
        filters: Object.assign({}, req.query),
      })
    ),

  // Auth-related loggers
  login: () =>
    activityLogger(
      "login",
      () => "User logged in",
      (req) => ({ email: req.body.email })
    ),

  logout: () =>
    activityLogger(
      "logout",
      () => "User logged out",
      () => ({})
    ),

  // Admin action loggers
  adminAction: (actionType) =>
    activityLogger(
      actionType,
      (req) => `Admin performed ${actionType}`,
      (req) => ({
        method: req.method,
        path: req.path,
        params: req.params,
        resourceId: req.params.id,
      })
    ),
};

module.exports = activityLogger;
