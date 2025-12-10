// pages/SalePage.jsx
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import {
  FiEye,
  FiShoppingCart,
  FiFilter,
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";

import { useUser } from "../Context/UserContext";
import { useCart } from "../Context/CartContext";

import "./Sale.css";

export default function SalePage() {
  const { slug } = useParams();
  const { API_BASE_URL } = useUser();
  const { addToCart, toggleCart } = useCart();

  // Data
  const [products, setProducts] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filters, setFilters] = useState({
    maxPrice: 60000,
    inStockOnly: false,
  });

  // UI controls
  const [priceOpen, setPriceOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(window.innerWidth > 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // Current Sale Slug
  const saleSlug = slug?.replace(/-/g, "").toLowerCase();

  // Fetch Sale Products
  useEffect(() => {
    const load = async () => {
      const res = await fetch(`${API_BASE_URL}/api/products`);
      const data = await res.json();

      const saleItems = data.filter((p) => {
        const cat =
          p?.customCategory?.slug?.toLowerCase() ||
          p?.categorySlug?.toLowerCase() ||
          "";
        return cat === saleSlug;
      });

      setProducts(saleItems);
      setLoading(false);
    };

    load();
  }, [slug]);

  // Responsive Sidebar
  useEffect(() => {
    const handleResize = () => {
      const m = window.innerWidth <= 768;
      setIsMobile(m);
      setDrawerOpen(!m);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // STAR RENDER
  const renderStars = (rating) => {
    const r = Number(rating) || 0;
    const full = Math.floor(r);
    const half = r - full >= 0.5;
    const stars = [];

    for (let i = 0; i < full; i++)
      stars.push(<FaStar key={`f${i}`} className="blb-star-icon" />);

    if (half)
      stars.push(<FaStarHalfAlt key="half" className="blb-star-icon" />);

    const empty = 5 - stars.length;
    for (let i = 0; i < empty; i++)
      stars.push(<FaRegStar key={`e${i}`} className="blb-star-icon" />);

    return stars;
  };

  // FILTER APPLY
  useEffect(() => {
    const result = products.filter((p) => {
      const price = Number(p.currentPrice || 0);

      const priceMatch = price <= filters.maxPrice;

      const stockMatch =
        !filters.inStockOnly || Number(p.stock || 0) > 0;

      return priceMatch && stockMatch;
    });

    setFilteredItems(result);
  }, [products, filters]);

  // IMAGE BUILD
  const buildImageUrl = (path) => {
    if (!path) return "/placeholder-image.jpg";
    if (path.startsWith("http")) return path;
    if (path.startsWith("/")) return `${API_BASE_URL}${path}`;
    return `${API_BASE_URL}/uploads/${path}`;
  };

  // CARD COMPONENT
  const SaleItem = ({ p }) => {
    const imgSrc = p.mediaGallery?.[0] || p.bannerImages?.[0];
    const image = buildImageUrl(imgSrc);

    const original = Number(p.originalPrice || 0);
    const current = Number(p.currentPrice || 0);

    const discount =
      original > current
        ? Math.round(((original - current) / original) * 100)
        : 0;

    const inStock = Number(p.stock || 0) > 0;

    return (
      <div className="blb-product-card">
        {discount > 0 && (
          <div className="blb-discount-badge">{discount}% OFF</div>
        )}

        <div className="blb-product-image-container">
          <Link to={`/product/${p.id}`}>
            <img src={image} alt="" className="blb-product-image" />
          </Link>

          {!inStock && (
            <div className="blb-out-of-stock">Out of Stock</div>
          )}
        </div>

        <h1 className="blb-product-title">{p.title}</h1>

        <div className="blb-product-rating">
          {renderStars(p.rating)}
          <span className="blb-rating-count">
            ({p.customerReviews?.length || 0})
          </span>
        </div>

        <div className="blb-price-container">
          <span className="blb-final-price">
            Rs.{current.toLocaleString()}
          </span>

          {original > current && (
            <span className="blb-original-price">
              Rs.{original.toLocaleString()}
            </span>
          )}
        </div>

        <div className="blb-cta-row">
          <Link to={`/product/${p.id}`} className="blb-viewmore-btn">
            <FiEye /> View More
          </Link>

          <button
            className="blb-addcart-btn"
            onClick={() => {
              if (!inStock) return;

              addToCart({
                id: p._id || p.id,
                name: p.title,
                price: current,
                stock: p.stock,
                image,
                quantity: 1,
              });

              toggleCart();
            }}
          >
            <FiShoppingCart />
          </button>
        </div>
      </div>
    );
  };

  // LOADING
  if (loading)
    return (
      <div className="blb-product-grid">
        <div className="blb-loading">
          <div className="blb-loading-spinner" />
          <p>Loading sale products...</p>
        </div>
      </div>
    );

  // ==== RENDER ====

  return (
    <div className="blb-categories-container">
      {/* MOBILE FILTER BUTTON */}
      {isMobile && !drawerOpen && (
        <button
          className="blb-filter-button"
          onClick={() => setDrawerOpen(true)}
        >
          <FiFilter className="blb-filter-icon" />
          Filters
        </button>
      )}

      {/* OVERLAY */}
      {isMobile && drawerOpen && (
        <div className="blb-overlay" onClick={() => setDrawerOpen(false)} />
      )}

      <div className="blb-content-wrapper">
        {/* SIDEBAR */}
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
            <h2 className="blb-category-title">
              {saleSlug.toUpperCase()} SALE
            </h2>
            <p className="blb-product-count">
              {filteredItems.length} products
            </p>

            {/* PRICE & STOCK */}
            <div className="blb-filter-section">
              <div
                className="blb-filter-header"
                onClick={() => setPriceOpen(!priceOpen)}
              >
                <span className="blb-filter-label">
                  PRICE & STOCK
                </span>
                {priceOpen ? (
                  <FiChevronUp className="blb-dropdown-icon" />
                ) : (
                  <FiChevronDown className="blb-dropdown-icon" />
                )}
              </div>

              {priceOpen && (
                <>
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
                    <span className="blb-checkbox-text">
                      In stock only
                    </span>
                  </label>

                  <input
                    type="range"
                    min={0}
                    max={60000}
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
                </>
              )}
            </div>
          </div>
        </aside>

        {/* RIGHT PANEL */}
        <main className="blb-product-listing">
          <div className="blb-sorting-header">
            <h2 className="blb-filter-title">
              {saleSlug.toUpperCase()} Sale Products
            </h2>
          </div>

          <div className="blb-product-grid">
            {filteredItems.map((p) => (
              <SaleItem p={p} key={p.id || p._id} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
