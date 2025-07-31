const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");

// Load environment variables
dotenv.config({ path: "../.env" });

// Load models
const University = require("../models/University");
const User = require("../models/User");
const Note = require("../models/Note");
const Video = require("../models/Video");

// Connect to DB
mongoose.connect(
  process.env.MONGO_URI || "mongodb://localhost:27017/studynotes"
);

// Sample data
const universities = [
  {
    name: "Massachusetts Institute of Technology",
    description:
      "MIT is a private research university in Cambridge, Massachusetts, known for physical sciences and engineering.",
    location: "Cambridge, MA, USA",
    website: "https://www.mit.edu",
    fields: [
      {
        name: "Computer Science",
        description: "Study of computation, algorithms, and programming",
        semesters: [
          {
            name: "Fall 2023",
            subjects: [
              {
                name: "Algorithms and Data Structures",
                description: "Design and analysis of algorithms",
              },
              {
                name: "Artificial Intelligence",
                description: "Machine learning and AI principles",
              },
              {
                name: "Web Development",
                description: "Building web applications",
              },
            ],
          },
          {
            name: "Spring 2024",
            subjects: [
              {
                name: "Database Systems",
                description: "Design and implementation of databases",
              },
              {
                name: "Computer Networks",
                description: "Principles of computer networking",
              },
              {
                name: "Software Engineering",
                description: "Software development practices",
              },
            ],
          },
        ],
      },
      {
        name: "Electrical Engineering",
        description: "Study of electrical systems and electronics",
        semesters: [
          {
            name: "Fall 2023",
            subjects: [
              {
                name: "Circuit Analysis",
                description: "Analysis of electrical circuits",
              },
              {
                name: "Digital Electronics",
                description: "Digital logic and systems",
              },
              {
                name: "Signals and Systems",
                description: "Signal processing and systems theory",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Stanford University",
    description:
      "Stanford University is a private research university in Stanford, California.",
    location: "Stanford, CA, USA",
    website: "https://www.stanford.edu",
    fields: [
      {
        name: "Business Administration",
        description: "Study of business management and administration",
        semesters: [
          {
            name: "Fall 2023",
            subjects: [
              {
                name: "Marketing Management",
                description: "Principles of marketing",
              },
              {
                name: "Financial Accounting",
                description: "Accounting principles and practices",
              },
              {
                name: "Organizational Behavior",
                description: "Study of human behavior in organizations",
              },
            ],
          },
        ],
      },
    ],
  },
];

// Sample users
const users = [
  {
    name: "Admin User",
    email: "admin@example.com",
    password: "password123",
    role: "admin",
    subscription: "premium",
    university: null, // Will be set after university is created
    field: "Computer Science",
    semester: "Fall 2023",
  },
  {
    name: "John Doe",
    email: "john@example.com",
    password: "password123",
    role: "user",
    subscription: "basic",
    university: null, // Will be set after university is created
    field: "Computer Science",
    semester: "Fall 2023",
  },
  {
    name: "Jane Smith",
    email: "jane@example.com",
    password: "password123",
    role: "contributor",
    subscription: "free",
    university: null, // Will be set after university is created
    field: "Electrical Engineering",
    semester: "Fall 2023",
  },
];

// Sample notes
const notes = [
  {
    title: "Introduction to Algorithms",
    description: "Comprehensive notes on algorithm analysis and design",
    content:
      "This is a sample content for the algorithms notes. In an actual application, this would be much more detailed.",
    fileUrl: "/uploads/notes/sample-algorithms.pdf",
    author: null, // Will be set after user is created
    university: null, // Will be set after university is created
    field: "Computer Science",
    semester: "Fall 2023",
    subject: "Algorithms and Data Structures",
    viewCount: 150,
    downloadCount: 75,
    isPremium: false,
    tags: ["algorithms", "data structures", "computer science"],
  },
  {
    title: "Advanced AI Techniques",
    description: "Detailed notes on modern AI approaches",
    content:
      "This is a sample content for the AI notes. It would include detailed explanations of AI concepts.",
    fileUrl: "/uploads/notes/sample-ai.pdf",
    author: null, // Will be set after user is created
    university: null, // Will be set after university is created
    field: "Computer Science",
    semester: "Fall 2023",
    subject: "Artificial Intelligence",
    viewCount: 200,
    downloadCount: 120,
    isPremium: true,
    tags: ["artificial intelligence", "machine learning", "deep learning"],
  },
];

// Sample videos
const videos = [
  {
    title: "Database Systems Tutorial",
    description: "A comprehensive guide to database design",
    videoUrl: "/uploads/videos/sample-database.mp4",
    thumbnailUrl: "/uploads/thumbnails/sample-database.jpg",
    duration: 3600, // 1 hour in seconds
    author: null, // Will be set after user is created
    university: null, // Will be set after university is created
    field: "Computer Science",
    semester: "Spring 2024",
    subject: "Database Systems",
    instructor: {
      name: "Dr. Smith",
      bio: "Database expert with 15 years of experience",
    },
    viewCount: 500,
    isPremium: true,
    tags: ["database", "SQL", "RDBMS"],
  },
];

// Import into DB
const importData = async () => {
  try {
    // Clear existing data
    await University.deleteMany();
    await User.deleteMany();
    await Note.deleteMany();
    await Video.deleteMany();

    console.log("Data cleared...");

    // Import universities
    const createdUniversities = await University.create(universities);
    console.log("Universities imported...");

    // Set university IDs for users
    users.forEach((user) => {
      user.university = createdUniversities[0]._id;
    });

    // Hash passwords before creating users
    const hashedUsers = await Promise.all(
      users.map(async (user) => {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
        return user;
      })
    );

    // Import users
    const createdUsers = await User.create(hashedUsers);
    console.log("Users imported...");

    // Set author and university IDs for notes
    notes.forEach((note) => {
      note.author = createdUsers[1]._id; // John Doe
      note.university = createdUniversities[0]._id; // MIT
    });

    // Import notes
    const createdNotes = await Note.create(notes);
    console.log("Notes imported...");

    // Set author and university IDs for videos
    videos.forEach((video) => {
      video.author = createdUsers[2]._id; // Jane Smith
      video.university = createdUniversities[0]._id; // MIT
    });

    // Import videos
    await Video.create(videos);
    console.log("Videos imported...");

    console.log("Data import complete!");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Delete from DB
const deleteData = async () => {
  try {
    await University.deleteMany();
    await User.deleteMany();
    await Note.deleteMany();
    await Video.deleteMany();

    console.log("Data destroyed...");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Command line args
if (process.argv[2] === "-i") {
  importData();
} else if (process.argv[2] === "-d") {
  deleteData();
} else {
  console.log("Please add proper argument: -i (import) or -d (delete)");
  process.exit();
}
