const Order = require("../models/OrderModel");
const { sendStatusUpdateEmail } = require("../utils/sendEmail");

exports.updateTracking = async (req, res) => {
  try {
    const { orderId } = req.params;
    const update = req.body;

    const order = await Order.findOneAndUpdate(
      { orderId },
      update,
      { new: true }
    );

    if (!order)
      return res.json({ success: false, message: "Order not found" });

    // ------------------------------------------------
    // 📧 Send Email ONLY to Client when status updated
    // ------------------------------------------------
    sendStatusUpdateEmail(order);

    return res.json({ success: true, order });

  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
