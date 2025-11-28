const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MorningMartProduct",
      required: true,
    },

    // ⭐ User review (only 1 allowed)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MorningmartUsers",
      default: null,
    },

    customerName: String,
    rating: Number,
    reviewText: String,
    reviewImages: [String],

    // ⭐ Admin Review
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MorningMartProductReview", reviewSchema);
