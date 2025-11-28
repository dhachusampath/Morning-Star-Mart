const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const uploadReview = require("../middleware/reviewUpload");
const { addUserReview } = require("../controllers/customerController");

// ⭐ USER REVIEW — Only 1 allowed
router.post(
  "/:productId",
  auth, // MUST BE function
  uploadReview, // MUST BE functionW
  addUserReview // MUST BE function
);

module.exports = router;
