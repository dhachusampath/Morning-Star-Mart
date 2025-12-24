const User = require("../models/UserModel");
const Otp = require("../models/OtpModel");
const Counter = require("../models/CounterModel");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const {
  sendOtpEmail,
  sendWelcomeEmail,
  generateOtp,
} = require("../utils/emailService");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || "fallback-secret-key", {
    expiresIn: "30d",
  });
};

/* ================================
   AUTH: SIGNUP
================================ */
const signup = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res
        .status(400)
        .json({ success: false, msg: "All fields are required" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res
        .status(409)
        .json({ success: false, msg: "Email already exists" });
    }

    const user = await User.create({ fullName, email, password });
    const token = generateToken(user._id);

    sendWelcomeEmail(email, fullName).catch(console.error);

    res.status(201).json({
      success: true,
      msg: "Signup successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

/* ================================
   LOGIN
================================ */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res
        .status(400)
        .json({ success: false, msg: "Email and password are required" });

    const user = await User.findOne({ email }).select("+password");
    if (!user)
      return res
        .status(401)
        .json({ success: false, msg: "Invalid credentials" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res
        .status(401)
        .json({ success: false, msg: "Invalid credentials" });

    const token = generateToken(user._id);

    res.json({
      success: true,
      msg: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

/* ================================
   FORGOT PASSWORD
================================ */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email)
      return res.status(400).json({ success: false, msg: "Email is required" });

    const user = await User.findOne({ email });

    if (!user) {
      return res.json({
        success: true,
        msg: "If the email exists, a reset OTP has been sent",
      });
    }

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await Otp.create({ email, otp, expiresAt });
    await sendOtpEmail(email, otp);

    res.json({
      success: true,
      msg: "If the email exists, a reset OTP has been sent",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res
      .status(500)
      .json({ success: false, msg: "Failed to process reset request" });
  }
};

/* ================================
   VERIFY OTP
================================ */
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const otpRecord = await Otp.findOne({
      email,
      otp,
      expiresAt: { $gt: new Date() },
    });

    if (!otpRecord)
      return res
        .status(400)
        .json({ success: false, msg: "Invalid or expired OTP" });

    res.json({ success: true, msg: "OTP verified successfully" });
  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({ success: false, msg: "Failed to verify OTP" });
  }
};

/* ================================
   RESET PASSWORD
================================ */
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const otpRecord = await Otp.findOne({
      email,
      otp,
      expiresAt: { $gt: new Date() },
    });

    if (!otpRecord)
      return res
        .status(400)
        .json({ success: false, msg: "Invalid or expired OTP" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ success: false, msg: "User not found" });

    user.password = newPassword;
    await user.save();

    await Otp.deleteOne({ _id: otpRecord._id });

    res.json({ success: true, msg: "Password reset successfully" });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ success: false, msg: "Failed to reset password" });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to load Users" });
  }
};

/* ================================
   GOOGLE AUTH
================================ */
const googleAuth = async (req, res) => {
  try {
    const { token } = req.body;

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture, email_verified } = payload;

    if (!email_verified) {
      return res
        .status(400)
        .json({ success: false, msg: "Google email not verified" });
    }

    // Check if user exists
    let user = await User.findOne({ email });

    // CASE 1: Email exists but user did NOT signup with Google → BLOCK
    if (user && !user.googleId) {
      return res.status(409).json({
        success: false,
        msg: "This email already exists. Please login with your password.",
      });
    }

    // CASE 2: Email exists and is Google user → Login
    if (user && user.googleId) {
      const authToken = generateToken(user._id);
      return res.json({
        success: true,
        msg: "Google login successful",
        token: authToken,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          picture: user.profileImage || picture,
        },
      });
    }

    // CASE 3: New Google user → Create account
    const randomPassword = googleId + Math.random().toString(36).slice(-8);

    const newUser = await User.create({
      fullName: name,
      email,
      googleId,
      password: randomPassword,
      profileImage: picture,
      isVerified: true,
    });

    const authToken = generateToken(newUser._id);

    return res.json({
      success: true,
      msg: "Google account created successfully",
      token: authToken,
      user: {
        id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        picture: newUser.profileImage,
      },
    });
  } catch (error) {
    console.error("Google auth error:", error);
    return res.status(500).json({
      success: false,
      msg: "Google authentication failed",
    });
  }
};

