// controllers/OrderController.js

const axios = require("axios");
const Order = require("../models/OrderModel");
const Product = require('../models/ProductModel');
const Coupon = require("../models/CouponModel");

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


const createOrder = async (req, res) => {
  try {
    const data = req.body;

    // ✅ TRUST JWT
    data.userId = req.userId;

    const { nextNumber, formattedOrderId } = await generateOrderNumber();

    const backendSubtotal = data.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const backendShipping = data.shippingFee || 0;
    const couponDiscount = data.coupon?.discount || 0;
    const backendTotal = backendSubtotal + backendShipping - couponDiscount;

    if (backendTotal !== data.total) {
      return res.status(400).json({
        success: false,
        message: "Order amount mismatch",
      });
    }

    const amountLKR = Math.round(backendTotal * 100);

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

    return res.json({
      success: true,
      paymentUrl: response.data.shortUrl,
      orderId: formattedOrderId,
      transactionId: response.data.id,
     orderPayload: {
  userId: req.userId,      // ✅ ADD THIS
  email: data.email,       // ✅ ENSURE EMAIL
  items: data.items,
  shipping: data.shipping,
  billing: data.billing,
  subtotal: backendSubtotal,
  shippingFee: data.shippingFee,
  tax: data.tax,
  coupon: data.coupon,
  total: backendTotal,
},

    });
  } catch (err) {
    console.error("🔥 Online Order Error:", err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};



const deductStockFromOrder = async (items) => {
  for (const item of items) {
    const productId = item.productId || item.id; // ✅ FIX

    const product = await Product.findById(productId);
    if (!product) {
      throw new Error("Product not found");
    }

    if (product.stock < item.quantity) {
      throw new Error(`Not enough stock for ${product.title}`);
    }

    product.stock -= item.quantity;
    await product.save();
  }
};


const createOrderCOD = async (req, res) => {
  try {
    const data = req.body;

    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    data.userId = req.userId;

    const { nextNumber, formattedOrderId } = await generateOrderNumber();

    await deductStockFromOrder(data.items);

    const order = await Order.create({
      orderId: formattedOrderId,
      orderNumber: nextNumber,
      userId: req.userId,
      email: data.email,

      items: data.items,
      shipping: data.shipping,
      billing: data.billing,

      subtotal: data.subtotal,
      shippingFee: data.shippingFee,
      tax: data.tax,
      coupon: data.coupon,
      total: data.total,

      paymentMethod: "COD",
      status: "PENDING",
      shippingStatus: "PROCESSING",
    });

    // 🔒 MARK COUPON USED (AFTER ORDER SUCCESS)
    if (data.coupon?.code) {
      await Coupon.updateOne(
        { code: data.coupon.code },
        {
          $push: {
            usedBy: {
              userId: req.userId,
              email: data.email,
            },
          },
        }
      );
    }

    sendClientMail(order);
    sendAdminMail(order);

    return res.json({ success: true, orderId: formattedOrderId });

  } catch (err) {
    console.error("❌ COD Error:", err);
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};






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


const paymentWebhook = async (req, res) => {
  try {
    const { transactionId, state, customerReference, orderPayload } = req.body;

    if (state !== "CONFIRMED") return res.json({ success: true });

    const existingOrder = await Order.findOne({ orderId: customerReference });
    if (existingOrder) return res.json({ success: true });

    await deductStockFromOrder(orderPayload.items);

    const order = await Order.create({
      orderId: customerReference,
      transactionId,

      userId: orderPayload.userId,
      email: orderPayload.email,

      items: orderPayload.items,
      shipping: orderPayload.shipping,
      billing: orderPayload.billing,

      subtotal: orderPayload.subtotal,
      shippingFee: orderPayload.shippingFee,
      tax: orderPayload.tax,
      coupon: orderPayload.coupon,
      total: orderPayload.total,

      paymentMethod: "ONLINE",
      status: "PAID",
      shippingStatus: "PROCESSING",
      paymentVerifiedAt: new Date(),
    });

    // 🔒 MARK COUPON USED
    if (orderPayload.coupon?.code) {
      await Coupon.updateOne(
        { code: orderPayload.coupon.code },
        {
          $push: {
            usedBy: {
              userId: orderPayload.userId,
              email: orderPayload.email,
            },
          },
        }
      );
    }

    sendClientMail(order);
    sendAdminMail(order);

    return res.json({ success: true });

  } catch (err) {
    console.error("❌ Webhook Error:", err.message);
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

// -----------------------------------------------------
// 9️⃣ DELETE ORDER
// -----------------------------------------------------
const deleteOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const deleted = await Order.findOneAndDelete({ orderId });

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    return res.json({ success: true, message: "Order deleted successfully" });

  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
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
  deleteOrder
};
