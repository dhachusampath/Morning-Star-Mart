const Cart = require("../models/CartModel");
const Product = require("../models/ProductModel");

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity, image } = req.body;
    const userId = req.userId;
    console.log("🔥 ADD TO CART API HIT");
    console.log("➡ USER:", userId);
    console.log("➡ BODY:", req.body);

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, msg: "Product not found" });
    }

    let cart = await Cart.findOne({ userId });

    // Create cart if not available
    if (!cart) {
      cart = await Cart.create({ userId, cartItems: [] });
    }

    // Check if item already exists
    const existingItem = cart.cartItems.find(
      (item) => item.productId.toString() === productId
    );

    if (existingItem) {
      // ⭐ Set exact quantity (NEVER add)
      existingItem.quantity = quantity;
    } else {
      cart.cartItems.push({
        productId,
        name: product.title,
        price: product.currentPrice,
        image,
        quantity,
      });
    }

    await cart.save();

    res.json({
      success: true,
      msg: "Added to cart",
      cart,
    });
  } catch (err) {
    console.error("Add to Cart Error:", err);
    res.status(500).json({ success: false, msg: "Server error" });
  }
};

exports.getCart = async (req, res) => {
  try {
    const userId = req.userId;
    const cart = await Cart.findOne({ userId });

    res.json({
      success: true,
      cart: cart || { cartItems: [] },
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: "Could not fetch cart" });
  }
};

exports.updateQuantity = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const userId = req.userId;
    console.log("🔥 UPDATE QUANTITY API HIT");
    console.log("➡ USER:", userId);
    console.log("➡ PRODUCT:", productId);
    console.log("➡ NEW QTY:", quantity);
    const cart = await Cart.findOne({ userId });
    if (!cart)
      return res.status(404).json({ success: false, msg: "Cart not found" });

    const item = cart.cartItems.find(
      (i) => i.productId.toString() === productId
    );

    if (!item)
      return res
        .status(404)
        .json({ success: false, msg: "Product not in cart" });

    if (quantity <= 0) {
      // Remove item
      cart.cartItems = cart.cartItems.filter(
        (i) => i.productId.toString() !== productId
      );
    } else {
      // ⭐ Correctly update exact quantity
      item.quantity = quantity;
    }

    await cart.save();

    res.json({
      success: true,
      msg: "Quantity updated",
      cart,
    });
  } catch (err) {
    console.log("Update Quantity Error:", err);
    res.status(500).json({ success: false, msg: "Failed to update quantity" });
  }
};

exports.removeItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.userId;

    const cart = await Cart.findOne({ userId });
    if (!cart)
      return res.status(404).json({ success: false, msg: "Cart not found" });

    cart.cartItems = cart.cartItems.filter(
      (i) => i.productId.toString() !== productId
    );

    await cart.save();

    res.json({
      success: true,
      msg: "Item removed",
      cart,
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: "Failed to remove item" });
  }
};

console.log("🔥 ADD TO CART API HIT");
