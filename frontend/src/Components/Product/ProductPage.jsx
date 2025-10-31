import React, { useState, useContext, useEffect, useRef } from "react";
import { useParams, useLocation } from "react-router-dom";
import {
  FiHeart,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiStar,
  FiPlus,
  FiMinus,
  FiChevronDown,
  FiChevronUp,
  FiPlay,
  FiUser,
  FiAward,
  FiCheck,
} from "react-icons/fi";
import "./ProductPage.css";
import { CartContext } from "../../Context/CartContext";

const ProductPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const { addToCart } = useContext(CartContext);
  const [product, setProduct] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [wishlistAdded, setWishlistAdded] = useState(false);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    quantity: 1,
  });
  const [reviewForm, setReviewForm] = useState({
    name: "",
    email: "",
    rating: 0,
    title: "",
    comment: "",
    images: [],
  });
  const [formStatus, setFormStatus] = useState(null);
  const [reviewStatus, setReviewStatus] = useState(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewStartIndex, setReviewStartIndex] = useState(0);
  const [activeFaqIndex, setActiveFaqIndex] = useState(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const [activeDropdown, setActiveDropdown] = useState(0);

  // Slider states for content sections
  const [whatsInsideStartIndex, setWhatsInsideStartIndex] = useState(0);
  const [qualityPromiseStartIndex, setQualityPromiseStartIndex] = useState(0);
  const [madeForStartIndex, setMadeForStartIndex] = useState(0);
  const [thumbnailStartIndex, setThumbnailStartIndex] = useState(0);
  const [certificatesStartIndex, setCertificatesStartIndex] = useState(0);

  // Fetch product data from backend
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `https://api.morningstarmart.com/api/products/${id}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch product");
        }

        const productData = await response.json();
        console.log("Fetched product data:", productData); // Debug log

        setProduct(productData);

        // Initialize reviews from backend data
        if (
          productData.customerReviews &&
          productData.customerReviews.length > 0
        ) {
          setReviews(productData.customerReviews);
          const total = productData.customerReviews.reduce(
            (sum, review) => sum + review.rating,
            0
          );
          setAverageRating(total / productData.customerReviews.length);
        } else {
          setAverageRating(productData.rating || 0);
        }
      } catch (err) {
        console.error("Error fetching product:", err);
        setError(err.message);

        // Fallback to local data if backend fails
        if (location.state?.product) {
          setProduct(location.state.product);
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    } else if (location.state?.product) {
      setProduct(location.state.product);
      setLoading(false);
    }
  }, [id, location.state]);

  // Combine images and videos into a single media array
  const getMediaItems = () => {
    if (!product) return [];

    const mediaItems = [];

    // Add main images
    if (product.mainImages && product.mainImages.length > 0) {
      product.mainImages.forEach((img) => {
        mediaItems.push({
          type: img.type || "image",
          src: img.url,
          caption: img.caption,
          isFeatured: img.isFeatured,
        });
      });
    }

    // Add media gallery items
    if (product.mediaGallery && product.mediaGallery.length > 0) {
      product.mediaGallery.forEach((media) => {
        mediaItems.push({
          type: media.type || "image",
          src: media.url,
          caption: media.caption,
          thumbnail: media.thumbnail,
        });
      });
    }

    // Add videos
    if (product.videos && product.videos.length > 0) {
      product.videos.forEach((video) => {
        mediaItems.push({
          type: "video",
          src: video.url,
          caption: video.caption,
          thumbnail: video.thumbnail,
        });
      });
    }

    return mediaItems;
  };

  const mediaItems = getMediaItems();

  useEffect(() => {
    if (product) {
      setFormData((prev) => ({
        ...prev,
        message: `I'm interested in ${product.title} (Product ID: ${id})`,
        quantity: quantity,
      }));
    }
  }, [product, quantity, id]);

  // Get product specifications from backend data
  const getProductSpecifications = () => {
    if (!product) return null;

    return {
      howToConsume:
        product.howToConsume?.howToConsume ||
        "Follow the recommended dosage instructions.",
      whenToConsume:
        product.howToConsume?.whenToConsume ||
        "As directed by healthcare professional",
      specifications: product.howToConsume?.specifications || [],
    };
  };

  const specs = getProductSpecifications();

  // Toggle dropdown function
  const toggleDropdown = (index) => {
    setActiveDropdown(activeDropdown === index ? null : index);
  };

  const nextMedia = () => {
    if (!mediaItems.length) return;
    setIsVideoPlaying(false);
    setCurrentIndex((prev) => (prev === mediaItems.length - 1 ? 0 : prev + 1));
  };

  const prevMedia = () => {
    if (!mediaItems.length) return;
    setIsVideoPlaying(false);
    setCurrentIndex((prev) => (prev === 0 ? mediaItems.length - 1 : prev - 1));
  };

  const goToMedia = (index) => {
    setIsVideoPlaying(false);
    setCurrentIndex(index);
  };

  // Thumbnail slider functions
  const nextThumbnails = () => {
    if (thumbnailStartIndex + 4 < mediaItems.length) {
      setThumbnailStartIndex(thumbnailStartIndex + 1);
    }
  };

  const prevThumbnails = () => {
    if (thumbnailStartIndex > 0) {
      setThumbnailStartIndex(thumbnailStartIndex - 1);
    }
  };

  const getVisibleThumbnails = () => {
    return mediaItems.slice(thumbnailStartIndex, thumbnailStartIndex + 4);
  };

  // Video modal functions
  const openVideoModal = (index) => {
    setSelectedVideoIndex(index);
    setShowVideoModal(true);
  };

  const closeVideoModal = () => {
    setShowVideoModal(false);
    setIsVideoPlaying(false);
  };

  const nextVideo = () => {
    const videos = getProductVideos();
    setSelectedVideoIndex((prev) =>
      prev === videos.length - 1 ? 0 : prev + 1
    );
  };

  const prevVideo = () => {
    const videos = getProductVideos();
    setSelectedVideoIndex((prev) =>
      prev === 0 ? videos.length - 1 : prev - 1
    );
  };

  // Review modal functions
  const openReviewModal = (review) => {
    setSelectedReview(review);
    setShowReviewModal(true);
  };

  const closeReviewModal = () => {
    setShowReviewModal(false);
    setSelectedReview(null);
  };

  // Image upload functions
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map((file) => URL.createObjectURL(file));
    setReviewForm((prev) => ({
      ...prev,
      images: [...prev.images, ...newImages],
    }));
  };

  const removeImage = (index) => {
    setReviewForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  // Slider navigation functions
  const nextSlider = (setter, startIndex, items, itemsPerView = 3) => {
    if (startIndex + itemsPerView < items.length) {
      setter(startIndex + 1);
    }
  };

  const prevSlider = (setter, startIndex) => {
    if (startIndex > 0) {
      setter(startIndex - 1);
    }
  };

  const handleBuyNow = () => {
    if (!product) return;

    const phoneNumber = "+94761122168";
    const message = `Hi, I'm interested in buying ${product.title} Price: Rs.${product.currentPrice}. Please confirm availability and proceed with payment.`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

    window.open(whatsappUrl, "_blank");
  };

  const handleAddToCart = () => {
    if (!product) return;

    addToCart({
      id: product.id,
      name: product.title,
      price: product.currentPrice,
      image: product.mainImages?.[0]?.url || "",
      quantity: quantity,
    });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const toggleWishlist = () => setWishlistAdded((prev) => !prev);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleReviewInputChange = (e) => {
    const { name, value } = e.target;
    setReviewForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRatingChange = (rating) => {
    setReviewForm((prev) => ({
      ...prev,
      rating: rating,
    }));
  };

  const handleSubmitEnquiry = async (e) => {
    e.preventDefault();
    setFormStatus({ loading: true });

    try {
      const response = await fetch(
        "https://martbackend-awrx.onrender.com/api/send-email",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (data.success) {
        setFormStatus({ success: true, message: "Enquiry sent successfully!" });
        setTimeout(() => {
          setShowEnquiryForm(false);
          setFormStatus(null);
        }, 2000);
      } else {
        setFormStatus({
          success: false,
          message: data.message || "Failed to send enquiry",
        });
      }
    } catch (error) {
      setFormStatus({
        success: false,
        message: "Network error. Please try again.",
      });
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewStatus({ loading: true });

    try {
      const newReview = {
        customerName: reviewForm.name,
        rating: reviewForm.rating,
        reviewText: reviewForm.comment,
        reviewTitle: reviewForm.title,
        verifiedPurchase: false,
        images: reviewForm.images.map((img) => ({ url: img })),
      };

      // Update product with new review
      const response = await fetch(`https://api.morningstarmart.com/api/products/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...product,
          customerReviews: [...reviews, newReview],
        }),
      });

      if (response.ok) {
        const updatedProduct = await response.json();
        setProduct(updatedProduct);
        setReviews(updatedProduct.customerReviews);

        const total = updatedProduct.customerReviews.reduce(
          (sum, review) => sum + review.rating,
          0
        );
        setAverageRating(total / updatedProduct.customerReviews.length);

        setReviewStatus({
          success: true,
          message: "Review submitted successfully!",
        });

        setTimeout(() => {
          setShowReviewForm(false);
          setReviewStatus(null);
          setReviewForm({
            name: "",
            email: "",
            rating: 0,
            title: "",
            comment: "",
            images: [],
          });
        }, 2000);
      } else {
        throw new Error("Failed to update review");
      }
    } catch (error) {
      setReviewStatus({
        success: false,
        message: "Failed to submit review. Please try again.",
      });
    }
  };

  const nextReviews = () => {
    if (reviewStartIndex + 4 < reviews.length) {
      setReviewStartIndex(reviewStartIndex + 1);
    }
  };

  const prevReviews = () => {
    if (reviewStartIndex > 0) {
      setReviewStartIndex(reviewStartIndex - 1);
    }
  };

  const toggleFaq = (index) => {
    setActiveFaqIndex(activeFaqIndex === index ? null : index);
  };

  // Get videos for current product
  const getProductVideos = () => {
    if (!product || !product.videos) return [];
    return product.videos.map((video, index) => ({
      id: index + 1,
      videoUrl: video.url,
      thumbnail: video.thumbnail || product.mainImages?.[0]?.url || "",
      duration: video.duration || "0:30",
      title: video.caption || product.title,
    }));
  };

  const additionalReels = getProductVideos();

  // FAQ data
  const faqs = [
    {
      question: "How long does shipping take?",
      answer:
        "Standard shipping takes 3-5 business days. Express shipping is available for an additional fee and delivers within 1-2 business days.",
    },
    {
      question: "What is your return policy?",
      answer:
        "We offer a 30-day money-back guarantee. If you're not satisfied with your purchase, you can return it within 30 days for a full refund.",
    },
    {
      question: "Are your products tested for safety?",
      answer:
        "Yes, all our products undergo rigorous third-party testing for purity, potency, and safety. We provide certificates of analysis upon request.",
    },
    {
      question: "Can I take multiple supplements together?",
      answer:
        "Most of our supplements can be taken together, but we recommend consulting with your healthcare provider before starting any new supplement regimen.",
    },
    {
      question: "Do you offer international shipping?",
      answer:
        "Yes, we ship to most countries worldwide. Shipping costs and delivery times vary by location.",
    },
  ];

  // Certificates slider functions
  const nextCertificates = () => {
    if (certificatesStartIndex + 3 < (product?.certificates?.length || 0)) {
      setCertificatesStartIndex(certificatesStartIndex + 1);
    }
  };

  const prevCertificates = () => {
    if (certificatesStartIndex > 0) {
      setCertificatesStartIndex(certificatesStartIndex - 1);
    }
  };

  const getVisibleCertificates = () => {
    return (
      product?.certificates?.slice(
        certificatesStartIndex,
        certificatesStartIndex + 3
      ) || []
    );
  };

  const renderStars = (rating) => {
    return Array(5)
      .fill(0)
      .map((_, i) => (
        <FiStar
          key={i}
          className={i < rating ? "pp-star-filled" : "pp-star-empty"}
        />
      ));
  };

  const visibleReviews = reviews.slice(reviewStartIndex, reviewStartIndex + 4);

  if (loading) {
    return <div className="pp-loading">Loading product...</div>;
  }

  if (error) {
    return <div className="pp-error">Error loading product: {error}</div>;
  }

  if (!product) {
    return <div className="pp-error">Product not found</div>;
  }

  const discountPercent = Math.round(
    ((product.originalPrice - product.currentPrice) / product.originalPrice) *
      100
  );

  return (
    <div className="pp-product-page">
      <div className="pp-product-container">
        <div className="pp-image-gallery">
          <div className="pp-main-media-container">
            {mediaItems.length > 0 && (
              <>
                {/* ✅ Only show images — no videos */}
                {mediaItems[currentIndex].type === "image" && (
                  <img
                    src={`https://api.morningstarmart.com/uploads/${mediaItems[currentIndex].src}`}
                    alt={product.title}
                    className="pp-main-media"
                  />
                )}

                {/* ✅ Navigation buttons if more than 1 image */}
                {mediaItems.filter((item) => item.type === "image").length >
                  1 && (
                  <>
                    <button
                      className="pp-nav-button pp-prev-button"
                      onClick={() => {
                        const images = mediaItems.filter(
                          (m) => m.type === "image"
                        );
                        const currentImageIndex = images.findIndex(
                          (img) => img.src === mediaItems[currentIndex].src
                        );

                        if (currentImageIndex > 0) {
                          const newIndex = mediaItems.findIndex(
                            (m) => m.src === images[currentImageIndex - 1].src
                          );
                          setCurrentIndex(newIndex);
                        }
                      }}
                      disabled={
                        mediaItems
                          .filter((item) => item.type === "image")
                          .findIndex(
                            (img) => img.src === mediaItems[currentIndex].src
                          ) === 0
                      } // ✅ stop at first image
                    >
                      <FiChevronLeft size={24} />
                    </button>

                    <button
                      className="pp-nav-button pp-next-button"
                      onClick={() => {
                        const images = mediaItems.filter(
                          (m) => m.type === "image"
                        );
                        const currentImageIndex = images.findIndex(
                          (img) => img.src === mediaItems[currentIndex].src
                        );

                        if (currentImageIndex < images.length - 1) {
                          const newIndex = mediaItems.findIndex(
                            (m) => m.src === images[currentImageIndex + 1].src
                          );
                          setCurrentIndex(newIndex);
                        }
                      }}
                      disabled={
                        mediaItems
                          .filter((item) => item.type === "image")
                          .findIndex(
                            (img) => img.src === mediaItems[currentIndex].src
                          ) ===
                        mediaItems.filter((item) => item.type === "image")
                          .length -
                          1
                      } // ✅ stop at last image
                    >
                      <FiChevronRight size={24} />
                    </button>
                  </>
                )}
              </>
            )}
          </div>

          {/* ✅ Thumbnail section (only images, reflects main when clicked) */}
          {mediaItems.filter((item) => item.type === "image").length > 1 && (
            <div className="pp-thumbnail-slider-container">
              <button
                className="pp-thumbnail-nav pp-thumbnail-prev"
                onClick={prevThumbnails}
                disabled={thumbnailStartIndex === 0}
              >
                <FiChevronLeft size={20} />
              </button>

              <div className="pp-thumbnail-track">
                <div className="pp-thumbnail-content">
                  {getVisibleThumbnails()
                    .filter((item) => item.type === "image") // ✅ Only include images
                    .map((item, index) => {
                      const actualIndex = thumbnailStartIndex + index;
                      return (
                        <div
                          key={actualIndex}
                          className={`pp-thumbnail ${
                            currentIndex === actualIndex ? "active" : ""
                          }`}
                          onClick={() => goToMedia(actualIndex)} // ✅ Click reflects in main
                        >
                          <img
                            src={`https://api.morningstarmart.com/uploads/${item.src}`}
                            alt={`Thumbnail ${actualIndex + 1}`}
                          />
                        </div>
                      );
                    })}
                </div>
              </div>

              <button
                className="pp-thumbnail-nav pp-thumbnail-next"
                onClick={nextThumbnails}
                disabled={
                  thumbnailStartIndex + 4 >=
                  mediaItems.filter((item) => item.type === "image").length
                }
              >
                <FiChevronRight size={20} />
              </button>
            </div>
          )}
        </div>

        {/* ✅ Product Information Section (unchanged) */}
        <div className="pp-product-info">
          <h1 className="pp-product-title">{product.title}</h1>
          <p className="pp-product-hint">{product.hint}</p>

          <div className="pp-rating-section">
            <div className="pp-average-rating">
              {renderStars(Math.round(averageRating))}
              <span className="pp-rating-value">
                {averageRating.toFixed(1)}
              </span>
            </div>
            <span className="pp-review-count">({reviews.length} reviews)</span>
            <button
              className="pp-write-review-btn"
              onClick={() => setShowReviewForm(true)}
            >
              Write a Review
            </button>
          </div>

          <div className="pp-price-section">
            <span className="pp-current-price">
              Rs.{product.currentPrice.toLocaleString()}
            </span>
            <span className="pp-original-price">
              Rs.{product.originalPrice.toLocaleString()}
            </span>
            {discountPercent > 0 && (
              <span className="pp-discount-badge">{discountPercent}% OFF</span>
            )}
          </div>

          <p className="pp-tax-info">Tax Included</p>

          <p className="pp-product-description">{product.description}</p>

          {product.benefits && product.benefits.length > 0 && (
            <div className="pp-benefits-section">
              <h3 className="pp-section-title">Key Benefits</h3>
              <div className="pp-benefits-grid">
                {product.benefits.map((benefit, index) => (
                  <div key={index} className="pp-benefit-item">
                    {(benefit.image || benefit.icon) && (
                      <img
                        src={`https://api.morningstarmart.com/uploads/${
                          benefit.image || benefit.icon
                        }`}
                        alt={benefit.title}
                        className="pp-benefit-icon"
                      />
                    )}
                    <div className="pp-benefit-content">
                      <h4>{benefit.title}</h4>
                      {benefit.description && <p>{benefit.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pp-quantity-selector">
            <span className="pp-quantity-label">Quantity:</span>
            <div className="pp-quantity-controls">
              <button
                className="pp-quantity-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <span className="pp-quantity-value">{quantity}</span>
              <button
                className="pp-quantity-btn"
                onClick={() => setQuantity((q) => q + 1)}
              >
                +
              </button>
            </div>
            <div className="pp-action-buttons">
              <button className="pp-buy-now-btn" onClick={handleBuyNow}>
                Buy Now
              </button>
            </div>
          </div>

          {showSuccess && (
            <div className="pp-success-message">
              Item added to cart successfully!
            </div>
          )}
        </div>
      </div>

      {/* Clinical Images Section */}
      {product.clinicalImages && product.clinicalImages.length > 0 && (
        <div className="pp-description-section">
          <div className="pp-clinical-images">
            {product.clinicalImages.map((img, index) => (
              <img
                key={index}
                src={`https://api.morningstarmart.com/uploads/${img.url}`}
                alt={img.caption || `Clinical evidence ${index + 1}`}
                className="pp-clinical-image"
              />
            ))}
          </div>
        </div>
      )}

      {/* Product Gallery Section */}
      {product.galleryImages && product.galleryImages.length > 0 && (
        <section className="pp-clinical-section">
          <div className="pp-clinical-container">
            <div className="pp-clinical-header">
              <h1 className="pp-clinical-main-title">Product Gallery</h1>
              <p className="pp-clinical-description">
                {product.galleryDescription ||
                  "Explore our product in detail through high-quality images."}
              </p>
            </div>

            <div className="pp-product-images-row">
              {product.galleryImages.map((image, index) => (
                <div key={index} className="pp-product-image-item">
                  <div className="pp-content-image-container">
                    <img
                      src={`https://api.morningstarmart.com/uploads/${image.filename}`}
                      alt={image.alt || `Product image ${index + 1}`}
                      className="pp-product-image"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Ingredients Section */}
      {product.ingredients && product.ingredients.length > 0 && (
        <section className="pp-clinical-section">
          <div className="pp-clinical-container">
            <div className="pp-clinical-header">
              <h1 className="pp-clinical-main-title">Key Ingredients</h1>
              <p className="pp-clinical-description">
                {product.ingredientsDescription ||
                  "Powered by scientifically proven ingredients for visible results."}
              </p>
            </div>

            <div className="pp-clinical-grid">
              {product.ingredients.map((ingredient, index) => (
                <div key={index} className="pp-clinical-card">
                  {ingredient.image && (
                    <div className="pp-content-image-container">
                      <img
                        src={`https://api.morningstarmart.com/uploads/${ingredient.image}`}
                        alt={ingredient.name}
                        className="pp-product-image"
                      />
                    </div>
                  )}
                  <div className="pp-clinical-card-header">
                    <h3 className="pp-clinical-card-title">
                      {ingredient.name}
                    </h3>
                    {ingredient.source && (
                      <h4 className="pp-clinical-card-subtitle">
                        Source: {ingredient.source}
                      </h4>
                    )}
                  </div>
                  <div className="pp-clinical-card-content">
                    <p className="pp-feature-description">
                      {ingredient.description}
                    </p>
                    {ingredient.benefits && (
                      <div className="pp-ingredients-benefits">
                        <h5 className="pp-ingredients-title">Benefits:</h5>
                        <p>{ingredient.benefits}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      {/* Updated How to Consume Section */}
      {specs && (
        <div className="pp-consumption-section">
          <div className="pp-section-heading">How to Consume</div>

          <div className="pp-dropdown-item">
            <div
              className="pp-dropdown-header"
              onClick={() => toggleDropdown(0)}
            >
              <h3>How to Consume</h3>
              <span className="pp-dropdown-icon">
                {activeDropdown === 0 ? <FiChevronUp /> : <FiChevronDown />}
              </span>
            </div>
            <div
              className={`pp-dropdown-content ${
                activeDropdown === 0 ? "active" : ""
              }`}
            >
              <p className="pp-consume-text">{specs.howToConsume}</p>
            </div>
          </div>

          <div className="pp-dropdown-item">
            <div
              className="pp-dropdown-header"
              onClick={() => toggleDropdown(1)}
            >
              <h3>When to Consume</h3>
              <span className="pp-dropdown-icon">
                {activeDropdown === 1 ? <FiChevronUp /> : <FiChevronDown />}
              </span>
            </div>
            <div
              className={`pp-dropdown-content ${
                activeDropdown === 1 ? "active" : ""
              }`}
            >
              <p className="pp-consume-text">{specs.whenToConsume}</p>
            </div>
          </div>

          <div className="pp-dropdown-item">
            <div
              className="pp-dropdown-header"
              onClick={() => toggleDropdown(2)}
            >
              <h3>Product Specifications</h3>
              <span className="pp-dropdown-icon">
                {activeDropdown === 2 ? <FiChevronUp /> : <FiChevronDown />}
              </span>
            </div>
            <div
              className={`pp-dropdown-content ${
                activeDropdown === 2 ? "active" : ""
              }`}
            >
              <div className="pp-specs-table">
                <div className="pp-specs-grid">
                  {specs.specifications.map((spec, index) => (
                    <div key={index} className="pp-spec-item">
                      <span className="pp-spec-name">{spec.name}:</span>
                      <span className="pp-spec-value">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* What's Inside Matters Section */}
      {product.productContent?.whatsInside &&
        product.productContent.whatsInside.length > 0 && (
          <section className="pp-content-section-slider">
            <div className="pp-section-header">
              <h2 className="pp-section-title">What's Inside Matters</h2>
            </div>
            <div className="pp-slider-container">
              <button
                className="pp-slider-nav pp-slider-prev"
                onClick={() =>
                  prevSlider(setWhatsInsideStartIndex, whatsInsideStartIndex)
                }
                disabled={whatsInsideStartIndex === 0}
              >
                <FiChevronLeft size={24} />
              </button>

              <div className="pp-slider-wrapper">
                <div className="pp-slider-track">
                  <div className="pp-slider-content">
                    {(() => {
                      const itemsPerView = window.innerWidth < 768 ? 1 : 3;
                      const items = product.productContent.whatsInside;
                      const visibleItems = items.slice(
                        whatsInsideStartIndex,
                        whatsInsideStartIndex + itemsPerView
                      );

                      return visibleItems.map((item, index) => (
                        <div
                          key={whatsInsideStartIndex + index}
                          className="pp-content-card-slider circle-card"
                        >
                          <div className="pp-content-image-container">
                            <img
                              src={`https://api.morningstarmart.com/uploads/${item.image}`}
                              alt={item.title}
                              className="pp-content-image-slider"
                            />
                          </div>
                          <div className="pp-content-details">
                            <h3 className="pp-content-title">{item.title}</h3>
                            <p className="pp-content-description">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>

              <button
                className="pp-slider-nav pp-slider-next"
                onClick={() =>
                  nextSlider(
                    setWhatsInsideStartIndex,
                    whatsInsideStartIndex,
                    product.productContent.whatsInside
                  )
                }
                disabled={
                  whatsInsideStartIndex + 3 >=
                  product.productContent.whatsInside.length
                }
              >
                <FiChevronRight size={24} />
              </button>
            </div>
          </section>
        )}

      {/* Quality Promise Section */}
      {product.productContent?.qualityPromise &&
        product.productContent.qualityPromise.length > 0 && (
          <section className="pp-content-section-slider">
            <div className="pp-section-header">
              <h2 className="pp-section-title">Our Promise of Quality</h2>
            </div>
            <div className="pp-slider-container">
              <button
                className="pp-slider-nav pp-slider-prev"
                onClick={() =>
                  prevSlider(
                    setQualityPromiseStartIndex,
                    qualityPromiseStartIndex
                  )
                }
                disabled={qualityPromiseStartIndex === 0}
              >
                <FiChevronLeft size={24} />
              </button>

              <div className="pp-slider-wrapper">
                <div className="pp-slider-track">
                  <div className="pp-slider-content">
                    {(() => {
                      const itemsPerView = window.innerWidth < 768 ? 1 : 3;
                      const items = product.productContent.qualityPromise;
                      const visibleItems = items.slice(
                        qualityPromiseStartIndex,
                        qualityPromiseStartIndex + itemsPerView
                      );

                      return visibleItems.map((item, index) => (
                        <div
                          key={qualityPromiseStartIndex + index}
                          className="pp-content-card-slider quality-card"
                        >
                          <div className="pp-content-image-container">
                            <img
                              src={`https://api.morningstarmart.com/uploads/${item.image}`}
                              alt={item.title}
                              className="pp-content-image-slider"
                            />
                          </div>
                          <div className="pp-content-details">
                            <h3 className="pp-content-title">{item.title}</h3>
                            <p className="pp-content-description">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>

              <button
                className="pp-slider-nav pp-slider-next"
                onClick={() =>
                  nextSlider(
                    setQualityPromiseStartIndex,
                    qualityPromiseStartIndex,
                    product.productContent.qualityPromise
                  )
                }
                disabled={
                  qualityPromiseStartIndex + 3 >=
                  product.productContent.qualityPromise.length
                }
              >
                <FiChevronRight size={24} />
              </button>
            </div>
          </section>
        )}

      {/* Made For Section */}
      {product.productContent?.madeFor &&
        product.productContent.madeFor.length > 0 && (
          <section className="pp-content-section-slider">
            <div className="pp-section-header">
              <h2 className="pp-section-title">
                Who is this Product Made For?
              </h2>
            </div>
            <div className="pp-slider-container">
              <button
                className="pp-slider-nav pp-slider-prev"
                onClick={() =>
                  prevSlider(setMadeForStartIndex, madeForStartIndex)
                }
                disabled={madeForStartIndex === 0}
              >
                <FiChevronLeft size={24} />
              </button>

              <div className="pp-slider-wrapper">
                <div className="pp-slider-track">
                  <div className="pp-slider-content">
                    {(() => {
                      const itemsPerView = window.innerWidth < 768 ? 1 : 3;
                      const items = product.productContent.madeFor;
                      const visibleItems = items.slice(
                        madeForStartIndex,
                        madeForStartIndex + itemsPerView
                      );

                      return visibleItems.map((item, index) => (
                        <div
                          key={madeForStartIndex + index}
                          className="pp-content-card-slider madefor-card"
                        >
                          <div className="pp-content-image-container">
                            <img
                              src={`https://api.morningstarmart.com/uploads/${item.image}`}
                              alt={item.title}
                              className="pp-content-image-slider"
                            />
                          </div>
                          <div className="pp-content-details">
                            <h3 className="pp-content-title">{item.title}</h3>
                            <p className="pp-content-description">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>

              <button
                className="pp-slider-nav pp-slider-next"
                onClick={() =>
                  nextSlider(
                    setMadeForStartIndex,
                    madeForStartIndex,
                    product.productContent.madeFor
                  )
                }
                disabled={
                  madeForStartIndex + 3 >= product.productContent.madeFor.length
                }
              >
                <FiChevronRight size={24} />
              </button>
            </div>
          </section>
        )}

      {/* Comparison Table Section */}
      {product.productContent?.comparisionTable && (
        <section className="cmp-section">
          <h2 className="cmp-title">
            {product.productContent.comparisionTable.title ||
              "Why Choose Our Product?"}
          </h2>
          <div className="cmp-container">
            <table className="cmp-table">
              <thead>
                <tr>
                  <th>Features</th>
                  <th>
                    <div className="cmp-brand-header">
                      {product.productContent.comparisionTable.ourBrand
                        ?.logo && (
                        <img
                          src={`https://api.morningstarmart.com/uploads/${product.productContent.comparisionTable.ourBrand.logo}`}
                          alt={
                            product.productContent.comparisionTable.ourBrand
                              .name
                          }
                          className="cmp-brand-logo"
                        />
                      )}
                      <span className="cmp-brand-name">
                        {product.productContent.comparisionTable.ourBrand
                          ?.name || "Our Brand"}
                      </span>
                    </div>
                  </th>
                  <th>
                    <div className="cmp-brand-header">
                      {product.productContent.comparisionTable.otherBrand
                        ?.logo && (
                        <img
                          src={`https://api.morningstarmart.com/uploads/${product.productContent.comparisionTable.otherBrand.logo}`}
                          alt={
                            product.productContent.comparisionTable.otherBrand
                              .name
                          }
                          className="cmp-brand-logo"
                        />
                      )}
                      <span className="cmp-brand-name">
                        {product.productContent.comparisionTable.otherBrand
                          ?.name || "Other Brands"}
                      </span>
                    </div>
                  </th>
                </tr>
              </thead>

              <tbody>
                {product.productContent.comparisionTable.features?.map(
                  (feature, i) => (
                    <tr key={i}>
                      <td className="cmp-feature-name">
                        <div className="cmp-feature-with-icon">
                          {feature.icon && (
                            <img
                              src={`https://api.morningstarmart.com/uploads/${feature.icon}`}
                              alt={feature.name}
                              className="cmp-feature-icon"
                            />
                          )}
                          <span>{feature.name}</span>
                        </div>
                      </td>

                      <td className="cmp-primary-col">
                        <div className="cmp-feature-content">
                          <img
                            src={
                              feature.ourBrandValue?.status === "check"
                                ? "https://cdn-icons-png.flaticon.com/512/190/190411.png"
                                : feature.ourBrandValue?.status === "cross"
                                ? "https://cdn-icons-png.flaticon.com/512/1828/1828843.png"
                                : "https://cdn-icons-png.flaticon.com/512/2913/2913523.png"
                            }
                            alt={feature.ourBrandValue?.status}
                            className="cmp-status-icon"
                          />
                          <div className="cmp-value-text">
                            {feature.ourBrandValue?.text}
                          </div>
                        </div>
                      </td>

                      <td className="cmp-secondary-col">
                        <div className="cmp-feature-content">
                          <img
                            src={
                              feature.otherBrandValue?.status === "check"
                                ? "https://cdn-icons-png.flaticon.com/512/190/190411.png"
                                : feature.otherBrandValue?.status === "cross"
                                ? "https://cdn-icons-png.flaticon.com/512/1828/1828843.png"
                                : "https://cdn-icons-png.flaticon.com/512/2913/2913523.png"
                            }
                            alt={feature.otherBrandValue?.status}
                            className="cmp-status-icon"
                          />
                          <div className="cmp-value-text">
                            {feature.otherBrandValue?.text}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Videos Section */}
      <div className="pp-reels-section-new">
        <div className="pp-reels-header">
          <h2 className="pp-reels-title">Product Videos</h2>
        </div>
        <div className="pp-reels-grid-new">
          {additionalReels.map((reel, index) => (
            <div key={reel.id} className="pp-reel-card-new">
              <div
                className="pp-reel-thumbnail-new"
                onClick={() => openVideoModal(index)}
              >
                <video
                  className="pp-reel-preview-video"
                  muted
                  autoPlay
                  loop
                  playsInline
                  preload="auto"
                >
                  <source
                    src={`https://api.morningstarmart.com/uploads/${reel.videoUrl}`}
                    type="video/mp4"
                  />
                  Your browser does not support the video tag.
                </video>

                <div className="pp-reel-overlay-new">
                  <FiPlay className="pp-reel-play-icon-new" />
                </div>
                <div className="pp-reel-duration-new">{reel.duration}</div>
              </div>
              <div className="pp-reel-title-new">{reel.title}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Video Modal */}
      {showVideoModal && additionalReels.length > 0 && (
        <div className="pp-video-modal">
          <div className="pp-video-modal-content">
            <button className="pp-close-video-modal" onClick={closeVideoModal}>
              <FiX size={24} />
            </button>

            <div className="pp-modal-layout">
              <div className="pp-video-player-section">
                <div className="pp-video-player-container">
                  <video
                    key={selectedVideoIndex}
                    controls
                    autoPlay
                    className="pp-modal-video"
                  >
                    <source
                      src={`https://api.morningstarmart.com/uploads/${additionalReels[selectedVideoIndex].videoUrl}`}
                      type="video/mp4"
                    />
                    Your browser does not support the video tag.
                  </video>
                </div>

                <div className="pp-video-info">
                  <h3>{additionalReels[selectedVideoIndex].title}</h3>
                </div>

                {additionalReels.length > 1 && (
                  <div className="pp-video-nav-container">
                    <button
                      className="pp-video-nav pp-video-prev"
                      onClick={prevVideo}
                    >
                      <FiChevronLeft size={24} />
                    </button>
                    <button
                      className="pp-video-nav pp-video-next"
                      onClick={nextVideo}
                    >
                      <FiChevronRight size={24} />
                    </button>
                  </div>
                )}
              </div>

              <div className="pp-video-thumbnails-modal">
                <h3 className="pp-related-title">More Videos</h3>
                <div className="pp-video-thumbnails-grid">
                  {additionalReels.map((reel, index) => (
                    <div
                      key={reel.id}
                      className={`pp-video-thumbnail-item ${
                        selectedVideoIndex === index ? "active" : ""
                      }`}
                      onClick={() => setSelectedVideoIndex(index)}
                    >
                      <div className="pp-video-thumbnail-img">
                        <video
                          muted
                          autoPlay
                          loop
                          playsInline
                          className="pp-thumbnail-preview-video"
                        >
                          <source
                            src={`https://api.morningstarmart.com/uploads/${reel.videoUrl}`}
                            type="video/mp4"
                          />
                        </video>
                        <div className="pp-video-thumbnail-overlay">
                          <FiPlay size={12} />
                        </div>
                        <div className="pp-video-thumbnail-duration">
                          {reel.duration}
                        </div>
                      </div>
                      <h5>{reel.title}</h5>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Certificates Section */}
      {/* Certificates Section */}
{product.certificates && product.certificates.length > 0 && (
  <section className="pp-beauty-product-section">
    <div className="pp-beauty-container">
      <div className="pp-beauty-header-with-logo">
        <div className="pp-header-content">
          <h1 className="pp-beauty-main-title">
            Certifications & Awards
          </h1>
          <p className="pp-product-description-text">
            {product.certificatesDescription ||
              "Our products are backed by industry-recognized certifications and awards that validate their quality, safety, and effectiveness."}
          </p>
        </div>
      </div>

      {/* Certificates grid with image handling */}
      <div className="pp-certificates-grid">
        {product.certificates.map((certificate, index) => (
          <div key={index} className="pp-certificate-card">
            <div className="pp-certificate-image-container">
              {certificate.image ? (
                <img
                  src={`https://api.morningstarmart.com/uploads/${certificate.image}`}
                  alt={certificate.title || "Certificate"}
                  className="pp-certificate-image"
                  onError={(e) => {
                    // Fallback if image fails to load
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div className="pp-certificate-placeholder" style={{display: certificate.image ? 'none' : 'flex'}}>
                <span className="pp-placeholder-text">Certificate Image</span>
              </div>
            </div>
            <div className="pp-certificate-content">
              <h3 className="pp-certificate-title">{certificate.title || "Certificate"}</h3>
              {certificate.issuedBy && (
                <p className="pp-certificate-issuer">
                  Issued by: {certificate.issuedBy}
                </p>
              )}
              <p className="pp-certificate-description">
                {certificate.description || "Professional certification recognizing quality and standards."}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="pp-section-divider"></div>

      <div className="pp-product-description-section">
        <h3 className="pp-beauty-main-title">Quality Assured</h3>
        <p className="pp-product-description-text">
          {product.qualityAssuranceText ||
            "All our products undergo rigorous testing and meet the highest standards of quality and safety in the beauty industry."}
        </p>
      </div>
    </div>
  </section>
)}
      {/* Reviews Section */}
      <div className="pp-reviews-section">
        <h2 className="pp-section-heading">Customer Reviews</h2>

        {reviews.length === 0 ? (
          <p className="pp-no-reviews">
            No reviews yet. Be the first to review this product!
          </p>
        ) : (
          <div className="pp-reviews-slider-wrapper">
            <button
              className="pp-reviews-nav pp-reviews-prev"
              onClick={prevReviews}
              disabled={reviewStartIndex === 0}
              aria-label="Previous reviews"
            >
              <FiChevronLeft size={24} />
            </button>

            <div className="pp-reviews-slider-container">
              <div className="pp-reviews-slider">
                {visibleReviews.map((review, index) => (
                  <div
                    key={index}
                    className="pp-review-card"
                    onClick={() => openReviewModal(review)}
                  >
                    <div className="pp-review-header">
                      <div className="pp-reviewer-info">
                        <div className="pp-reviewer-avatar">
                          {review.customerImage ? (
                            <img
                              src={`https://api.morningstarmart.com/uploads/${review.customerImage}`}
                              alt={review.customerName}
                            />
                          ) : (
                            <FiUser size={16} />
                          )}
                        </div>
                        <div>
                          <h4 className="pp-reviewer-name">
                            {review.customerName}
                          </h4>
                          <span className="pp-review-date">
                            {new Date(review.reviewDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="pp-review-rating">
                        {renderStars(review.rating)}
                      </div>
                    </div>
                    <h5 className="pp-review-title">
                      {review.reviewTitle || "Great Product"}
                    </h5>
                    <p className="pp-review-comment">{review.reviewText}</p>

                    {review.images && review.images.length > 0 && (
                      <div className="pp-review-images-preview">
                        <div className="pp-review-images-grid">
                          {review.images.slice(0, 2).map((image, imgIndex) => (
                            <div
                              key={imgIndex}
                              className="pp-review-image-item"
                            >
                              <img
                                src={`https://api.morningstarmart.com/uploads/${image.url}`}
                                alt={`Review ${imgIndex + 1}`}
                              />
                            </div>
                          ))}
                          {review.images.length > 2 && (
                            <div className="pp-review-image-more">
                              +{review.images.length - 2}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button
              className="pp-reviews-nav pp-reviews-next"
              onClick={nextReviews}
              disabled={
                reviewStartIndex + visibleReviews.length >= reviews.length
              }
              aria-label="Next reviews"
            >
              <FiChevronRight size={24} />
            </button>
          </div>
        )}

        <div className="pp-reviews-actions">
          <button
            className="pp-show-review-form-btn"
            onClick={() => setShowReviewForm(true)}
          >
            Write a Review
          </button>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="pp-faq-section">
        <h2 className="pp-section-heading">Have a Question? Look here</h2>
        <div className="pp-faq-container">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`pp-faq-item ${
                activeFaqIndex === index ? "active" : ""
              }`}
            >
              <div className="pp-faq-question" onClick={() => toggleFaq(index)}>
                <h3>{faq.question}</h3>
                <span className="pp-faq-toggle">
                  {activeFaqIndex === index ? <FiMinus /> : <FiPlus />}
                </span>
              </div>
              <div className="pp-faq-answer">
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Enquiry Form Modal */}
      {showEnquiryForm && (
        <div className="pp-video-modal">
          <div className="pp-review-form-container">
            <button
              className="pp-close-review"
              onClick={() => {
                setShowEnquiryForm(false);
                setFormStatus(null);
              }}
            >
              <FiX size={24} />
            </button>
            <h2>Product Enquiry</h2>
            <p>Fill out the form below and we'll get back to you soon</p>

            <form onSubmit={handleSubmitEnquiry}>
              <div className="pp-form-group">
                <label htmlFor="name">Name*</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="pp-form-group">
                <label htmlFor="email">Email*</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="pp-form-group">
                <label htmlFor="phone">Phone Number*</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="pp-form-group">
                <label htmlFor="quantity">Quantity</label>
                <input
                  type="number"
                  id="quantity"
                  name="quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  min="1"
                />
              </div>

              <div className="pp-form-group">
                <label htmlFor="message">Message*</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows="4"
                />
              </div>

              <button
                type="submit"
                className="pp-submit-review"
                disabled={formStatus?.loading}
              >
                {formStatus?.loading ? "Sending..." : "Submit Enquiry"}
              </button>

              {formStatus && (
                <div
                  className={`pp-form-status ${
                    formStatus.success ? "success" : "error"
                  }`}
                >
                  {formStatus.message}
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Review Form Modal */}
      {showReviewForm && (
        <div className="pp-video-modal">
          <div className="pp-review-form-container">
            <button
              className="pp-close-review"
              onClick={() => {
                setShowReviewForm(false);
                setReviewStatus(null);
              }}
            >
              <FiX size={24} />
            </button>
            <h2>Write a Review</h2>
            <p>Share your experience with this product</p>

            <form onSubmit={handleSubmitReview}>
              <div className="pp-form-group">
                <label htmlFor="review-name">Name*</label>
                <input
                  type="text"
                  id="review-name"
                  name="name"
                  value={reviewForm.name}
                  onChange={handleReviewInputChange}
                  required
                />
              </div>

              <div className="pp-form-group">
                <label htmlFor="review-email">Email*</label>
                <input
                  type="email"
                  id="review-email"
                  name="email"
                  value={reviewForm.email}
                  onChange={handleReviewInputChange}
                  required
                />
              </div>

              <div className="pp-form-group">
                <label>Rating*</label>
                <div className="pp-rating-input">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`pp-rating-star ${
                        star <= reviewForm.rating ? "selected" : ""
                      }`}
                      onClick={() => handleRatingChange(star)}
                    >
                      <FiStar size={24} />
                    </span>
                  ))}
                </div>
              </div>

              <div className="pp-form-group">
                <label htmlFor="review-title">Review Title*</label>
                <input
                  type="text"
                  id="review-title"
                  name="title"
                  value={reviewForm.title}
                  onChange={handleReviewInputChange}
                  required
                />
              </div>

              <div className="pp-form-group">
                <label htmlFor="review-comment">Your Review*</label>
                <textarea
                  id="review-comment"
                  name="comment"
                  value={reviewForm.comment}
                  onChange={handleReviewInputChange}
                  required
                  rows="4"
                  placeholder="Share your experience with this product"
                />
              </div>

              <div className="pp-form-group">
                <label>Add Photos (Optional)</label>
                <div className="pp-image-upload-section">
                  <input
                    type="file"
                    ref={fileInputRef}
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: "none" }}
                  />
                  <button
                    type="button"
                    className="pp-upload-image-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Choose Images
                  </button>

                  {reviewForm.images.length > 0 && (
                    <div className="pp-uploaded-images">
                      {reviewForm.images.map((image, index) => (
                        <div key={index} className="pp-uploaded-image">
                          <img src={image} alt={`Upload ${index + 1}`} />
                          <button
                            type="button"
                            className="pp-remove-image"
                            onClick={() => removeImage(index)}
                          >
                            <FiX size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="pp-submit-review"
                disabled={reviewStatus?.loading}
              >
                {reviewStatus?.loading ? "Submitting..." : "Submit Review"}
              </button>

              {reviewStatus && (
                <div
                  className={`pp-form-status ${
                    reviewStatus.success ? "success" : "error"
                  }`}
                >
                  {reviewStatus.message}
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Review Detail Modal */}
      {showReviewModal && selectedReview && (
        <div className="pp-video-modal">
          <div className="pp-review-detail-content">
            <button
              className="pp-close-review-detail"
              onClick={closeReviewModal}
              aria-label="Close review details"
            >
              <FiX size={24} />
            </button>

            <div className="pp-review-detail-header">
              <div className="pp-reviewer-info-detail">
                <div className="pp-reviewer-avatar-detail">
                  {selectedReview.customerImage ? (
                    <img
                      src={`https://api.morningstarmart.com/uploads/${selectedReview.customerImage}`}
                      alt={selectedReview.customerName}
                    />
                  ) : (
                    <FiUser size={20} />
                  )}
                </div>
                <div>
                  <h3 className="pp-reviewer-name-detail">
                    {selectedReview.customerName}
                  </h3>
                  <span className="pp-review-date-detail">
                    {new Date(selectedReview.reviewDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="pp-review-rating-detail">
                {renderStars(selectedReview.rating)}
              </div>
            </div>

            <h2 className="pp-review-title-detail">
              {selectedReview.reviewTitle || "Customer Review"}
            </h2>
            <p className="pp-review-comment-detail">
              {selectedReview.reviewText}
            </p>

            {selectedReview.images && selectedReview.images.length > 0 && (
              <div className="pp-review-images-detail">
                <h4>Customer Photos</h4>
                <div className="pp-review-images-grid-detail">
                  {selectedReview.images.map((image, index) => (
                    <div key={index} className="pp-review-image-detail">
                      <img
                        src={`https://api.morningstarmart.com/uploads/${image.url}`}
                        alt={`Review photo ${index + 1}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductPage;
