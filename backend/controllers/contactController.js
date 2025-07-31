const Contact = require("../models/Contact");
const User = require("../models/User");
const nodemailer = require("nodemailer");

// Configure nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.mailtrap.io",
  port: process.env.EMAIL_PORT || 2525,
  auth: {
    user: process.env.EMAIL_USER || "your_mailtrap_user",
    pass: process.env.EMAIL_PASS || "your_mailtrap_password",
  },
});

// @desc    Submit a contact form
// @route   POST /api/contact
// @access  Private (Only for subscribed users)
exports.submitContact = async (req, res) => {
  try {
    const { subject, message } = req.body;

    if (!subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Please provide subject and message",
      });
    }

    // Create contact form submission
    const contact = await Contact.create({
      user: req.user.id,
      subject,
      message,
    });

    // Get user details
    const user = await User.findById(req.user.id);

    // Send email notification to admin
    const mailOptions = {
      from: `"${user.name}" <${user.email}>`,
      to: process.env.ADMIN_EMAIL || "admin@example.com",
      subject: `New Contact Form: ${subject}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>From:</strong> ${user.name} (${user.email})</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong><br>${message}</p>
        <p><strong>User ID:</strong> ${req.user.id}</p>
        <p><strong>Subscription:</strong> ${user.subscription}</p>
        <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
      `,
    };

    // Don't wait for email to send before responding
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("Email sending failed:", error);
      } else {
        console.log("Email sent:", info.response);
      }
    });

    res.status(201).json({
      success: true,
      message: "Contact form submitted successfully",
      data: contact,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error submitting contact form",
      error: error.message,
    });
  }
};

// @desc    Get user's contact submissions
// @route   GET /api/contact
// @access  Private
exports.getUserContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({ user: req.user.id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching contact submissions",
      error: error.message,
    });
  }
};

// @desc    Get single contact submission
// @route   GET /api/contact/:id
// @access  Private
exports.getContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact submission not found",
      });
    }

    // Check if the contact belongs to the user or user is admin
    if (contact.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to access this contact submission",
      });
    }

    res.status(200).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching contact submission",
      error: error.message,
    });
  }
};

// @desc    Update contact status (admin only)
// @route   PUT /api/contact/:id
// @access  Private (Admin)
exports.updateContactStatus = async (req, res) => {
  try {
    const { status, adminResponse } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Please provide status",
      });
    }

    let contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact submission not found",
      });
    }

    // Update contact
    contact.status = status;
    if (adminResponse) {
      contact.adminResponse = adminResponse;
    }
    contact.respondedBy = req.user.id;

    await contact.save();

    // Get user who submitted the contact form
    const user = await User.findById(contact.user);

    // Send email notification to user if status changed to resolved
    if (status === "resolved" && user) {
      const mailOptions = {
        from: process.env.EMAIL_FROM || "noreply@studynotes.com",
        to: user.email,
        subject: `Response to your inquiry: ${contact.subject}`,
        html: `
          <h3>Response to Your Inquiry</h3>
          <p>Dear ${user.name},</p>
          <p>We have resolved your inquiry regarding: <strong>${
            contact.subject
          }</strong></p>
          ${
            adminResponse
              ? `<p><strong>Our Response:</strong><br>${adminResponse}</p>`
              : ""
          }
          <p>If you have any further questions, please feel free to contact us again.</p>
          <p>Thank you for using our platform!</p>
        `,
      };

      // Send email in background
      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error("Email sending failed:", error);
        } else {
          console.log("Email sent:", info.response);
        }
      });
    }

    res.status(200).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating contact status",
      error: error.message,
    });
  }
};

// @desc    Get all contact submissions (admin only)
// @route   GET /api/contact/admin/all
// @access  Private (Admin)
exports.getAllContacts = async (req, res) => {
  try {
    const { status, sort, page = 1, limit = 10 } = req.query;

    // Build query
    const query = {};
    if (status) {
      query.status = status;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build sort options
    let sortOptions = { createdAt: -1 }; // Default sort by latest
    if (sort === "oldest") {
      sortOptions = { createdAt: 1 };
    } else if (sort === "pending") {
      sortOptions = { status: 1, createdAt: -1 };
    }

    // Fetch contacts with pagination
    const contacts = await Contact.find(query)
      .populate("user", "name email")
      .populate("respondedBy", "name")
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Contact.countDocuments(query);

    res.status(200).json({
      success: true,
      count: contacts.length,
      total,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
      data: contacts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching contact submissions",
      error: error.message,
    });
  }
};
