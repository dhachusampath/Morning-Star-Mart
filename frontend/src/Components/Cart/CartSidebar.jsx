import React, { useEffect, useState } from "react";
import { FiX, FiPlus, FiMinus, FiShoppingBag } from "react-icons/fi";
import { useCart } from "../../Context/CartContext";
import { useNavigate } from "react-router-dom";
import "./CartSidebar.css";
import { useUser } from "../../Context/UserContext";

const CartSidebar = () => {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantityBackend,
    removeFromCart,
    getCartTotal,
    getCartItemsCount,
  } = useCart();

  const navigate = useNavigate();
  const { isAuthenticated } = useUser();

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (!isCartOpen) return null;
  const handleProceedToCheckout = async () => {
    closeCart();

    if (!isAuthenticated) {
    navigate("/account", { state: { from: "/checkout" } });

      return;
    }

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/cart/validate-stock`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            items: items.map((i) => ({
              productId: i.id,
              quantity: i.quantity,
            })),
          }),
        }
      );

      const data = await res.json();

      // ❌ Stock problem
      if (!data.success) {
        // Backend sends updatedQty values
        if (data.updatedCart) {
          data.updatedCart.forEach((p) => {
            updateQuantityBackend(p.productId, p.quantity);
          });
        }

        toast.error("Stock changed while you were shopping");
        return;
      }

      // 🚀 All good, go checkout
      navigate("/checkout");
    } catch (err) {
      toast.error("Network error. Try again.");
    }
  };

  const handleProceedToContinueshopping = () => {
    closeCart();
    navigate("/categories");
  };

  return (
    <div className="cart-sidebar-overlay" onClick={closeCart}>
      <div
        className={`cart-sidebar ${isMobile ? "cart-full-mobile" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-header">
          <h2>Shopping Cart ({getCartItemsCount()})</h2>
          <button className="close-cart" onClick={closeCart}>
            <FiX size={24} />
          </button>
        </div>

        <div className="cart-content">
          {items.length === 0 ? (
            <div className="empty-cart">
              <FiShoppingBag size={48} className="empty-cart-icon" />
              <p>Your cart is empty</p>
              <button className="continue-shopping" onClick={closeCart}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {items.map((item) => (
                  <div key={item.id} className="cart-item">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="cart-item-image"
                    />

                    <div className="cart-item-details">
                      <h4 className="cart-item-name">{item.name}</h4>
                      <p className="cart-item-price">
                        Rs.{item.price.toLocaleString()}
                      </p>

                      <div className="cart-item-quantity">
                        {/* ➖ DECREASE */}
                        <button
                          onClick={() => {
                            const newQty = Math.max(1, item.quantity - 1);
                            updateQuantityBackend(item.id, newQty);
                          }}
                          className="quantity-btn"
                        >
                          <FiMinus size={14} />
                        </button>

                        <span className="quantity-value">{item.quantity}</span>

                        {/* ➕ INCREASE */}
                        <button
                          onClick={() => {
                            if (item.quantity >= item.stock) {
                              toast.error(`Only ${item.stock} items available`);
                              return;
                            }
                            updateQuantityBackend(item.id, item.quantity + 1);
                          }}
                          className="quantity-btn"
                        >
                          <FiPlus size={14} />
                        </button>
                      </div>

                      {/* ⭐ BEFORE LIMIT */}
                      {item.quantity < item.stock && (
                        <div className="cart-stock-info">
                          {item.stock - item.quantity} more available
                        </div>
                      )}

                      {/* ❌ LIMIT REACHED */}
                      {item.quantity >= item.stock && (
                        <div className="cart-stock-warning">
                          Only {item.stock} items available in stock
                        </div>
                      )}
                    </div>

                    <button
                      className="remove-item"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <FiX size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-footer">
                <div className="cart-total">
                  <span>Total:</span>
                  <span>Rs.{getCartTotal().toLocaleString()}</span>
                </div>

                <button
                  className="checkout-btn"
                  onClick={handleProceedToCheckout}
                >
                  Proceed to Checkout
                </button>

                <button
                  className="continue-shopping"
                  onClick={handleProceedToContinueshopping}
                >
                  Continue Shopping
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartSidebar;
