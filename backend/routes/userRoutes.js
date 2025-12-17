const express = require("express");
const router = express.Router();

const {
  signup,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword,
  googleAuth,
   guestLogin,
  getProfile,
  updateProfile,
  updateProfileImage,
  updatePasswordProfile,

  addBilling,
  updateBilling,
  deleteBilling,
  getAllUsers,
} = require("../controllers/userController");

const auth = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// AUTH ROUTES
router.post("/signup", signup);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOtp);
router.post("/reset-password", resetPassword);
router.post("/google", googleAuth);
router.post("/guest-login",guestLogin);

// PROFILE ROUTES
router.get("/profile", auth, getProfile);
router.put("/profile", auth, updateProfile);
router.put("/profile-image", auth, upload.single("image"), updateProfileImage);
router.put("/profile-password", auth, updatePasswordProfile);

// BILLING ROUTES
router.post("/billing/add", auth, addBilling);
router.put("/billing", auth, updateBilling);
router.delete("/billing/:id", auth, deleteBilling);
router.get("/all-users", getAllUsers);
module.exports = router;
