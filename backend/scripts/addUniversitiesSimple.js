/**
 * Script to directly add universities to the database
 *
 * Usage:
 * 1. Ensure MongoDB is running
 * 2. Run with Node.js:
 *    node backend/scripts/addUniversitiesSimple.js
 */

require("dotenv").config();
const mongoose = require("mongoose");

// Connect to MongoDB
console.log("Connecting to MongoDB...");
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Custom slug generation function
function generateSlug(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')        // Replace spaces with -
    .replace(/[^\w\-]+/g, '')    // Remove all non-word chars
    .replace(/\-\-+/g, '-')      // Replace multiple - with single -
    .replace(/^-+/, '')          // Trim - from start of text
    .replace(/-+$/, '');         // Trim - from end of text
}

// Define University schema and model on the fly (matching the existing model)
const UniversitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a university name"],
      unique: true,
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      unique: true,
    },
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
    fields: {
      type: Array,
      default: [],
    },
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

// Pre-save middleware to generate slug
UniversitySchema.pre('save', async function(next) {
  if (!this.isModified('name')) {
    return next();
  }
  
  try {
    let slug = generateSlug(this.name);
    let counter = 1;
    let originalSlug = slug;
    
    // Check if slug already exists
    while (await this.constructor.findOne({ slug: slug, _id: { $ne: this._id } })) {
      slug = `${originalSlug}-${counter}`;
      counter++;
    }
    
    this.slug = slug;
    next();
  } catch (error) {
    next(error);
  }
});

const University = mongoose.model("University", UniversitySchema);

// List of universities to add
const universities = [
  {
    name: "University of Karachi",
    description:
      "One of the oldest and largest public research universities in Pakistan, established in 1951.",
    location: "Karachi",
    website: "https://uok.edu.pk",
  },
  {
    name: "FAST National University",
    description:
      "Premier university focused on computer science, engineering and management sciences in Pakistan.",
    location: "Karachi",
    website: "https://nu.edu.pk",
  },
  {
    name: "NED University of Engineering & Technology",
    description:
      "One of the oldest institutions of higher learning in Pakistan specializing in engineering education.",
    location: "Karachi",
    website: "https://www.neduet.edu.pk",
  },
  {
    name: "Sir Syed University of Engineering",
    description:
      "Private university in Karachi specializing in engineering, technology and related fields.",
    location: "Karachi",
    website: "https://www.ssuet.edu.pk",
  },
  {
    name: "Bahria University",
    description:
      "Public research university established by the Pakistan Navy in 2000.",
    location: "Karachi",
    website: "https://www.bahria.edu.pk",
  },
  {
    name: "Institute of Business Administration",
    description:
      "One of the oldest business schools outside North America, established in 1955.",
    location: "Karachi",
    website: "https://www.iba.edu.pk",
  },
  {
    name: "Iqra University",
    description:
      "Private university offering programs in business, engineering, and computer science.",
    location: "Karachi",
    website: "https://iqra.edu.pk",
  },
  {
    name: "Lahore University of Management Sciences",
    description:
      "One of Pakistan's most prestigious private research universities.",
    location: "Lahore",
    website: "https://lums.edu.pk",
  },
  {
    name: "University of the Punjab",
    description: "Second oldest university in Pakistan established in 1882.",
    location: "Lahore",
    website: "https://pu.edu.pk",
  },
  {
    name: "University of Central Punjab",
    description:
      "Private university offering programs in business, engineering, and IT.",
    location: "Lahore",
    website: "https://www.ucp.edu.pk",
  },
  {
    name: "University of Engineering and Technology",
    description:
      "Public research university specializing in engineering and technology education.",
    location: "Lahore",
    website: "https://www.uet.edu.pk",
  },
  {
    name: "National University of Sciences and Technology",
    description:
      "Multi-campus public research university with a focus on sciences and technology.",
    location: "Islamabad",
    website: "https://nust.edu.pk",
  },
  {
    name: "Quaid-i-Azam University",
    description: "Premier public research university located in Islamabad.",
    location: "Islamabad",
    website: "https://qau.edu.pk",
  },
  {
    name: "COMSATS University Islamabad",
    description:
      "Public research university known for its programs in science and technology.",
    location: "Islamabad",
    website: "https://www.comsats.edu.pk",
  },
  {
    name: "Pakistan Institute of Engineering and Applied Sciences",
    description:
      "Public university focused on nuclear engineering and other advanced sciences.",
    location: "Islamabad",
    website: "https://www.pieas.edu.pk",
  },
];

// Function to add universities
const addUniversities = async () => {
  try {
    // Clear existing data (optional - remove if you don't want to delete existing data)
    console.log("Clearing existing universities...");
    await University.deleteMany({});
    console.log("Existing universities cleared");

    // Insert new data
    console.log("Adding universities...");
    const insertedUniversities = await University.create(universities);
    console.log(
      `${insertedUniversities.length} universities added successfully`
    );

    // List the universities added
    console.log("\nUniversities added:");
    insertedUniversities.forEach((uni, index) => {
      console.log(`${index + 1}. ${uni.name} (${uni._id})`);
    });
  } catch (error) {
    console.error("Error:", error.message);
    console.error("Stack:", error.stack);
  } finally {
    // Close the connection
    mongoose.connection.close();
    console.log("\nDatabase connection closed");
  }
};

// Run the function
addUniversities();
