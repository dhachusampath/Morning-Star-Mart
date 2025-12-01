const express = require("express");

const router = express.Router();

const {
  getProductSEO,
  updateProductSEO,
  deleteProductSEO,
  getAllProductSEO,
} = require("../controllers/productSEOController");

router.get("/:productId", getProductSEO);
router.post("/:productId", updateProductSEO);
router.delete("/:id", deleteProductSEO);

router.get("/", getAllProductSEO);

module.exports = router;
