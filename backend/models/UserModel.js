const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const BillingAddressSchema = new mongoose.Schema({

  country: String,
  state: String,
  address: String,
  city: String,
  postalCode: String,
});

const UserSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },

  // Personal profile fields
  firstName: String,
  lastName: String,
  address: String,
  phone: String,
  location: String,
  pincode: String,
profileImage: {
  type: String,
  default: "/uploads/default-user.png",
},

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  password: {
    type: String,
    required: true,
    minlength: 6
  },

  // OTP Reset
  resetOtp: String,
  resetOtpExpiry: Date,

  // Google login
  googleId: String,

  isGuest:{
    type:Boolean,
    default:false,
  },

  isVerified: { type: Boolean, default: false },

  billingAddresses: [BillingAddressSchema],

  createdAt: { type: Date, default: Date.now }
});

// Hash password
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);

  next();
});

// Compare password
UserSchema.methods.comparePassword = async function (candidate) {
  return await bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model("MorningmartUsers", UserSchema);
