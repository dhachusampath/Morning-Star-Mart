const express = require("express");
const router = express.Router();

const couponCtrl = require("../controllers/CouponController");
const auth = require("../middleware/authMiddleware"); // only logged-in users access apply

// ----------------------------
// CREATE COUPON (NO ADMIN CHECK)
// ----------------------------
router.post("/create", couponCtrl.createCoupon);

// ----------------------------
// APPLY COUPON (USER MUST BE LOGGED IN)
// ----------------------------
router.post("/apply", auth, couponCtrl.applyCoupon);

router.get("/all", couponCtrl.getCoupon);

router.put("/update/:id", couponCtrl.updateCoupon);
router.delete("/delete/:id", couponCtrl.deleteCoupon);

module.exports = router;
