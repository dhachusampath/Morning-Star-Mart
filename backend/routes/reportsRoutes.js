const express = require("express");
const router = express.Router();

const {
  getCustomerReport,
  getRevenueReport,
  getProductReport,
  getStockReport,
  getOrderReport
} = require("../controllers/reportsController");

router.get("/customers", getCustomerReport);
router.get("/revenue", getRevenueReport);
router.get("/products", getProductReport);
router.get("/stock", getStockReport);
router.get("/orders", getOrderReport);

module.exports = router;
