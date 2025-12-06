// Categories.jsx
import React, { useState, useEffect } from "react";
import {
  FiFilter,
  FiChevronDown,
  FiChevronUp,
  FiEye,
  FiShoppingCart,
} from "react-icons/fi";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";

import "./Categories.css";

import { useUser } from "../Context/UserContext";
import { useCart } from "../Context/CartContext";

// STATIC SEO DATA FROM GOOGLE SHEET

const Categories = () => {
  const { API_BASE_URL } = useUser();
  const { addToCart, toggleCart } = useCart();

  // Filters: we keep price + in-stock only
  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 60000,
    inStockOnly: false,
  });

  const [products, setProducts] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [showNoProducts, setShowNoProducts] = useState(false);

  // UI state
  const [priceOpen, setPriceOpen] = useState(true);
  const [categoryOpen, setCategoryOpen] = useState(true); // <-- added to fix your error
  const [drawerOpen, setDrawerOpen] = useState(window.innerWidth > 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Category state: start with nothing selected (user must click)
  const [selectedCategory, setSelectedCategory] = useState("All");

  const location = useLocation();

  // Use a static list (or fetch categories API if you have one)
  const categoriesList = ["All", "Beauty", "Fitness", "Health"];

  const SEO_DATA = {
    All: {
      title: "Health Supplement Categories | MorningStarMart",
      description:
        "Explore vitamins, omega-3, multivitamins, collagen, ACV tablets, and more at MorningStarMart Sri Lanka.",
    },
  };

  // UPDATE PAGE TITLE + META DESCRIPTION
  useEffect(() => {
    const seo = SEO_DATA[selectedCategory] || SEO_DATA["All"];

    // Update <title>
    const titleTag = document.getElementById("dynamic-title");
    if (titleTag) titleTag.innerText = seo.title;

    // Update meta description
    const descTag = document.getElementById("dynamic-desc");
    if (descTag) descTag.setAttribute("content", seo.description);

    // Update canonical
    const canonicalTag = document.getElementById("dynamic-canonical");
    if (canonicalTag) canonicalTag.setAttribute("href", window.location.href);
  }, [selectedCategory]);

  // fetch visible products endpoint
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const resp = await fetch(`${API_BASE_URL}/api/products`);
        if (!resp.ok)
          throw new Error(`Failed to fetch products: ${resp.status}`);
        const data = await resp.json();
        setProducts(
          Array.isArray(data) ? data.filter((p) => p.isVisible !== false) : []
        );

        // don't setFilteredItems here - we only compute when category selected
      } catch (err) {
        console.error("Error fetching products:", err);
        setError(err.message || "Failed to load products");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // If navigation provides a category, preselect
  useEffect(() => {
    if (location.state?.category) {
      setSelectedCategory(location.state.category);
    }
  }, [location.state]);

  // Filtering logic (price + inStock + category). Only active when category selected.
  useEffect(() => {
    if (!products.length) {
      setFilteredItems([]);
      setShowNoProducts(true);
      return;
    }

    const filtered = products.filter((item) => {
      if (!item) return false;

      if (item.isVisible === false) return false;
      const matchesCategory =
        selectedCategory === "All" ||
        String(item.category || "").trim() === String(selectedCategory).trim();

      const price = Number(item.currentPrice ?? item.price ?? 0);
      const matchesPrice =
        price >= (Number(filters.minPrice) || 0) &&
        price <= (Number(filters.maxPrice) || Infinity);

      const inStock = Number(item.stock ?? item.inStock ?? 0) > 0;
      const matchesStock = !filters.inStockOnly || inStock;

      return matchesCategory && matchesPrice && matchesStock;
    });

    setFilteredItems(filtered);
    setShowNoProducts(filtered.length === 0);
  }, [filters, products, selectedCategory]);

  // responsive drawer behavior
  useEffect(() => {
    const handleResize = () => {
      const nowMobile = window.innerWidth <= 768;
      setIsMobile(nowMobile);
      setDrawerOpen(!nowMobile);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const resetFilters = () => {
    setFilters({
      minPrice: 0,
      maxPrice: 60000,
      inStockOnly: false,
    });
    setSelectedCategory(null); // reset selection as well
  };

  const renderStars = (rating) => {
    if (!rating && rating !== 0) return null;
    const r = Number(rating) || 0;
    const full = Math.floor(r);
    const half = r - full >= 0.5;
    const stars = [];
    for (let i = 0; i < full; i++)
      stars.push(<FaStar key={`f-${i}`} className="blb-star-icon" />);
    if (half)
      stars.push(<FaStarHalfAlt key="half" className="blb-star-icon" />);
    const empties = 5 - stars.length;
    for (let i = 0; i < empties; i++)
      stars.push(<FaRegStar key={`e-${i}`} className="blb-star-icon" />);
    return stars;
  };

  // Build image URL safely (handles items that start with "/" already)
  const buildImageUrl = (path) => {
    if (!path) return "/placeholder-image.jpg";
    if (typeof path !== "string") return "/placeholder-image.jpg";
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    if (path.startsWith("/")) return `${API_BASE_URL}${path}`;
    return `${API_BASE_URL}/uploads/${path}`;
  };

  const ProductItem = ({ product }) => {
    if (!product) return null;

    const mainImagePath =
      Array.isArray(product.mediaGallery) && product.mediaGallery.length
        ? product.mediaGallery[0]
        : (product.bannerImages && product.bannerImages[0]) || null;

    const mainImage = buildImageUrl(mainImagePath);
    const inStock = Number(product.stock ?? product.inStock ?? 0) > 0;

    const original = Number(product.originalPrice ?? 0);
    const current = Number(product.currentPrice ?? 0);

    const discountPercent =
      original > 0 && current < original
        ? Math.round(((original - current) / original) * 100)
        : 0;

    const calcAvgRating = () => {
      if (product.customerReviews?.length > 0) {
        const total = product.customerReviews.reduce(
          (sum, r) => sum + (r.rating || 0),
          0
        );
        return total / product.customerReviews.length;
      }
      return Number(product.rating ?? 0);
    };

    const averageRating = calcAvgRating();
    const reviewCount =
      product.customerReviews?.length ?? product.reviewCount ?? 0;

    return (
      <div className="blb-product-card">
        {/* DISCOUNT BADGE */}
        {discountPercent > 0 && (
          <div className="blb-discount-badge">{discountPercent}% OFF</div>
        )}

        {/* IMAGE + HOVER CTA */}
        <div className="blb-product-image-container">
          <Link to={`/product/${product.id}`} state={{ product }}>
            <img
              src={mainImage}
              alt={product.title || "Product image"}
              className="blb-product-image"
            />
          </Link>

          {!inStock && <div className="blb-out-of-stock">Out of Stock</div>}
        </div>

        {/* HOVER CTA ICONS */}

        {/* TITLE */}
        <h1 className="blb-product-title">{product.title || "Product"}</h1>

        {/* STAR RATING */}
        <div className="blb-product-rating">
          {renderStars(averageRating)}
          <span className="blb-rating-value">{averageRating.toFixed(1)}</span>
          <span className="blb-rating-count">({reviewCount} reviews)</span>
        </div>

        {/* PRICE */}
        <div className="catp-price-section">
          <div className="catp-price-wrapper">
            <span className="catp-current-price">
              Rs.{current.toLocaleString()}
            </span>
            {original > current && (
              <span className="catp-original-price">
                Rs.{original.toLocaleString()}
              </span>
            )}
          </div>
        </div>
        <div className="blb-cta-row">
          <Link to={`/product/${product.id}`} className="blb-viewmore-btn">
            <FiEye size={18} /> View More
          </Link>

          <button
            className="blb-addcart-btn"
            onClick={() => {
              if (product.stock <= 0) {
                toast.error("Out of stock");
                return;
              }

              addToCart({
                id: product._id || product.id,
                name: product.title,
                price: current,
                image: mainImage,
                quantity: 1,
                stock: product.stock, // ⭐ VERY IMPORTANT
              });

              toggleCart();
            }}
          >
            <FiShoppingCart size={22} />
          </button>
        </div>
      </div>
    );
  };

  const ProductList = () => {
    if (loading) {
      return (
        <div className="blb-product-grid">
          <div className="blb-loading">
            <div className="blb-loading-spinner" />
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

    // If no category selected, show prompt
    if (!selectedCategory) {
      return (
        <div className="blb-product-grid blb-no-category">
          <div className="blb-select-category-message">
            <h3>Please select a category</h3>
            <p>
              Choose a category from the filters to view products. For example,
              click <strong>Fitness</strong>.
            </p>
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
        {filteredItems.map((p) => (
          <ProductItem key={p.id ?? p._id} product={p} />
        ))}
      </div>
    );
  };

  return (
    <div className="blb-categories-container">
      {isMobile && !drawerOpen && (
        <button
          className="blb-filter-button"
          onClick={() => setDrawerOpen(true)}
        >
          <FiFilter size={20} className="blb-filter-icon" /> Filters
        </button>
      )}

      {isMobile && drawerOpen && (
        <div className="blb-overlay" onClick={() => setDrawerOpen(false)} />
      )}

      <div className="blb-content-wrapper">
        <aside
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
            <h2 className="blb-category-title">Filters</h2>
            <p className="blb-product-count">
              {loading ? "Loading..." : `${filteredItems.length} products`}
            </p>

            {/* Availability / Price */}
            <div className="blb-filter-section">
              <div
                className="blb-filter-header"
                onClick={() => setPriceOpen(!priceOpen)}
              >
                <span className="blb-filter-label">AVAILABILITY & PRICE</span>
                <span>
                  {priceOpen ? (
                    <FiChevronUp className="blb-dropdown-icon" />
                  ) : (
                    <FiChevronDown className="blb-dropdown-icon" />
                  )}
                </span>
              </div>
              {priceOpen && (
                <>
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
                </>
              )}
            </div>

            {/* CATEGORY FILTER */}
            <div className="blb-filter-section" style={{ marginTop: 12 }}>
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
                <div className="blb-checkbox-group">
                  {categoriesList.map((cat) => (
                    <label key={cat} className="blb-checkbox-label">
                      <input
                        type="radio"
                        name="category"
                        className="blb-checkbox"
                        checked={selectedCategory === cat}
                        onChange={() => setSelectedCategory(cat)}
                      />
                      <span className="blb-checkbox-text">{cat}</span>
                    </label>
                  ))}
                  <div style={{ marginTop: 8 }}>
                    <button
                      className="blb-reset-small"
                      onClick={() => setSelectedCategory(null)}
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button className="blb-reset-filters" onClick={resetFilters}>
              Reset Filters
            </button>
          </div>
        </aside>

        <main className="blb-product-listing">
          <div className="blb-sorting-header">
            <h2 className="blb-filter-title">
              {selectedCategory
                ? `${selectedCategory} Products`
                : "All Products"}
            </h2>
            <select className="blb-sort-dropdown" onChange={() => {}}>
              <option value="">Sort By</option>
              <option value="bestselling">Best Selling</option>
              <option value="highlow">Price: High to Low</option>
              <option value="lowhigh">Price: Low to High</option>
              <option value="alpha">Alphabetical</option>
            </select>
          </div>

          <ProductList />
        </main>
      </div>
    </div>
  );
};

export default Categories;
