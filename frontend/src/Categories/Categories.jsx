import React, { useState, useEffect } from "react";
import {
  FiFilter,
  FiChevronDown,
  FiChevronUp,
  FiEye,
  FiHeart,
} from "react-icons/fi";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import "./Categories.css";

const Categories = () => {
  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 60000,
    inStockOnly: false,
    category: "all",
  });

  const [products, setProducts] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [showNoProducts, setShowNoProducts] = useState(false);
  const [availabilityOpen, setAvailabilityOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [categoryOpen, setCategoryOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(window.innerWidth > 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const location = useLocation();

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
        setFilteredItems(data);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Get unique categories from fetched products - with safety checks
  const categories = [
    "all",
    ...new Set(products
      .filter(product => product && product.category) // Filter out undefined products/categories
      .map((product) => product.category)
    ),
  ];

  // Handle category from navigation state
  useEffect(() => {
    if (location.state?.category) {
      setFilters((prev) => ({
        ...prev,
        category: location.state.category,
      }));
    }
  }, [location.state]);

  // Filter products based on current filters
  useEffect(() => {
    if (!products.length) return;

    const filtered = products.filter((item) => {
      if (!item) return false;
      
      const matchesPrice =
        item.currentPrice >= filters.minPrice && item.currentPrice <= filters.maxPrice;
      const matchesStock = !filters.inStockOnly || item.inStock;
      const matchesCategory =
        filters.category === "all" || item.category === filters.category;

      return matchesPrice && matchesStock && matchesCategory;
    });
    setFilteredItems(filtered);
    setShowNoProducts(filtered.length === 0);
  }, [filters, products]);

  useEffect(() => {
    const handleResize = () => {
      const isNowMobile = window.innerWidth <= 768;
      setIsMobile(isNowMobile);
      setDrawerOpen(!isNowMobile);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const resetFilters = () => {
    setFilters({
      minPrice: 0,
      maxPrice: 60000,
      inStockOnly: false,
      category: "all",
    });
  };

  const handleCategoryChange = (category) => {
    setFilters({ ...filters, category });
  };

  const renderStars = (rating) => {
    if (!rating) return null;
    
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={i} className="blb-star-icon" />);
    }

    if (hasHalfStar) {
      stars.push(<FaStarHalfAlt key="half" className="blb-star-icon" />);
    }

    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<FaRegStar key={`empty-${i}`} className="blb-star-icon" />);
    }

    return stars;
  };

  const ProductItem = ({ product }) => {
    if (!product) return null;

    const [liked, setLiked] = useState(false);
    const [isHovering, setIsHovering] = useState(false);
    
    // Use backend field names with safety checks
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
      <div className="blb-product-card">
        <div className="blb-product-actions"></div>

        {discountPercent > 0 && (
          <div className="blb-discount-badge">{discountPercent}% OFF</div>
        )}

        <div
          className="blb-product-image-container"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          <Link to={`/product/${product.id || product._id}`} state={{ product }}>
            <img
              src={`https://api.morningstarmart.com/uploads/${mainImage}`}
              alt={product.hint || "Product image"}
              className={`blb-product-image ${
                isHovering ? "blb-image-hover" : ""
              }`}
            />
          </Link>
          {!product.inStock && (
            <div className="blb-out-of-stock">Out of Stock</div>
          )}
        </div>

        <h3 className="blb-product-title">{product.hint || "Product"}</h3>
        <div className="blb-product-rating">
          {renderStars(product.rating)}
          <span className="blb-rating-count">({product.rating || 0})</span>
        </div>

        <div className="blb-price-container">
          {discountPercent > 0 ? (
            <>
              <span className="blb-original-price">
                Rs.{(product.originalPrice || 0).toLocaleString()}
              </span>
              <span className="blb-discount-price">
                Rs.{(product.currentPrice || 0).toLocaleString()}
              </span>
            </>
          ) : (
            <span className="blb-final-price">
              Rs.{(product.currentPrice || 0).toLocaleString()}
            </span>
          )}
        </div>

        <div className="blb-product-cta">
          <Link
            to={`/product/${product.id || product._id}`}
            state={{ product }}
            className="blb-product-link"
          >
            <button className="blb-view-btn" disabled={!product.inStock}>
              {product.inStock ? "View Details" : "Notify Me"}
            </button>
          </Link>
        </div>
      </div>
    );
  };

  const ProductList = () => {
    if (loading) {
      return (
        <div className="blb-product-grid">
          <div className="blb-loading">
            <div className="blb-loading-spinner"></div>
            <p>Loading products...</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="blb-product-grid">
          <div className="blb-error">
            <div className="blb-error-icon">⚠️</div>
            <h3 className="blb-error-title">Error loading products</h3>
            <p className="blb-error-message">{error}</p>
            <button 
              className="blb-retry-btn" 
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    if (showNoProducts) {
      return (
        <div className="blb-product-grid">
          <div className="blb-no-products">
            <div className="blb-no-products-content">
              <div className="blb-warning-icon">❌</div>
              <h3 className="blb-no-products-title">
                No products match your filters
              </h3>
              <button className="blb-reset-btn" onClick={resetFilters}>
                Reset All Filters
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="blb-product-grid">
        {filteredItems.map((product) => (
          <ProductItem key={product._id || product.id} product={product} />
        ))}
      </div>
    );
  };

  const getCategoryDisplayName = (category) => {
    if (!category) return "All Products";
    if (category === "all") return "All Products";
    
    // Add safety check for category string
    if (typeof category !== 'string') return "All Products";
    
    return category.charAt(0).toUpperCase() + category.slice(1) + " Products";
  };

  return (
    <div className="blb-categories-container">
      {isMobile && !drawerOpen && (
        <button
          className="blb-filter-button"
          onClick={() => setDrawerOpen(true)}
        >
          <FiFilter size={20} className="blb-filter-icon" />
          Filters
        </button>
      )}

      {isMobile && drawerOpen && (
        <div className="blb-overlay" onClick={() => setDrawerOpen(false)} />
      )}

      <div className="blb-content-wrapper">
        <div
          className={`blb-filter-sidebar ${
            drawerOpen ? "blb-sidebar-open" : ""
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {isMobile && drawerOpen && (
            <button
              className="blb-close-btn"
              onClick={() => setDrawerOpen(false)}
            >
              ×
            </button>
          )}

          <div className="blb-filter-content">
            <h1 className="blb-category-title">Categories</h1>
            <p className="blb-product-count">
              {loading ? "Loading..." : `${filteredItems.length} products`}
            </p>

            {/* Category Filter */}
            <div className="blb-filter-section">
              <div
                className="blb-filter-header"
                onClick={() => setCategoryOpen(!categoryOpen)}
              >
                <span className="blb-filter-label">CATEGORY</span>
                <span>
                  {categoryOpen ? (
                    <FiChevronUp className="blb-dropdown-icon" />
                  ) : (
                    <FiChevronDown className="blb-dropdown-icon" />
                  )}
                </span>
              </div>
              {categoryOpen && (
                <div className="blb-category-list">
                  {categories.length > 0 ? (
                    categories.map((category) => (
                      <button
                        key={category}
                        className={`blb-category-btn ${
                          filters.category === category ? "active" : ""
                        }`}
                        onClick={() => handleCategoryChange(category)}
                      >
                        {category === "all"
                          ? "All Products"
                          : typeof category === 'string' 
                            ? category.charAt(0).toUpperCase() + category.slice(1)
                            : category}
                      </button>
                    ))
                  ) : (
                    <p className="blb-no-categories">No categories available</p>
                  )}
                </div>
              )}
            </div>

            {/* Availability Filter */}
            <div className="blb-filter-section">
              <div
                className="blb-filter-header"
                onClick={() => setAvailabilityOpen(!availabilityOpen)}
              >
                <span className="blb-filter-label">AVAILABILITY</span>
                <span>
                  {availabilityOpen ? (
                    <FiChevronUp className="blb-dropdown-icon" />
                  ) : (
                    <FiChevronDown className="blb-dropdown-icon" />
                  )}
                </span>
              </div>
              {availabilityOpen && (
                <div className="blb-checkbox-group">
                  <label className="blb-checkbox-label">
                    <input
                      type="checkbox"
                      className="blb-checkbox"
                      checked={filters.inStockOnly}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          inStockOnly: e.target.checked,
                        })
                      }
                    />
                    <span className="blb-checkbox-text">In stock only</span>
                  </label>
                </div>
              )}
            </div>

            {/* Price Filter */}
            <div className="blb-filter-section">
              <div
                className="blb-filter-header"
                onClick={() => setPriceOpen(!priceOpen)}
              >
                <span className="blb-filter-label">PRICE</span>
                <span>
                  {priceOpen ? (
                    <FiChevronUp className="blb-dropdown-icon" />
                  ) : (
                    <FiChevronDown className="blb-dropdown-icon" />
                  )}
                </span>
              </div>
              {priceOpen && (
                <div className="blb-price-range">
                  <div className="blb-price-inputs">
                    <div className="blb-price-input-group">
                      <label className="blb-price-label">From</label>
                      <input
                        type="number"
                        min={0}
                        value={filters.minPrice}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            minPrice: parseInt(e.target.value) || 0,
                          })
                        }
                        className="blb-price-input"
                      />
                    </div>
                    <div className="blb-price-input-group">
                      <label className="blb-price-label">To</label>
                      <input
                        type="number"
                        min={0}
                        max={60000}
                        value={filters.maxPrice}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            maxPrice: parseInt(e.target.value) || 0,
                          })
                        }
                        className="blb-price-input"
                      />
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="60000"
                    value={filters.maxPrice}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        maxPrice: parseInt(e.target.value),
                      })
                    }
                    className="blb-price-slider"
                  />
                  <div className="blb-price-range-values">
                    <span>Rs.0</span>
                    <span>Rs.60000</span>
                  </div>
                </div>
              )}
            </div>

            <button className="blb-reset-filters" onClick={resetFilters}>
              Reset Filters
            </button>
          </div>
        </div>

        <div className="blb-product-listing">
          <div className="blb-sorting-header">
            <h1 className="blb-filter-title">
              {getCategoryDisplayName(filters.category)}
            </h1>
            <select className="blb-sort-dropdown">
              <option value="">Sort By</option>
              <option value="bestselling">Best Selling</option>
              <option value="highlow">Price: High to Low</option>
              <option value="lowhigh">Price: Low to High</option>
              <option value="alpha">Alphabetical</option>
            </select>
          </div>
          <ProductList />
        </div>
      </div>
    </div>
  );
};

export default Categories;