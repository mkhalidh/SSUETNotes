require("dotenv").config();
const mongoose = require("mongoose");

async function updateAdmins() {
  try {
    // Connect to MongoDB
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://localhost:27017/syednotes"
    );
    console.log("Connected to MongoDB");

    // Direct database operation to update admin users
    const result = await mongoose.connection.collection("users").updateMany(
      { role: "admin" },
      {
        $set: {
          isVerified: true,
          verificationStatus: "approved",
        },
      }
    );

    console.log(`Updated ${result.modifiedCount} admin users`);
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

updateAdmins();
