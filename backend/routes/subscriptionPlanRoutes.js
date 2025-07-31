const express = require('express');
const {
  getSubscriptionPlans,
  getSubscriptionPlan,
  createSubscriptionPlan,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  getSubscriptionAnalytics
} = require('../controllers/subscriptionPlanController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// Protect all routes
router.use(protect);

// Public routes (for students and teachers)
router.get('/public', (req, res, next) => {
  // Set filter to only show active plans
  req.query.active = 'true';
  next();
}, getSubscriptionPlans);

// Admin-only routes
router.use(authorize('admin'));
router.route('/')
  .get(getSubscriptionPlans)
  .post(createSubscriptionPlan);

router.route('/:id')
  .get(getSubscriptionPlan)
  .put(updateSubscriptionPlan)
  .delete(deleteSubscriptionPlan);

// Analytics route
router.get('/analytics', getSubscriptionAnalytics);

module.exports = router;