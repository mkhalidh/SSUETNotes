/**
 * Script to add a single university to the database
 *
 * Usage:
 * node backend/scripts/addSingleUniversity.js
 */

require("dotenv").config();
const mongoose = require("mongoose");

// Connect to MongoDB
console.log("Connecting to MongoDB...");
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Import the actual University model
const University = require("../models/University");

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
    const existing = await University.findOne({ name: ssuet.name });

    if (existing) {
      console.log("University already exists:", existing._id);
      return existing;
    }

    // Create new university
    const university = await University.create(ssuet);
    console.log("University added successfully:");
    console.log(`Name: ${university.name}`);
    console.log(`ID: ${university._id}`);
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
    mongoose.connection.close();
    console.log("Database connection closed");
  }
};

// Run the function
createUniversity();
