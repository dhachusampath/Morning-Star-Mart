const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  hint: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['omega', 'testosterone', 'skincare', 'multivitamin', 'weightloss', 'ayurvedic', 'immunity']
  },
  description: {
    type: String,
    required: true
  },
  originalPrice: {
    type: Number,
    required: true
  },
  currentPrice: {
    type: Number,
    required: true
  },
  taxRate: {
    type: Number,
    default: 0
  },
  inStock: {
    type: Boolean,
    default: true
  },
  isVisible: {
    type: Boolean,
    default: true
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  reviewCount: {
    type: Number,
    default: 0
  },

  // Media sections
  mainImages: [{
    type: {
      type: String,
      enum: ['image', 'video'],
      default: 'image'
    },
    url: String,
    caption: String,
    isFeatured: {
      type: Boolean,
      default: false
    },
    mimetype: String,
    size: Number,
    originalName: String
  }],
  
  mediaGallery: [{
    type: {
      type: String,
      enum: ['image', 'video'],
      default: 'image'
    },
    url: String,
    caption: String,
    thumbnail: String,
    mimetype: String,
    size: Number,
    originalName: String
  }],

  // Benefits section
  benefits: [{
    title: String,
    description: String,
    image: String,
    icon: String,
    mimetype: String,
    size: Number
  }],

  // Clinical images
  clinicalImages: [{
    url: String,
    caption: String,
    type: {
      type: String,
      enum: ['image', 'video'],
      default: 'image'
    },
    mimetype: String,
    size: Number,
    originalName: String
  }],

  // Certificates Section
  certificates: [{
    image: String,
    title: String,
    description: String,
    issuedBy: String,
    // REMOVED: issueDate and validityDate
    mimetype: String,
    size: Number,
    originalName: String
  }],

  // Customer Reviews Section
  customerReviews: [{
    customerName: String,
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    reviewText: String,
    reviewDate: {
      type: Date,
      default: Date.now
    },
    verifiedPurchase: {
      type: Boolean,
      default: false
    },
    customerImage: String,
    images: [{
      url: String,
      caption: String,
      mimetype: String,
      size: Number,
      originalName: String
    }],
    helpful: {
      type: Number,
      default: 0
    }
  }],

  // Consumption guidelines
  consumption: [{
    icon: String,
    text: String,
    description: String,
    mimetype: String,
    size: Number
  }],

  // Product content sections
  productContent: {
    whatsInside: [{
      image: String,
      title: String,
      description: String,
      mimetype: String,
      size: Number
    }],
    
    qualityPromise: [{
      image: String,
      title: String,
      description: String,
      mimetype: String,
      size: Number
    }],

    tripleStrength: [{
      image: String,
      heading: String,
      sub: String,
      desc: String,
      mimetype: String,
      size: Number
    }],

    madeFor: [{
      image: String,
      title: String,
      description: String,
      mimetype: String,
      size: Number
    }],

    // Comparison table
    comparisionTable: {
      title: {
        type: String,
        default: "Why Choose Our Product?"
      },
      ourBrand: {
        name: String,
        logo: String,
        description: String,
        mimetype: String,
        size: Number
      },
      otherBrand: {
        name: String,
        logo: String,
        description: String,
        mimetype: String,
        size: Number
      },
      features: [{
        name: String,
        icon: String,
        ourBrandValue: {
          text: String,
          status: {
            type: String,
            enum: ['check', 'cross', 'neutral'],
            default: 'check'
          }
        },
        otherBrandValue: {
          text: String,
          status: {
            type: String,
            enum: ['check', 'cross', 'neutral'],
            default: 'cross'
          }
        },
        mimetype: String,
        size: Number
      }]
    }
  },

  // Videos section
  videos: [{
    url: String,
    type: {
      type: String,
      enum: ['internal', 'external'],
      default: 'internal'
    },
    caption: String,
    thumbnail: String,
    duration: String,
    mimetype: String,
    size: Number,
    originalName: String
  }],

  // How to consume section
  howToConsume: {
    howToConsume: String,
    whenToConsume: String,
    specifications: [{
      name: String,
      value: String
    }]
  },

  // SEO and metadata
  metaTitle: String,
  metaDescription: String,
  slug: {
    type: String,
    unique: true,
    sparse: true
  },

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp before saving
productSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Generate slug from title if not provided
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
  
  next();
});

// Add index for better performance
productSchema.index({ id: 1 });
productSchema.index({ category: 1 });
productSchema.index({ isVisible: 1 });

// Create and export the model
const ProductModel = mongoose.model("Product", productSchema);

module.exports = ProductModel;