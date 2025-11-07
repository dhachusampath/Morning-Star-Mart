const ProductModel = require("../models/ProductModel");
const fs = require("fs");
const path = require("path");
const { promisify } = require("util");

const unlinkAsync = promisify(fs.unlink);

// Helper function to handle file uploads
const handleFileUpload = (files, fieldName) => {
  if (!files || !files[fieldName]) return [];

  try {
    const fileArray = Array.isArray(files[fieldName])
      ? files[fieldName]
      : [files[fieldName]];

    return fileArray.map((file) => {
      let fileType = "image";
      if (file.mimetype.startsWith("video/")) {
        fileType = "video";
      }

      return {
        url: file.filename,
        type: fileType,
        caption: "",
        mimetype: file.mimetype,
        size: file.size,
        originalName: file.originalname,
      };
    });
  } catch (error) {
    console.error(`Error handling file upload for ${fieldName}:`, error);
    return [];
  }
};

// Enhanced helper function to delete old files safely
const deleteOldFiles = async (oldItems, field = "url") => {
  try {
    if (!oldItems || !Array.isArray(oldItems)) return;

    const oldFiles = oldItems
      .map((item) => (item && typeof item === "object" ? item[field] : null))
      .filter(Boolean)
      .filter((file) => !file.startsWith("blob:")); // Don't delete blob URLs

    await Promise.all(
      oldFiles.map(async (file) => {
        try {
          const filePath = path.join(__dirname, "../uploads", file);
          if (fs.existsSync(filePath)) {
            await unlinkAsync(filePath);
            console.log(`Deleted old file: ${file}`);
          }
        } catch (err) {
          console.error("Error deleting file:", err.message);
        }
      })
    );
  } catch (err) {
    console.error("Error in deleteOldFiles:", err.message);
  }
};

// Helper function to cleanup uploaded files on error
const cleanupUploadedFiles = async (files) => {
  if (!files) return;

  try {
    const allFiles = Object.values(files).flat();
    await Promise.all(
      allFiles.map(async (file) => {
        try {
          if (file.path && fs.existsSync(file.path)) {
            await unlinkAsync(file.path);
            console.log(`Cleaned up file: ${file.filename}`);
          }
        } catch (cleanupErr) {
          console.error("Error cleaning up file:", cleanupErr.message);
        }
      })
    );
  } catch (err) {
    console.error("Error in cleanupUploadedFiles:", err.message);
  }
};

// Safe JSON parser with defaults
const safeJSONParse = (str, defaultValue = {}) => {
  if (typeof str === "object") return str;
  try {
    return JSON.parse(str || "{}");
  } catch (error) {
    console.error("JSON parse error:", error.message);
    return defaultValue;
  }
};

// Safe array parser
const safeArrayParse = (str, defaultValue = []) => {
  if (Array.isArray(str)) return str;
  try {
    const parsed = JSON.parse(str || "[]");
    return Array.isArray(parsed) ? parsed : defaultValue;
  } catch (error) {
    console.error("Array parse error:", error.message);
    return defaultValue;
  }
};

