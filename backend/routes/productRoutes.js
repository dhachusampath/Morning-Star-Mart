const express = require("express");
const multer = require("multer");
const crypto = require("crypto");
const path = require("path");

const router = express.Router();

const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  duplicateProduct
} = require("../controllers/productController");

const { addStock, reduceStock } = require("../controllers/stockController");
router.post("/:id/stock/add", addStock);
router.post("/:id/stock/reduce", reduceStock);

// Ensure temp folder exists
const fs = require("fs");
const tempFolder = "uploads/temp";
if (!fs.existsSync(tempFolder)) {
  fs.mkdirSync(tempFolder, { recursive: true });
}

// 📦 Multer storage with UNIQUE filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, tempFolder),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + crypto.randomBytes(6).toString("hex");
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// 📦 File upload fields — EXACTLY matches model
const uploadFields = upload.fields([
  // Top media
  { name: "mediaGallery", maxCount: 20 },
  { name: "videos", maxCount: 10 },
  { name: "bannerImages", maxCount: 5 },

  // Info sections
  { name: "benefitImages", maxCount: 10 },
  { name: "certificateImages", maxCount: 10 },

  // Product content sections
  { name: "whatsInside", maxCount: 10 },
  { name: "qualityPromise", maxCount: 10 },
  { name: "madeFor", maxCount: 10 },

  // Comparison table
  { name: "comparisonFeatureIcons", maxCount: 20 },
  { name: "comparisonBrandLogos", maxCount: 5 },
]);

router.post("/", uploadFields, createProduct);
router.get("/", getAllProducts);
router.get("/:id", getProductById);
router.put("/:id", uploadFields, updateProduct);
router.post('/:id/duplicate',duplicateProduct);
router.delete("/:id", deleteProduct);

module.exports = router;
