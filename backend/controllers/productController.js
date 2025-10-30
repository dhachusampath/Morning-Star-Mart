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
    const oldFiles = oldItems.map((item) => item[field]).filter(Boolean);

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
  try {
    return JSON.parse(str || "{}");
  } catch (error) {
    console.error("JSON parse error:", error.message);
    return defaultValue;
  }
};

// Safe array parser
const safeArrayParse = (str, defaultValue = []) => {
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

  if (req.files) {
    Object.keys(req.files).forEach((key) => {
      const files = Array.isArray(req.files[key])
        ? req.files[key]
        : [req.files[key]];
      console.log(
        `${key}:`,
        files.map((f) => ({
          name: f.originalname,
          type: f.mimetype,
          size: f.size,
        }))
      );
    });
  }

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
    const mainImagesFiles = req.files?.mainImages
      ? Array.isArray(req.files.mainImages)
        ? req.files.mainImages
        : [req.files.mainImages]
      : [];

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

      const benefitImagesFiles = req.files?.benefitImages
        ? Array.isArray(req.files.benefitImages)
          ? req.files.benefitImages
          : [req.files.benefitImages]
        : [];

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
    // CORRECTED Certificate Processing in addProduct function
    // Process certificates with proper file mapping
  // In the addProduct function, update the certificates processing:

// Process certificates - FIXED VERSION
const certificatesData = safeArrayParse(req.body.certificates, []);
const certificateImagesFiles = [];

// Collect all certificate images from different field patterns
Object.keys(req.files || {}).forEach(key => {
  if (key.startsWith('certificateImage_')) {
    const fileIndex = parseInt(key.split('_')[1]);
    if (!isNaN(fileIndex)) {
      if (Array.isArray(req.files[key])) {
        certificateImagesFiles[fileIndex] = req.files[key][0];
      } else {
        certificateImagesFiles[fileIndex] = req.files[key];
      }
    }
  }
});

// Also handle the certificateImages array
if (req.files?.certificateImages) {
  if (Array.isArray(req.files.certificateImages)) {
    req.files.certificateImages.forEach((file, index) => {
      certificateImagesFiles[index] = file;
    });
  } else {
    certificateImagesFiles[0] = req.files.certificateImages;
  }
}

const certificates = certificatesData.map((certificate, index) => {
  const imageFile = certificateImagesFiles[index];
  
  return {
    image: imageFile ? imageFile.filename : "",
    title: certificate.title || "",
    description: certificate.description || "",
    issuedBy: certificate.issuedBy || "",
    // REMOVED date fields
    mimetype: imageFile?.mimetype || "",
    size: imageFile?.size || 0,
    originalName: imageFile?.originalname || "",
  };
});

// Also update the product schema to remove date fields from certificates

    console.log("Final certificates array:", certificates);
    // Process customer reviews
    const reviewsData = safeArrayParse(req.body.customerReviews, []);
    const reviewCustomerImagesFiles = req.files?.reviewCustomerImages
      ? Array.isArray(req.files.reviewCustomerImages)
        ? req.files.reviewCustomerImages
        : [req.files.reviewCustomerImages]
      : [];

    const customerReviews = reviewsData.map((review, index) => {
      // Handle review images for each review
      const reviewImages = [];
      for (let i = 0; i < 5; i++) {
        const fieldName = `reviewImages_${i}`;
        if (req.files?.[fieldName] && index === i) {
          const images = Array.isArray(req.files[fieldName])
            ? req.files[fieldName]
            : [req.files[fieldName]];
          reviewImages.push(
            ...images.map((img) => ({
              url: img.filename,
              caption: "",
              mimetype: img.mimetype,
              size: img.size,
              originalName: img.originalname,
            }))
          );
        }
      }

      return {
        customerName: review.customerName || "",
        rating: review.rating || 5,
        reviewText: review.reviewText || "",
        reviewDate: review.reviewDate || new Date(),
        verifiedPurchase: review.verifiedPurchase || false,
        customerImage:
          reviewCustomerImagesFiles[index]?.filename ||
          review.customerImage ||
          "",
        images: reviewImages,
        helpful: review.helpful || 0,
      };
    });

    // Process consumption guidelines
    const consumptionData = safeArrayParse(req.body.consumption, []);
    const consumptionIconsFiles = req.files?.consumptionIcons
      ? Array.isArray(req.files.consumptionIcons)
        ? req.files.consumptionIcons
        : [req.files.consumptionIcons]
      : [];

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

    // Process product content with safe defaults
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
      const files = req.files?.[filesField]
        ? Array.isArray(req.files[filesField])
          ? req.files[filesField]
          : [req.files[filesField]]
        : [];

      return (productContentData[section] || []).map((item, index) => ({
        ...item,
        image: files[index]?.filename || item.image || "",
        mimetype: files[index]?.mimetype || "",
        size: files[index]?.size || 0,
      }));
    };

    // Process comparison table images
    const comparisonBrandLogos = req.files?.comparisonBrandLogos
      ? Array.isArray(req.files.comparisonBrandLogos)
        ? req.files.comparisonBrandLogos
        : [req.files.comparisonBrandLogos]
      : [];

    const comparisonFeatureIcons = req.files?.comparisonFeatureIcons
      ? Array.isArray(req.files.comparisonFeatureIcons)
        ? req.files.comparisonFeatureIcons
        : [req.files.comparisonFeatureIcons]
      : [];

    // Process product content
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
    const videosFiles = req.files?.videos
      ? Array.isArray(req.files.videos)
        ? req.files.videos
        : [req.files.videos]
      : [];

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

    console.log("Processed certificates:", certificates.length);
    console.log("Processed customer reviews:", customerReviews.length);
    console.log("Processed videos:", videos.length);

    // Create the product with all fields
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

    // Clean up any uploaded files on error
    await cleanupUploadedFiles(req.files);

    // More specific error messages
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

