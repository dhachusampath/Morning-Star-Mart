const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const userController = require("../controllers/userController");
const passport = require("passport");

router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);

// Debug endpoint to check Google OAuth configuration
router.get("/google/debug", (req, res) => {
  try {
    const strategies = Object.keys(passport._strategies || {});
    const hasGoogleStrategy = strategies.includes("google");

    res.json({
      success: true,
      hasGoogleStrategy,
      allStrategies: strategies,
      clientId: process.env.GOOGLE_CLIENT_ID ? "Set" : "Missing",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ? "Set" : "Missing",
      callbackUrl: process.env.GOOGLE_CALLBACK_URL || "Not set",
      sessionSecret: process.env.SESSION_SECRET ? "Set" : "Missing",
      nodeEnv: process.env.NODE_ENV || "development",
      serverUrl: process.env.FRONTEND_URL || "Not set",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      message: "Debug endpoint error",
    });
  }
});

// Google OAuth routes
router.get("/google", authController.googleLogin);
router.get("/google/callback", authController.googleCallback);

// Test endpoint to check Google OAuth configuration
router.get("/google/test", (req, res) => {
  const strategies = Object.keys(passport._strategies || {});
  res.json({
    hasGoogleStrategy: strategies.includes("google"),
    allStrategies: strategies,
    clientIdSet: !!process.env.GOOGLE_CLIENT_ID,
    clientSecretSet: !!process.env.GOOGLE_CLIENT_SECRET,
    callbackUrl: process.env.GOOGLE_CALLBACK_URL,
    message: "Google OAuth test endpoint is working",
  });
});

// User routes
router.get("/me", userController.getMe);
router.get("/", userController.getAllUsers);
router.get("/:id", userController.getUserById);

module.exports = router;
