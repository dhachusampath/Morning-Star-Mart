const User = require("../models/UserModel");
const Order = require("../models/OrderModel");
const Product = require("../models/ProductModel");

exports.getDashboardStats = async (req, res) => {
  try {
    // FAST: lean() reduces overhead
    const totalUsers = await User.countDocuments();
    const totalOrders = await Order.countDocuments();

    const orders = await Order.find().lean();
    const products = await Product.find().lean();

    // Prevent crashes from malformed DB data
    const validOrders = orders.filter(o => o && o.total !== undefined);

    // Total revenue
    const totalRevenue = validOrders.reduce((s, o) => s + (o.total || 0), 0);

    // Today revenue
    const today = new Date().toDateString();
    const todayRevenue = validOrders
      .filter(o => new Date(o.createdAt).toDateString() === today)
      .reduce((s, o) => s + (o.total || 0), 0);

    // New users today
    const allUsers = await User.find().lean();
    const newUsersToday = allUsers.filter(
      u => new Date(u.createdAt).toDateString() === today
    ).length;

    // Low stock count
    const lowStockCount = products.filter(p => p.stock < 5).length;

    // Pending orders
const pendingOrders = await Order.countDocuments({ shippingStatus: "PROCESSING" });

    // Payment method breakdown
    const paymentBreakdown = {
      online: await Order.countDocuments({ paymentMethod: "ONLINE" }),
      cod: await Order.countDocuments({ paymentMethod: "COD" }),
    };

    // 📈 Sales Trend (7 days)
    const salesTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);

      const dailyTotal = validOrders
        .filter(o => new Date(o.createdAt).toDateString() === d.toDateString())
        .reduce((s, o) => s + (o.total || 0), 0);

      salesTrend.push({
        date: d.toLocaleDateString(),
        total: dailyTotal,
      });
    }

    // ⭐ Safe Top Products Calculation
    const topProducts = [];

    validOrders.forEach(order => {
      if (!Array.isArray(order.items)) return;

      order.items
        .filter(item => item && item.id && item.name && item.price)
        .forEach(item => {
          const existing = topProducts.find(p => p.id === item.id);

          const itemRevenue = (item.price || 0) * (item.quantity || 0);

          if (!existing) {
            topProducts.push({
              id: item.id,
              title: item.name,
              sold: item.quantity || 0,
              revenue: itemRevenue,
            });
          } else {
            existing.sold += item.quantity || 0;
            existing.revenue += itemRevenue;
          }
        });
    });

    // Sort by sold count
    topProducts.sort((a, b) => b.sold - a.sold);

    res.json({
      success: true,
      totalUsers,
      totalOrders,
      totalRevenue,
      todayRevenue,
      newUsersToday,
      lowStockCount,
      pendingOrders,
      paymentBreakdown,
      salesTrend,
      topProducts: topProducts.slice(0, 5),
    });

  } catch (err) {
    console.error("Dashboard Error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to load dashboard stats",
      error: err.message,
    });
  }
};
