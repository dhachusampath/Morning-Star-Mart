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


exports.validateStock = async (req, res) => {
  try {
    const userId = req.userId;

    const cart = await Cart.findOne({ userId });

    if (!cart || cart.cartItems.length === 0) {
      return res.json({ success: false, message: "Cart is empty" });
    }

    let updatedItems = [];
    let outOfStockProducts = [];

    for (let item of cart.cartItems) {
      const product = await Product.findById(item.productId);

      if (!product) continue;

      // ❌ Total Out of Stock
      if (product.stock <= 0) {
        outOfStockProducts.push(product.title);
        continue;
      }

      // ⚠ Less than cart quantity
      if (item.quantity > product.stock) {
        item.quantity = product.stock;
        updatedItems.push({
          productId: product._id,
          quantity: product.stock,
        });
      }
    }

    await cart.save();

    // ❌ BLOCK if fully out of stock items found
    if (outOfStockProducts.length > 0) {
      return res.json({
        success: false,
        message: `Out of stock: ${outOfStockProducts.join(", ")}`,
        cart,
      });
    }

    // ⚠ Notify reduced quantities
    if (updatedItems.length > 0) {
      return res.json({
        success: true,
        updatedCart: updatedItems,
      });
    }

    // ✔ All OK
    return res.json({
      success: true,
      message: "Stock valid",
    });
  } catch (err) {
    console.log("VALIDATE STOCK ERROR", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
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
  (i) => i.productId.toString() === productId.toString()
);


    if (!item)
      return res
        .status(404)
        .json({ success: false, msg: "Product not in cart" });

    // ⭐ GET REAL STOCK
   const product = await Product.findById(productId);

    if (!product)
      return res.status(404).json({ success: false, msg: "Product not found" });

    // ⭐ BLOCK IF quantity > stock
    if (quantity > product.stock) {
      item.quantity = product.stock;

      await cart.save();

      return res.status(400).json({
        success: false,
        msg: `Only ${product.stock} items in stock. Auto-corrected.`,
        cart,
      });
    }

    // ⭐ ZERO → REMOVE
    if (quantity <= 0) {
      cart.cartItems = cart.cartItems.filter(
        (i) => i.productId.toString() !== productId
      );
    } else {
      // ⭐ Correctly update exact qty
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
