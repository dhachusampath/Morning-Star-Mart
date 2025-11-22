const express = require("express");
const { updateTracking } = require("../controllers/ShippingController");

const router = express.Router();

// Example:
// PUT /api/shipping/MM-001
router.post("/update-tracking/:orderId", updateTracking);

module.exports = router;
