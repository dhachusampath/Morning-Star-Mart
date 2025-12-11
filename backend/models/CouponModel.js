const mongoose = require('mongoose');

const CouponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true
  },

  // percent or flat
  type: {
    type: String,
    enum: ["percent", "flat"],
    required: true
  },

  // ⭐ THIS WAS MISSING
  value: {
    type: Number,
    required: true  // percent (%) or flat amount (Rs)
  },

  minAmount: { type: Number, default: 0 },

  maxDiscount: { type: Number, default: null },

  expiresAt: { type: Date, required: true },

  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

module.exports = mongoose.model("Coupon", CouponSchema);
