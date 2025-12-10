const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    originalPrice: { type: Number, required: true },
    currentPrice: { type: Number, required: true },
    discountPercent: { type: Number, default: 0 },
    stock: { type: Number, required: true, default: 0 },
    isVisible: { type: Boolean, default: true },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    reviewCount: { type: Number, default: 0 },
   category: {
  type: String,
  required: true,
  enum: ["Beauty", "Fitness", "Health", "Grocery", "Other", "Custom"],
},

    categorySlug: { type: String, required: false },
    customCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },

    // 🆕 Banner images for top/product hero section
    bannerImages: { type: [String], required: false },

    mediaGallery: { type: [String], required: false },
    videos: { type: [String], required: false },

    benefits: [{ title: String, description: String, image: String }],
    certificates: [{ image: String, title: String, description: String }],

    customerReviews: [
      {
        customerName: String,
        rating: { type: Number, min: 1, max: 5, required: true },
        reviewText: String,
        reviewDate: { type: Date, default: Date.now },
        verifiedPurchase: { type: Boolean, default: false },
        helpful: { type: Number, default: 0 },
      },
    ],

    productContent: {
      whatsInside: [{ image: String, title: String, description: String }],
      qualityPromise: [{ image: String, title: String, description: String }],
      madeFor: [{ image: String, title: String, description: String }],

      comparisonTable: {
        title: { type: String, default: "Why Choose Our Product?" },
        ourBrand: { title: String, image: String },
        otherBrand: { title: String, image: String },
        features: [
          {
            icon: String,
            name: { type: String, required: true },
            ourBrand: {
              text: { type: String, required: true },
              status: {
                type: String,
                enum: ["tick", "cross"],
                default: "tick",
              },
            },
            otherBrand: {
              text: { type: String, required: true },
              status: {
                type: String,
                enum: ["tick", "cross"],
                default: "cross",
              },
            },
          },
        ],
      },
    },

    howToConsume: {
      howToConsume: String,
      whenToConsume: String,
      specifications: [{ name: String, value: String }],
    },
    stockHistory: [
      {
        change: Number,
        oldStock: Number,
        newStock: Number,
        reason: String,
        referenceId: String,
        date: { type: Date, default: Date.now },
      },
    ],
    stockReference: { type: String, default: "" },
  },
  { timestamps: true }
);

// ✅ Auto-generate incremental "id"
productSchema.pre("save", async function (next) {
  if (this.isNew && !this.id) {
    const lastProduct = await mongoose
      .model("MorningMartProduct")
      .findOne()
      .sort({ id: -1 });
    this.id = lastProduct ? lastProduct.id + 1 : 1;
  }
  next();
});

module.exports = mongoose.model("MorningMartProduct", productSchema);
