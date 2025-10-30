// Navbar.jsx
import React, { useState, useEffect, useContext } from "react";
import {
  FiSearch,
  FiShoppingCart,
  FiUser,
  FiHeart,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { CartContext } from "../../Context/CartContext";
import morn from "../../assets/Mornigstarmart.png";
import "./Navbar.css";

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [wishlistItemsCount] = useState(2);

  const { cartCount, toggleCart } = useContext(CartContext);

  useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY;
      setIsScrolled(offset > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <>
      {/* Free Delivery Banner */}
      <div className="ecom-delivery-banner">
        <div className="ecom-delivery-banner__content">
          {[...Array(10)].map((_, i) => (
            <span key={i}>🚚 FREE DELIVERY ON ALL ORDERS ISLANDWIDE🎉</span>
          ))}
        </div>
      </div>

      <nav
        className={`ecom-navbar ${isScrolled ? "ecom-navbar--scrolled" : ""}`}
      >
        <div className="ecom-navbar__container">
          {/* Logo */}
          <div className="ecom-navbar__logo">
            <a href="/">
              <img src={morn} alt="Logo" className="ecom-navbar__logo-img" />
            </a>
          </div>

          {/* Navigation Links - Desktop */}
          <ul className="ecom-navbar__links">
            <li className="ecom-navbar__link-item">
              <a href="/" className="ecom-navbar__link">
                Home
              </a>
            </li>
            <li className="ecom-navbar__link-item">
              <a href="/about" className="ecom-navbar__link">
                About us
              </a>
            </li>
            <li className="ecom-navbar__link-item">
              <a href="/categories" className="ecom-navbar__link">
                Categories
              </a>
            </li>
            <li className="ecom-navbar__link-item">
              <a href="/contact" className="ecom-navbar__link">
                Contact
              </a>
            </li>
          </ul>

          {/* Search Bar - Desktop */}
          <div className="ecom-navbar__search ecom-navbar__search--desktop">
            <div className="ecom-navbar__search-container">
              <input
                type="text"
                placeholder="Search for products..."
                className="ecom-navbar__search-input"
              />
              <button className="ecom-navbar__search-button">
                <FiSearch className="ecom-navbar__search-icon" />
              </button>
            </div>
          </div>

          {/* Icons - Desktop */}
          <div className="ecom-navbar__icons">
            <div className="ecom-navbar__icon-container">
              <a href="/account" className="ecom-navbar__icon-link">
                <FiUser className="ecom-navbar__icon" />
                <span className="ecom-navbar__icon-text">Account</span>
              </a>
            </div>
            <div className="ecom-navbar__icon-container">
              <a href="/wishlist" className="ecom-navbar__icon-link">
                <FiHeart className="ecom-navbar__icon" />
                <span className="ecom-navbar__icon-text">Wishlist</span>
                {wishlistItemsCount > 0 && (
                  <span className="ecom-navbar__badge">
                    {wishlistItemsCount}
                  </span>
                )}
              </a>
            </div>
            <div className="ecom-navbar__icon-container">
              <button
                className="ecom-navbar__icon-link"
                onClick={toggleCart}
                aria-label="Cart"
              >
                <FiShoppingCart className="ecom-navbar__icon" />
                <span className="ecom-navbar__icon-text">Cart</span>
                {cartCount > 0 && (
                  <span className="ecom-navbar__badge">{cartCount}</span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="ecom-navbar__mobile-button"
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <FiX className="ecom-navbar__mobile-icon" />
            ) : (
              <FiMenu className="ecom-navbar__mobile-icon" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="ecom-navbar__mobile-menu">
            {/* Search Bar - Mobile */}
            <div className="ecom-navbar__search ecom-navbar__search--mobile">
              <div className="ecom-navbar__search-container">
                <input
                  type="text"
                  placeholder="Search for products..."
                  className="ecom-navbar__search-input"
                />
                <button className="ecom-navbar__search-button">
                  <FiSearch className="ecom-navbar__search-icon" />
                </button>
              </div>
            </div>

            {/* Navigation Links - Mobile */}
            <ul className="ecom-navbar__mobile-links">
              <li className="ecom-navbar__mobile-link-item">
                <a
                  href="/"
                  className="ecom-navbar__mobile-link"
                  onClick={toggleMobileMenu}
                >
                  Home
                </a>
              </li>
              <li className="ecom-navbar__mobile-link-item">
                <a
                  href="/about"
                  className="ecom-navbar__mobile-link"
                  onClick={toggleMobileMenu}
                >
                  About us
                </a>
              </li>
              <li className="ecom-navbar__mobile-link-item">
                <a
                  href="/categories"
                  className="ecom-navbar__mobile-link"
                  onClick={toggleMobileMenu}
                >
                  Categories
                </a>
              </li>
              <li className="ecom-navbar__mobile-link-item">
                <a
                  href="/contact"
                  className="ecom-navbar__mobile-link"
                  onClick={toggleMobileMenu}
                >
                  Contact
                </a>
              </li>
            </ul>

            {/* Account Links - Mobile */}
            <div className="ecom-navbar__mobile-account">
              <a
                href="/account"
                className="ecom-navbar__mobile-account-link"
                onClick={toggleMobileMenu}
              >
                <FiUser className="ecom-navbar__mobile-account-icon" />
                My Account
              </a>
              <a
                href="/wishlist"
                className="ecom-navbar__mobile-account-link"
                onClick={toggleMobileMenu}
              >
                <FiHeart className="ecom-navbar__mobile-account-icon" />
                Wishlist
                {wishlistItemsCount > 0 && (
                  <span className="ecom-navbar__mobile-badge">
                    {wishlistItemsCount}
                  </span>
                )}
              </a>
              <button
                className="ecom-navbar__mobile-account-link"
                onClick={() => {
                  toggleCart();
                  toggleMobileMenu();
                }}
              >
                <FiShoppingCart className="ecom-navbar__mobile-account-icon" />
                My Cart
                {cartCount > 0 && (
                  <span className="ecom-navbar__mobile-badge">{cartCount}</span>
                )}
              </button>
            </div>
          </div>
        )}
      </nav>
      {/* Spacer to prevent content from being hidden under fixed navbar */}
      <div
        className={`ecom-navbar__spacer ${
          isScrolled ? "ecom-navbar__spacer--scrolled" : ""
        }`}
      ></div>
    </>
  );
};

export default Navbar;
