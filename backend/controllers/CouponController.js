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

    // Identify user / guest
    const userId = req.userId || null;
    const email = req.body.email || null;

    const coupon = await Coupon.findOne({ code });

    if (!coupon)
      return res.json({ success: false, msg: "Invalid coupon code" });

    if (!coupon.isActive)
      return res.json({ success: false, msg: "Coupon is inactive" });

    if (new Date(coupon.expiresAt) < new Date())
      return res.json({ success: false, msg: "Coupon expired" });

    if (subtotal < coupon.minAmount)
      return res.json({
        success: false,
        msg: `Minimum order amount is Rs.${coupon.minAmount}`
      });

    // 🔥 CHECK IF USER / GUEST ALREADY USED
    const alreadyUsed = coupon.usedBy.some(
      (u) =>
        (userId && u.userId === userId) ||
        (email && u.email === email)
    );

    if (alreadyUsed) {
      return res.json({
        success: false,
        msg: "You have already used this coupon"
      });
    }

    // 💰 CALCULATE DISCOUNT
    let discount =
      coupon.type === "percent"
        ? (subtotal * coupon.value) / 100
        : coupon.value;

    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }

    return res.json({
      success: true,
      coupon,
      discount
    });

  } catch (err) {
    console.error("❌ Apply Coupon Error:", err);
    res.status(500).json({ success: false, msg: "Server error" });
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
