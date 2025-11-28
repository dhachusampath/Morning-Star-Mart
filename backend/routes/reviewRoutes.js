const express = require("express");
const router = express.Router();
const controller = require("../controllers/reviewController");
const upload = require("../middleware/reviewUpload");

router.get("/", controller.getReviews);
router.post("/", upload, controller.addReview);      // ⬅ upload added
router.put("/:id", upload, controller.updateReview); // ⬅ upload added
router.delete("/:id", controller.deleteReview);

module.exports = router;
