const ProductReview = require("../models/ProductReview");

// GET all reviews (filtered)
exports.getReviews = async (req, res) => {
  try {
    const { category, productId } = req.query;

    let filter = {};
    if (productId) filter.productId = productId;

    const reviews = await ProductReview.find(filter)
      .populate("productId", "title category rating reviewCount")
      .sort({ createdAt: -1 });

    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, error });
  }
};

// ADD review
exports.addReview = async (req, res) => {
  try {
    const images = req.files
      ? req.files.map((file) => `uploads/reviewImages/${file.filename}`)
      : [];

    const newReview = await ProductReview.create({
      ...req.body,
      reviewImages: images,
    });

    res.json({ success: true, review: newReview });
  } catch (error) {
    res.status(500).json({ success: false, error });
  }
};

// UPDATE review
exports.updateReview = async (req, res) => {
  try {
    const images = req.files
      ? req.files.map((file) => {
          return `${req.protocol}://${req.get("host")}/uploads/reviewImages/${
            file.filename
          }`;
        })
      : [];

    const updated = await ProductReview.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        ...(images.length > 0 && { reviewImages: images }),
      },
      { new: true }
    );

    res.json({ success: true, updated });
  } catch (error) {
    res.status(500).json({ success: false, error });
  }
};

// DELETE review
exports.deleteReview = async (req, res) => {
  try {
    const review = await ProductReview.findById(req.params.id);

    // Only admin reviews can be edited, both can be deleted
    await ProductReview.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: "Review deleted" });
  } catch (error) {
    res.status(500).json({ success: false, error });
  }
};
