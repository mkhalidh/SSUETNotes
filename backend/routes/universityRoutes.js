const express = require("express");
const {
  getUniversities,
  getUniversity,
  createUniversity,
  updateUniversity,
  deleteUniversity,
  getUniversityFields,
  addField,
  addSemester,
  addSubject,
} = require("../controllers/universityController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Public routes
router.get("/", getUniversities);
router.get("/:id", getUniversity);
router.get("/:id/fields", getUniversityFields);

// Admin routes
router.use(protect, authorize("admin"));
router.post("/", createUniversity);
router.put("/:id", updateUniversity);
router.delete("/:id", deleteUniversity);
router.post("/:id/fields", addField);
router.post("/:id/fields/:fieldId/semesters", addSemester);
router.post("/:id/fields/:fieldId/semesters/:semesterId/subjects", addSubject);

module.exports = router;
