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
  FiShoppingBag,
} from "react-icons/fi";
import "./ProductPage.css";
import upiIcon from "../../assets/Footerlogos/1.png";
import paytm from "../../assets/Footerlogos/2.png";
import phonepe from "../../assets/Footerlogos/3.png";
import mastercard from "../../assets/Footerlogos/4.png";
import visa from "../../assets/Footerlogos/5.png";
import koka from "../../assets/Footerlogos/6.png";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useCart } from "../../Context/CartContext";
import { useUser } from "../../Context/UserContext";

const ProductPage = () => {
  const { API_BASE_URL } = useUser();
  const { id } = useParams();
  const location = useLocation();

  const [product, setProduct] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [showSuccess, setShowSuccess] = useState(false);
  const [wishlistAdded, setWishlistAdded] = useState(false);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);

  const [stockWarning, setStockWarning] = useState("");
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
  const [hasUserReviewed, setHasUserReviewed] = useState(false);
  const { user } = useUser(); // ⬅️ To detect logged-in user

  const { items, addToCart, updateQuantityBackend } = useCart();
  const { getCartItemsCount, toggleCart } = useCart();

  // ✅ NOW items exists — safe to compute quantity
  const cartItem = product
    ? items.find((item) => item.id === product._id)
    : null;
  const quantity = cartItem ? cartItem.quantity : 1;

  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const [activeDropdown, setActiveDropdown] = useState(0);

  // Slider states for content sections
  const [whatsInsideStartIndex, setWhatsInsideStartIndex] = useState(0);
  const [qualityPromiseStartIndex, setQualityPromiseStartIndex] = useState(0);
  const [madeForStartIndex, setMadeForStartIndex] = useState(0);
  const [thumbnailStartIndex, setThumbnailStartIndex] = useState(0);
  const [certificatesStartIndex, setCertificatesStartIndex] = useState(0);

  // Responsive items per view (1 for mobile, 4 for desktop)
  const [itemsPerView, setItemsPerView] = useState(
    window.innerWidth < 768 ? 1 : 4
  );

  const [seoData, setSeoData] = useState(null);

  // ⭐ FETCH SEO DETAILS
  // After product is fetched
  // ⭐ FETCH SEO DETAILS (runs when product loads)
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);

        const response = await fetch(`${API_BASE_URL}/api/products/${id}`);
        const productData = await response.json();

        setProduct(productData);

        /* ⭐ FETCH SEO IMMEDIATELY WHEN PRODUCT IS SET */
        try {
          const seoRes = await fetch(
            `${API_BASE_URL}/api/product-seo/${productData._id}`
          );
          if (seoRes.ok) {
            const seoJson = await seoRes.json();
            setSeoData(seoJson);
          }
        } catch (seoErr) {
          console.log("SEO fetch failed:", seoErr);
        }

        // Reviews setup
        if (productData.customerReviews?.length > 0) {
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

        if (location.state?.product) {
          setProduct(location.state.product);
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProduct();
  }, [id]);
  // <--- IMPORTANT FIX
  // ⭐ APPLY SEO TO <head> WHEN seoData CHANGES
  useEffect(() => {
    console.log("📌 Checking seoData for applying meta:", seoData);

    if (!seoData) {
      console.log("⛔ No SEO data yet.");
      return;
    }

    // ---- TITLE ----
    if (seoData.metaTitle) {
      document.title = seoData.metaTitle;
      console.log("🏷️ Title applied:", seoData.metaTitle);
    }

    // ---- DESCRIPTION ----
    let desc = document.querySelector("meta[name='description']");
    if (!desc) {
      desc = document.createElement("meta");
      desc.name = "description";
      document.head.appendChild(desc);
    }
    desc.setAttribute("content", seoData.metaDescription || "");
    console.log("📝 Description applied:", seoData.metaDescription);

    // ---- CANONICAL ----
    let canonical = document.querySelector("link[rel='canonical']");
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    const canonicalURL = `${window.location.origin}/product/${id}`;
    canonical.setAttribute("href", canonicalURL);
    console.log("🔗 Canonical link applied:", canonicalURL);
  }, [seoData]);

  useEffect(() => {
    const handleResize = () => {
      setItemsPerView(window.innerWidth < 768 ? 1 : 4);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch product data from backend
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/api/products/${id}`);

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

    const mediaGallery = [];

    // Add images (support both full objects + raw strings)
    if (product.mediaGallery && product.mediaGallery.length > 0) {
      product.mediaGallery.forEach((img) => {
        const src = typeof img === "string" ? img : img.url;
        mediaGallery.push({
          type: "image",
          src,
        });
      });
    }

    // Add videos correctly (no duplicates)
    if (product.videos && product.videos.length > 0) {
      product.videos.forEach((video) => {
        const src = typeof video === "string" ? video : video.url;
        mediaGallery.push({
          type: "video",
          src,
        });
      });
    }

    return mediaGallery;
  };

  const handleBuyNowRedirect = () => {
    if (!product) return;

    const imageUrl = product.mediaGallery?.[0]?.startsWith("http")
      ? product.mediaGallery[0]
      : `${API_BASE_URL}${product.mediaGallery?.[0]}`;

    // If product not already in cart → add it first
    if (!items.some((item) => item.id === product._id)) {
      addToCart({
        id: product._id,
        name: product.title,
        price: product.currentPrice,
        image: imageUrl,
        quantity: 1,
      });
    }

    // Redirect to checkout
    window.location.href = "/checkout";
  };

  const mediaGallery = getMediaItems();

  // Calculate maximum thumbnail start index
  const maxThumbnailStartIndex = Math.max(0, mediaGallery.length - 5);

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
    if (!mediaGallery.length) return;
    setIsVideoPlaying(false);
    setCurrentIndex((prev) =>
      prev === mediaGallery.length - 1 ? 0 : prev + 1
    );
  };

  const prevMedia = () => {
    if (!mediaGallery.length) return;
    setIsVideoPlaying(false);
    setCurrentIndex((prev) =>
      prev === 0 ? mediaGallery.length - 1 : prev - 1
    );
  };
  // ⭐ DRAG & DROP UPLOAD HANDLER
  const handleDropUpload = (e) => {
    e.preventDefault();

    const droppedFiles = Array.from(e.dataTransfer.files);

    const validImages = droppedFiles.filter((file) =>
      file.type.startsWith("image/")
    );

    if (validImages.length === 0) return;

    // Convert to Base64 (same as handleImageUpload)
    validImages.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setReviewForm((prev) => ({
          ...prev,
          images: [...prev.images, event.target.result],
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const goToMedia = (index) => {
    setIsVideoPlaying(false);
    setCurrentIndex(index);
  };

  // FIXED: Thumbnail slider functions with proper boundary checks
  const nextThumbnails = () => {
    if (thumbnailStartIndex < maxThumbnailStartIndex) {
      setThumbnailStartIndex((prev) => prev + 1);
    }
  };

  const prevThumbnails = () => {
    if (thumbnailStartIndex > 0) {
      setThumbnailStartIndex((prev) => prev - 1);
    }
  };

  const getVisibleThumbnails = () => {
    // Show all thumbnails if there are 5 or less
    if (mediaGallery.length <= 5) {
      return mediaGallery;
    }
    // Show sliding window of 5 thumbnails if more than 5
    return mediaGallery.slice(thumbnailStartIndex, thumbnailStartIndex + 5);
  };

  // Check if thumbnail navigation should be visible
  const shouldShowThumbnailNav = mediaGallery.length > 5;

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

    const newImages = files.map((file) => ({
      preview: URL.createObjectURL(file),
      file: file,
    }));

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
  const nextSlider = (setter, startIndex, items, itemsPerView = 4) => {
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

  // inside ProductPage component (replace your current handleAddToCart)
  const handleAddToCart = () => {
    if (!product) return;

    if (product.stock < 1) {
      toast.error("Out of stock");
      return;
    }

    // 🚫 Already reached stock limit
    if (cartItem && cartItem.quantity >= product.stock) {
      toast.error(`Only ${product.stock} available in stock`);
      return;
    }

    const imageUrl = product.mediaGallery?.[0]?.startsWith("http")
      ? product.mediaGallery[0]
      : `${API_BASE_URL}${product.mediaGallery?.[0]}`;

    addToCart({
      id: product._id,
      name: product.title,
      price: product.currentPrice,
      image: imageUrl,
      quantity: 1,
      stock: product.stock, // ⭐ Important
    });

    toggleCart();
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
    console.log("Selected rating:", rating); // debug
    setReviewForm((prev) => ({
      ...prev,
      rating: rating,
    }));
  };

  // ⭐ Fetch Reviews From Backend (Admin Panel Reviews)
  // ⭐ Fetch Reviews From Backend
  useEffect(() => {
    if (!product) return;

    const fetchReviews = async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/reviews?productId=${product._id}`
        );
        const data = await res.json();

        if (data.success && data.reviews) {
          setReviews(data.reviews);

          // ⭐ average rating
          if (data.reviews.length > 0) {
            const avg =
              data.reviews.reduce((sum, r) => sum + r.rating, 0) /
              data.reviews.length;
            setAverageRating(avg);
          }

          // ⭐ CHECK if logged-in user has already reviewed
          if (user) {
            const found = data.reviews.some(
              (r) => r.userId === user._id && r.isAdmin === false
            );
            setHasUserReviewed(found);
          }
        }
      } catch (err) {
        console.log("Error loading reviews:", err);
      }
    };

    fetchReviews();
  }, [product, user]);

  const handleSubmitEnquiry = async (e) => {
    e.preventDefault();
    setFormStatus({ loading: true });

    try {
      const response = await fetch(`${API_BASE_URL}/api/send-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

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

    const token = localStorage.getItem("token");

    if (!token) {
      setReviewStatus({
        success: false,
        message: "You must login to submit a review.",
      });
      return;
    }

    const form = new FormData();
    form.append("customerName", reviewForm.name);
    form.append("rating", reviewForm.rating);
    form.append("reviewText", reviewForm.comment);

    reviewForm.images.forEach((img) => {
      form.append("reviewImages", img.file);
    });

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/user-reviews/${product._id}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: form,
        }
      );

      const data = await res.json();

      if (!data.success) {
        setReviewStatus({ success: false, message: data.message });
        return;
      }

      // ⭐ UPDATE UI WITH NEW REVIEW
      setReviews((prev) => [...prev, data.review]);
      setHasUserReviewed(true); // ⭐ block button now

      setReviewStatus({ success: true, message: "Review added!" });
      setShowReviewForm(false);
    } catch (error) {
      setReviewStatus({
        success: false,
        message: "Unable to submit review. Try again.",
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

  const additionalReels = (product?.videos || []).map((videoFile, index) => ({
    videoUrl: videoFile, // "/video1.mp4"
    title: product?.title || "Product Video",
    thumbnail: product?.bannerImages?.[0] || "", // fallback image
    id: index,
  }));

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

  const changeQuantity = async (newQty) => {
    if (newQty < 1) newQty = 1; // prevent 0 quantity

    updateQuantityBackend(product._id, newQty); // update frontend cart

    const token = localStorage.getItem("token");

    await fetch(`{API_BASE_URL}/api/cart/quantity`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        productId: product._id,
        quantity: newQty,
      }),
    });
  };

  return (
    <div className="pp-product-page">
      <div className="pp-product-container">
        <div className="pp-image-gallery">
          {/* MAIN IMAGE */}
          <div className="pp-main-media-container">
            {mediaGallery.length > 0 && (
              <img
                src={`${API_BASE_URL}${mediaGallery[currentIndex].src}`}
                alt={product.title}
                className="pp-main-media"
              />
            )}
          </div>

          {/* FIXED: Thumbnail Slider with proper navigation logic */}
          {mediaGallery.length > 1 && (
            <div className="pp-thumbnail-slider-container">
              {/* PREV BUTTON */}
              {mediaGallery.filter((i) => !i.src.toLowerCase().endsWith(".mp4"))
                .length > 5 && (
                <button
                  className="pp-thumbnail-nav pp-thumbnail-prev"
                  onClick={() =>
                    setThumbnailStartIndex((prev) => Math.max(prev - 1, 0))
                  }
                  disabled={thumbnailStartIndex === 0}
                >
                  <FiChevronLeft size={20} />
                </button>
              )}

              {/* THUMBNAILS LIST */}
              <div className="pp-thumbnail-track">
                <div className="pp-thumbnail-content">
                  {mediaGallery
                    // 🔥 FIX 1: remove videos
                    .filter((item) => !item.src.toLowerCase().endsWith(".mp4"))
                    // 🔥 FIX 2: correct slicing
                    .slice(thumbnailStartIndex, thumbnailStartIndex + 5)
                    .map((item, index) => {
                      const actualIndex = thumbnailStartIndex + index;

                      return (
                        <div
                          key={actualIndex}
                          className={`pp-thumbnail ${
                            currentIndex === actualIndex ? "active" : ""
                          }`}
                          // 🔥 FIX 3: only switch to actual image index
                          onClick={() => goToMedia(actualIndex)}
                        >
                          <img
                            src={`${API_BASE_URL}${item.src}`}
                            alt={`Thumbnail ${actualIndex + 1}`}
                          />
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* NEXT BUTTON */}
              {mediaGallery.filter((i) => !i.src.toLowerCase().endsWith(".mp4"))
                .length > 5 && (
                <button
                  className="pp-thumbnail-nav pp-thumbnail-next"
                  onClick={() =>
                    setThumbnailStartIndex((prev) =>
                      Math.min(
                        prev + 1,
                        mediaGallery.filter(
                          (i) => !i.src.toLowerCase().endsWith(".mp4")
                        ).length - 5
                      )
                    )
                  }
                  disabled={
                    thumbnailStartIndex >=
                    mediaGallery.filter(
                      (i) => !i.src.toLowerCase().endsWith(".mp4")
                    ).length -
                      5
                  }
                >
                  <FiChevronRight size={20} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* ✅ Product Information Section (unchanged) */}
        <div className="pp-product-info">
          <h1 className="pp-product-title">{product.title}</h1>
          <div className="pp-rating-section">
            <div className="pp-average-rating">
              {renderStars(Math.round(averageRating))}
              <span className="pp-rating-value">
                {averageRating.toFixed(1)}
              </span>
            </div>
            <span className="pp-review-count">({reviews.length} reviews)</span>]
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
          <p className="pp-stock-info">Available Stock: {product.stock}</p>

          {/* STOCK MESSAGE */}
          {product.stock <= 0 ? (
            <p className="pp-stock-warning-text out">
              Out of Stock - Check again later
            </p>
          ) : product.stock <= 5 ? (
            <p className="pp-stock-warning-text low">
              Hurry! Only {product.stock} items left
            </p>
          ) : (
            <p className="pp-stock-warning-text in">In Stock</p>
          )}

          {/* ADD TO CART / QUANTITY CONTROL */}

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
                        src={`${API_BASE_URL}${benefit.image || benefit.icon}`}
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

          <div className="blb-prepaid-offer-box">
            <div className="blb-prepaid-offer-text">
              <h4>Free Delivery</h4>

              <div className="blb-prepaid-pay-icons">
                <img src={upiIcon} alt="UPI" />
                <img src={paytm} alt="UPI" />
                <img src={mastercard} alt="UPI" />
                <img src={phonepe} alt="UPI" />
                <img src={visa} alt="VISA" />
                <img src={koka} alt="KOKA" />
              </div>
            </div>
          </div>

          {/* UPDATED ADD TO CART / QUANTITY CONTROL USING SAME CLASSES */}
          {/* ADD TO CART / QUANTITY CONTROL */}
          <div className="pp-action-section">
            {/* If item exists in cart → show qty controls */}
            {items.some((item) => item.id === product._id) ? (
              <div className="pp-action-qty-box">
                {/* MINUS BUTTON */}
                <button
                  className="pp-action-qty-btn"
                  onClick={() => {
                    const newQty = quantity - 1 < 1 ? 1 : quantity - 1;
                    updateQuantityBackend(product._id, newQty);
                  }}
                >
                  <FiMinus size={16} />
                </button>

                {/* SHOW CURRENT QTY */}
                <span className="pp-action-qty-value">{quantity}</span>

                {/* PLUS BUTTON WITH STOCK LIMIT */}
                <button
                  className="pp-action-qty-btn"
                  disabled={quantity >= product.stock}
                  onClick={() => {
                    const remaining = product.stock - quantity;

                    if (remaining <= 0) {
                      setStockWarning(
                        `Only ${product.stock} items available in stock`
                      );
                      toast.error(
                        `Only ${product.stock} items available in stock`
                      );
                      return;
                    }

                    const newQty = quantity + 1;

                    updateQuantityBackend(product._id, newQty);
                    setStockWarning(""); // clear warning when valid
                  }}
                >
                  <FiPlus size={16} />
                </button>
              </div>
            ) : (
              /* FIRST ADD TO CART BUTTON */
              <button
                className="pp-action-addcart-btn"
                onClick={() => {
                  // 🚫 If stock is 0 → block
                  if (product.stock <= 0) {
                    toast.error("Out of stock");
                    return;
                  }

                  const imageUrl = product.mediaGallery?.[0]?.startsWith("http")
                    ? product.mediaGallery[0]
                    : `${API_BASE_URL}${product.mediaGallery?.[0]}`;

                  addToCart({
                    id: product._id,
                    name: product.title,
                    price: product.currentPrice,
                    image: imageUrl,
                    quantity: 1,
                    stock: product.stock,
                  });

                  {
                    product.stock <= 0 ? (
                      <p className="pp-stock-warning out">Out of stock</p>
                    ) : (
                      <p className="pp-stock-warning">
                        In stock: {product.stock}
                      </p>
                    );
                  }

                  toggleCart();
                }}
              >
                <FiShoppingBag size={18} /> Add to Cart
              </button>
            )}

            {/* ENQUIRY BUTTON */}
            <button
              className="pp-action-whatsapp-btn"
              onClick={() => {
                const phone = "+94761122168";
                const message = `Hi, I want to enquire about ${product.title}).`;
                const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(
                  message
                )}`;
                window.open(whatsappUrl, "_blank");
              }}
            >
              <img
                src="https://img.icons8.com/color/48/whatsapp.png"
                alt="whatsapp"
              />
              Enquire
            </button>

            {/* BUY NOW BUTTON */}
            <button
              className="pp-action-buynow-btn"
              onClick={handleBuyNowRedirect}
            >
              Buy Now
            </button>
          </div>

          {/* DELIVERY INFO SECTION */}
          <div className="pp-delivery-row">
            <div className="pp-delivery-item">
              <img
                src="https://img.icons8.com/fluency/48/free-shipping.png"
                alt="Free Delivery"
              />
              <span>Free Delivery*</span>
            </div>

            <div className="pp-delivery-item">
              <img
                src="https://img.icons8.com/fluency/48/return-purchase.png"
                alt="Easy Return"
              />
              <span>Easy Return</span>
            </div>

            <div className="pp-delivery-item">
              <img
                src="https://img.icons8.com/fluency/48/cash-on-delivery.png"
                alt="COD Available"
              />
              <span>COD Available</span>
            </div>

            <div className="pp-delivery-item">
              <img
                src="https://img.icons8.com/fluency/48/secured-letter--v1.png"
                alt="Secured Payment"
              />
              <span>Secured Payment</span>
            </div>
          </div>

          {/* SOCIAL SHARE BUTTONS */}
          <div className="pp-social-share">
            <h4>Share This Product</h4>
            <div className="pp-social-icons">
              {/* Facebook */}
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`}
                target="_blank"
                className="pp-share-icon fb"
              >
                <img
                  src="https://img.icons8.com/color/48/facebook.png"
                  alt="fb"
                />
              </a>

              {/* Twitter */}
              <a
                href={`https://twitter.com/intent/tweet?text=Check this product: ${product.title}&url=${window.location.href}`}
                target="_blank"
                className="pp-share-icon tw"
              >
                <img
                  src="https://img.icons8.com/color/48/twitterx.png"
                  alt="twitter"
                />
              </a>

              <a
                href={`https://www.instagram.com/?url=${encodeURIComponent(
                  window.location.href
                )}`}
                target="_blank"
                className="pp-share-icon ig"
              >
                <img
                  src="https://img.icons8.com/fluency/48/instagram-new.png"
                  alt="instagram"
                />
              </a>

              {/* WhatsApp */}
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Check this product: ${product.title} - ${window.location.href}`
                )}`}
                target="_blank"
                className="pp-share-icon wa"
              >
                <img
                  src="https://img.icons8.com/color/48/whatsapp.png"
                  alt="whatsapp"
                />
              </a>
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
                src={`${API_BASE_URL}${img.url}`}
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
              <h2 className="pp-clinical-main-title">Product Gallery</h2>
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
                      src={`${API_BASE_URL}${image.filename}`}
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
              <h2 className="pp-clinical-main-title">Key Ingredients</h2>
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
                        src={`${API_BASE_URL}${ingredient.image}`}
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
                  setWhatsInsideStartIndex(whatsInsideStartIndex - 1)
                }
                disabled={whatsInsideStartIndex === 0}
              >
                <FiChevronLeft size={24} />
              </button>

              <div className="pp-slider-wrapper">
                <div className="pp-slider-track">
                  <div className="pp-slider-content">
                    {product.productContent.whatsInside
                      .slice(
                        whatsInsideStartIndex,
                        whatsInsideStartIndex + itemsPerView
                      )
                      .map((item, index) => (
                        <div
                          key={index}
                          className="pp-content-card-slider circle-card"
                        >
                          <div className="pp-content-image-container">
                            <img
                              src={`${API_BASE_URL}${item.image}`}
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
                      ))}
                  </div>
                </div>
              </div>

              <button
                className="pp-slider-nav pp-slider-next"
                onClick={() =>
                  setWhatsInsideStartIndex(whatsInsideStartIndex + 1)
                }
                disabled={
                  whatsInsideStartIndex + itemsPerView >=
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
              {/* PREV BUTTON */}
              <button
                className="pp-slider-nav pp-slider-prev"
                onClick={() =>
                  setQualityPromiseStartIndex(qualityPromiseStartIndex - 1)
                }
                disabled={qualityPromiseStartIndex === 0}
              >
                <FiChevronLeft size={24} />
              </button>

              {/* SLIDER */}
              <div className="pp-slider-wrapper">
                <div className="pp-slider-track">
                  <div className="pp-slider-content">
                    {product.productContent.qualityPromise
                      .slice(
                        qualityPromiseStartIndex,
                        qualityPromiseStartIndex + itemsPerView
                      )
                      .map((item, index) => (
                        <div
                          key={index}
                          className="pp-content-card-slider quality-card"
                        >
                          <div className="pp-content-image-container">
                            <img
                              src={`${API_BASE_URL}${item.image}`}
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
                      ))}
                  </div>
                </div>
              </div>

              {/* NEXT BUTTON */}
              <button
                className="pp-slider-nav pp-slider-next"
                onClick={() =>
                  setQualityPromiseStartIndex(qualityPromiseStartIndex + 1)
                }
                disabled={
                  qualityPromiseStartIndex + itemsPerView >=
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
              {/* PREV BUTTON */}
              <button
                className="pp-slider-nav pp-slider-prev"
                onClick={() => setMadeForStartIndex(madeForStartIndex - 1)}
                disabled={madeForStartIndex === 0}
              >
                <FiChevronLeft size={24} />
              </button>

              {/* SLIDER */}
              <div className="pp-slider-wrapper">
                <div className="pp-slider-track">
                  <div className="pp-slider-content">
                    {product.productContent.madeFor
                      .slice(
                        madeForStartIndex,
                        madeForStartIndex + itemsPerView
                      )
                      .map((item, index) => (
                        <div
                          key={index}
                          className="pp-content-card-slider madefor-card"
                        >
                          <div className="pp-content-image-container">
                            <img
                              src={`${API_BASE_URL}${item.image}`}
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
                      ))}
                  </div>
                </div>
              </div>

              {/* NEXT BUTTON */}
              <button
                className="pp-slider-nav pp-slider-next"
                onClick={() => setMadeForStartIndex(madeForStartIndex + 1)}
                disabled={
                  madeForStartIndex + itemsPerView >=
                  product.productContent.madeFor.length
                }
              >
                <FiChevronRight size={24} />
              </button>
            </div>
          </section>
        )}

      {/* Comparison Table Section */}
      {product.productContent?.comparisonTable && (
        <section className="cmp-section">
          <h2 className="cmp-title">
            {product.productContent.comparisonTable.title}
          </h2>

          <div className="cmp-container">
            <table className="cmp-table">
              <thead>
                <tr>
                  <th>Features</th>

                  {/* OUR BRAND */}
                  <th>
                    <div className="cmp-brand-header">
                      {product.productContent.comparisonTable.ourBrand
                        ?.image && (
                        <img
                          src={`${API_BASE_URL}${product.productContent.comparisonTable.ourBrand.image}`}
                          alt={
                            product.productContent.comparisonTable.ourBrand
                              .title
                          }
                          className="cmp-brand-logo"
                        />
                      )}
                      <span className="cmp-brand-name">
                        {product.productContent.comparisonTable.ourBrand.title}
                      </span>
                    </div>
                  </th>

                  {/* OTHER BRAND */}
                  <th>
                    <div className="cmp-brand-header">
                      {product.productContent.comparisonTable.otherBrand
                        ?.image && (
                        <img
                          src={`${API_BASE_URL}${product.productContent.comparisonTable.otherBrand.image}`}
                          alt={
                            product.productContent.comparisonTable.otherBrand
                              .title
                          }
                          className="cmp-brand-logo"
                        />
                      )}
                      <span className="cmp-brand-name">
                        {
                          product.productContent.comparisonTable.otherBrand
                            .title
                        }
                      </span>
                    </div>
                  </th>
                </tr>
              </thead>

              <tbody>
                {product.productContent.comparisonTable.features?.map(
                  (feature, i) => (
                    <tr key={i}>
                      {/* Feature name + icon */}
                      <td className="cmp-feature-name">
                        <div className="cmp-feature-with-icon">
                          {feature.icon && (
                            <img
                              src={`${API_BASE_URL}${feature.icon}`}
                              alt={feature.name}
                              className="cmp-feature-icon"
                            />
                          )}
                          <span>{feature.name}</span>
                        </div>
                      </td>

                      {/* OUR BRAND VALUE */}
                      <td className="cmp-primary-col">
                        <div className="cmp-feature-content">
                          <img
                            src={
                              feature.ourBrand.status === "tick"
                                ? "https://cdn-icons-png.flaticon.com/512/190/190411.png"
                                : "https://cdn-icons-png.flaticon.com/512/1828/1828843.png"
                            }
                            alt={feature.ourBrand.status}
                            className="cmp-status-icon"
                          />
                          <div className="cmp-value-text">
                            {feature.ourBrand.text}
                          </div>
                        </div>
                      </td>

                      {/* OTHER BRAND VALUE */}
                      <td className="cmp-secondary-col">
                        <div className="cmp-feature-content">
                          <img
                            src={
                              feature.otherBrand.status === "tick"
                                ? "https://cdn-icons-png.flaticon.com/512/190/190411.png"
                                : "https://cdn-icons-png.flaticon.com/512/1828/1828843.png"
                            }
                            alt={feature.otherBrand.status}
                            className="cmp-status-icon"
                          />
                          <div className="cmp-value-text">
                            {feature.otherBrand.text}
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

        <div className="reels-container">
          <div className="pp-reels-grid-new">
            {additionalReels.map((reel, index) => (
              <div key={index} className="pp-reel-card-new">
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
                  >
                    <source
                      src={`${API_BASE_URL}${reel.videoUrl}`}
                      type="video/mp4"
                    />
                  </video>

                  <div className="pp-reel-overlay-new">
                    <FiPlay className="pp-reel-play-icon-new" />
                  </div>
                </div>
              </div>
            ))}
          </div>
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
              {/* MAIN PLAYER */}
              <div className="pp-video-player-section">
                <div className="pp-video-player-container">
                  <video
                    key={selectedVideoIndex}
                    controls
                    autoPlay
                    className="pp-modal-video"
                  >
                    <source
                      src={`${API_BASE_URL}${additionalReels[selectedVideoIndex].videoUrl}`}
                      type="video/mp4"
                    />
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

              {/* THUMBNAILS */}
              <div className="pp-video-thumbnails-modal">
                <h3 className="pp-related-title">More Videos</h3>

                <div className="pp-video-thumbnails-grid">
                  {additionalReels.map((reel, index) => (
                    <div
                      key={index}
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
                            src={`${API_BASE_URL}${reel.videoUrl}`}
                            type="video/mp4"
                          />
                        </video>

                        <div className="pp-video-thumbnail-overlay">
                          <FiPlay size={12} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Certificates Section */}
      {product.certificates && product.certificates.length > 0 && (
        <section className="pp-beauty-product-section">
          <div className="pp-beauty-container">
            <div className="pp-beauty-header-with-logo">
              <div className="pp-header-content">
                <h2 className="pp-beauty-main-title">
                  Certifications & Awards
                </h2>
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
                        src={`${API_BASE_URL}${certificate.image}`}
                        alt={certificate.title || "Certificate"}
                        className="pp-certificate-image"
                        onError={(e) => {
                          // Fallback if image fails to load
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "flex";
                        }}
                      />
                    ) : null}
                    <div
                      className="pp-certificate-placeholder"
                      style={{ display: certificate.image ? "none" : "flex" }}
                    >
                      <span className="pp-placeholder-text">
                        Certificate Image
                      </span>
                    </div>
                  </div>
                  <div className="pp-certificate-content">
                    <h3 className="pp-certificate-title">
                      {certificate.title || "Certificate"}
                    </h3>

                    <p className="pp-certificate-description">
                      {certificate.description ||
                        "Professional certification recognizing quality and standards."}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pp-section-divider"></div>
          </div>
        </section>
      )}
      {/* Reviews Section */}
      <div className="pp-reviews-section">
        <h2 className="pp-section-heading">Customer Reviews</h2>

        {reviews.length === 0 ? (
          <p className="pp-no-reviews">No reviews yet.</p>
        ) : (
          <div className="pp-reviews-slider-wrapper">
            <button
              className="pp-reviews-nav pp-reviews-prev"
              onClick={prevReviews}
              disabled={reviewStartIndex === 0}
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
                    style={{ cursor: "pointer" }}
                  >
                    {/* HEADER: NAME + DATE + RATING */}
                    <div className="pp-review-header">
                      <div className="pp-reviewer-info">
                        <div className="pp-reviewer-avatar">
                          <FiUser size={16} />
                        </div>

                        <div>
                          <h4 className="pp-reviewer-name">
                            {review.customerName}
                          </h4>
                          {review.createdAt && (
                            <span className="pp-review-date">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pp-review-rating">
                        {renderStars(review.rating)}
                      </div>
                    </div>

                    {/* REVIEW TEXT */}
                    <p className="pp-review-comment">{review.reviewText}</p>

                    {/* REVIEW IMAGES */}
                    {review.reviewImages?.length > 0 && (
                      <div className="pp-review-images-preview">
                        <div className="pp-review-images-grid">
                          {review.reviewImages
                            .slice(0, 2)
                            .map((img, imgIndex) => (
                              <div
                                key={imgIndex}
                                className="pp-review-image-item"
                              >
                                <img
                                  src={`${API_BASE_URL}/${img}`}
                                  alt="Review"
                                />
                              </div>
                            ))}

                          {review.reviewImages.length > 2 && (
                            <div className="pp-review-image-more">
                              +{review.reviewImages.length - 2}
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
            >
              <FiChevronRight size={24} />
            </button>
          </div>
        )}

        {/* ⭐ Write Review Button (only if logged-in AND not reviewed yet) */}
        {user && !hasUserReviewed && (
          <div className="pp-write-review-btn-wrapper">
            <button
              className="pp-write-review-btn"
              onClick={() => setShowReviewForm(true)}
            >
              <FiStar size={18} /> Write a Review
            </button>
          </div>
        )}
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
        <div className="review-modal-overlay">
          <div className="review-modal-box">
            {/* Close Button */}
            <button
              className="review-modal-close-btn"
              onClick={() => {
                setShowReviewForm(false);
                setReviewStatus(null);
              }}
            >
              <FiX size={24} />
            </button>

            <h2 className="review-modal-title">Write a Review</h2>
            <p className="review-modal-subtitle">
              Share your experience with this product
            </p>

            <form onSubmit={handleSubmitReview}>
              {/* Name */}
              <div className="review-modal-group">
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

              {/* Email */}
              <div className="review-modal-group">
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

              {/* Rating */}
              <div className="review-modal-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`review-modal-star ${
                      star <= reviewForm.rating ? "active" : ""
                    }`}
                    onClick={() => handleRatingChange(star)}
                  >
                    <FiStar size={24} />
                  </span>
                ))}
              </div>

              {/* Title */}
              <div className="review-modal-group">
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

              {/* Comment */}
              <div className="review-modal-group">
                <label htmlFor="review-comment">Your Review*</label>
                <textarea
                  id="review-comment"
                  name="comment"
                  rows="4"
                  placeholder="Share your experience with this product"
                  value={reviewForm.comment}
                  onChange={handleReviewInputChange}
                  required
                ></textarea>
              </div>

              {/* Upload Images */}
              <div className="review-modal-group">
                <label>Add Photos (Optional)</label>

                <div
                  className="review-modal-upload-area"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDropUpload}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    multiple
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleImageUpload}
                  />

                  <button
                    type="button"
                    className="review-modal-upload-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Choose Images
                  </button>

                  {/* Preview Images */}
                  {reviewForm.images.length > 0 && (
                    <div className="review-modal-image-grid">
                      {reviewForm.images.map((image, index) => (
                        <div key={index} className="review-modal-image-box">
                          <img src={image} alt="review" />
                          <button
                            type="button"
                            className="review-modal-remove-image"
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

              {/* Submit */}
              <button
                className="review-modal-submit"
                disabled={reviewStatus?.loading}
              >
                {reviewStatus?.loading ? "Submitting..." : "Submit Review"}
              </button>

              {reviewStatus && (
                <div
                  className={`review-modal-status ${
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
        <div className="msm-review-modal-overlay">
          <div className="msm-review-image-modal">
            <button className="msm-review-close-btn" onClick={closeReviewModal}>
              <FiX size={28} />
            </button>

            <div className="msm-review-image-wrapper">
              {selectedReview.reviewImages?.map((img, index) => (
                <img
                  key={index}
                  src={`${API_BASE_URL}/${img}`}
                  alt="Review"
                  className="msm-review-big-image"
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductPage;
