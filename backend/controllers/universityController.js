const University = require("../models/University");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");

// @desc    Get all universities
// @route   GET /api/universities
// @access  Public
exports.getUniversities = asyncHandler(async (req, res, next) => {
  const universities = await University.find().sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: universities.length,
    data: universities,
  });
});

// @desc    Get single university
// @route   GET /api/universities/:id
// @access  Public
exports.getUniversity = asyncHandler(async (req, res, next) => {
  const university = await University.findById(req.params.id);

  if (!university) {
    return next(
      new ErrorResponse(`University not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: university,
  });
});

// @desc    Create university
// @route   POST /api/universities
// @access  Private (Admin)
exports.createUniversity = asyncHandler(async (req, res, next) => {
  // Add user to req.body as creator
  req.body.createdBy = req.user.id;

  // Validate required fields
  const { name, description, location } = req.body;
  
  if (!name) {
    return next(new ErrorResponse('Please add a university name', 400));
  }
  
  if (!description) {
    return next(new ErrorResponse('Please add a description', 400));
  }
  
  if (!location) {
    return next(new ErrorResponse('Please add a location', 400));
  }

  const university = await University.create(req.body);

  res.status(201).json({
    success: true,
    data: university,
  });
});

// @desc    Update university
// @route   PUT /api/universities/:id
// @access  Private (Admin)
exports.updateUniversity = asyncHandler(async (req, res, next) => {
  let university = await University.findById(req.params.id);

  if (!university) {
    return next(
      new ErrorResponse(`University not found with id of ${req.params.id}`, 404)
    );
  }

  // Validate required fields if they are being updated
  const { name, description, location } = req.body;
  
  if (name !== undefined && !name) {
    return next(new ErrorResponse('Please add a university name', 400));
  }
  
  if (description !== undefined && !description) {
    return next(new ErrorResponse('Please add a description', 400));
  }
  
  if (location !== undefined && !location) {
    return next(new ErrorResponse('Please add a location', 400));
  }

  university = await University.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: university,
  });
});

// @desc    Delete university
// @route   DELETE /api/universities/:id
// @access  Private (Admin)
exports.deleteUniversity = asyncHandler(async (req, res, next) => {
  const university = await University.findById(req.params.id);

  if (!university) {
    return next(
      new ErrorResponse(`University not found with id of ${req.params.id}`, 404)
    );
  }

  await university.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Get university fields
// @route   GET /api/universities/:id/fields
// @access  Public
exports.getUniversityFields = async (req, res) => {
  try {
    const university = await University.findById(req.params.id);

    if (!university) {
      return res.status(404).json({
        success: false,
        message: "University not found",
      });
    }

    res.status(200).json({
      success: true,
      data: university.fields,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching fields",
      error: error.message,
    });
  }
};

// @desc    Add field to university
// @route   POST /api/universities/:id/fields
// @access  Private (Admin)
exports.addField = async (req, res) => {
  try {
    const university = await University.findById(req.params.id);

    if (!university) {
      return res.status(404).json({
        success: false,
        message: "University not found",
      });
    }

    // Check if field already exists
    const fieldExists = university.fields.find(
      (field) => field.name === req.body.name
    );

    if (fieldExists) {
      return res.status(400).json({
        success: false,
        message: "Field already exists",
      });
    }

    university.fields.push(req.body);
    await university.save();

    res.status(201).json({
      success: true,
      data: university,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error adding field",
      error: error.message,
    });
  }
};

// @desc    Add semester to field
// @route   POST /api/universities/:id/fields/:fieldId/semesters
// @access  Private (Admin)
exports.addSemester = async (req, res) => {
  try {
    const university = await University.findById(req.params.id);

    if (!university) {
      return res.status(404).json({
        success: false,
        message: "University not found",
      });
    }

    // Find field
    const field = university.fields.id(req.params.fieldId);

    if (!field) {
      return res.status(404).json({
        success: false,
        message: "Field not found",
      });
    }

    // Check if semester already exists
    const semesterExists = field.semesters.find(
      (semester) => semester.name === req.body.name
    );

    if (semesterExists) {
      return res.status(400).json({
        success: false,
        message: "Semester already exists",
      });
    }

    field.semesters.push(req.body);
    await university.save();

    res.status(201).json({
      success: true,
      data: university,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error adding semester",
      error: error.message,
    });
  }
};

// @desc    Add subject to semester
// @route   POST /api/universities/:id/fields/:fieldId/semesters/:semesterId/subjects
// @access  Private (Admin)
exports.addSubject = async (req, res) => {
  try {
    const university = await University.findById(req.params.id);

    if (!university) {
      return res.status(404).json({
        success: false,
        message: "University not found",
      });
    }

    // Find field
    const field = university.fields.id(req.params.fieldId);

    if (!field) {
      return res.status(404).json({
        success: false,
        message: "Field not found",
      });
    }

    // Find semester
    const semester = field.semesters.id(req.params.semesterId);

    if (!semester) {
      return res.status(404).json({
        success: false,
        message: "Semester not found",
      });
    }

    // Check if subject already exists
    const subjectExists = semester.subjects.find(
      (subject) => subject.name === req.body.name
    );

    if (subjectExists) {
      return res.status(400).json({
        success: false,
        message: "Subject already exists",
      });
    }

    semester.subjects.push(req.body);
    await university.save();

    res.status(201).json({
      success: true,
      data: university,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error adding subject",
      error: error.message,
    });
  }
};
