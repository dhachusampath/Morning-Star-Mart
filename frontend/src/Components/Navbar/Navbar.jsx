import React, { useState, useEffect, useRef } from "react";
import {
  FiSearch,
  FiUser,
  FiHeart,
  FiMenu,
  FiX,
  FiChevronDown,
  FiLogOut,
  FiSettings,
  FiShoppingBag,
  FiShoppingCart,
} from "react-icons/fi";
import { useUser } from "../../Context/UserContext";
import { useCart } from "../../Context/CartContext";
import { toast } from "react-toastify";
import morn from "../../assets/Mornigstarmart.png";
import "./Navbar.css";

const Navbar = () => {
  // ===== CONTEXTS =====
  const { user, logout, API_BASE_URL } = useUser(); // 👈 single hook, includes API_BASE_URL
  const { getCartItemsCount, toggleCart } = useCart();
  const itemCount = getCartItemsCount();

  // ===== NAV STATE =====
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [wishlistItemsCount] = useState(2); // (still here if you use later)
  const dropdownRef = useRef(null);

  // ===== DYNAMIC CATEGORIES FOR NAVBAR =====
  const [navCategories, setNavCategories] = useState([]);
const [allProducts, setAllProducts] = useState([]);

useEffect(() => {
  if (!API_BASE_URL) return;

  const load = async () => {
    try {
      const catRes = await fetch(`${API_BASE_URL}/api/categories`);
      const prodRes = await fetch(`${API_BASE_URL}/api/products`);

      let categories = await catRes.json();
      let products = await prodRes.json();

      // keep only active
      categories = categories.filter(c => c.isActive);

      setNavCategories(categories);
      setAllProducts(products);

    } catch (err) {
      console.error("Navbar data error:", err);
    }
  };

  load();
}, [API_BASE_URL]);


  // ===== TOAST HELPERS =====
  const showSuccess = (message) =>
    toast.success(message, {
      style: {
        background: "linear-gradient(135deg, #ffd34e 0%, #ffb347 100%)",
        color: "#1a1a1a",
        fontWeight: "600",
      },
    });

  const showInfo = (message) =>
    toast.info(message, {
      style: {
        background: "linear-gradient(135deg, #2196F3 0%, #1976D2 100%)",
        color: "#fff",
        fontWeight: "600",
      },
    });

  const showWarning = (message) =>
    toast.warning(message, {
      style: {
        background: "linear-gradient(135deg, #ff9800 0%, #f57c00 100%)",
        color: "#fff",
        fontWeight: "600",
      },
    });

  const showError = (message) =>
    toast.error(message, {
      style: {
        background: "linear-gradient(135deg, #ff4444 0%, #cc0000 100%)",
        color: "#fff",
        fontWeight: "600",
      },
    });

  // ===== SCROLL + OUTSIDE CLICK =====
  useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY;
      setIsScrolled(offset > 50);
    };

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsUserDropdownOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // ===== HANDLERS =====
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
    if (!isMobileMenuOpen) {
      showInfo("📱 Mobile menu opened");
    }
  };

  const toggleUserDropdown = () => {
    setIsUserDropdownOpen((prev) => !prev);
    if (!isUserDropdownOpen && user) {
      showInfo("👤 User menu opened");
    }
  };

  const handleLogout = () => {
    const userName = user?.fullName?.split(" ")[0] || "User";
    showSuccess(
      `👋 Goodbye, ${userName}! You have been logged out successfully.`
    );

    setTimeout(() => {
      logout();
      setIsUserDropdownOpen(false);
      if (isMobileMenuOpen) setIsMobileMenuOpen(false);
      window.location.href = "/";
    }, 1500);
  };

  const handleProfileClick = () => {
    showInfo("👤 Navigating to your profile...");
    setIsUserDropdownOpen(false);
    setTimeout(() => {
      window.location.href = "/profile";
    }, 1000);
  };

  const handleOrdersClick = () => {
    showInfo("📦 Loading your orders...");
    setIsUserDropdownOpen(false);
    setTimeout(() => {
      window.location.href = "/my-orders";
    }, 1000);
  };

  const handleSettingsClick = () => {
    showInfo("⚙️ Settings page coming soon!");
  };

  const handleNavigation = (pageName) => {
    showInfo(`🔍 Navigating to ${pageName}...`);
  };

  const handleMobileLinkClick = (pageName) => {
    showInfo(`📱 Navigating to ${pageName}...`);
    toggleMobileMenu();
  };

  const handleCartClick = () => {
    showInfo("🛒 Opening cart...");
    toggleCart();
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  };

  // ===== CART ICON SUBCOMPONENT =====
  const CartIcon = () => {
    return (
      <div className="cart-icon-container" onClick={handleCartClick}>
        <FiShoppingCart className="cart-icon" />
        {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
      </div>
    );
  };

  // ===== RENDER =====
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
            <a href="/" onClick={() => handleNavigation("Home")}>
              <img src={morn} alt="Logo" className="ecom-navbar__logo-img" />
            </a>
          </div>

          {/* Navigation Links - Desktop */}
          <ul className="ecom-navbar__links">
            <li className="ecom-navbar__link-item">
              <a
                href="/"
                className="ecom-navbar__link"
                onClick={() => handleNavigation("Home")}
              >
                Home
              </a>
            </li>

            <li className="ecom-navbar__link-item">
              <a
                href="/about"
                className="ecom-navbar__link"
                onClick={() => handleNavigation("About Us")}
              >
                About us
              </a>
            </li>

            <li className="ecom-navbar__link-item">
              <a
                href="/categories"
                className="ecom-navbar__link"
                onClick={() => handleNavigation("Categories")}
              >
                Categories
              </a>
            </li>

            {/* 🔥 DYNAMIC CATEGORIES INLINE (e.g. Winter Sale) */}
       {navCategories
  .filter((cat) => {
    // Build normalized slug
    const catSlug = (cat.slug || cat.name)
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/-/g, "");

    // Check if ANY product matches this category slug
    return allProducts.some((p) => {
      const pSlug = (
        p.categorySlug ||
        p.customCategory?.slug ||
        ""
      )
        .toLowerCase()
        .replace(/\s+/g, "")
        .replace(/-/g, "");

      return pSlug === catSlug;
    });
  })
  .map((cat) => {
    const urlSlug = (cat.slug || cat.name)
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/-/g, "");

    return (
      <li key={cat._id} className="ecom-navbar__link-item">
        <a
          href={`/sale/${urlSlug}`}
          className="ecom-navbar__link"
          onClick={() => handleNavigation(cat.name)}
        >
          {cat.name}
        </a>
      </li>
    );
  })}


            <li className="ecom-navbar__link-item">
              <a
                href="/contact"
                className="ecom-navbar__link"
                onClick={() => handleNavigation("Contact")}
              >
                Contact
              </a>
            </li>

            <li className="ecom-navbar__link-item">
              <a
                href="/blog"
                className="ecom-navbar__link"
                onClick={() => handleNavigation("Our Blog")}
              >
                Our Blog
              </a>
            </li>
          </ul>

          {/* Icons - Desktop */}
          <div className="ecom-navbar__icons">
            {/* User Account Dropdown */}
            <div className="ecom-navbar__icon-container" ref={dropdownRef}>
              {user ? (
                <div className="ecom-navbar__user-dropdown">
                  <button
                    className="ecom-navbar__user-trigger"
                    onClick={toggleUserDropdown}
                  >
                    <div className="ecom-navbar__user-avatar">
                      <FiUser className="ecom-navbar__user-icon" />
                    </div>
                    <span className="ecom-navbar__user-name">
                      {user.fullName.split(" ")[0]}
                    </span>
                    <FiChevronDown
                      className={`ecom-navbar__dropdown-arrow ${
                        isUserDropdownOpen
                          ? "ecom-navbar__dropdown-arrow--open"
                          : ""
                      }`}
                    />
                  </button>

                  {isUserDropdownOpen && (
                    <div className="ecom-navbar__dropdown-menu">
                      <div className="ecom-navbar__dropdown-header">
                        <div className="ecom-navbar__dropdown-avatar">
                          <FiUser className="ecom-navbar__dropdown-user-icon" />
                        </div>
                        <div className="ecom-navbar__dropdown-user-info">
                          <div className="ecom-navbar__dropdown-user-name">
                            {user.fullName}
                          </div>
                          <div className="ecom-navbar__dropdown-user-email">
                            {user.email}
                          </div>
                        </div>
                      </div>

                      <div className="ecom-navbar__dropdown-divider"></div>

                      <button
                        className="ecom-navbar__dropdown-item"
                        onClick={handleProfileClick}
                      >
                        <FiUser className="ecom-navbar__dropdown-item-icon" />
                        <span>My Profile</span>
                      </button>

                      <button
                        className="ecom-navbar__dropdown-item"
                        onClick={handleOrdersClick}
                      >
                        <FiShoppingBag className="ecom-navbar__dropdown-item-icon" />
                        <span>My Orders</span>
                      </button>

                      <div className="ecom-navbar__dropdown-divider"></div>

                      <button
                        className="ecom-navbar__dropdown-item ecom-navbar__dropdown-item--logout"
                        onClick={handleLogout}
                      >
                        <FiLogOut className="ecom-navbar__dropdown-item-icon" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <a
                  href="/account"
                  className="ecom-navbar__icon-link"
                  onClick={() => handleNavigation("Account")}
                >
                  <FiUser className="ecom-navbar__icon" />
                  <span className="ecom-navbar__icon-text">Account</span>
                </a>
              )}
            </div>

            {/* Cart - Integrated CartIcon Component */}
            <div className="ecom-navbar__icon-container">
              <div className="ecom-navbar__cart-icon-wrapper">
                <CartIcon />
              </div>
            </div>
          </div>

          {/* Extra Categories Button (Desktop) */}
          <button
            className="ecom-navbar__cat-button"
            onClick={() => (window.location.href = "/categories")}
          >
            <FiShoppingBag className="ecom-navbar__cat-icon" />
          </button>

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
                  onClick={() => handleMobileLinkClick("Home")}
                >
                  Home
                </a>
              </li>

              <li className="ecom-navbar__mobile-link-item">
                <a
                  href="/about"
                  className="ecom-navbar__mobile-link"
                  onClick={() => handleMobileLinkClick("About Us")}
                >
                  About us
                </a>
              </li>

              <li className="ecom-navbar__mobile-link-item">
                <a
                  href="/categories"
                  className="ecom-navbar__mobile-link"
                  onClick={() => handleMobileLinkClick("Categories")}
                >
                  Categories
                </a>
              </li>

              {/* 🔥 Dynamic categories also in mobile menu */}
       {navCategories
  .filter(cat => {
    // build normalized slug from category
    const catSlug = (cat.slug || cat.name)
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/-/g, "");

    // check if any product has same slug
    return allProducts.some(p => {
      const pSlug = (
        p.categorySlug ||
        p.customCategory?.slug ||
        ""
      )
        .toLowerCase()
        .replace(/\s+/g, "")
        .replace(/-/g, "");

      return pSlug === catSlug;
    });
  })
  .map(cat => {
    const urlSlug = (cat.slug || cat.name)
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/-/g, "");

    return (
      <li key={cat._id} className="ecom-navbar__link-item">
        <a
          href={`/sale/${urlSlug}`}
          className="ecom-navbar__link"
          onClick={() => handleNavigation(cat.name)}
        >
          {cat.name}
        </a>
      </li>
    );
  })}


              <li className="ecom-navbar__mobile-link-item">
                <a
                  href="/contact"
                  className="ecom-navbar__mobile-link"
                  onClick={() => handleMobileLinkClick("Contact")}
                >
                  Contact
                </a>
              </li>

              <li className="ecom-navbar__mobile-link-item">
                <a
                  href="/blog"
                  className="ecom-navbar__mobile-link"
                  onClick={() => handleMobileLinkClick("Our Blog")}
                >
                  Our Blog
                </a>
              </li>
            </ul>

            {/* Account Links - Mobile */}
            <div className="ecom-navbar__mobile-account">
              {user ? (
                <>
                  <div className="ecom-navbar__mobile-user-info">
                    <div className="ecom-navbar__mobile-user-name">
                      Welcome, {user.fullName}
                    </div>
                    <div className="ecom-navbar__mobile-user-email">
                      {user.email}
                    </div>
                  </div>

                  <a
                    href="/profile"
                    className="ecom-navbar__mobile-account-link"
                    onClick={() => handleMobileLinkClick("Profile")}
                  >
                    <FiUser className="ecom-navbar__mobile-account-icon" />
                    My Profile
                  </a>

                  <a
                    href="/orders"
                    className="ecom-navbar__mobile-account-link"
                    onClick={() => handleMobileLinkClick("Orders")}
                  >
                    <FiShoppingBag className="ecom-navbar__mobile-account-icon" />
                    My Orders
                  </a>

                  <button
                    className="ecom-navbar__mobile-account-link"
                    onClick={handleLogout}
                  >
                    <FiLogOut className="ecom-navbar__mobile-account-icon" />
                    Logout
                  </button>
                </>
              ) : (
                <a
                  href="/account"
                  className="ecom-navbar__mobile-account-link"
                  onClick={() => handleMobileLinkClick("Account")}
                >
                  <FiUser className="ecom-navbar__mobile-account-icon" />
                  My Account
                </a>
              )}

              <button
                className="ecom-navbar__mobile-account-link"
                onClick={handleCartClick}
              >
                <div className="ecom-navbar__mobile-cart-content">
                  <span>My Cart</span>
                  <div className="ecom-navbar__mobile-cart-icon">
                    <CartIcon />
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}
      </nav>

      <div
        className={`ecom-navbar__spacer ${
          isScrolled ? "ecom-navbar__spacer--scrolled" : ""
        }`}
      ></div>
    </>
  );
};

export default Navbar;