// Update product with complete structure
const updateProduct = async (req, res) => {
  const { id } = req.params;
  console.log("=== UPDATE PRODUCT REQUEST START ===");

  try {
    const product = await ProductModel.findOne({ id: parseInt(id) });
    if (!product) {
      await cleanupUploadedFiles(req.files);
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    const updateData = {
      title: req.body.title || product.title,
      hint: req.body.hint || product.hint,
      category: req.body.category || product.category,
      description: req.body.description || product.description,
      originalPrice: req.body.originalPrice
        ? parseFloat(req.body.originalPrice)
        : product.originalPrice,
      currentPrice: req.body.currentPrice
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

    // Handle main images update
    if (req.files?.mainImages) {
      const mainImagesFiles = Array.isArray(req.files.mainImages)
        ? req.files.mainImages
        : [req.files.mainImages];

      if (mainImagesFiles.length !== 4) {
        await cleanupUploadedFiles(req.files);
        return res.status(400).json({
          success: false,
          error: "Exactly 4 main images required",
        });
      }

      // Delete old main images
      await deleteOldFiles(product.mainImages);

      updateData.mainImages = mainImagesFiles.map((file, index) => ({
        type: "image",
        url: file.filename,
        caption: `Main Image ${index + 1}`,
        isFeatured: index === 0,
        mimetype: file.mimetype,
        size: file.size,
        originalName: file.originalname,
      }));
    }

    // Handle media gallery update
    if (req.files?.mediaGallery) {
      const newMediaGallery = handleFileUpload(req.files, "mediaGallery");
      // For simplicity, replace entire gallery
      await deleteOldFiles(product.mediaGallery);
      updateData.mediaGallery = newMediaGallery;
    }

    // Handle benefits update
    if (req.body.benefits) {
      try {
        const benefitsData = safeArrayParse(req.body.benefits, []);
        if (benefitsData.length !== 4) {
          await cleanupUploadedFiles(req.files);
          return res.status(400).json({
            success: false,
            error: "Exactly 4 benefits required",
          });
        }

        const benefitImagesFiles = req.files?.benefitImages
          ? Array.isArray(req.files.benefitImages)
            ? req.files.benefitImages
            : [req.files.benefitImages]
          : [];

        const newBenefits = benefitsData.map((benefit, index) => {
          const imageFile = benefitImagesFiles[index];
          return {
            title: benefit.title || `Benefit ${index + 1}`,
            description: benefit.description || "",
            image: imageFile
              ? imageFile.filename
              : product.benefits[index]?.image || "",
            icon: benefit.icon || "",
            mimetype:
              imageFile?.mimetype || product.benefits[index]?.mimetype || "",
            size: imageFile?.size || product.benefits[index]?.size || 0,
          };
        });

        updateData.benefits = newBenefits;
      } catch (err) {
        console.error("Error parsing benefits:", err);
        await cleanupUploadedFiles(req.files);
        return res.status(400).json({
          success: false,
          error: "Invalid benefits format",
        });
      }
    }

    // Handle clinical images update
    if (req.files?.clinicalImages) {
      const newClinicalImages = handleFileUpload(req.files, "clinicalImages");
      await deleteOldFiles(product.clinicalImages);
      updateData.clinicalImages = newClinicalImages;
    }

    // Handle certificates update
    // Handle certificates update
    // Handle certificates update
    if (req.body.certificates) {
      try {
        const certificatesData = safeArrayParse(req.body.certificates, []);

        console.log(`🔄 Processing ${certificatesData.length} certificates`);

        // Get certificate images from files - FIXED APPROACH
        const certificateImagesFiles = [];

        // Handle certificateImages array
        if (req.files?.certificateImages) {
          if (Array.isArray(req.files.certificateImages)) {
            certificateImagesFiles.push(...req.files.certificateImages);
          } else {
            certificateImagesFiles.push(req.files.certificateImages);
          }
        }

        // Also handle individual certificate images with indexes
        Object.keys(req.files || {}).forEach((key) => {
          if (key.startsWith("certificateImage_")) {
            const fileIndex = parseInt(key.split("_")[1]);
            if (!isNaN(fileIndex)) {
              if (Array.isArray(req.files[key])) {
                certificateImagesFiles[fileIndex] = req.files[key][0];
              } else {
                certificateImagesFiles[fileIndex] = req.files[key];
              }
            }
          }
        });

        console.log(
          `📸 Found ${certificateImagesFiles.length} certificate image files`
        );

        const newCertificates = certificatesData.map((certificate, index) => {
          console.log(`📄 Certificate ${index}:`, {
            title: certificate.title,
            existingImage: certificate.image,
            hasNewImage: certificateImagesFiles[index] ? true : false,
          });

          let certificateImage = "";
          let mimetype = "";
          let size = 0;
          let originalName = "";

          // Priority: New uploaded image > Existing image from form > Existing product image
          if (certificateImagesFiles[index]) {
            // New image uploaded for this certificate
            const imageFile = certificateImagesFiles[index];
            certificateImage = imageFile.filename;
            mimetype = imageFile.mimetype;
            size = imageFile.size;
            originalName = imageFile.originalname;
            console.log(
              `✅ Using NEW image for certificate ${index}:`,
              certificateImage
            );
          } else if (
            certificate.image &&
            certificate.image !== "" &&
            !certificate.image.startsWith("blob:")
          ) {
            // Keep existing image from form data (not a blob URL)
            certificateImage = certificate.image;
            mimetype = certificate.mimetype || "";
            size = certificate.size || 0;
            originalName = certificate.originalName || "";
            console.log(
              `🔁 Keeping EXISTING image for certificate ${index}:`,
              certificateImage
            );
          } else if (
            product.certificates &&
            product.certificates[index] &&
            product.certificates[index].image
          ) {
            // Fallback to existing product data
            certificateImage = product.certificates[index].image;
            mimetype = product.certificates[index].mimetype || "";
            size = product.certificates[index].size || 0;
            originalName = product.certificates[index].originalName || "";
            console.log(
              `📦 Using PRODUCT image for certificate ${index}:`,
              certificateImage
            );
          }

          return {
            image: certificateImage,
            title: certificate.title || "",
            description: certificate.description || "",
            issuedBy: certificate.issuedBy || "",
            issueDate: certificate.issueDate || null,
            validityDate: certificate.validityDate || null,
            mimetype: mimetype,
            size: size,
            originalName: originalName,
          };
        });

        // Delete old certificate images that are being replaced
        if (certificateImagesFiles.length > 0 && product.certificates) {
          for (let i = 0; i < certificateImagesFiles.length; i++) {
            if (
              certificateImagesFiles[i] &&
              product.certificates[i] &&
              product.certificates[i].image
            ) {
              console.log(
                `🗑️ Deleting old certificate image for index ${i}:`,
                product.certificates[i].image
              );
              await deleteOldFiles([product.certificates[i]]);
            }
          }
        }

        updateData.certificates = newCertificates;
        console.log(
          `✅ Final certificates data:`,
          newCertificates.map((c, i) => ({
            index: i,
            title: c.title,
            image: c.image,
            hasImage: !!c.image,
          }))
        );
      } catch (err) {
        console.error("❌ Error parsing certificates:", err);
        await cleanupUploadedFiles(req.files);
        return res.status(400).json({
          success: false,
          error: "Invalid certificates format",
        });
      }
    }

    // Handle customer reviews update
    if (req.body.customerReviews) {
      try {
        const reviewsData = safeArrayParse(req.body.customerReviews, []);
        const reviewCustomerImagesFiles = req.files?.reviewCustomerImages
          ? Array.isArray(req.files.reviewCustomerImages)
            ? req.files.reviewCustomerImages
            : [req.files.reviewCustomerImages]
          : [];

        const newReviews = reviewsData.map((review, index) => {
          // Handle review images for each review
          const reviewImages = [];
          for (let i = 0; i < 5; i++) {
            const fieldName = `reviewImages_${i}`;
            if (req.files?.[fieldName] && index === i) {
              const images = Array.isArray(req.files[fieldName])
                ? req.files[fieldName]
                : [req.files[fieldName]];
              reviewImages.push(
                ...images.map((img) => ({
                  url: img.filename,
                  caption: "",
                  mimetype: img.mimetype,
                  size: img.size,
                  originalName: img.originalname,
                }))
              );
            }
          }

          return {
            customerName: review.customerName || "",
            rating: review.rating || 5,
            reviewText: review.reviewText || "",
            reviewDate: review.reviewDate || new Date(),
            verifiedPurchase: review.verifiedPurchase || false,
            customerImage:
              reviewCustomerImagesFiles[index]?.filename ||
              review.customerImage ||
              product.customerReviews[index]?.customerImage ||
              "",
            images:
              reviewImages.length > 0
                ? reviewImages
                : review.images || product.customerReviews[index]?.images || [],
            helpful: review.helpful || 0,
          };
        });

        updateData.customerReviews = newReviews;
      } catch (err) {
        console.error("Error parsing customer reviews:", err);
      }
    }

    // Handle consumption update
    if (req.body.consumption) {
      try {
        const consumptionData = safeArrayParse(req.body.consumption, []);
        const consumptionIconsFiles = req.files?.consumptionIcons
          ? Array.isArray(req.files.consumptionIcons)
            ? req.files.consumptionIcons
            : [req.files.consumptionIcons]
          : [];

        const newConsumption = consumptionData.map((item, index) => ({
          icon:
            consumptionIconsFiles[index]?.filename ||
            item.icon ||
            product.consumption[index]?.icon ||
            "",
          text: item.text || "",
          description: item.description || "",
          mimetype:
            consumptionIconsFiles[index]?.mimetype ||
            product.consumption[index]?.mimetype ||
            "",
          size:
            consumptionIconsFiles[index]?.size ||
            product.consumption[index]?.size ||
            0,
        }));

        updateData.consumption = newConsumption;
      } catch (err) {
        console.error("Error parsing consumption:", err);
      }
    }

    // Handle how to consume update
    if (req.body.howToConsume) {
      try {
        updateData.howToConsume = safeJSONParse(
          req.body.howToConsume,
          product.howToConsume
        );
      } catch (err) {
        console.error("Error parsing howToConsume:", err);
      }
    }

    // Handle product content update
    if (req.body.productContent) {
      try {
        const productContentData = safeJSONParse(
          req.body.productContent,
          product.productContent
        );

        // Helper function to update product content with files
        const updateProductContentWithFiles = (section, filesField) => {
          const files = req.files?.[filesField]
            ? Array.isArray(req.files[filesField])
              ? req.files[filesField]
              : [req.files[filesField]]
            : [];

          return (productContentData[section] || []).map((item, index) => ({
            ...item,
            image:
              files[index]?.filename ||
              item.image ||
              product.productContent[section]?.[index]?.image ||
              "",
            mimetype:
              files[index]?.mimetype ||
              product.productContent[section]?.[index]?.mimetype ||
              "",
            size:
              files[index]?.size ||
              product.productContent[section]?.[index]?.size ||
              0,
          }));
        };

        // Process comparison table images
        const comparisonBrandLogos = req.files?.comparisonBrandLogos
          ? Array.isArray(req.files.comparisonBrandLogos)
            ? req.files.comparisonBrandLogos
            : [req.files.comparisonBrandLogos]
          : [];

        const comparisonFeatureIcons = req.files?.comparisonFeatureIcons
          ? Array.isArray(req.files.comparisonFeatureIcons)
            ? req.files.comparisonFeatureIcons
            : [req.files.comparisonFeatureIcons]
          : [];

        updateData.productContent = {
          whatsInside: updateProductContentWithFiles(
            "whatsInside",
            "whatsInsideImages"
          ),
          qualityPromise: updateProductContentWithFiles(
            "qualityPromise",
            "qualityPromiseImages"
          ),
          tripleStrength: updateProductContentWithFiles(
            "tripleStrength",
            "tripleStrengthImages"
          ),
          madeFor: updateProductContentWithFiles("madeFor", "madeForImages"),
          comparisionTable: {
            title:
              productContentData.comparisionTable?.title ||
              product.productContent.comparisionTable?.title ||
              "Why Choose Our Product?",
            ourBrand: {
              ...productContentData.comparisionTable?.ourBrand,
              logo:
                comparisonBrandLogos[0]?.filename ||
                productContentData.comparisionTable?.ourBrand?.logo ||
                product.productContent.comparisionTable?.ourBrand?.logo ||
                "",
              mimetype:
                comparisonBrandLogos[0]?.mimetype ||
                product.productContent.comparisionTable?.ourBrand?.mimetype ||
                "",
              size:
                comparisonBrandLogos[0]?.size ||
                product.productContent.comparisionTable?.ourBrand?.size ||
                0,
            },
            otherBrand: {
              ...productContentData.comparisionTable?.otherBrand,
              logo:
                comparisonBrandLogos[1]?.filename ||
                productContentData.comparisionTable?.otherBrand?.logo ||
                product.productContent.comparisionTable?.otherBrand?.logo ||
                "",
              mimetype:
                comparisonBrandLogos[1]?.mimetype ||
                product.productContent.comparisionTable?.otherBrand?.mimetype ||
                "",
              size:
                comparisonBrandLogos[1]?.size ||
                product.productContent.comparisionTable?.otherBrand?.size ||
                0,
            },
            features: (productContentData.comparisionTable?.features || []).map(
              (feature, index) => ({
                ...feature,
                icon:
                  comparisonFeatureIcons[index]?.filename ||
                  feature.icon ||
                  product.productContent.comparisionTable?.features?.[index]
                    ?.icon ||
                  "",
                mimetype:
                  comparisonFeatureIcons[index]?.mimetype ||
                  product.productContent.comparisionTable?.features?.[index]
                    ?.mimetype ||
                  "",
                size:
                  comparisonFeatureIcons[index]?.size ||
                  product.productContent.comparisionTable?.features?.[index]
                    ?.size ||
                  0,
              })
            ),
          },
        };
      } catch (err) {
        console.error("Error parsing product content:", err);
        await cleanupUploadedFiles(req.files);
        return res.status(400).json({
          success: false,
          error: "Invalid product content format",
        });
      }
    }

    // Handle videos update
    if (req.files?.videos) {
      const videosFiles = Array.isArray(req.files.videos)
        ? req.files.videos
        : [req.files.videos];
      const newVideos = videosFiles.map((file) => ({
        url: file.filename,
        type: "internal",
        caption: "",
        thumbnail: "",
        duration: "",
        mimetype: file.mimetype,
        size: file.size,
        originalName: file.originalname,
      }));
      await deleteOldFiles(product.videos);
      updateData.videos = newVideos;
    }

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

    // Clean up uploaded files on error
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

// Remove a product by ID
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

// Get all products (admin view)
const getProducts = async (req, res) => {
  try {
    const products = await ProductModel.find().sort({ id: 1 });

    // Enhanced logging to verify data structure
    console.log(`Fetched ${products.length} products`);
    products.forEach((product) => {
      console.log(`Product ${product.id}:`, {
        title: product.title,
        certificates: product.certificates?.length || 0,
        customerReviews: product.customerReviews?.length || 0,
        productContent: {
          whatsInside: product.productContent?.whatsInside?.length || 0,
          qualityPromise: product.productContent?.qualityPromise?.length || 0,
          tripleStrength: product.productContent?.tripleStrength?.length || 0,
          madeFor: product.productContent?.madeFor?.length || 0,
          comparison: product.productContent?.comparisionTable ? "Yes" : "No",
        },
        videos: product.videos?.length || 0,
      });
    });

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

// Get visible products (for customers)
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

// Get product by ID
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

    // Enhanced logging for detailed product data
    console.log(`Product ${id} details:`, {
      title: product.title,
      certificates: product.certificates,
      customerReviews: product.customerReviews,
      productContent: product.productContent,
      consumption: product.consumption,
      howToConsume: product.howToConsume,
      videos: product.videos,
    });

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

// Hide a product by ID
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

// Unhide a product by ID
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

// Get products by category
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

// Get featured products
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

// Search products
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
