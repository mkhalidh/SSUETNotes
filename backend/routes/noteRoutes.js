const express = require("express");
const {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  addReview,
  toggleSaveNote,
  downloadNote
} = require("../controllers/noteController");
const { protect, authorize, checkSubscription } = require("../middleware/auth");
const activityLogger = require("../middleware/activityLogger");

const router = express.Router();

// Previously public routes - now protected to ensure verification check works
router.get("/", protect, getNotes);
router.get(
  "/:id",
  protect,
  activityLogger.createLoggers.contentViewed("note"),
  getNote
);

// Protected routes
router.post("/", protect, createNote);
router.put("/:id", protect, updateNote);
router.delete("/:id", protect, deleteNote);
router.post("/:id/reviews", protect, addReview);
router.put("/:id/save", protect, toggleSaveNote);

// Add activity logging to relevant note routes
router.get(
  "/:id/download",
  activityLogger.createLoggers.contentDownloaded("note"),
  downloadNote
);

// Add activity logging to admin note management
router.post(
  "/",
  protect,
  authorize("admin"),
  activityLogger(
    "content_uploaded",
    (req) => `Admin uploaded new note: ${req.body.title}`,
    (req) => ({ title: req.body.title, category: req.body.category })
  ),
  createNote
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  activityLogger(
    "content_updated",
    (req) => `Admin updated note: ${req.params.id}`,
    (req) => ({ noteId: req.params.id, updatedFields: Object.keys(req.body) })
  ),
  updateNote
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  activityLogger(
    "content_deleted",
    (req) => `Admin deleted note: ${req.params.id}`,
    (req) => ({ noteId: req.params.id })
  ),
  deleteNote
);

module.exports = router;
