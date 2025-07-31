const express = require('express');
const router = express.Router();
const featuredNoteController = require('../controllers/featuredNoteController');
const { protect, authorize } = require('../middleware/auth');

// Admin routes
router.post('/', protect, authorize('admin'), featuredNoteController.addFeaturedNote);
router.put('/:id', protect, authorize('admin'), featuredNoteController.updateFeaturedNote);
router.delete('/:id', protect, authorize('admin'), featuredNoteController.deleteFeaturedNote);
router.get('/admin', protect, authorize('admin'), featuredNoteController.getAllFeaturedNotes);

// Public route for dashboard
router.get('/active', featuredNoteController.getActiveFeaturedNotes);

module.exports = router; 