const { OAuth2Client } = require('google-auth-library');
const User = require('../models/UserModel');
const jwt = require('jsonwebtoken');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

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
      return res.status(400).json({ success: false, msg: "Google email not verified" });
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



module.exports = { googleAuth };