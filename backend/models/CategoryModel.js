const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// auto-generate slug before save
CategorySchema.pre("save", function (next) {
  if (!this.isModified("name")) return next();

  this.slug = this.name
    .toLowerCase()
    .replace(/\s+/g, "") // remove spaces
    .replace(/-/g, ""); // remove hyphens

  next();
});

module.exports = mongoose.model("Category", CategorySchema);
