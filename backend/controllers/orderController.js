// controllers/OrderController.js

const axios = require("axios");
const Order = require("../models/OrderModel");
const dotenv = require("dotenv");

// ⭐ Correct email functions
const { 
  sendClientMail, 
  sendAdminMail, 
  sendStatusUpdateEmail 
} = require("../utils/sendEmail");

dotenv.config();

const GENIE_BASE = process.env.GENIE_BASE_URL;

// Genie Headers
const headers = {
  Authorization: process.env.GENIE_APP_KEY,
  "X-APP-ID": process.env.GENIE_APP_ID,
  "Content-Type": "application/json",
};

// -----------------------------------------------------
// ⭐ Auto Generate Next Order Number + MM Format
// -----------------------------------------------------
const generateOrderNumber = async () => {
  const lastOrder = await Order.findOne().sort({ orderNumber: -1 });

  const nextNumber = lastOrder?.orderNumber ? lastOrder.orderNumber + 1 : 1;

  const formattedOrderId = `MM-${String(nextNumber).padStart(3, "0")}`;

  return { nextNumber, formattedOrderId };
};


// -----------------------------------------------------
// 1️⃣ ONLINE PAYMENT ORDER (GENIE)
// -----------------------------------------------------
const createOrder = async (req, res) => {
  try {
    const data = req.body;

    if (!data.userId)
      return res.status(400).json({ success: false, message: "userId required" });

    // GET ORDER ID
    const { nextNumber, formattedOrderId } = await generateOrderNumber();

    const originalAmount = Number(data.total);
    const amountLKR = Math.round(originalAmount * 100);

    // CREATE ORDER FIRST
    const newOrder = await Order.create({
      orderId: formattedOrderId,
      orderNumber: nextNumber,
      userId: data.userId,
      ...data,
      total: originalAmount,
      paymentMethod: "ONLINE",
      status: "PENDING",
      shippingStatus: "PROCESSING",
    });

    // GENIE PAYMENT PAYLOAD
    const payload = {
      amount: amountLKR,
      currency: "LKR",
      localId: formattedOrderId,
      redirectUrl: `${process.env.REDIRECT_URL}?orderId=${formattedOrderId}`,
      webhook: `${process.env.BACKEND_URL}/api/orders/payments/webhook`,
      customerReference: formattedOrderId,
    };

    const response = await axios.post(
      `${GENIE_BASE}/public/v2/transactions`,
      payload,
      { headers }
    );

    // SAVE TRANSACTION ID
    await Order.findByIdAndUpdate(newOrder._id, {
      transactionId: response.data.id,
      genieTransaction: response.data,
    });

    return res.json({
      success: true,
      paymentUrl: response.data.shortUrl || response.data.url,
      orderId: formattedOrderId,
      transactionId: response.data.id,
    });

  } catch (err) {
    console.log("🔥 Online Order Error:", err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};


// -----------------------------------------------------
// 2️⃣ COD ORDER CREATION
// -----------------------------------------------------
const createOrderCOD = async (req, res) => {
  try {
    const data = req.body;

    if (!data.userId)
      return res.status(400).json({ success: false, message: "userId required" });

    const { nextNumber, formattedOrderId } = await generateOrderNumber();

    const order = await Order.create({
      orderId: formattedOrderId,
      orderNumber: nextNumber,
      userId: data.userId,
      items: data.items,
      shipping: data.shipping,
      billing: data.billing,
      subtotal: data.subtotal,
      shippingFee: data.shippingFee,
      tax: data.tax,
      coupon: data.coupon,
      total: data.total,
      email: data.email,
      paymentMethod: "COD",
      status: "PENDING",
      shippingStatus: "PROCESSING",
    });

    // 📧 Send Email to Client & Admin
    sendClientMail(order);
    sendAdminMail(order);

    return res.json({ success: true, orderId: formattedOrderId });

  } catch (err) {
    console.log("❌ COD Error:", err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};


// -----------------------------------------------------
// 3️⃣ VERIFY PAYMENT STATUS (ONLINE)
// -----------------------------------------------------
const verifyPayment = async (req, res) => {
  try {
    const { transactionId } = req.params;

    const trxRes = await axios.get(
      `${GENIE_BASE}/public/transactions/${transactionId}`,
      { headers }
    );

    const status = trxRes.data.state;

    const order = await Order.findOne({ transactionId });
    if (!order) {
      return res.json({ success: false, message: "Order not found" });
    }

    if (status === "CONFIRMED") {
      order.status = "PAID";
      order.paymentVerifiedAt = new Date();
      await order.save();

      // online payment success email
      sendClientMail(order);
      sendAdminMail(order);
    } 
    else if (["FAILED", "CANCELLED"].includes(status)) {
      order.status = "FAILED";
      await order.save();
    }

    return res.json({ success: true, order, status });

  } catch (err) {
    console.log("❌ verifyPayment Error:", err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};


// -----------------------------------------------------
// 4️⃣ WEBHOOK (ONLINE)
// -----------------------------------------------------
const paymentWebhook = async (req, res) => {
  try {
    const { transactionId, state } = req.body;

    const order = await Order.findOne({ transactionId });
    if (!order) return res.json({ success: false });

    if (state === "CONFIRMED") {
      order.status = "PAID";
      order.paymentVerifiedAt = new Date();
      await order.save();

      sendClientMail(order);
      sendAdminMail(order);
    } 
    else if (["FAILED", "CANCELLED"].includes(state)) {
      order.status = "FAILED";
      await order.save();
    }

    return res.json({ success: true });

  } catch (err) {
    return res.status(500).json({ success: false });
  }
};


// -----------------------------------------------------
// 5️⃣ CALLBACK
// -----------------------------------------------------
const paymentCallback = (req, res) => {
  const { orderId, transactionId } = req.query;
  return res.redirect(
    `${process.env.REDIRECT_URL}?orderId=${orderId}&transactionId=${transactionId}`
  );
};


// -----------------------------------------------------
// 6️⃣ GET ALL ORDERS
// -----------------------------------------------------
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};


// -----------------------------------------------------
// 7️⃣ GET USER ORDERS
// -----------------------------------------------------
const getOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};


// -----------------------------------------------------
// 8️⃣ GET SINGLE ORDER
// -----------------------------------------------------
const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({ orderId });
    if (!order) return res.json({ success: false, message: "Not found" });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};


module.exports = {
  createOrder,
  createOrderCOD,
  verifyPayment,
  paymentWebhook,
  paymentCallback,
  getAllOrders,
  getOrdersByUser,
  getOrderById,
};
