const Product = require("../models/ProductModel");

// 🟢 Add Stock (+)
exports.addStock = async (req, res) => {
  try {
    const { qty } = req.body;

    const product = await Product.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    const oldStock = product.stock;
    const newStock = oldStock + Number(qty);

    product.stock = newStock;

    await product.save();

    res.json({
      message: "Stock increased",
      stock: newStock,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error updating stock", error: err.message });
  }
};

// 🔻 Reduce Stock (–)
exports.reduceStock = async (req, res) => {
  try {
    const { qty } = req.body;

    const product = await Product.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (product.stock < qty)
      return res.status(400).json({ message: "Not enough stock" });

    const newStock = product.stock - Number(qty);

    product.stock = newStock;
    await product.save();

    res.json({
      message: "Stock reduced",
      stock: newStock,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error updating stock", error: err.message });
  }
};
