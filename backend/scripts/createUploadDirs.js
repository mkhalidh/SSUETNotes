const fs = require("fs");
const path = require("path");

// Define the base upload directory
const uploadDir = path.join(__dirname, "..", "uploads");

// Define subdirectories for different file types
const subDirs = ["pdfs", "documents", "videos"];

// Create main upload directory if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("Created main upload directory");
}

// Create subdirectories
subDirs.forEach((dir) => {
  const dirPath = path.join(uploadDir, dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`Created ${dir} directory`);
  }
});

console.log("Upload directories setup completed");
