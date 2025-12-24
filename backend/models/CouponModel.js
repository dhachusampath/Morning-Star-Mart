const mongoose = require('mongoose');
const CouponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },

  type: {
    type: String,
    enum: ["percent", "flat"],
    required: true
  },

  value: { type: Number, required: true },

  minAmount: { type: Number, default: 0 },
  maxDiscount: { type: Number, default: null },

  expiresAt: { type: Date, required: true },
  isActive: { type: Boolean, default: true },

  // 🔥 ADD THIS
  usedBy: [
    {
      userId: { type: String, default: null },
      email: { type: String, default: null }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model("Coupon", CouponSchema);
