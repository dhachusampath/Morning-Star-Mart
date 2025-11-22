const User = require("../models/UserModel");
const Order = require("../models/OrderModel");
const Product = require("../models/ProductModel");

// 📌 1. CUSTOMER REPORT
exports.getCustomerReport = async (req, res) => {
  try {
    const customers = await User.find().lean();

    const customerReport = await Promise.all(
      customers.map(async (u) => {
        const orders = await Order.find({ userId: u._id }).lean();
        const totalSpent = orders.reduce((s, o) => s + (o.total || 0), 0);

        return {
          name: u.fullName,
          email: u.email,
          registeredOn: u.createdAt,
          orderCount: orders.length,
          totalSpent,
        };
      })
    );

    res.json({ success: true, data: customerReport });

  } catch (err) {
    res.status(500).json({ success: false, message: "Customer report failed", err });
  }
};

// 📌 2. REVENUE REPORT
exports.getRevenueReport = async (req, res) => {
  try {
    const orders = await Order.find().lean();

    const formatted = orders.map((o) => ({
      orderId: o.orderId,
      total: o.total || 0,
      paymentMethod: o.paymentMethod,
      date: o.createdAt
    }));

    res.json({ success: true, data: formatted });

  } catch (err) {
    res.status(500).json({ success: false, message: "Revenue report failed", err });
  }
};

// 📌 3. PRODUCT REPORT
exports.getProductReport = async (req, res) => {
  try {
    const products = await Product.find().lean();

    const formatted = products.map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      price: p.currentPrice,
      stock: p.stock
    }));

    res.json({ success: true, data: formatted });

  } catch (err) {
    res.status(500).json({ success: false, message: "Product report failed", err });
  }
};

// 📌 4. STOCK REPORT
exports.getStockReport = async (req, res) => {
  try {
    const products = await Product.find().lean();

    const lowStock = products.filter(p => p.stock < 5);

    res.json({ success: true, data: lowStock });

  } catch (err) {
    res.status(500).json({ success: false, message: "Stock report failed", err });
  }
};

// 📌 5. ORDER REPORT
exports.getOrderReport = async (req, res) => {
  try {
    const orders = await Order.find().lean();

    const formatted = orders.map((o) => ({
      orderId: o.orderId,
      customer: o.email,
      total: o.total,
      payment: o.paymentMethod,
      shippingStatus: o.shippingStatus,
      createdAt: o.createdAt,
    }));

    res.json({ success: true, data: formatted });

  } catch (err) {
    res.status(500).json({ success: false, message: "Order report failed", err });
  }
};
