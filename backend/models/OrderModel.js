const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    orderId: String,         // MM-001
    orderNumber: Number,     // Auto increment
    userId: { type: String, required: true },

    items: Array,
    shipping: Object,
    billing: Object,

    subtotal: Number,
    shippingFee: Number,
    tax: Number,
    coupon: Object,
    total: Number,
    email: String,

    // PAYMENT TYPE
    paymentMethod: {
      type: String,
      enum: ["ONLINE", "COD"],
      default: "ONLINE"
    },

    status: {
      type: String,
      default: "PENDING", 
    },

    // Shipping
    shippingStatus: {
      type: String,
      default: "PROCESSING",
    },

    trackingNumber: { type: String, default: null },
    trackingLink: { type: String, default: null },

    // Genie
    transactionId: String,
    genieTransaction: Object,
    paymentVerifiedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("MorningmartOrder", OrderSchema);