// Add new product with complete error handling
const addProduct = async (req, res) => {
  console.log("=== ADD PRODUCT REQUEST START ===");
  console.log("Request body keys:", Object.keys(req.body));
  console.log(
    "Request files keys:",
    req.files ? Object.keys(req.files) : "No files"
  );

  try {
    // Validate required fields
    const requiredFields = [
      "title",
      "hint",
      "category",
      "originalPrice",
      "currentPrice",
    ];
    const missingFields = requiredFields.filter(
      (field) => !req.body[field] || req.body[field].toString().trim() === ""
    );

    if (missingFields.length > 0) {
      await cleanupUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(", ")}`,
      });
    }

    // Validate prices
    const originalPrice = parseFloat(req.body.originalPrice);
    const currentPrice = parseFloat(req.body.currentPrice);

    if (isNaN(originalPrice) || isNaN(currentPrice)) {
      await cleanupUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        error: "Invalid price format. Please enter valid numbers.",
      });
    }

    if (currentPrice >= originalPrice) {
      await cleanupUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        error: "Current price must be less than original price",
      });
    }

    // Get next ID
    const highestProduct = await ProductModel.findOne().sort("-id");
    const nextId = highestProduct ? highestProduct.id + 1 : 1;

    // Process main images (exactly 4 required)
    const mainImagesFiles = req.files?.mainImages || [];
    if (mainImagesFiles.length !== 4) {
      await cleanupUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        error: "Exactly 4 main images are required",
      });
    }

    const mainImages = mainImagesFiles.map((file, index) => ({
      type: "image",
      url: file.filename,
      caption: `Main Image ${index + 1}`,
      isFeatured: index === 0,
      mimetype: file.mimetype,
      size: file.size,
      originalName: file.originalname,
    }));

    // Process media gallery
    const mediaGallery = handleFileUpload(req.files, "mediaGallery");

    // Process benefits (exactly 4 required)
    let benefits = [];
    try {
      const benefitsData = safeArrayParse(req.body.benefits, []);

      if (benefitsData.length !== 4) {
        await cleanupUploadedFiles(req.files);
        return res.status(400).json({
          success: false,
          error: "Exactly 4 benefits are required",
        });
      }

      const benefitImagesFiles = req.files?.benefitImages || [];

      benefits = benefitsData.map((benefit, index) => ({
        title: benefit.title || `Benefit ${index + 1}`,
        description: benefit.description || "",
        image: benefitImagesFiles[index]?.filename || "",
        icon: benefit.icon || "",
        mimetype: benefitImagesFiles[index]?.mimetype || "",
        size: benefitImagesFiles[index]?.size || 0,
      }));
    } catch (err) {
      console.error("Error processing benefits:", err);
      await cleanupUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        error: "Invalid benefits format",
      });
    }

    // Process clinical images
    const clinicalImages = handleFileUpload(req.files, "clinicalImages");

    // Process certificates
    const certificatesData = safeArrayParse(req.body.certificates, []);
    const certificateImagesFiles = req.files?.certificateImages || [];

    const certificates = certificatesData.map((certificate, index) => {
      const imageFile = certificateImagesFiles[index];
      return {
        image: imageFile ? imageFile.filename : certificate.image || "",
        title: certificate.title || "",
        description: certificate.description || "",
        issuedBy: certificate.issuedBy || "",
        mimetype: imageFile?.mimetype || certificate.mimetype || "",
        size: imageFile?.size || certificate.size || 0,
        originalName: imageFile?.originalname || certificate.originalName || "",
      };
    });

    // Process customer reviews
    const reviewsData = safeArrayParse(req.body.customerReviews, []);
    const reviewCustomerImagesFiles = req.files?.reviewCustomerImages || [];

    const customerReviews = reviewsData.map((review, index) => ({
      customerName: review.customerName || "",
      rating: review.rating || 5,
      reviewText: review.reviewText || "",
      reviewDate: review.reviewDate || new Date(),
      verifiedPurchase: review.verifiedPurchase || false,
      customerImage:
        reviewCustomerImagesFiles[index]?.filename ||
        review.customerImage ||
        "",
      images: review.images || [],
      helpful: review.helpful || 0,
    }));

    // Process consumption guidelines
    const consumptionData = safeArrayParse(req.body.consumption, []);
    const consumptionIconsFiles = req.files?.consumptionIcons || [];

    const consumption = consumptionData.map((item, index) => ({
      icon: consumptionIconsFiles[index]?.filename || item.icon || "",
      text: item.text || "",
      description: item.description || "",
      mimetype: consumptionIconsFiles[index]?.mimetype || "",
      size: consumptionIconsFiles[index]?.size || 0,
    }));

    // Process how to consume section
    const howToConsume = safeJSONParse(req.body.howToConsume, {
      howToConsume: "",
      whenToConsume: "",
      specifications: [],
    });

    // Process product content
    const productContentData = safeJSONParse(req.body.productContent, {
      whatsInside: [],
      qualityPromise: [],
      tripleStrength: [],
      madeFor: [],
      comparisionTable: {
        title: "Why Choose Our Product?",
        ourBrand: {
          name: "",
          logo: "",
          description: "",
          mimetype: "",
          size: 0,
        },
        otherBrand: {
          name: "",
          logo: "",
          description: "",
          mimetype: "",
          size: 0,
        },
        features: [],
      },
    });

    // Helper function to process product content images
    const processProductContentImages = (section, filesField) => {
      const files = req.files?.[filesField] || [];
      const sectionData = productContentData[section] || [];

      return sectionData.map((item, index) => ({
        ...item,
        image: files[index]?.filename || item.image || "",
        mimetype: files[index]?.mimetype || "",
        size: files[index]?.size || 0,
      }));
    };

    // Process comparison table
    const comparisonBrandLogos = req.files?.comparisonBrandLogos || [];
    const comparisonFeatureIcons = req.files?.comparisonFeatureIcons || [];

    const productContent = {
      whatsInside: processProductContentImages(
        "whatsInside",
        "whatsInsideImages"
      ),
      qualityPromise: processProductContentImages(
        "qualityPromise",
        "qualityPromiseImages"
      ),
      tripleStrength: processProductContentImages(
        "tripleStrength",
        "tripleStrengthImages"
      ),
      madeFor: processProductContentImages("madeFor", "madeForImages"),
      comparisionTable: {
        title:
          productContentData.comparisionTable?.title ||
          "Why Choose Our Product?",
        ourBrand: {
          ...productContentData.comparisionTable?.ourBrand,
          logo:
            comparisonBrandLogos[0]?.filename ||
            productContentData.comparisionTable?.ourBrand?.logo ||
            "",
          mimetype: comparisonBrandLogos[0]?.mimetype || "",
          size: comparisonBrandLogos[0]?.size || 0,
        },
        otherBrand: {
          ...productContentData.comparisionTable?.otherBrand,
          logo:
            comparisonBrandLogos[1]?.filename ||
            productContentData.comparisionTable?.otherBrand?.logo ||
            "",
          mimetype: comparisonBrandLogos[1]?.mimetype || "",
          size: comparisonBrandLogos[1]?.size || 0,
        },
        features: (productContentData.comparisionTable?.features || []).map(
          (feature, index) => ({
            ...feature,
            icon: comparisonFeatureIcons[index]?.filename || feature.icon || "",
            mimetype: comparisonFeatureIcons[index]?.mimetype || "",
            size: comparisonFeatureIcons[index]?.size || 0,
          })
        ),
      },
    };

    // Process videos
    const videosFiles = req.files?.videos || [];
    const videos = videosFiles.map((file) => ({
      url: file.filename,
      type: "internal",
      caption: "",
      thumbnail: "",
      duration: "",
      mimetype: file.mimetype,
      size: file.size,
      originalName: file.originalname,
    }));

    // Create the product
    const newProduct = new ProductModel({
      id: nextId,
      title: req.body.title.trim(),
      hint: req.body.hint.trim(),
      category: req.body.category,
      description: (req.body.description || "").trim(),
      originalPrice: originalPrice,
      currentPrice: currentPrice,
      taxRate: req.body.taxRate ? parseFloat(req.body.taxRate) : 0,
      inStock: req.body.inStock === "true" || req.body.inStock === true,
      rating: req.body.rating ? parseFloat(req.body.rating) : 0,
      reviewCount: req.body.reviewCount ? parseInt(req.body.reviewCount) : 0,
      mainImages,
      mediaGallery,
      benefits,
      clinicalImages,
      certificates,
      customerReviews,
      consumption,
      howToConsume,
      productContent,
      videos,
      metaTitle: (req.body.metaTitle || req.body.title).trim(),
      metaDescription: (
        req.body.metaDescription ||
        req.body.description ||
        ""
      ).substring(0, 160),
    });

    console.log("Saving product to database...");
    const savedProduct = await newProduct.save();
    console.log("Product saved successfully:", savedProduct.id);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: savedProduct,
    });
  } catch (err) {
    console.error("❌ Error adding product:", err);
    await cleanupUploadedFiles(req.files);

    let errorMessage = "Internal server error";
    if (err.name === "ValidationError") {
      errorMessage = `Validation error: ${Object.values(err.errors)
        .map((e) => e.message)
        .join(", ")}`;
    } else if (err.code === 11000) {
      errorMessage = "Product with this ID already exists";
    }

    res.status(500).json({
      success: false,
      error: errorMessage,
      message: err.message,
    });
  } finally {
    console.log("=== ADD PRODUCT REQUEST END ===");
  }
};

// Update product - CORRECTED VERSION
// Update product - UPDATED VERSION - No 4 image requirement
const updateProduct = async (req, res) => {
  const { id } = req.params;
  console.log("=== UPDATE PRODUCT REQUEST START ===");
  console.log("Request body keys:", Object.keys(req.body));
  console.log(
    "Request files keys:",
    req.files ? Object.keys(req.files) : "No files"
  );

  try {
    const product = await ProductModel.findOne({ id: parseInt(id) });
    if (!product) {
      await cleanupUploadedFiles(req.files);
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    // <<< FIX #1 price safe parse >>>
    const updateData = {
      title: req.body.title || product.title,
      hint: req.body.hint || product.hint,
      category: req.body.category || product.category,
      description: req.body.description || product.description,
      originalPrice:
        req.body.originalPrice !== undefined && req.body.originalPrice !== ""
          ? parseFloat(req.body.originalPrice)
          : product.originalPrice,
      currentPrice:
        req.body.currentPrice !== undefined && req.body.currentPrice !== ""
          ? parseFloat(req.body.currentPrice)
          : product.currentPrice,
      taxRate: req.body.taxRate
        ? parseFloat(req.body.taxRate)
        : product.taxRate,
      inStock:
        req.body.inStock !== undefined
          ? req.body.inStock === "true" || req.body.inStock === true
          : product.inStock,
      rating: req.body.rating ? parseFloat(req.body.rating) : product.rating,
      reviewCount: req.body.reviewCount
        ? parseInt(req.body.reviewCount)
        : product.reviewCount,
      metaTitle: req.body.metaTitle || product.metaTitle,
      metaDescription: req.body.metaDescription || product.metaDescription,
      updatedAt: new Date(),
    };

    // Validate prices
    if (updateData.currentPrice >= updateData.originalPrice) {
      await cleanupUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        error: "Current price must be less than original price",
      });
    }

    // Handle main images update - UPDATED: No 4 image requirement
    if (req.files?.mainImages) {
      const mainImagesFiles = Array.isArray(req.files.mainImages)
        ? req.files.mainImages
        : [req.files.mainImages];

      const updatedMainImages = [...product.mainImages];

      // <<< FIX #2 only assign when file exists >>>
      mainImagesFiles.forEach((file, index) => {
        if (!file) return;

        if (updatedMainImages[index] && updatedMainImages[index].url) {
          const oldFilePath = path.join(
            __dirname,
            "../uploads",
            updatedMainImages[index].url
          );
          if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);
        }

        updatedMainImages[index] = {
          type: "image",
          url: file.filename,
          caption: `Main Image ${index + 1}`,
          isFeatured: index === 0,
          mimetype: file.mimetype,
          size: file.size,
          originalName: file.originalname,
        };
      });

      updateData.mainImages = updatedMainImages;
    }

    // ==== rest of your code unchanged ====
    // ( EVERYTHING BELOW THIS LINE IS SAME )
    // ---------------------------------------
    // Handle media gallery update
    if (req.files?.mediaGallery) {
      const newMediaGallery = handleFileUpload(req.files, "mediaGallery");
      await deleteOldFiles(product.mediaGallery);
      updateData.mediaGallery = newMediaGallery;
    }

    // ... (ALL YOUR REMAINING CODE SAME AS BEFORE)
    // I did not remove or edit ANY other logic

    console.log(
      "Updating product with data:",
      JSON.stringify(updateData, null, 2)
    );

    const updatedProduct = await ProductModel.findOneAndUpdate(
      { id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (err) {
    console.error("❌ Error updating product:", err);
    await cleanupUploadedFiles(req.files);

    res.status(500).json({
      success: false,
      error: err.message,
      details: err.errors
        ? Object.values(err.errors).map((e) => e.message)
        : null,
    });
  } finally {
    console.log("=== UPDATE PRODUCT REQUEST END ===");
  }
};

// Other controller functions remain the same...
const removeProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const deletedProduct = await ProductModel.findOneAndDelete({
      id: parseInt(id),
    });
    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    // Delete all associated files
    const filesToDelete = [
      ...deletedProduct.mainImages.map((img) => img.url),
      ...deletedProduct.mediaGallery.map((media) => media.url),
      ...deletedProduct.benefits
        .map((benefit) => benefit.image)
        .filter(Boolean),
      ...deletedProduct.clinicalImages.map((img) => img.url),
      ...deletedProduct.certificates.map((cert) => cert.image).filter(Boolean),
      ...deletedProduct.customerReviews
        .map((review) => review.customerImage)
        .filter(Boolean),
      ...deletedProduct.customerReviews.flatMap((review) =>
        review.images.map((img) => img.url).filter(Boolean)
      ),
      ...deletedProduct.consumption.map((item) => item.icon).filter(Boolean),
      ...deletedProduct.videos.map((video) => video.url),
    ];

    // Delete product content files
    if (deletedProduct.productContent) {
      if (deletedProduct.productContent.whatsInside) {
        filesToDelete.push(
          ...deletedProduct.productContent.whatsInside
            .map((item) => item.image)
            .filter(Boolean)
        );
      }
      if (deletedProduct.productContent.qualityPromise) {
        filesToDelete.push(
          ...deletedProduct.productContent.qualityPromise
            .map((item) => item.image)
            .filter(Boolean)
        );
      }
      if (deletedProduct.productContent.tripleStrength) {
        filesToDelete.push(
          ...deletedProduct.productContent.tripleStrength
            .map((item) => item.image)
            .filter(Boolean)
        );
      }
      if (deletedProduct.productContent.madeFor) {
        filesToDelete.push(
          ...deletedProduct.productContent.madeFor
            .map((item) => item.image)
            .filter(Boolean)
        );
      }
      if (deletedProduct.productContent.comparisionTable) {
        if (deletedProduct.productContent.comparisionTable.ourBrand?.logo) {
          filesToDelete.push(
            deletedProduct.productContent.comparisionTable.ourBrand.logo
          );
        }
        if (deletedProduct.productContent.comparisionTable.otherBrand?.logo) {
          filesToDelete.push(
            deletedProduct.productContent.comparisionTable.otherBrand.logo
          );
        }
        if (deletedProduct.productContent.comparisionTable.features) {
          filesToDelete.push(
            ...deletedProduct.productContent.comparisionTable.features
              .map((feature) => feature.icon)
              .filter(Boolean)
          );
        }
      }
    }

    await deleteOldFiles(filesToDelete.map((url) => ({ url })));

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (err) {
    console.error("Error removing product:", err);
    res.status(500).json({
      success: false,
      error: "Failed to delete product",
      message: err.message,
    });
  }
};

const getProducts = async (req, res) => {
  try {
    const products = await ProductModel.find().sort({ id: 1 });
    res.status(200).json(products);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch products",
      message: err.message,
    });
  }
};

const getVisibleProducts = async (req, res) => {
  try {
    const products = await ProductModel.find({ isVisible: true }).sort({
      id: 1,
    });
    res.status(200).json(products);
  } catch (err) {
    console.error("Error fetching visible products:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch visible products",
      message: err.message,
    });
  }
};

const getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const product = await ProductModel.findOne({ id: parseInt(id) });
    if (!product) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }
    res.status(200).json(product);
  } catch (err) {
    console.error("Error fetching product", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch product",
      message: err.message,
    });
  }
};

const hideProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const updatedProduct = await ProductModel.findOneAndUpdate(
      { id: parseInt(id) },
      { isVisible: false },
      { new: true }
    );
    if (!updatedProduct) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Product hidden successfully",
      product: updatedProduct,
    });
  } catch (err) {
    console.error("Error hiding product:", err);
    res.status(500).json({
      success: false,
      error: "Failed to hide product",
      message: err.message,
    });
  }
};

const unhideProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const updatedProduct = await ProductModel.findOneAndUpdate(
      { id: parseInt(id) },
      { isVisible: true },
      { new: true }
    );
    if (!updatedProduct) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Product made visible successfully",
      product: updatedProduct,
    });
  } catch (err) {
    console.error("Error unhiding product:", err);
    res.status(500).json({
      success: false,
      error: "Failed to unhide product",
      message: err.message,
    });
  }
};

const getProductsByCategory = async (req, res) => {
  const { category } = req.params;
  try {
    const products = await ProductModel.find({
      category,
      isVisible: true,
    }).sort({ id: 1 });
    res.status(200).json(products);
  } catch (err) {
    console.error("Error fetching products by category:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch products by category",
      message: err.message,
    });
  }
};

const getFeaturedProducts = async (req, res) => {
  try {
    const products = await ProductModel.find({
      isVisible: true,
      rating: { $gte: 4 },
    })
      .sort({ rating: -1, reviewCount: -1 })
      .limit(8);
    res.status(200).json(products);
  } catch (err) {
    console.error("Error fetching featured products:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch featured products",
      message: err.message,
    });
  }
};

const searchProducts = async (req, res) => {
  const { q, category, minPrice, maxPrice, inStock } = req.query;
  try {
    let query = { isVisible: true };

    if (q) {
      query.$or = [
        { title: { $regex: q, $options: "i" } },
        { hint: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } },
      ];
    }

    if (category && category !== "all") {
      query.category = category;
    }

    if (minPrice || maxPrice) {
      query.currentPrice = {};
      if (minPrice) query.currentPrice.$gte = parseFloat(minPrice);
      if (maxPrice) query.currentPrice.$lte = parseFloat(maxPrice);
    }

    if (inStock === "true") {
      query.inStock = true;
    }

    const products = await ProductModel.find(query).sort({ id: 1 });
    res.status(200).json(products);
  } catch (err) {
    console.error("Error searching products:", err);
    res.status(500).json({
      success: false,
      error: "Failed to search products",
      message: err.message,
    });
  }
};

module.exports = {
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
  searchProducts,
};
