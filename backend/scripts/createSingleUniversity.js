/**
 * Script to add a single university to the database
 *
 * Usage:
 * node backend/scripts/createSingleUniversity.js
 */

const mongoose = require("mongoose");

// Hardcoded MongoDB URI for testing
const MONGO_URI = "mongodb://localhost:27017/syednotes";

// Connect to MongoDB
console.log("Connecting to MongoDB...");
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Define University schema directly in this file
const UniversitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a university name"],
      unique: true,
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    slug: String, // Simplify for direct creation
    description: {
      type: String,
      required: [true, "Please add a description"],
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    location: {
      type: String,
      required: [true, "Please add a location"],
    },
    website: {
      type: String,
      match: [
        /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/,
        "Please use a valid URL with HTTP or HTTPS",
      ],
    },
    logoUrl: {
      type: String,
      default: null,
    },
    fields: [
      {
        name: {
          type: String,
          required: true,
        },
        description: String,
        semesters: [
          {
            name: {
              type: String,
              required: true,
            },
            subjects: [
              {
                name: {
                  type: String,
                  required: true,
                },
                description: String,
              },
            ],
          },
        ],
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Before save, generate slug if not provided
UniversitySchema.pre("save", function (next) {
  if (!this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w\-]+/g, "");
  }
  next();
});

const University = mongoose.model("University", UniversitySchema);

// Create a single university
const createUniversity = async () => {
  try {
    const ssuet = {
      name: "Sir Syed University of Engineering",
      description:
        "Private university in Karachi specializing in engineering, technology and related fields.",
      location: "Karachi",
      website: "https://www.ssuet.edu.pk",
      fields: [
        {
          name: "Computer Science",
          description: "Study of computers and computational systems",
          semesters: [
            {
              name: "Fall 2023",
              subjects: [
                {
                  name: "Programming Fundamentals",
                  description: "Introduction to programming concepts",
                },
                {
                  name: "Data Structures",
                  description: "Study of data organization methods",
                },
              ],
            },
          ],
        },
      ],
    };

    // First, check if it exists
    console.log("Checking if university exists...");
    const existing = await University.findOne({ name: ssuet.name });

    if (existing) {
      console.log("University already exists:");
      console.log(`ID: ${existing._id}`);
      console.log(`Name: ${existing.name}`);
      console.log(`Slug: ${existing.slug}`);
      return existing;
    }

    // Create new university
    console.log("Creating new university...");
    const university = await University.create(ssuet);
    console.log("University added successfully:");
    console.log(`ID: ${university._id}`);
    console.log(`Name: ${university.name}`);
    console.log(`Slug: ${university.slug}`);
    return university;
  } catch (error) {
    console.error("Error creating university:", error.message);
    if (error.code === 11000) {
      console.error(
        "Duplicate key error - university with that name already exists"
      );
    }
    console.error(error);
  } finally {
    // Close MongoDB connection
    setTimeout(() => {
      mongoose.connection.close();
      console.log("Database connection closed");
    }, 1000);
  }
};

// Run the function
createUniversity();
