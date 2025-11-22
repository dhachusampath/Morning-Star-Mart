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
} = require("../controllers/orderController");

const router = express.Router();

// PAYMENT ROUTES
router.post("/create", createOrder);
router.get("/verify/:transactionId", verifyPayment);
router.post("/payments/webhook", paymentWebhook);
router.get("/callback", paymentCallback);
router.post("/create-cod", createOrderCOD);

// ORDER RETRIEVAL ROUTES
router.get("/all", getAllOrders);             
router.get("/user/:userId", getOrdersByUser); 
router.get("/:orderId", getOrderById);        

module.exports = router;
