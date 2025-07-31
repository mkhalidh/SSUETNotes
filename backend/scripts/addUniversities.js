/**
 * Script to directly add universities to the database
 *
 * Usage:
 * 1. Ensure MongoDB is running
 * 2. Run with Node.js:
 *    node backend/scripts/addUniversities.js
 */

require("dotenv").config();
const mongoose = require("mongoose");
const colors = require("colors");

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Define University schema and model on the fly (should match your actual model)
const UniversitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please add a name"],
    unique: true,
    trim: true,
    maxlength: [100, "Name cannot be more than 100 characters"],
  },
  location: {
    type: String,
    required: [true, "Please add a location"],
    trim: true,
  },
  website: {
    type: String,
    match: [
      /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/,
      "Please use a valid URL with HTTP or HTTPS",
    ],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const University = mongoose.model("University", UniversitySchema);

// List of universities to add
const universities = [
  {
    name: "University of Karachi",
    location: "Karachi",
    website: "https://uok.edu.pk",
  },
  {
    name: "FAST National University",
    location: "Karachi",
    website: "https://nu.edu.pk",
  },
  {
    name: "NED University of Engineering & Technology",
    location: "Karachi",
    website: "https://www.neduet.edu.pk",
  },
  {
    name: "Sir Syed University of Engineering",
    location: "Karachi",
    website: "https://www.ssuet.edu.pk",
  },
  {
    name: "Bahria University",
    location: "Karachi",
    website: "https://www.bahria.edu.pk",
  },
  {
    name: "Institute of Business Administration",
    location: "Karachi",
    website: "https://www.iba.edu.pk",
  },
  {
    name: "Iqra University",
    location: "Karachi",
    website: "https://iqra.edu.pk",
  },
  {
    name: "Lahore University of Management Sciences",
    location: "Lahore",
    website: "https://lums.edu.pk",
  },
  {
    name: "University of the Punjab",
    location: "Lahore",
    website: "https://pu.edu.pk",
  },
  {
    name: "University of Central Punjab",
    location: "Lahore",
    website: "https://www.ucp.edu.pk",
  },
  {
    name: "University of Engineering and Technology",
    location: "Lahore",
    website: "https://www.uet.edu.pk",
  },
  {
    name: "National University of Sciences and Technology",
    location: "Islamabad",
    website: "https://nust.edu.pk",
  },
  {
    name: "Quaid-i-Azam University",
    location: "Islamabad",
    website: "https://qau.edu.pk",
  },
  {
    name: "COMSATS University Islamabad",
    location: "Islamabad",
    website: "https://www.comsats.edu.pk",
  },
  {
    name: "Pakistan Institute of Engineering and Applied Sciences",
    location: "Islamabad",
    website: "https://www.pieas.edu.pk",
  },
];

// Function to add universities
const addUniversities = async () => {
  try {
    // Clear existing data (optional - remove if you don't want to delete existing data)
    console.log("Clearing existing universities...".yellow);
    await University.deleteMany({});
    console.log("Existing universities cleared".green);

    // Insert new data
    console.log("Adding universities...".yellow);
    const insertedUniversities = await University.insertMany(universities);
    console.log(
      `${insertedUniversities.length} universities added successfully`.green
    );

    // List the universities added
    console.log("\nUniversities added:".cyan);
    insertedUniversities.forEach((uni, index) => {
      console.log(`${index + 1}. ${uni.name} (${uni._id})`);
    });
  } catch (error) {
    console.error("Error:".red, error.message);
  } finally {
    // Close the connection
    mongoose.connection.close();
    console.log("\nDatabase connection closed".yellow);
  }
};

// Run the function
addUniversities();
