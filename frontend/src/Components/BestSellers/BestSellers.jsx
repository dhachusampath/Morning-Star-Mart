import React, { useState, useEffect } from "react";
import {
  FiShoppingCart,
  FiHeart,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
} from "react-icons/fi";
import "./BestSellers.css";
import { Link, useLocation, useParams } from "react-router-dom";

const BestSellers = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [visibleCards, setVisibleCards] = useState(4);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [clickedProduct, setClickedProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get router location and params
  const location = useLocation();
  const { id } = useParams();

  // Fetch products from backend API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch("https://api.morningstarmart.com/api/products/visible");
        
        if (!response.ok) {
          throw new Error(`Failed to fetch products: ${response.status}`);
        }
        
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Group products by category for the tabs - using backend data structure
  const categorizedProducts = {
    all: [...products], // All products
    supplements: products.filter(
      (p) => p && (
        p.hint?.includes("Multi Vitamin") ||
        p.hint?.includes("Radiant Glow") ||
        p.hint?.includes("Apple Cider Vinegar") ||
        p.hint?.includes("Ashwagandha") ||
        p.category?.toLowerCase().includes("supplement")
      )
    ),
    equipment: products.filter(
      (p) => p && (
        p.hint?.includes("Trio Pro") ||
        p.hint?.includes("Wellness") ||
        p.category?.toLowerCase().includes("equipment") ||
        p.category?.toLowerCase().includes("combo")
      )
    ),
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setVisibleCards(1);
      } else if (window.innerWidth < 1024) {
        setVisibleCards(2);
      } else {
        setVisibleCards(4);
      }
      setCurrentSlide(0);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const nextSlide = () => {
    if (!categorizedProducts[activeTab]?.length) return;
    
    const totalSlides = Math.ceil(
      categorizedProducts[activeTab].length / visibleCards
    );
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    if (!categorizedProducts[activeTab]?.length) return;
    
    const totalSlides = Math.ceil(
      categorizedProducts[activeTab].length / visibleCards
    );
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleAddToWishlist = (productId) => {
    console.log(`Added product ${productId} to wishlist`);
  };

  const handleProductClick = (productId) => {
    setClickedProduct(productId);
    setTimeout(() => {
      setClickedProduct(null);
    }, 500);
  };

  const getVisibleProducts = () => {
    if (!categorizedProducts[activeTab]?.length) return [];
    
    const startIndex = currentSlide * visibleCards;
    return categorizedProducts[activeTab].slice(
      startIndex,
      startIndex + visibleCards
    );
  };

  // Loading state
  if (loading) {
    return (
      <section className="ecom-bestsellers__container" id="best-sellers">
        <div className="ecom-bestsellers__header">
          <h2 className="ecom-bestsellers__title">Best Sellers</h2>
          <p className="ecom-bestsellers__subtitle">
            Daily essentials for daily life
          </p>
        </div>
        <div className="ecom-bestsellers__loading">
          <div className="ecom-bestsellers__loading-spinner"></div>
          <p>Loading best sellers...</p>
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="ecom-bestsellers__container" id="best-sellers">
        <div className="ecom-bestsellers__header">
          <h2 className="ecom-bestsellers__title">Best Sellers</h2>
          <p className="ecom-bestsellers__subtitle">
            Daily essentials for daily life
          </p>
        </div>
        <div className="ecom-bestsellers__error">
          <div className="ecom-bestsellers__error-icon">⚠️</div>
          <h3 className="ecom-bestsellers__error-title">Error loading products</h3>
          <p className="ecom-bestsellers__error-message">{error}</p>
          <button 
            className="ecom-bestsellers__retry-btn" 
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="ecom-bestsellers__container" id="best-sellers">
      <div className="ecom-bestsellers__header">
        <h2 className="ecom-bestsellers__title">Best Sellers</h2>
        <p className="ecom-bestsellers__subtitle">
          Daily essentials for daily life
        </p>
      </div>

      {/* Tabs */}
      <div className="ecom-bestsellers__tabs">
        <button
          className={`ecom-bestsellers__tab ${
            activeTab === "all" ? "ecom-bestsellers__tab--active" : ""
          }`}
          onClick={() => {
            setActiveTab("all");
            setCurrentSlide(0);
          }}
        >
          Best Sellers
        </button>
        <button
          className={`ecom-bestsellers__tab ${
            activeTab === "supplements" ? "ecom-bestsellers__tab--active" : ""
          }`}
          onClick={() => {
            setActiveTab("supplements");
            setCurrentSlide(0);
          }}
        >
          Top Sellers
        </button>
        <button
          className={`ecom-bestsellers__tab ${
            activeTab === "equipment" ? "ecom-bestsellers__tab--active" : ""
          }`}
          onClick={() => {
            setActiveTab("equipment");
            setCurrentSlide(0);
          }}
        >
          Trending Combo
        </button>
      </div>

      {/* Slider */}
      <div className="ecom-bestsellers__slider-container">
        <button
          className="ecom-bestsellers__nav-button ecom-bestsellers__nav-button--prev"
          onClick={prevSlide}
          disabled={currentSlide === 0 || !categorizedProducts[activeTab]?.length}
        >
          <FiChevronLeft className="ecom-bestsellers__nav-icon" />
        </button>

        <div className="ecom-bestsellers__slider">
          <div className="ecom-bestsellers__products-grid">
            {getVisibleProducts().length > 0 ? (
              getVisibleProducts().map((product) => {
                if (!product) return null;
                
                // Calculate discount percentage
                const discountPercent = product.originalPrice && product.currentPrice 
                  ? Math.round(
                      ((product.originalPrice - product.currentPrice) / product.originalPrice) * 100
                    )
                  : 0;

                // Use first main image or fallback
                const mainImage = product.mainImages?.[0]?.url || 
                               product.images?.[0] || 
                               "/placeholder-image.jpg";

                return (
                  <div
                    key={product._id || product.id}
                    className={`ecom-bestsellers__product-card ${
                      clickedProduct === (product._id || product.id)
                        ? "ecom-bestsellers__product-card--glow"
                        : ""
                    }`}
                    onClick={() => handleProductClick(product._id || product.id)}
                    onMouseEnter={() => setHoveredProduct(product._id || product.id)}
                    onMouseLeave={() => setHoveredProduct(null)}
                  >
                    <div className="ecom-bestsellers__product-image-container">
                      <img
                        src={`https://api.morningstarmart.com/uploads/${mainImage}`}
                        alt={product.hint || "Product image"}
                        className="ecom-bestsellers__product-image"
                      />
                      {discountPercent > 0 && (
                        <span className="ecom-bestsellers__discount-badge">
                          {discountPercent}% OFF
                        </span>
                      )}
                      <div
                        className={`ecom-bestsellers__product-actions ${
                          hoveredProduct === (product._id || product.id)
                            ? "ecom-bestsellers__product-actions--visible"
                            : ""
                        }`}
                      >
                        <Link
                          to={`/product/${product._id || product.id}`}
                          state={{ product }}
                        >
                          <button className="ecom-bestsellers__action-button ecom-bestsellers__action-button--cart">
                            <FiEye className="ecom-bestsellers__action-icon" />
                          </button>
                        </Link>
                        <button
                          className="ecom-bestsellers__action-button ecom-bestsellers__action-button--wishlist"
                          onClick={() => handleAddToWishlist(product._id || product.id)}
                        >
                          <FiHeart className="ecom-bestsellers__action-icon" />
                        </button>
                      </div>
                    </div>
                    <div className="ecom-bestsellers__product-info">
                      <h3 className="ecom-bestsellers__product-name">
                        {product.hint || "Product"}
                      </h3>
                      <div className="ecom-bestsellers__product-rating">
                        {[...Array(5)].map((_, i) => (
                          <span
                            key={i}
                            className={`ecom-bestsellers__rating-star ${
                              i < Math.floor(product.rating || 0)
                                ? "ecom-bestsellers__rating-star--filled"
                                : ""
                            }`}
                          >
                            ★
                          </span>
                        ))}
                        <span className="ecom-bestsellers__rating-count">
                          ({product.rating || 0})
                        </span>
                      </div>
                      <div className="ecom-bestsellers__product-pricing">
                        <span className="ecom-bestsellers__product-price">
                          Rs.{(product.currentPrice || 0).toFixed(2)}
                        </span>
                        {product.originalPrice && product.originalPrice > product.currentPrice && (
                          <span className="ecom-bestsellers__product-original-price">
                            Rs.{(product.originalPrice || 0).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                    {/* View Product Button */}
                    <div className="ecom-bestsellers__view-product-button-container">
                      <Link
                        to={`/product/${product._id || product.id}`}
                        state={{ product }}
                      >
                        <button className="ecom-bestsellers__view-product-button">
                          View Product
                        </button>
                      </Link>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="ecom-bestsellers__no-products">
                <p>No products found in this category.</p>
              </div>
            )}
          </div>
        </div>

        <button
          className="ecom-bestsellers__nav-button ecom-bestsellers__nav-button--next"
          onClick={nextSlide}
          disabled={
            !categorizedProducts[activeTab]?.length ||
            currentSlide ===
            Math.ceil(categorizedProducts[activeTab].length / visibleCards) - 1
          }
        >
          <FiChevronRight className="ecom-bestsellers__nav-icon" />
        </button>
      </div>

      {/* View All Button */}
      <div className="ecom-bestsellers__view-all">
        <Link to="/categories">
          <button className="ecom-bestsellers__view-all-button">
            View All Fitness Products
          </button>
        </Link>
      </div>
    </section>
  );
};

export default BestSellers;