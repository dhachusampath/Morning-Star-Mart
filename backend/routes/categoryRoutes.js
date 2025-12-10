const express = require("express");
const router = express.Router();
const Category = require("../models/CategoryModel");

// ➕ Create Category
router.post("/", async (req, res) => {
  const { name } = req.body;
  const category = await Category.create({ name: name.trim() });
  res.status(201).json({ category });
});

// 📄 Get all categories
router.get("/", async (req, res) => {
  try {
    const cats = await Category.find({ isActive: true }).sort({
      createdAt: -1,
    });
    res.json(cats);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching categories", error: err.message });
  }
});

// 🗑 Delete / deactivate (simple delete)
router.delete("/:id", async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: "Category deleted" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error deleting category", error: err.message });
  }
});

module.exports = router;
