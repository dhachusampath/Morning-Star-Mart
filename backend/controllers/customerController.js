const ProductReview = require("../models/ProductReview");

const addUserReview = async (req, res) => {
  try {
    const userId = req.userId;
    const productId = req.params.productId;

    const existing = await ProductReview.findOne({
      userId,
      productId,
      isAdmin: false,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "You already submitted a review for this product.",
      });
    }

    // ⭐ FIXED — Generate CLEAN PUBLIC IMAGE URLs
    const images = req.files
      ? req.files.map((file) => `uploads/reviewImages/${file.filename}`)
      : [];

    const newReview = await ProductReview.create({
      userId,
      productId,
      rating: req.body.rating,
      reviewText: req.body.reviewText,
      customerName: req.body.customerName,
      reviewImages: images, // <-- SAVE CLEAN URLs
      isAdmin: false,
    });

    res.json({ success: true, review: newReview });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, error });
  }
};

module.exports = { addUserReview };
