const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/UserModel");

module.exports = function(passport) {
  console.log("Configuring Google OAuth strategy...");

  // Check if required environment variables are set
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    console.error("Missing Google OAuth environment variables!");
    return;
  }

  // Construct proper callback URL
  const callbackURL = process.env.GOOGLE_CALLBACK_URL;

  console.log("Google OAuth Callback URL:", callbackURL);

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: callbackURL,
        passReqToCallback: true,
        proxy: true,
      },
      async (req, accessToken, refreshToken, profile, done) => {
        try {
          console.log("Google profile received:", profile.id);

          // Check if user already exists
          let user = await User.findOne({
            $or: [{ googleId: profile.id }, { email: profile.emails[0].value }],
          });

          if (user) {
            console.log("Existing user found:", user.email);
            // Update existing user with Google data if needed
            if (!user.googleId) {
              user.googleId = profile.id;
              user.avatar = user.avatar || profile.photos[0]?.value;
              user.isVerified = true;
              await user.save();
              console.log("Updated user with Google ID");
            }
            return done(null, user);
          }

          // Create new user
          console.log("Creating new user from Google profile");
          user = await User.create({
            googleId: profile.id,
            name: profile.displayName,
            email: profile.emails[0].value,
            avatar: profile.photos[0]?.value,
            isVerified: true,
          });

          console.log("New user created:", user.email);
          return done(null, user);
        } catch (error) {
          console.error("Google strategy error:", error);
          return done(error, null);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });

  console.log("Google OAuth strategy configured successfully");
};