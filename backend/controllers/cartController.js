const Cart = require("../models/CartModel");
const Product = require("../models/ProductModel");

// ----------------------------
// ADD TO CART
// ----------------------------
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity, image } = req.body;
    const userId = req.userId;

    console.log("🔥 ADD TO CART API HIT");
    console.log("➡ USER:", userId);
    console.log("➡ BODY:", req.body);

    const product = await Product.findById(productId);
    if (!product)
      return res.status(404).json({ success: false, msg: "Product not found" });

    // ✅ FIX: find cart by userId (NOT findById)
    let cart = await Cart.findOne({ userId });

    // Create new cart
    if (!cart) {
      cart = await Cart.create({
        userId,
        cartItems: [],
      });
    }

    // Check if item exists
    const existingItem = cart.cartItems.find(
      (item) => item.productId.toString() === productId
    );

    if (existingItem) {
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

    return res.json({ success: true, msg: "Added to cart", cart });
  } catch (err) {
    console.error("Add to Cart Error:", err);
    return res.status(500).json({ success: false, msg: "Server error" });
  }
};

// ----------------------------
// GET CART
// ----------------------------
exports.getCart = async (req, res) => {
  try {
    const userId = req.userId;

    // ✅ FIX
    const cart = await Cart.findOne({ userId });

    return res.json({
      success: true,
      cart: cart || { cartItems: [] },
    });
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, msg: "Could not fetch cart" });
  }
};

// ----------------------------
// UPDATE QUANTITY
// ----------------------------
exports.updateQuantity = async (req, res) => {
  try {
    const userId = req.userId;
    const { productId, quantity } = req.body;

    if (!productId)
      return res.status(400).json({ success: false, msg: "Missing productId" });

    const cart = await Cart.findOne({ userId });
    if (!cart)
      return res.status(404).json({ success: false, msg: "Cart not found" });

    const item = cart.cartItems.find(
      (i) => i.productId.toString() === productId
    );
    if (!item)
      return res.status(404).json({ success: false, msg: "Item not found" });

    const product = await Product.findById(productId);
    if (!product)
      return res.status(404).json({ success: false, msg: "Product not found" });

    // 🔥 ABSOLUTE STOCK ENFORCEMENT
    if (quantity > product.stock) {
      item.quantity = product.stock;
    } else if (quantity < 1) {
      item.quantity = 1;
    } else {
      item.quantity = quantity;
    }

    await cart.save();

    return res.json({
      success: true,
      quantity: item.quantity,
      stock: product.stock,
    });
  } catch (err) {
    console.error("Update Quantity Error:", err);
    return res.status(500).json({ success: false, msg: "Server error" });
  }
};

// ----------------------------
// REMOVE ITEM
// ----------------------------
exports.removeItem = async (req, res) => {
  try {
    const userId = req.userId;
    const { productId } = req.params;

    // ❌ WRONG: Cart.findById({ userId })
    // ✅ FIX:
    const cart = await Cart.findOne({ userId });

    if (!cart)
      return res.status(404).json({ success: false, msg: "Cart not found" });

    cart.cartItems = cart.cartItems.filter(
      (i) => i.productId.toString() !== productId
    );

    await cart.save();

    return res.json({ success: true, msg: "Item removed", cart });
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, msg: "Failed to remove item" });
  }
};

// ----------------------------
// STOCK VALIDATION
// ----------------------------
exports.validateStock = async (req, res) => {
  try {
    const { items } = req.body;
    let errors = [];
    let updatedCart = [];

    for (let item of items) {
      const product = await Product.findById(item.productId);
      if (!product) continue;

      if (item.quantity > product.stock) {
        errors.push({
          productId: item.productId,
          name: product.title,
          stock: product.stock,
        });

        updatedCart.push({
          productId: item.productId,
          quantity: product.stock,
        });
      }
    }

    if (errors.length > 0) {
      return res.json({
        success: false,
        message: "Stock changed while you were shopping",
        updatedCart,
      });
    }

    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Validation error",
    });
  }
};
