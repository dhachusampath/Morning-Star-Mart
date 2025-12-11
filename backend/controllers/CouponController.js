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
exports.applyCoupon = async (req, res) => {
  try {
    const { code, subtotal } = req.body;

    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      return res.json({ success: false, msg: "Invalid coupon" });
    }

    // Expiry check
    if (new Date() > new Date(coupon.expiresAt)) {
      return res.json({ success: false, msg: "Coupon expired" });
    }

    // Minimum order check
    if (subtotal < coupon.minAmount) {
      return res.json({
        success: false,
        msg: `Minimum order amount is Rs.${coupon.minAmount}`,
      });
    }

    // Calculate discount
    let discount = 0;

    if (coupon.type === "percent") {
      discount = Math.round((subtotal * coupon.value) / 100);

      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.value;
    }

    return res.json({
      success: true,
      discount,
      coupon,
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};


exports.getCoupon = async(req,res) =>{

  try{
 const coupons = await CouponModel.find({
  isActive:true,
  expiresAt:{$gte:new Date()},
 });
 res.json({success:true,coupons});
    
  }
  catch(err){
  res.status(500).json({success:false,msg:"Failed to fetch coupons"});
  }
}

exports.deleteCoupon = async(req,res) =>{
  try{
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({success:true,msg:"Coupon deleted"});
  }
  catch(err){
  res.status(500).json({success:false,msg:err.message});
  }
}

// ----------------------------
// UPDATE COUPON
// ----------------------------
exports.updateCoupon = async (req, res) => {
  try {
    const updated = await Coupon.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.json({ success: false, msg: "Coupon not found" });
    }

    res.json({ success: true, coupon: updated, msg: "Coupon updated successfully" });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};
