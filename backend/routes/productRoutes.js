const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const {
  addProduct,
  getProducts,
  getProductById,
  getVisibleProducts,
  removeProduct,
  updateProduct,
  hideProduct,
  unhideProduct,
  getProductsByCategory,
  getFeaturedProducts,
  searchProducts
} = require("../controllers/productController");

const router = express.Router();

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "../", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer storage with better file naming
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '-');
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  },
});

// Enhanced file filter with comprehensive format support
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    // Images
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/avif",
    "image/svg+xml",
    "image/bmp",
    "image/tiff",
    "image/tif",
    "image/ico",
    "image/heic",
    "image/heif",
    
    // Videos
    "video/mp4",
    "video/webm",
    "video/ogg",
    "video/quicktime",
    "video/x-msvideo",
    "video/mpeg",
    "video/3gpp",
    "video/3gpp2",
    "video/x-matroska",
    "video/x-ms-wmv",
    "video/avi",
    "video/mov",
    "video/flv",
    "video/mkv",
    "video/m4v",
    "video/mpg",
    "video/mpe",
    "video/mpv",
    "video/ts",
    "video/mts"
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    console.log(`Rejected file type: ${file.mimetype}, Original name: ${file.originalname}`);
    cb(new Error(`Invalid file type: ${file.mimetype}. Supported formats: JPEG, PNG, GIF, WEBP, AVIF, SVG, BMP, TIFF, HEIC, MP4, WEBM, MOV, AVI, MPEG, 3GP, MKV, WMV, FLV, M4V, etc.`), false);
  }
};

const upload = multer({
  storage: storage,
  limits: { 
    fileSize: 400 * 1024 * 1024, // 200MB limit per file
    files: 100 // Total files across all fields
  },
  fileFilter: fileFilter,
});

// Enhanced error handling middleware for multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ 
        success: false,
        error: "File too large",
        message: "File size must be less than 200MB"
      });
    }
    if (err.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({ 
        success: false,
        error: "Too many files",
        message: "Maximum 100 files allowed per request"
      });
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({ 
        success: false,
        error: "Unexpected field",
        message: "Unexpected file field in request"
      });
    }
    if (err.code === "LIMIT_PART_COUNT") {
      return res.status(400).json({ 
        success: false,
        error: "Too many parts",
        message: "Too many form parts in request"
      });
    }
  }
  
  if (err.message && err.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      error: "Unsupported file format",
      message: err.message
    });
  }
  
  // For other multer errors
  console.error('Multer error:', err);
  return res.status(500).json({
    success: false,
    error: "File upload failed",
    message: "An error occurred during file upload"
  });
};

// Generate dynamic review image fields (up to 20 reviews with 10 images each)
const generateReviewImageFields = () => {
  const fields = [];
  for (let i = 0; i < 20; i++) {
    fields.push({ name: `reviewImages_${i}`, maxCount: 10 });
  }
  return fields;
};

// Product routes with enhanced file handling
// Update multer fields to include both certificate field patterns
router.post(
  "/",
  upload.fields([
    { name: "mainImages", maxCount: 4 },
    { name: "mediaGallery", maxCount: 50 },
    { name: "benefitImages", maxCount: 4 },
    { name: "clinicalImages", maxCount: 20 },
    { name: "certificateImages", maxCount: 20 }, // Array approach
    { name: "reviewCustomerImages", maxCount: 20 },
    ...generateReviewImageFields(),
    { name: "consumptionIcons", maxCount: 10 },
    { name: "whatsInsideImages", maxCount: 20 },
    { name: "qualityPromiseImages", maxCount: 20 },
    { name: "tripleStrengthImages", maxCount: 10 },
    { name: "madeForImages", maxCount: 10 },
    { name: "comparisonBrandLogos", maxCount: 10 },
    { name: "comparisonFeatureIcons", maxCount: 20 },
    { name: "videos", maxCount: 30 }
  ]),
  handleMulterError,
  addProduct
);


router.put(
  "/:id",
  upload.fields([
    { name: "mainImages", maxCount: 4 },
    { name: "mediaGallery", maxCount: 50 },
    { name: "benefitImages", maxCount: 4 },
    { name: "clinicalImages", maxCount: 20 },
    { name: "certificateImages", maxCount: 20 },
    { name: "reviewCustomerImages", maxCount: 20 },
    ...generateReviewImageFields(),
    { name: "consumptionIcons", maxCount: 10 },
    { name: "whatsInsideImages", maxCount: 20 },
    { name: "qualityPromiseImages", maxCount: 20 },
    { name: "tripleStrengthImages", maxCount: 10 },
    { name: "madeForImages", maxCount: 10 },
    { name: "comparisonBrandLogos", maxCount: 10 },
    { name: "comparisonFeatureIcons", maxCount: 20 },
    { name: "videos", maxCount: 30 }
  ]),
  handleMulterError,
  updateProduct
);

// New routes for enhanced functionality
router.get("/category/:category", getProductsByCategory);
router.get("/featured/products", getFeaturedProducts);
router.get("/search/products", searchProducts);

// Keep existing routes
router.get("/", getProducts);
router.get("/visible", getVisibleProducts);
router.get("/:id", getProductById);
router.delete("/:id", removeProduct);
router.patch("/:id/hide", hideProduct);
router.patch("/:id/unhide", unhideProduct);

module.exports = router;