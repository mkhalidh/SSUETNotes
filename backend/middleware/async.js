/**
 * Async handler to wrap async route handlers and catch errors
 * @param {Function} fn Async function to execute
 * @returns {Function} Express middleware function
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
