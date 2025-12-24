const express = require("express");
const {
  createOrder,
  verifyPayment,
  paymentCallback,
  paymentWebhook,
  getAllOrders,
  getOrdersByUser,
  getOrderById,
  createOrderCOD,
  deleteOrder,
} = require("../controllers/orderController");

const router = express.Router();
const auth = require("../middleware/authMiddleware");
// PAYMENT ROUTES
router.post("/create",auth, createOrder);
router.get("/verify/:transactionId", verifyPayment);
router.post("/payments/webhook", paymentWebhook);
router.get("/callback", paymentCallback);
router.post("/create-cod", auth,createOrderCOD);

// ORDER RETRIEVAL ROUTES
router.get("/all", getAllOrders);
router.get("/user/:userId", getOrdersByUser);
router.get("/:orderId", getOrderById);
router.delete("/delete/:orderId", deleteOrder);
module.exports = router;
