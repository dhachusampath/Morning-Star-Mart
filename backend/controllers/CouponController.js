const CouponModel = require("../models/CouponModel");
const Coupon = require("../models/CouponModel");

// ----------------------------
// ADMIN: CREATE COUPON
// ----------------------------
exports.createCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.json({ success: true, coupon });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

// ----------------------------
// USER: APPLY COUPON
// ----------------------------
// ----------------------------
// APPLY COUPON (BACKEND)
// ----------------------------
exports.applyCoupon = async (req, res) => {
  try {
    const { code, subtotal } = req.body;

    if (!code || !subtotal) {
      return res.json({ success: false, msg: "Invalid request" });
    }

    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
      expiresAt: { $gte: new Date() },
    });

    if (!coupon) {
      return res.json({ success: false, msg: "Invalid or expired coupon" });
    }

    let discount = 0;

    if (coupon.type === "percent") {
      discount = Math.round((subtotal * coupon.value) / 100);
    } else {
      discount = coupon.value;
    }

    // prevent over-discount
    discount = Math.min(discount, subtotal);

    return res.json({
      success: true,
      coupon,
      discount,
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

exports.getCoupon = async (req, res) => {
  try {
    const coupons = await CouponModel.find({
      isActive: true,
      expiresAt: { $gte: new Date() },
    });
    res.json({ success: true, coupons });
  } catch (err) {
    res.status(500).json({ success: false, msg: "Failed to fetch coupons" });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, msg: "Coupon deleted" });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

// ----------------------------
// UPDATE COUPON
// ----------------------------
exports.updateCoupon = async (req, res) => {
  try {
    const updated = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!updated) {
      return res.json({ success: false, msg: "Coupon not found" });
    }

    res.json({
      success: true,
      coupon: updated,
      msg: "Coupon updated successfully",
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};
