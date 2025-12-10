const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
const auth = require("../middleware/authMiddleware");

// Add item to cart
router.post("/add", auth, cartController.addToCart);

// Get user cart
router.get("/", auth, cartController.getCart);

// Update quantity  ⭐ FRONTEND WILL CALL THIS
router.put("/quantity", auth, cartController.updateQuantity);

// Remove item from cart
router.delete("/:productId", auth, cartController.removeItem);
router.post("/validate-stock", auth, cartController.validateStock);

module.exports = router;