/* ================================
   PROFILE SECTION
================================ */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, msg: "Failed to load profile" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.userId, req.body, {
      new: true,
    }).select("-password");

    res.json({ success: true, msg: "Profile updated", user });
  } catch (err) {
    res.status(500).json({ success: false, msg: "Update failed" });
  }
};

const updateProfileImage = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ success: false, msg: "No image uploaded" });

    const image = req.file.path;

    await User.findByIdAndUpdate(req.userId, { profileImage: image });

    res.json({ success: true, msg: "Image updated", image });
  } catch (err) {
    res.status(500).json({ success: false, msg: "Image upload failed" });
  }
};

const updatePasswordProfile = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.userId);
    if (!(await user.comparePassword(currentPassword)))
      return res.status(400).json({ msg: "Incorrect current password" });

    user.password = newPassword;
    await user.save();

    res.json({ success: true, msg: "Password updated" });
  } catch (err) {
    res.status(500).json({ success: false, msg: "Password update failed" });
  }
};

/* ================================
   BILLING SECTION
================================ */
const addBilling = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    const newAddress = {
      country: req.body.country,
      state: req.body.state,
      address: req.body.address,
      city: req.body.city,
      postalCode: req.body.postalCode,
    };

    user.billingAddresses.push(newAddress);
    await user.save();

    res.json({
      success: true,
      msg: "Billing address added",
      billing: user.billingAddresses,
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: "Failed to add address" });
  }
};

const updateBilling = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    user.billingAddresses = req.body.addresses;
    await user.save();

    res.json({
      success: true,
      msg: "Billing updated",
      billing: user.billingAddresses,
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: "Update failed" });
  }
};

const deleteBilling = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(req.userId);
    user.billingAddresses = user.billingAddresses.filter(
      (a) => a._id.toString() !== id
    );

    await user.save();

    res.json({ success: true, msg: "Address removed" });
  } catch (ecorr) {
    res.status(500).json({ success: false, msg: "Delete failed" });
  }
};

/* ================================
   GUEST LOGIN
================================ */
const guestLogin = async (req, res) => {
  try {
    // 🔁 Resume guest session if token exists
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id);
      if (user && user.isGuest) {
        return res.json({
          success: true,
          msg: "Guest session resumed",
          token,
          user: {
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            isGuest: true,
          },
        });
      }
    }

    // 🔢 STEP 1: Increment guest counter (atomic)
    const counter = await Counter.findOneAndUpdate(
      { name: "guestUser" },
      { $inc: { value: 1 } },
      { new: true, upsert: true }
    );

    const guestNumber = counter.value - 1; // starts from 0

    // 🆕 STEP 2: Create guest user
    const guestUser = await User.create({
      fullName: `Guest ${guestNumber}`,
      email: `guest${guestNumber}@guest.morningmart`,
      password: `guest${guestNumber}`, // auto-hashed by pre-save
      isGuest: true,
      isVerified: true,
    });

    const token = jwt.sign(
      { id: guestUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      msg: "Guest login successful",
      token,
      user: {
        id: guestUser._id,
        fullName: guestUser.fullName,
        email: guestUser.email,
        isGuest: true,
      },
    });
  } catch (err) {
    console.error("Guest login error:", err);
    res.status(500).json({ success: false });
  }
};


/* ================================
   EXPORT ALL FUNCTIONS
================================ */
module.exports = {
  signup,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword,
  googleAuth,

  getProfile,
  updateProfile,
  updateProfileImage,
  updatePasswordProfile,

  addBilling,
  updateBilling,
  deleteBilling,
  getAllUsers,
  guestLogin,
};
