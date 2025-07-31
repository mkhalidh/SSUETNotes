require("dotenv").config();
const mongoose = require("mongoose");
const TeacherContent = require("./models/TeacherContent");

const updateAllToApproved = async () => {
  try {
    // Connect to the database
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected...");

    // Update all content to approved status
    const result = await TeacherContent.updateMany(
      { status: "pending" },
      {
        $set: {
          status: "approved",
          approvedAt: new Date(),
        },
      }
    );

    console.log(
      `Updated ${result.modifiedCount} out of ${result.matchedCount} items to approved status`
    );

    // Get counts of different statuses
    const counts = await TeacherContent.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    console.log("Current status counts:");
    counts.forEach((item) => {
      console.log(`${item._id}: ${item.count}`);
    });

    mongoose.disconnect();
    console.log("Database connection closed");
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

// Run the update
updateAllToApproved();
