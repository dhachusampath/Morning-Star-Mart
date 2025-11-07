const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const passport = require("passport");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

// Import passport configuration
require("./controllers/passport")(passport);

// Import routes
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");

const app = express();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log("✅ Created uploads directory");
}

// Enhanced CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      "https://morningmart.netlify.app",
      "https://morningmart.onrender.com",
      "https://mart-admin.netlify.app",
      "http://localhost:5174",
      "http://localhost:3000",
      "http://localhost:5173",
      "http://localhost:5175",
      "http://localhost:5000",
      "https://morningstarmart.com",
    ];

    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log("🚫 Blocked by CORS:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
    "Access-Control-Request-Method",
    "Access-Control-Request-Headers",
    "X-Content-Type-Options",
  ],
  exposedHeaders: ["Content-Range", "X-Content-Range", "Content-Disposition"],
  maxAge: 86400, // 24 hours
};

// Middleware
app.use(cors(corsOptions));

// Handle preflight requests
app.options("*", cors(corsOptions));

// Increase payload size limits for file uploads
app.use(express.json({ limit: "1000mb" }));
app.use(express.urlencoded({ extended: true, limit: "1000mb" }));

// Trust proxy for production
app.set("trust proxy", 1);

// Serve uploaded files statically with proper headers
app.use(
  "/uploads",
  express.static(uploadsDir, {
    setHeaders: (res, filePath) => {
      // Set proper cache control and content type headers
      const ext = path.extname(filePath).toLowerCase();

      // Set cache for 1 year for static assets
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");

      // Set specific content types for various file formats
      const contentTypes = {
        ".avif": "image/avif",
        ".webp": "image/webp",
        ".heic": "image/heic",
        ".heif": "image/heif",
        ".mp4": "video/mp4",
        ".webm": "video/webm",
        ".ogg": "video/ogg",
        ".mov": "video/quicktime",
        ".avi": "video/x-msvideo",
        ".mkv": "video/x-matroska",
        ".wmv": "video/x-ms-wmv",
        ".flv": "video/x-flv",
        ".m4v": "video/x-m4v",
      };

      if (contentTypes[ext]) {
        res.setHeader("Content-Type", contentTypes[ext]);
      }

      // Enable range requests for videos
      if (ext.match(/\.(mp4|webm|ogg|mov|avi|mkv|wmv|flv|m4v)$/)) {
        res.setHeader("Accept-Ranges", "bytes");
      }
    },
  })
);

// MongoDB connection with better error handling and options
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/morningmart", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
    minPoolSize: 5,
  })
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

// Session configuration
app.use(
  session({
    secret:
      process.env.SESSION_SECRET || "fallback-secret-key-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      httpOnly: true,
    },
    store: MongoStore.create({
      mongoUrl:
        process.env.MONGO_URI || "mongodb://localhost:27017/morningmart",
      collectionName: "sessions",
      ttl: 24 * 60 * 60, // 1 day in seconds
    }),
  })
);

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Request logging middleware
app.use((req, res, next) => {
  if (!req.path.includes("/uploads") && !req.path.includes("/health")) {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);

    // Log file upload info
    if (req.files) {
      const totalFiles = Object.values(req.files).reduce((total, files) => {
        const fileArray = Array.isArray(files) ? files : [files];
        return total + fileArray.length;
      }, 0);
      console.log(`📁 Files uploaded: ${totalFiles}`);
    }
  }
  next();
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is running",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    memory: process.memoryUsage(),
    uploadsDirectory: uploadsDir,
    uploadsExists: fs.existsSync(uploadsDir),
    uploadsFileCount: fs.readdirSync(uploadsDir).length,
  });
});

// File upload test endpoint
app.get("/api/upload-test", (req, res) => {
  const files = fs.readdirSync(uploadsDir);
  const fileStats = files.map((file) => {
    const stat = fs.statSync(path.join(uploadsDir, file));
    return {
      name: file,
      size: (stat.size / (1024 * 1024)).toFixed(2) + " MB",
      type: path.extname(file),
      created: stat.birthtime,
    };
  });

  res.json({
    success: true,
    message: "Upload endpoint is working",
    uploadsDirectory: uploadsDir,
    exists: fs.existsSync(uploadsDir),
    totalFiles: files.length,
    files: fileStats,
  });
});

// Enhanced file upload status endpoint
app.get("/api/upload-status", (req, res) => {
  try {
    const files = fs.readdirSync(uploadsDir);
    const stats = {
      total: files.length,
      byType: {},
      totalSize: 0,
    };

    files.forEach((file) => {
      const filePath = path.join(uploadsDir, file);
      const stat = fs.statSync(filePath);
      const ext = path.extname(file).toLowerCase() || "unknown";

      stats.totalSize += stat.size;

      if (!stats.byType[ext]) {
        stats.byType[ext] = { count: 0, size: 0 };
      }
      stats.byType[ext].count++;
      stats.byType[ext].size += stat.size;
    });

    // Convert sizes to MB
    stats.totalSizeMB = (stats.totalSize / (1024 * 1024)).toFixed(2);
    Object.keys(stats.byType).forEach((ext) => {
      stats.byType[ext].sizeMB = (
        stats.byType[ext].size /
        (1024 * 1024)
      ).toFixed(2);
    });

    res.json({
      success: true,
      uploadsDirectory: uploadsDir,
      stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("❌ Error Stack:", err.stack);

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      error: "File too large",
      message: "The file size exceeds the limit of 500MB",
    });
  }

  res.status(500).json({
    success: false,
    error: "Internal server error",
    message:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Something went wrong",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found",
    message: `The requested endpoint ${req.method} ${req.path} was not found`,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`✅ Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`✅ Health check: http://localhost:${PORT}/api/health`);
  console.log(`✅ Uploads directory: ${uploadsDir}`);
  console.log(`✅ Upload status: http://localhost:${PORT}/api/upload-status`);
  console.log(`✅ CORS enabled for specified domains`);
  console.log(`✅ File upload limits: 200MB per file, 100 total files`);
  console.log(
    `✅ Supported formats: All images (JPEG, PNG, WEBP, AVIF, HEIC, etc.) and videos (MP4, WEBM, MOV, AVI, MKV, etc.)`
  );
});
