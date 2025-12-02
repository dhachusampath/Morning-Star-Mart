import React, { useState, useEffect } from "react";
import {
  FiShoppingCart,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
} from "react-icons/fi";
import "./BestSellers.css";
import { Link, useLocation, useParams } from "react-router-dom";
import { useUser } from "../../Context/UserContext";
import { useCart } from "../../Context/CartContext";

const BestSellers = () => {
  const { API_BASE_URL } = useUser();
  const { addToCart, toggleCart } = useCart();

  const [activeTab, setActiveTab] = useState("all");
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [visibleCards, setVisibleCards] = useState(4);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [clickedProduct, setClickedProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useLocation();
  useParams();

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/api/products`);

        if (!response.ok) throw new Error(`Error: ${response.status}`);

        const data = await response.json();
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Categorize
  const categorizedProducts = {
    all: [...products],
    supplements: products.filter(
      (p) =>
        p &&
        (p.hint?.includes("Multi Vitamin") ||
          p.hint?.includes("Radiant Glow") ||
          p.hint?.includes("Apple Cider Vinegar") ||
          p.hint?.includes("Ashwagandha") ||
          p.category?.toLowerCase().includes("supplement"))
    ),
    equipment: products.filter(
      (p) =>
        p &&
        (p.hint?.includes("Trio Pro") ||
          p.hint?.includes("Wellness") ||
          p.category?.toLowerCase().includes("equipment") ||
          p.category?.toLowerCase().includes("combo"))
    ),
  };

  // Responsive card count
  useEffect(() => {
    const resizeHandler = () => {
      if (window.innerWidth < 768) setVisibleCards(1);
      else if (window.innerWidth < 1024) setVisibleCards(2);
      else setVisibleCards(4);
      setCurrentSlide(0);
    };

    resizeHandler();
    window.addEventListener("resize", resizeHandler);
    return () => window.removeEventListener("resize", resizeHandler);
  }, []);

  const nextSlide = () => {
    const totalSlides = Math.ceil(
      categorizedProducts[activeTab].length / visibleCards
    );
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    const totalSlides = Math.ceil(
      categorizedProducts[activeTab].length / visibleCards
    );
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const getVisibleProducts = () => {
    const start = currentSlide * visibleCards;
    return categorizedProducts[activeTab].slice(start, start + visibleCards);
  };

  if (loading)
    return (
      <section className="ecom-bestsellers__container" id="best-sellers">
        <h2 className="ecom-bestsellers__title">Best Sellers</h2>
        <div>Loading...</div>
      </section>
    );

  if (error) return <section>Error loading products: {error}</section>;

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
        {["all", "supplements", "equipment"].map((tab) => (
          <button
            key={tab}
            className={`ecom-bestsellers__tab ${
              activeTab === tab ? "ecom-bestsellers__tab--active" : ""
            }`}
            onClick={() => {
              setActiveTab(tab);
              setCurrentSlide(0);
            }}
          >
            {tab === "all"
              ? "Best Sellers"
              : tab === "supplements"
              ? "Top Sellers"
              : "Trending Combo"}
          </button>
        ))}
      </div>

      {/* Slider */}
      <div className="ecom-bestsellers__slider-container">
        <button
          className="ecom-bestsellers__nav-button ecom-bestsellers__nav-button--prev"
          onClick={prevSlide}
        >
          <FiChevronLeft />
        </button>

        <div className="ecom-bestsellers__slider">
          <div className="ecom-bestsellers__products-grid">
            {getVisibleProducts().map((product) => {
              const discount =
                product.originalPrice && product.currentPrice
                  ? Math.round(
                      ((product.originalPrice - product.currentPrice) /
                        product.originalPrice) *
                        100
                    )
                  : 0;

              return (
                <div
                  key={product.id}
                  className={`ecom-bestsellers__product-card ${
                    clickedProduct === product.id
                      ? "ecom-bestsellers__product-card--glow"
                      : ""
                  }`}
                  onMouseEnter={() => setHoveredProduct(product.id)}
                  onMouseLeave={() => setHoveredProduct(null)}
                >
                  {/* IMAGE */}
                  <div className="ecom-bestsellers__product-image-container">
                    <img
                      src={`${API_BASE_URL}${product.mediaGallery?.[0]}`}
                      alt={product.title}
                      className="ecom-bestsellers__product-image"
                    />

                    {discount > 0 && (
                      <span className="ecom-bestsellers__discount-badge">
                        {discount}% OFF
                      </span>
                    )}
                  </div>

                  {/* INFO */}
                  <div className="ecom-bestsellers__product-info">
                    <h3 className="ecom-bestsellers__product-name">
                      {product.title}
                    </h3>
                    <div className="ecom-bestsellers__product-pricing">
                      <span className="ecom-bestsellers__product-price">
                        Rs.{product.currentPrice}
                      </span>
                      {product.originalPrice > product.currentPrice && (
                        <span className="ecom-bestsellers__product-original-price">
                          Rs.{product.originalPrice}
                        </span>
                      )}
                    </div>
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
                  </div>

                  {/* BOTTOM BUTTONS */}
                  {/* Bottom CTA Row */}
                  <div className="bs-bottom-btn-row">
                    {/* View More (left) */}
                    <Link
                      to={`/product/${product.id}`}
                      state={{ product }}
                      className="bs-bottom-view-btn"
                    >
                      <FiEye size={18} /> View More
                    </Link>

                    {/* Add To Cart (right icon button) */}
                    <button
                      className="bs-bottom-add-btn"
                      onClick={() => {
                        addToCart({
                          id: product._id || product.id,
                          name: product.title,
                          price: product.currentPrice,
                          quantity: 1,
                          image: `${API_BASE_URL}${product.mediaGallery?.[0]}`,
                        });
                        toggleCart();
                      }}
                    >
                      <FiShoppingCart size={20} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          className="ecom-bestsellers__nav-button ecom-bestsellers__nav-button--next"
          onClick={nextSlide}
        >
          <FiChevronRight />
        </button>
      </div>
    </section>
  );
};

export default BestSellers;
