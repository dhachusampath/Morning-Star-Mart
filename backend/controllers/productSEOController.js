const ProductSEO = require("../models/ProductSEO");

// SAVE or UPDATE
exports.updateProductSEO = async (req, res) => {
  try {
    const { productId } = req.params;
    const { metaTitle, metaDescription } = req.body;

    let seo = await ProductSEO.findOne({ product: productId });

    if (!seo) {
      seo = new ProductSEO({
        product: productId,
        metaTitle,
        metaDescription,
      });
    } else {
      seo.metaTitle = metaTitle;
      seo.metaDescription = metaDescription;
    }

    await seo.save();
    res.status(200).json({ message: "SEO updated", seo });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET SINGLE SEO (For editing)
exports.getProductSEO = async (req, res) => {
  try {
    const { productId } = req.params;
    const seo = await ProductSEO.findOne({ product: productId });
    res.json(seo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ⭐ GET ALL SEO (Table list)
exports.getAllProductSEO = async (req, res) => {
  try {
    const seoList = await ProductSEO.find().populate("product", "title");

    const formatted = seoList.map((item) => ({
      _id: item._id,
      product: item.product?._id,
      productTitle: item.product?.title,
      metaTitle: item.metaTitle,
      metaDescription: item.metaDescription,
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ⭐ DELETE SEO (Based on _id)
exports.deleteProductSEO = async (req, res) => {
  try {
    const { id } = req.params;

    await ProductSEO.findByIdAndDelete(id);

    res.json({ message: "SEO Deleted Successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
