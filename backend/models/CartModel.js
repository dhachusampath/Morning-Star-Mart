// models/CartModel.js
const mongoose = require("mongoose");

const CartItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "MorningMartProduct",
    required: true,
  },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  quantity: { type: Number, default: 1 }, // ⭐ Quantity stored here
});

const CartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MorningmartUsers",
      unique: true,
      required: true,
    },
    cartItems: [CartItemSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("MorningMartCart", CartSchema);
