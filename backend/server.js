require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const userRoutes = require("./routes/userRoutes");
const noteRoutes = require("./routes/noteRoutes");
const videoRoutes = require("./routes/videoRoutes");
const universityRoutes = require("./routes/universityRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const subscriptionPlanRoutes = require("./routes/subscriptionPlanRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const contactRoutes = require("./routes/contactRoutes");
const errorHandler = require("./middleware/error");
const runScheduledTasks = require("./utils/scheduler");
const authRoutes = require("./routes/auth");
const paymentRoutes = require("./routes/paymentRoutes");
const paymentRequestRoutes = require("./routes/paymentRequestRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const promoRoutes = require("./routes/promoRoutes");
const { checkSubscriptionExpiration } = require("./middleware/subscriptionCheck");
const { scheduleSubscriptionChecks } = require("./utils/subscriptionScheduler");
const contentManagementRoutes = require("./routes/contentManagementRoutes");
const teacherContentRoutes = require("./routes/teacherContentRoutes");
const featuredNoteRoutes = require("./routes/featuredNoteRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const fs = require("fs");
const morgan = require("morgan");

// Create Express app
const app = express();

// Middleware
app.use(
  cors({
    origin: [
      "http://127.0.0.1:5500",
      "http://localhost:5500",
      "http://localhost:3000" // Added React frontend origin
      ,
      "http://localhost:5173" 
    ],
    credentials: true,
  })
);

// Explicit body parsing middlewares with higher limits
app.use(express.json({ limit: "50mb", extended: true }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Raw body middleware for content upload route
app.use((req, res, next) => {
  if (req.method === "POST" && req.path.includes("content-management/upload")) {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });

    req.on("end", () => {
      try {
        if (
          req.headers["content-type"] &&
          req.headers["content-type"].includes("application/json")
        ) {
          console.log("Raw data received:", data);
          if (data && data.length > 0 && Object.keys(req.body).length === 0) {
            try {
              req.body = JSON.parse(data);
              console.log("Manually parsed JSON:", req.body);
            } catch (e) {
              console.error("Failed to parse JSON manually:", e);
            }
          }
        }
      } catch (e) {
        console.error("Error processing raw body:", e);
      }
      next();
    });
  } else {
    next();
  }
});

// Debugging middleware
app.use((req, res, next) => {
  if (req.method === "POST" && req.path.includes("content-management/upload")) {
    console.log("DEBUG - Request received at:", new Date().toISOString());
    console.log("DEBUG - Content-Type:", req.headers["content-type"]);
    console.log("DEBUG - Body present:", !!req.body);
    console.log("DEBUG - Body keys:", Object.keys(req.body));
  }
  next();
});

// Serve static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/View", express.static(path.join(__dirname, "View")));

// Add Morgan for request logging
app.use(morgan("dev"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/universities", universityRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api", paymentRequestRoutes);
app.use("/api/promos", promoRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/subscription-plans", subscriptionPlanRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/content-management", contentManagementRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/teacher-content", teacherContentRoutes);
app.use("/api/featured-notes", featuredNoteRoutes);
app.use("/api/feedback", feedbackRoutes);

// Add subscription expiration check middleware to all authenticated routes
app.use("/api", checkSubscriptionExpiration);

// Error handling middleware
app.use(errorHandler);

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://localhost:27017/syednotes"
    );
    console.log("MongoDB connected successfully");

    // Start subscription scheduler
    scheduleSubscriptionChecks();

    // Check if there are any subscription plans, if not create default ones
    const SubscriptionPlan = require('./models/SubscriptionPlan');
    const planCount = await SubscriptionPlan.countDocuments();
    
    if (planCount === 0) {
      console.log('No subscription plans found, creating default plans...');
      
      // Create default plans
      const plans = [
        {
          name: 'Basic Monthly',
          type: 'monthly',
          price: 500,
          duration: 30,
          description: 'Access to all notes and videos for 30 days',
          features: [
            'Unlimited access to notes',
            'Unlimited access to videos',
            'Download materials',
            'Mobile access'
          ],
          active: true,
          featured: false
        },
        {
          name: 'Premium Monthly',
          type: 'monthly',
          price: 800,
          duration: 30,
          description: 'Full access to all content including premium materials for 30 days',
          features: [
            'All Basic features',
            'Premium content access',
            'Priority support',
            'No advertisements'
          ],
          active: true,
          featured: true
        },
        {
          name: 'Basic Yearly',
          type: 'yearly',
          price: 5000,
          duration: 365,
          description: 'Access to all notes and videos for a full year (Save 17%)',
          features: [
            'Unlimited access to notes',
            'Unlimited access to videos',
            'Download materials',
            'Mobile access'
          ],
          active: true,
          featured: false
        },
        {
          name: 'Premium Yearly',
          type: 'yearly',
          price: 8000,
          duration: 365,
          description: 'Full access to all content including premium materials for a full year (Save 17%)',
          features: [
            'All Basic features',
            'Premium content access',
            'Priority support',
            'No advertisements',
            'Exclusive yearly subscriber content'
          ],
          active: true,
          featured: true
        },
        {
          name: 'Free Trial',
          type: 'trial',
          price: 0,
          duration: 3,
          description: 'Try our premium features for 3 days, no payment required',
          features: [
            'Limited access to notes',
            'Limited access to videos',
            'Preview premium features'
          ],
          active: true,
          featured: false
        }
      ];

      await SubscriptionPlan.insertMany(plans);
      console.log(`${plans.length} subscription plans added successfully`);
    }

    // Start scheduled tasks after DB connection is established
    if (process.env.NODE_ENV !== "test") {
      runScheduledTasks();
    }
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
};

connectDB();



// Make sure uploads directory exists
const createUploadDirs = () => {
  const baseDir = path.join(__dirname, "uploads");
  const subDirs = ["pdfs", "documents", "videos", "profiles", "notes", "thumbnails", "receipts"];

  // Create main upload directory
  if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir, { recursive: true });
    console.log("Created uploads directory");
  }

  // Create subdirectories
  subDirs.forEach((dir) => {
    const dirPath = path.join(baseDir, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      console.log(`Created ${dir} directory`);
    }
  });
};

// Create directories on startup
createUploadDirs();



const http = require('http');
const { Server } = require('socket.io');

// Create HTTP server and attach Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      // "http://127.0.0.1:5500",
      // "http://localhost:5500",
      // "http://localhost:3000",
      "http://localhost:5173"
    ],
    credentials: true,
  }
});

// Store io instance globally for use in controllers
app.set('io', io);

// Example: handle client connections (optional, for debugging)
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Optional: handle user registration for targeted notifications
  socket.on('register', (userId) => {
    socket.join(userId); // join a room for this user
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
