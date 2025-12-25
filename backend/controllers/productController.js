const fs = require("fs");
const path = require("path");
const ProductModel = require("../models/ProductModel");
const ProductReview = require("../models/ProductReview");

exports.createProduct = async (req, res) => {
  try {
    console.log("=== Incoming Product Data ===");
    console.log("Body:", req.body);
    console.log("Files:", req.files);
    const {
      title,
      description,
      originalPrice,
      currentPrice,
      discountPercent,
      stock,
      isVisible,
      rating,
      reviewCount,
      category,
      customCategory,
      categorySlug, // ADD THIS
      benefits,
      certificates,
      customerReviews,
      productContent,
      howToConsume,
    } = req.body;

    // === Create dedicated product folder ===
    const productFolder = path.join("uploads", title.replace(/\s+/g, "_"));
    if (!fs.existsSync(productFolder)) {
      fs.mkdirSync(productFolder, { recursive: true });
    }

    // === SAFE moveFiles using multer filename (NOT originalname)
    const moveFiles = (files) => {
      const paths = [];
      (files || []).forEach((file) => {
        const safeName = file.filename; // <- ALWAYS UNIQUE
        const dest = path.join(productFolder, safeName);

        // prevent rename errors
        if (fs.existsSync(file.path)) {
          fs.renameSync(file.path, dest);
        }

        paths.push(`/${dest.replace(/\\/g, "/")}`);
      });
      return paths;
    };

    // === Move top-level media
    const bannerImages = moveFiles(req.files?.bannerImages);
    const mediaGallery = moveFiles(req.files?.mediaGallery);
    const videos = moveFiles(req.files?.videos);

    // === Move Benefit & Certificate images
    const benefitImagePaths = moveFiles(req.files?.benefitImages);
    const certificateImagePaths = moveFiles(req.files?.certificateImages);

    // === Move Comparison Table images
    const comparisonFeatureIconPaths = moveFiles(
      req.files?.comparisonFeatureIcons
    );
    const comparisonBrandLogoPaths = moveFiles(req.files?.comparisonBrandLogos);

    // === Parse all JSON fields
    const parsedBenefits = JSON.parse(benefits || "[]").map((b, i) => ({
      title: b.title,
      description: b.description,
      image: benefitImagePaths[i] || b.image || "",
    }));

    const parsedCertificates = JSON.parse(certificates || "[]").map((c, i) => ({
      title: c.title,
      description: c.description,
      image: certificateImagePaths[i] || c.image || "",
    }));

    const parsedProductContent = JSON.parse(productContent || "{}");

    // === Handle productContent image sections
    const handleSection = (sectionName) => {
      const arr = parsedProductContent[sectionName] || [];
      const movedImages = moveFiles(req.files?.[sectionName]);
      return arr.map((item, i) => ({
        title: item.title,
        description: item.description,
        image: movedImages[i] || item.image || "",
      }));
    };

    parsedProductContent.whatsInside = handleSection("whatsInside");
    parsedProductContent.qualityPromise = handleSection("qualityPromise");
    parsedProductContent.madeFor = handleSection("madeFor");

    // === Handle comparison table
    parsedProductContent.comparisonTable =
      parsedProductContent.comparisonTable || {};
    const features = parsedProductContent.comparisonTable.features || [];

    features.forEach((f, i) => {
      f.icon = comparisonFeatureIconPaths[i] || f.icon || "";
    });

    if (comparisonBrandLogoPaths.length >= 1)
      parsedProductContent.comparisonTable.ourBrand.image =
        comparisonBrandLogoPaths[0];

    if (comparisonBrandLogoPaths.length >= 2)
      parsedProductContent.comparisonTable.otherBrand.image =
        comparisonBrandLogoPaths[1];

    // === Handle howToConsume
    const parsedHowToConsume = JSON.parse(howToConsume || "{}");
    const specificationsArray = parsedHowToConsume.specifications || [];

    // === Create product
    const newProduct = new ProductModel({
      title,
      description,
      originalPrice,
      currentPrice,
      discountPercent,
      stock,
      isVisible,
      rating,

      // 👇 FIXED
      category: customCategory ? "Custom" : category,
      customCategory,
      categorySlug,

      reviewCount,
      bannerImages,
      mediaGallery,
      videos,
      benefits: parsedBenefits,
      certificates: parsedCertificates,
      customerReviews: JSON.parse(customerReviews || "[]"),
      productContent: parsedProductContent,
      howToConsume: {
        howToConsume: parsedHowToConsume.howToConsume || "",
        whenToConsume: parsedHowToConsume.whenToConsume || "",
        specifications: specificationsArray,
      },
    });

    await newProduct.save();

    console.log("✅ Product saved successfully:", newProduct.title);

    res.status(201).json({
      message: "Product created successfully",
      product: newProduct,
    });
  } catch (err) {
    console.error("❌ Error creating product:", err);
    res.status(500).json({
      message: "Error creating product",
      error: err.message,
    });
  }
};

// 🟡 GET ALL PRODUCTS
exports.getAllProducts = async (req, res) => {
  try {
    const products = await ProductModel.find().sort({ createdAt: -1 });

    const productsWithReviewCount = await Promise.all(
      products.map(async (product) => {
        const reviewCount = await ProductReview.countDocuments({
          productId: product._id,
        });

        return {
          ...product.toObject(),
          reviewCount,
        };
      })
    );

    res.json(productsWithReviewCount);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching products", error: err.message });
  }
};


// 🟣 GET PRODUCT BY ID
exports.getProductById = async (req, res) => {
  try {
    const product = await ProductModel.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching product", error: err.message });
  }
};

// 🟠 UPDATE PRODUCT
exports.updateProduct = async (req, res) => {
  try {
    console.log("=== Incoming Update Data ===");

    const product = await ProductModel.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    const body = req.body;

    // Convert JSON arrays from frontend
    const existing = (field) => JSON.parse(body[field] || "[]");

    const productFolder = path.join(
      "uploads",
      (body.title || product.title).replace(/\s+/g, "_")
    );
    if (!fs.existsSync(productFolder))
      fs.mkdirSync(productFolder, { recursive: true });

    // Utility: Move uploaded files
    const moveFiles = (files) => {
      const paths = [];
      (files || []).forEach((file) => {
        const dest = path.join(productFolder, file.originalname);
        fs.renameSync(file.path, dest);
        paths.push("/" + dest.replace(/\\/g, "/"));
      });
      return paths;
    };

    // Utility: Remove missing old images from disk
    const syncImages = (oldList = [], newList = []) => {
      oldList.forEach((img) => {
        if (!newList.includes(img)) {
          const filePath = img.startsWith("/") ? img.substring(1) : img;
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
      });
    };

    // -----------------------------
    // 1️⃣ HANDLE MAIN MEDIA GROUPS
    // -----------------------------
    const existingBannerImages = existing("existingBannerImages");
    const newBannerImages = moveFiles(req.files?.bannerImages);
    syncImages(product.bannerImages, existingBannerImages);

    const existingMediaGallery = existing("existingMediaGallery");
    const newMediaGallery = moveFiles(req.files?.mediaGallery);
    syncImages(product.mediaGallery, existingMediaGallery);

    const existingVideos = existing("existingVideos");
    const newVideos = moveFiles(req.files?.videos);
    syncImages(product.videos, existingVideos);

    // -----------------------------
    // 2️⃣ BENEFITS + CERTIFICATES
    // -----------------------------
    const parsedBenefits = JSON.parse(body.benefits || "[]");
    const parsedCertificates = JSON.parse(body.certificates || "[]");

    const benefitImageUploads = moveFiles(req.files?.benefitImages);
    const certificateImageUploads = moveFiles(req.files?.certificateImages);

    parsedBenefits.forEach((b, i) => {
      if (benefitImageUploads[i]) b.image = benefitImageUploads[i];
    });

    parsedCertificates.forEach((c, i) => {
      if (certificateImageUploads[i]) c.image = certificateImageUploads[i];
    });

    // Delete removed benefit/certificate images
    syncImages(
      product.benefits.map((b) => b.image),
      parsedBenefits.map((b) => b.image)
    );

    syncImages(
      product.certificates.map((c) => c.image),
      parsedCertificates.map((c) => c.image)
    );

    // -----------------------------
    // 3️⃣ PRODUCT CONTENT SECTIONS
    // -----------------------------
    const parsedContent = JSON.parse(body.productContent || "{}");

    const sectionNames = ["whatsInside", "qualityPromise", "madeFor"];
    const fileKeys = ["whatsInside", "qualityPromise", "madeFor"];

    sectionNames.forEach((section, idx) => {
      const uploaded = moveFiles(req.files?.[fileKeys[idx]]);
      parsedContent[section].forEach((item, i) => {
        if (uploaded[i]) item.image = uploaded[i];
      });

      syncImages(
        product.productContent[section].map((x) => x.image),
        parsedContent[section].map((x) => x.image)
      );
    });

    // -----------------------------
    // 4️⃣ COMPARISON TABLE IMAGES
    // -----------------------------
    const iconUploads = moveFiles(req.files?.comparisonFeatureIcons);
    const logoUploads = moveFiles(req.files?.comparisonBrandLogos);

    parsedContent.comparisonTable.features.forEach((f, i) => {
      if (iconUploads[i]) f.icon = iconUploads[i];
    });

    if (logoUploads[0])
      parsedContent.comparisonTable.ourBrand.image = logoUploads[0];

    if (logoUploads[1])
      parsedContent.comparisonTable.otherBrand.image = logoUploads[1];

    // cleanup missing icons
    syncImages(
      product.productContent.comparisonTable.features.map((f) => f.icon),
      parsedContent.comparisonTable.features.map((f) => f.icon)
    );

    // cleanup old logos
    syncImages(
      [product.productContent.comparisonTable.ourBrand.image],
      [parsedContent.comparisonTable.ourBrand.image]
    );
    syncImages(
      [product.productContent.comparisonTable.otherBrand.image],
      [parsedContent.comparisonTable.otherBrand.image]
    );

    // -----------------------------
    // 5️⃣ HOW TO CONSUME
    // -----------------------------
    const parsedHow = JSON.parse(body.howToConsume || "{}");

    // -----------------------------
    // 6️⃣ UPDATE PRODUCT FIELDS
    // -----------------------------
    product.title = body.title || product.title;
    product.description = body.description || product.description;
    product.originalPrice = body.originalPrice || product.originalPrice;
    product.currentPrice = body.currentPrice || product.currentPrice;
    product.discountPercent = body.discountPercent || product.discountPercent;
    product.stock = body.stock || product.stock;
    product.isVisible = body.isVisible ?? product.isVisible;
    product.rating = body.rating || product.rating;
    product.reviewCount = body.reviewCount || product.reviewCount;

    // FIX CATEGORY SAVING
    if (body.customCategory) {
      product.category = body.customCategoryName || product.category;
      product.customCategory = body.customCategory;
    } else {
      product.category = body.category;
      product.customCategory = null;
    }

    product.customCategory = body.customCategory || product.customCategory;
    product.categorySlug = body.categorySlug || product.categorySlug;

    // Updated media arrays
    product.bannerImages = [...existingBannerImages, ...newBannerImages];
    product.mediaGallery = [...existingMediaGallery, ...newMediaGallery];
    product.videos = [...existingVideos, ...newVideos];

    product.benefits = parsedBenefits;
    product.certificates = parsedCertificates;
    product.productContent = parsedContent;

    product.howToConsume = {
      howToConsume: parsedHow.howToConsume || "",
      whenToConsume: parsedHow.whenToConsume || "",
      specifications: parsedHow.specifications || [],
    };

    await product.save();

    res.json({ message: "Product updated successfully", product });
  } catch (err) {
    console.error("❌ Error updating product:", err);
    res.status(500).json({ message: "Update failed", error: err.message });
  }
};

// 🔴 DELETE PRODUCT
exports.deleteProduct = async (req, res) => {
  try {
    const product = await ProductModel.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    const folder = path.join("uploads", product.title.replace(/\s+/g, "_"));
    if (fs.existsSync(folder))
      fs.rmSync(folder, { recursive: true, force: true });

    await ProductModel.deleteOne({ id: req.params.id });
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error deleting product", error: err.message });
  }
};

// 🟣 DUPLICATE PRODUCT
exports.duplicateProduct = async (req, res) => {
  try {
    const original = await ProductModel.findOne({ id: req.params.id });

    if (!original) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Convert to plain object
    let copied = original.toObject();

    // Remove IDs
    delete copied._id;
    delete copied.id;

    // 🔥 Rename Folder
    copied.title = copied.title + " - Copy";

    // Save new product → auto id generation will run
    const newProduct = await ProductModel.create(copied);

    return res.json({
      message: "Product duplicated successfully",
      product: newProduct,
    });
  } catch (err) {
    console.error("❌ Duplicate error:", err);
    res.status(500).json({ message: "Error duplicating product" });
  }
};
